declare const require: (id: string) => any;
declare const __dirname: string;
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');

function readAllFiles(dir: string): string {
  let out = '';
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out += readAllFiles(full);
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      out += fs.readFileSync(full, 'utf8') + '\n';
    }
  }
  return out;
}

describe('Supabase RLS & client secret audit', () => {
  it('enables RLS on all 8 user-facing tables', () => {
    const rlsSql = fs.readFileSync(
      path.join(ROOT, 'supabase/migrations/0002_rls_and_rpcs.sql'),
      'utf8',
    );
    const tables = [
      'couples',
      'profiles',
      'couple_invitations',
      'memories',
      'photos',
      'albums',
      'album_memories',
      'special_dates',
    ];
    for (const table of tables) {
      expect(rlsSql).toContain(`alter table public.${table} enable row level security;`);
    }
  });

  it('keeps memory-photos storage bucket private', () => {
    const storageSql = fs.readFileSync(
      path.join(ROOT, 'supabase/migrations/0003_storage_bucket.sql'),
      'utf8',
    );
    expect(storageSql).toContain("values ('memory-photos', 'memory-photos', false)");
  });

  it('never references service_role in client source code', () => {
    const srcCode = readAllFiles(path.join(ROOT, 'src'));
    const appCode = readAllFiles(path.join(ROOT, 'app'));
    expect(srcCode).not.toContain('service_role');
    expect(appCode).not.toContain('service_role');
  });
});
