import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../../scripts/migrate-vaults.mjs', import.meta.url));
const exported = { settings: { clip: { vaults: [{ id: 'new', name: 'New', path: '/tmp/new' }] } } };

function migrate(t, payload, existing = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'migrate-vaults-'));
  t.after(() => rmSync(dir, { recursive: true }));
  for (const [name, content] of Object.entries(existing)) writeFileSync(join(dir, name), content);
  const input = join(dir, 'export.txt');
  writeFileSync(input, JSON.stringify(payload));

  const { status } = spawnSync(process.execPath, [script, input], {
    env: { ...process.env, ASSISTANT_SETTINGS_DIR: dir },
  });
  const files = readdirSync(dir).filter((f) => f !== 'export.txt').sort();
  return { status, files, read: (name) => readFileSync(join(dir, name), 'utf8') };
}

test('keeps a copy of the vault list it replaces', (t) => {
  const result = migrate(t, exported, { 'vaults.json': '{"vaults":["old"]}' });
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.read('vaults.json')).vaults[0].id, 'new');

  const [backup] = result.files.filter((f) => f.startsWith('vaults.backup-'));
  assert.equal(result.read(backup), '{"vaults":["old"]}');
});

test('leaves the clipper preferences alone', (t) => {
  const prefs = '{"globalShortcutsEnabled":false,"showFloatingToolbar":false}';
  assert.equal(migrate(t, exported, { 'clipper.json': prefs }).read('clipper.json'), prefs);
  assert.deepEqual(migrate(t, exported).files, ['vaults.json']);
});

test('refuses an export without vaults', (t) => {
  const result = migrate(t, { settings: {} }, { 'vaults.json': 'old' });
  assert.equal(result.status, 1);
  assert.equal(result.read('vaults.json'), 'old');
});
