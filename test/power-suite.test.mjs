// Ch32 powerSuite tests: channel gating, Git context/safe switching, full-text history search, Google Drive sync, and CSS invariants
'use strict';

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cdp = require(path.join(ROOT, 'cdp.js'));

test('1. Ch32 powerSuite gating, compilation, budget, and teardown expression', () => {
  const offCfg = {
    ...cdp.DEFAULT_CONFIG,
    longPasteToAttachment: 'off',
    gitBranchPill: 'off',
    historyFulltextSearch: 'off',
    mcpAutoCollapse: 'off',
    gdriveConfigSync: 'off',
  };
  assert.equal(cdp.shouldEnablePowerSuite(offCfg), false);
  assert.equal(cdp.buildPowerSuiteChannel(offCfg, { noDiskCache: true }), '');

  const onCfg = { ...cdp.DEFAULT_CONFIG, gitBranchPill: 'on' };
  assert.equal(cdp.shouldEnablePowerSuite(onCfg), true);
  const expr = cdp.buildPowerSuiteChannel(onCfg, { noDiskCache: true });
  assert.ok(expr.length > 1000);
  assert.doesNotThrow(() => new vm.Script(expr));
  assert.doesNotThrow(() => new vm.Script(cdp.POWER_SUITE_REMOVE_EXPRESSION));

  const row = cdp.getChannelBudgetReport(onCfg, { noDiskCache: true }).channels.find((c) => c.id === 'powerSuite');
  assert.equal(row.enabled, true);
  assert.ok(row.bytes > 0 && row.bytes <= row.budgetBytes, `Ch32 bytes ${row.bytes} > ${row.budgetBytes}`);
});

test('2. git-context inspects repo, lists branches, blocks unsafe names and dirty switches', async (t) => {
  const { inspectWorkspaceGit, listWorkspaceBranches, switchWorkspaceBranch, isSafeBranchName } = await import('../src/daemon/git-context.mjs');
  assert.equal(isSafeBranchName('feat/test-1'), true);
  assert.equal(isSafeBranchName('-bad'), false);
  assert.equal(isSafeBranchName('a..b'), false);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'op-git-ctx-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  execFileSync('git', ['init', '-b', 'main'], { cwd: dir });
  execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
  fs.writeFileSync(path.join(dir, 'a.txt'), 'hello\n');
  execFileSync('git', ['add', '.'], { cwd: dir });
  execFileSync('git', ['commit', '-m', 'init'], { cwd: dir });
  execFileSync('git', ['branch', 'feat/demo'], { cwd: dir });

  const info = await inspectWorkspaceGit(dir, { force: true });
  assert.equal(info.isGit, true);
  assert.equal(info.branch, 'main');
  assert.equal(info.dirty, false);

  const br = await listWorkspaceBranches(dir);
  assert.equal(br.ok, true);
  assert.equal(br.branches.length, 2);

  // Clean switch succeeds
  const swOk = await switchWorkspaceBranch(dir, 'feat/demo');
  assert.equal(swOk.ok, true);
  assert.equal(swOk.branch, 'feat/demo');

  // Dirty switch is safely blocked
  fs.writeFileSync(path.join(dir, 'a.txt'), 'modified\n');
  const swDirty = await switchWorkspaceBranch(dir, 'main');
  assert.equal(swDirty.ok, false);
  assert.equal(swDirty.error, 'working_tree_dirty');

  // Worktree create, list, duplicate-branch guard, and safe remove
  const { createWorkspaceWorktree, removeWorkspaceWorktree } = await import('../src/daemon/git-context.mjs');
  const wtBase = `${dir}-worktrees`;
  t.after(() => fs.rmSync(wtBase, { recursive: true, force: true }));
  const wtAdd = await createWorkspaceWorktree(dir, 'main');
  assert.equal(wtAdd.ok, true);
  assert.equal(wtAdd.branch, 'main');
  assert.equal(fs.existsSync(wtAdd.path), true);

  const brWithWt = await listWorkspaceBranches(dir);
  assert.equal(brWithWt.worktrees.length, 2);
  const wtClash = await createWorkspaceWorktree(dir, 'main');
  assert.equal(wtClash.ok, false);
  assert.equal(wtClash.error, 'branch_checked_out_in_other_worktree');

  const rmMain = await removeWorkspaceWorktree(dir, dir);
  assert.equal(rmMain.ok, false);
  assert.equal(rmMain.error, 'cannot_remove_main_worktree');

  const rmOk = await removeWorkspaceWorktree(dir, wtAdd.path);
  assert.equal(rmOk.ok, true);
});

test('3. history-search indexes text, code blocks, and shell commands from transcript.jsonl', async (t) => {
  const { searchHistoryTranscripts } = await import('../src/daemon/history-search.mjs');
  const appDir = fs.mkdtempSync(path.join(os.tmpdir(), 'op-hist-'));
  t.after(() => fs.rmSync(appDir, { recursive: true, force: true }));

  const logDir = path.join(appDir, 'brain', 'conv-123', '.system_generated', 'logs');
  fs.mkdirSync(logDir, { recursive: true });
  const lines = [
    JSON.stringify({ role: 'user', stepIndex: 0, text: 'Please optimize Borealis ceramic button spacing' }),
    JSON.stringify({ role: 'assistant', stepIndex: 1, text: 'Here is the fix:\n```js\nconst uniqueAlphaToken = 42;\n```' }),
    JSON.stringify({ role: 'assistant', stepIndex: 2, toolCalls: [{ args: { CommandLine: 'npm run test:gates -- --filter=ch32' } }] }),
  ];
  fs.writeFileSync(path.join(logDir, 'transcript.jsonl'), lines.join('\n') + '\n');

  const rText = searchHistoryTranscripts({ query: 'Borealis', scope: 'text', appDataDir: appDir });
  assert.equal(rText.results.length, 1);
  assert.equal(rText.results[0].conversationId, 'conv-123');

  const rCode = searchHistoryTranscripts({ query: 'uniqueAlphaToken', scope: 'code', appDataDir: appDir });
  assert.equal(rCode.results.length, 1);
  assert.equal(rCode.results[0].kind, 'code');

  const rCmd = searchHistoryTranscripts({ query: 'test:gates', scope: 'command', appDataDir: appDir });
  assert.equal(rCmd.results.length, 1);
  assert.equal(rCmd.results[0].kind, 'command');
});

test('4. gdrive-sync supports full push/pull with automatic pre-sync backup and optional secret stripping', async (t) => {
  const { pushToGdriveSync, pullFromGdriveSync, getGdriveSyncStatus } = await import('../src/daemon/gdrive-sync.mjs');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'op-gdrive-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const configDir = path.join(tmp, 'cfg');
  const pluginDir = path.join(configDir, 'plugins', 'obsidian-prism');
  const syncDir = path.join(tmp, 'drive', 'sync');
  fs.mkdirSync(pluginDir, { recursive: true });
  fs.writeFileSync(path.join(pluginDir, 'config.json'), JSON.stringify({ themeId: 'borealis', apiKey: 'sk-secret-123' }));
  fs.writeFileSync(path.join(configDir, 'obsidian-prism-bookmarks.json'), JSON.stringify({ bookmarks: [{ id: 'b1' }] }));

  // Full sync (includes everything)
  const fullRes = pushToGdriveSync({ configDir, pluginDir, syncDir, excludeSecrets: false });
  assert.equal(fullRes.ok, true);
  assert.equal(fullRes.files.length, 2);
  assert.equal(JSON.parse(fs.readFileSync(path.join(syncDir, 'config.json'), 'utf8')).apiKey, 'sk-secret-123');

  // Exclude secrets sync
  const cleanRes = pushToGdriveSync({ configDir, pluginDir, syncDir, excludeSecrets: true });
  assert.equal(cleanRes.ok, true);
  assert.equal(JSON.parse(fs.readFileSync(path.join(syncDir, 'config.json'), 'utf8')).apiKey, undefined);

  const st = getGdriveSyncStatus({ syncDir });
  assert.equal(st.hasSnapshot, true);
  assert.equal(st.excludeSecrets, true);

  // Modify local config then pull -> restored + .pre-sync backup created
  fs.writeFileSync(path.join(pluginDir, 'config.json'), JSON.stringify({ themeId: 'classic' }));
  const pullRes = pullFromGdriveSync({ configDir, pluginDir, syncDir });
  assert.equal(pullRes.ok, true);
  assert.equal(JSON.parse(fs.readFileSync(path.join(pluginDir, 'config.json'), 'utf8')).themeId, 'borealis');
  assert.ok(fs.readdirSync(pluginDir).some((f) => f.includes('.pre-sync-')));
});

test('5. power-styles CSS invariants: pure ASCII and zero :has()', () => {
  const styles = require(path.join(ROOT, 'vendor', 'power-suite', 'power-styles.js'));
  assert.equal(styles.CSS.includes(':has('), false);
  assert.equal(/[^\x00-\x7F]/.test(styles.CSS), false);
});
