import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

try {
  const status = execSync('npx --yes supabase@latest status --output json', {
    encoding: 'utf-8',
    cwd: root,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const j = JSON.parse(status.trim());
  if (!j.APIUrl || !j.anonKey) {
    console.error('Missing APIUrl or anonKey. Is local Supabase running? Try: npm run db:start');
    process.exit(1);
  }
  const body = `VITE_SUPABASE_URL=${j.APIUrl}\nVITE_SUPABASE_ANON_KEY=${j.anonKey}\n`;
  writeFileSync(join(root, '.env.local'), body);
  console.log('Wrote .env.local for local Supabase.');
  console.log(`  ${j.APIUrl}`);
} catch (e) {
  console.error(e.stderr?.toString() || e.message);
  console.error('\nStart the stack first: npm run db:start');
  process.exit(1);
}
