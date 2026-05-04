/**
 * Pipe restore-cluster-backup-seeker output into psql using the DB URL from `supabase status`.
 *
 * Usage:
 *   npm run db:restore-apply
 *   npm run db:restore-apply -- /path/to/backup.backup.gz
 *
 * Requires: Docker + `npm run db:start`, and `psql` on PATH (brew install libpq).
 */

import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultBackup = resolve(
  root,
  '..',
  'development',
  'db_cluster-21-01-2026@02-25-53.backup.gz',
);
const backupPath = process.argv[2] || process.env.BACKUP_GZ || defaultBackup;
const restoreScript = resolve(root, 'scripts/restore-cluster-backup-seeker.mjs');

let status;
try {
  status = JSON.parse(
    execSync('npx --yes supabase@latest status --output json', {
      encoding: 'utf-8',
      cwd: root,
    }),
  );
} catch (e) {
  console.error(e.stderr?.toString() || e.message);
  console.error('\nStart the stack first: npm run db:start');
  process.exit(1);
}

const dbUrl = status.DBUrl ?? status.db_url;
if (!dbUrl) {
  console.error('No DB URL in supabase status JSON. Keys:', Object.keys(status).sort().join(', '));
  process.exit(1);
}

const node = spawn(process.execPath, [restoreScript, backupPath], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'inherit'],
});
const psql = spawn('psql', [dbUrl], {
  stdio: ['pipe', 'inherit', 'inherit'],
});

node.stdout.pipe(psql.stdin);

node.on('error', (err) => {
  console.error(err);
  process.exit(1);
});
psql.on('error', (err) => {
  if (err.code === 'ENOENT') {
    console.error('psql not found. Install: brew install libpq && brew link --force libpq');
  } else {
    console.error(err);
  }
  process.exit(1);
});

let nodeCode = null;
node.on('close', (code) => {
  nodeCode = code;
  psql.stdin.end();
  if (code !== 0) {
    psql.kill('SIGTERM');
    process.exit(code ?? 1);
  }
});

psql.on('close', (code) => {
  if (nodeCode !== 0 && nodeCode !== null) process.exit(nodeCode);
  if (code !== 0) process.exit(code ?? 1);
  console.log('\nRestore finished. Run: npm run local:env && npm run dev');
  process.exit(0);
});
