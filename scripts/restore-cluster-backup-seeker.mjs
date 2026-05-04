/**
 * Extract Seeker-related COPY blocks from a Supabase-style pg_dump cluster backup (.sql.gz)
 * and print SQL suitable for piping into psql against local Supabase (postgres DB).
 *
 * Usage:
 *   npm run db:restore-backup -- /path/to/db_cluster....backup.gz
 *   BACKUP_GZ=/path/to/file.backup.gz npm run db:restore-backup
 *
 * Prereq: local stack running (`npm run db:start`), migrations applied (`npm run db:reset` or first start).
 * Apply (auto DB URL + psql):  npm run db:restore-apply -- /path/to/backup.backup.gz
 * Manual pipe:               node scripts/restore-cluster-backup-seeker.mjs | psql "$(npx supabase status -o json | jq -r .DBUrl)"
 */

import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TABLES = [
  'auth.users',
  'auth.identities',
  'public.profiles',
  'public.bookmarks',
  'public.matches',
  'public.swipes',
];

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultBackup = resolve(
  repoRoot,
  '..',
  'development',
  'db_cluster-21-01-2026@02-25-53.backup.gz',
);

const backupPath = process.argv[2] || process.env.BACKUP_GZ || defaultBackup;

function openLineStream(path) {
  if (path.endsWith('.gz')) {
    const gunzip = createGunzip();
    createReadStream(path).pipe(gunzip);
    return createInterface({ input: gunzip, crlfDelay: Infinity });
  }
  return createInterface({
    input: createReadStream(path),
    crlfDelay: Infinity,
  });
}

async function extractCopyBlocks(path) {
  const wanted = new Map(TABLES.map((t) => [t, null]));
  const rl = openLineStream(path);
  let current = null;
  const buf = [];

  for await (const line of rl) {
    if (current) {
      buf.push(line);
      if (line === '\\.') {
        const key = current;
        wanted.set(key, buf.join('\n'));
        current = null;
        buf.length = 0;
      }
      continue;
    }
    for (const t of TABLES) {
      if (line.startsWith(`COPY ${t} `)) {
        current = t;
        buf.push(line);
        break;
      }
    }
  }

  const missing = [...wanted.entries()].filter(([, v]) => v == null).map(([k]) => k);
  if (missing.length) {
    console.error('Missing COPY sections:', missing.join(', '));
    process.exit(1);
  }
  return wanted;
}

const header = `SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
BEGIN;
SET session_replication_role = 'replica';

DELETE FROM public.bookmarks;
DELETE FROM public.swipes;
DELETE FROM public.matches;
DELETE FROM public.profiles;
DELETE FROM auth.refresh_tokens WHERE true;
DELETE FROM auth.mfa_amr_claims WHERE true;
DELETE FROM auth.sessions WHERE true;
DELETE FROM auth.identities WHERE true;
DELETE FROM auth.users WHERE true;

`;

const footer = `
COMMIT;
`;

const blocks = await extractCopyBlocks(backupPath);
const order = TABLES;
let sql = header;
for (const t of order) {
  sql += blocks.get(t) + '\n\n';
}
sql += footer;
process.stdout.write(sql);
