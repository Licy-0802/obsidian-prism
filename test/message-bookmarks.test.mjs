// Ch31 messageBookmarks domain tests: gating, atomic store, RPC & toggle-off safety, and frontend controller lifecycle
'use strict';

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cdp = require(path.join(ROOT, 'cdp.js'));

test('1. Ch31 messageBookmarks channel gating, compilation, budget, and teardown expression', () => {
  const offCfg = { ...cdp.DEFAULT_CONFIG, messageBookmarks: 'off' };
  assert.equal(cdp.shouldEnableMessageBookmarks(offCfg), false);
  assert.equal(cdp.buildMessageBookmarksChannel(offCfg, { noDiskCache: true }), '');
  const offRow = cdp.getChannelBudgetReport(offCfg, { noDiskCache: true }).channels.find((c) => c.id === 'messageBookmarks');
  assert.equal(offRow.enabled, false);
  assert.equal(offRow.bytes, 0);

  const onCfg = { ...cdp.DEFAULT_CONFIG, messageBookmarks: 'on' };
  assert.equal(cdp.shouldEnableMessageBookmarks(onCfg), true);
  const expr = cdp.buildMessageBookmarksChannel(onCfg, { noDiskCache: true });
  assert.ok(expr.length > 1000, 'enabled Ch31 bundle must be non-empty');
  assert.doesNotThrow(() => new vm.Script(expr), 'Ch31 expression must compile cleanly');
  assert.doesNotThrow(() => new vm.Script(cdp.MESSAGE_BOOKMARKS_REMOVE_EXPRESSION), 'Ch31 remove expression must compile cleanly');

  const onRow = cdp.getChannelBudgetReport(onCfg, { noDiskCache: true }).channels.find((c) => c.id === 'messageBookmarks');
  assert.equal(onRow.enabled, true);
  assert.ok(onRow.bytes > 0 && onRow.bytes <= onRow.budgetBytes, `Ch31 bytes ${onRow.bytes} must stay within budget ${onRow.budgetBytes}`);
});

test('2. BookmarksStore atomic persistence, dedup, update, remove, and MD/JSON export', async (t) => {
  const { BookmarksStore } = await import('../src/daemon/bookmarks-store.mjs');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'op-bm-store-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));
  const filePath = path.join(tmpDir, 'bookmarks.json');

  const store = new BookmarksStore({ filePath });
  const r1 = store.upsert({
    conversationId: 'conv-alpha',
    conversationTitle: 'Alpha Chat',
    projectId: 'proj-1',
    projectName: 'Obsidian Prism',
    role: 'assistant',
    kind: 'message',
    stepIndex: 4,
    turnIndex: 2,
    excerpt: 'Use atomic temp write + rename for bookmark persistence.',
    color: 'blue',
  });
  assert.ok(r1.bookmark && r1.bookmark.id);
  assert.equal(r1.bookmark.color, 'blue');
  assert.equal(r1.bookmark.projectName, 'Obsidian Prism');

  // Same anchor upserts without creating duplicate
  const r2 = store.upsert({
    conversationId: 'conv-alpha',
    conversationTitle: 'Alpha Chat',
    projectId: 'proj-1',
    projectName: 'Obsidian Prism',
    role: 'assistant',
    kind: 'message',
    stepIndex: 4,
    turnIndex: 2,
    excerpt: 'Use atomic temp write + rename for bookmark persistence.',
    title: 'Atomic Persistence Tip',
    note: 'Important for crash safety',
    color: 'green',
  });
  assert.equal(r2.bookmark.id, r1.bookmark.id);
  assert.equal(store.list().length, 1);

  // Selection bookmark on same message coexists cleanly
  const r3 = store.upsert({
    conversationId: 'conv-alpha',
    conversationTitle: 'Alpha Chat',
    projectId: 'proj-1',
    projectName: 'Obsidian Prism',
    role: 'assistant',
    kind: 'selection',
    stepIndex: 4,
    quoteText: 'atomic temp write + rename',
    color: 'purple',
  });
  assert.notEqual(r3.bookmark.id, r1.bookmark.id);
  assert.equal(store.list().length, 2);

  // Update title, note, and color
  const upd = store.update(r3.bookmark.id, { title: 'Selected Phrase', note: 'Quote note', color: 'rose' });
  assert.equal(upd.bookmark.title, 'Selected Phrase');
  assert.equal(upd.bookmark.note, 'Quote note');
  assert.equal(upd.bookmark.color, 'rose');

  // Restart persistence: fresh instance reads same data from disk
  const reloaded = new BookmarksStore({ filePath });
  assert.equal(reloaded.list().length, 2);
  assert.equal(reloaded.list().find((b) => b.id === r3.bookmark.id)?.note, 'Quote note');

  // Export Markdown & JSON
  const md = reloaded.exportMarkdown();
  assert.ok(md.includes('Obsidian Prism'));
  assert.ok(md.includes('Selected Phrase'));
  const jsonObj = reloaded.exportJson();
  assert.equal(jsonObj.bookmarks.length, 2);

  // Remove
  const rem = reloaded.remove(r1.bookmark.id);
  assert.equal(rem.removed, true);
  assert.equal(reloaded.list().length, 1);
});

test('3. handleBookmarksBinding RPC broadcasts updates and preserves disk file when toggled off', async (t) => {
  const { BookmarksStore } = await import('../src/daemon/bookmarks-store.mjs');
  const { handleBookmarksBinding } = await import('../src/daemon/bookmarks-rpc.mjs');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'op-bm-rpc-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));
  const filePath = path.join(tmpDir, 'bookmarks.json');
  const store = new BookmarksStore({ filePath });

  let enabled = true;
  const evals = [];
  const entry = { session: { id: 'main' }, sidebarDocument: 1 };
  const otherEntry = { session: { id: 'peer' }, sidebarDocument: 1 };
  const rpc = {
    getCdp: () => ({
      readConfig: () => ({ messageBookmarks: enabled ? 'on' : 'off' }),
      shouldEnableMessageBookmarks: (cfg) => cfg.messageBookmarks !== 'off',
    }),
    channelOrchestrator: {
      services: { _messageBookmarksStopped: false },
      getBookmarksStore: () => (enabled ? store : null),
      ensureBookmarksStore: () => (enabled ? store : null),
    },
    sessionRegistry: { sessions: new Map([['main', entry], ['peer', otherEntry]]) },
  };
  const helpers = {
    isTrustedHostContext: () => true,
    resolveTrustedBroadcastContextId: () => ({ ok: true, contextId: 2 }),
    sendFireAndForgetEval: async (session, expr) => { evals.push({ sid: session.id, expr }); },
  };

  await handleBookmarksBinding(rpc, entry, JSON.stringify({
    id: 1,
    action: 'upsert',
    payload: { conversationId: 'c1', role: 'user', excerpt: 'Hello bookmark', color: 'amber' },
  }), 1, helpers);

  assert.ok(evals.some((e) => e.sid === 'main' && e.expr.includes('__agPrismBookmarksResolve(1,') && e.expr.includes('"ok":true')));
  assert.ok(evals.some((e) => e.sid === 'peer' && e.expr.includes('applyHostBookmarks')), 'upsert must broadcast updated list to peer targets');
  assert.equal(fs.existsSync(filePath), true);

  // Export RPC
  await handleBookmarksBinding(rpc, entry, JSON.stringify({ id: 2, action: 'export-md', payload: {} }), 1, helpers);
  assert.ok(evals.some((e) => e.sid === 'main' && e.expr.includes('__agPrismBookmarksResolve(2,') && e.expr.includes('Hello bookmark')));

  // Toggle off: RPC is rejected, and disk file is NOT deleted
  enabled = false;
  const beforeCount = evals.length;
  const disabledRes = await handleBookmarksBinding(rpc, entry, JSON.stringify({ id: 3, action: 'list', payload: {} }), 1, helpers);
  assert.equal(disabledRes.ok, false);
  assert.equal(disabledRes.error, 'message_bookmarks_disabled');
  assert.equal(evals.length, beforeCount + 1);
  assert.equal(fs.existsSync(filePath), true, 'toggling off must never delete persisted bookmarks file');
  assert.equal(new BookmarksStore({ filePath }).list().length, 1);
});

test('4. Styles CSS invariants: pure ASCII and zero :has() selectors', () => {
  const styles = require(path.join(ROOT, 'vendor', 'message-bookmarks', 'bookmarks-styles.js'));
  assert.equal(styles.CSS.includes(':has('), false, 'Ch31 CSS must contain zero :has() selectors');
  assert.equal(/[^\x00-\x7F]/.test(styles.CSS), false, 'Ch31 CSS must be 100% pure ASCII');
  assert.equal(styles.COLORS.length, 5);
});
