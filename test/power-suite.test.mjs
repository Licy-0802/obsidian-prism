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

test('6. slash-filter detects body-portal Typeahead menu, ignores mention/model listboxes, filters tabs & translates descriptions only', () => {
  const { createSlashFilterModule } = require(path.join(ROOT, 'vendor', 'power-suite', 'slash-filter.js'));

  const makeEl = (tag, attrs = {}, text = '') => {
    const attrMap = new Map(Object.entries(attrs));
    const el = {
      tagName: tag.toUpperCase(),
      children: [],
      parentElement: null,
      style: {},
      isConnected: true,
      _text: text,
      _listeners: new Map(),
      get firstChild() { return this.children[0] || null; },
      get lastElementChild() { return this.children[this.children.length - 1] || null; },
      get textContent() { return this.children.length ? this.children.map((c) => c.textContent).join('') : this._text; },
      set textContent(v) { this.children = []; this._text = String(v); },
      getAttribute: (k) => (attrMap.has(k) ? attrMap.get(k) : null),
      setAttribute: (k, v) => attrMap.set(k, String(v)),
      removeAttribute: (k) => attrMap.delete(k),
      closest: (sel) => {
        for (let cur = el; cur; cur = cur.parentElement) {
          for (const part of sel.split(',')) {
            const p = part.trim();
            if (p.startsWith('.') && String(cur.className || '').split(/\s+/).includes(p.slice(1))) return cur;
            if (p.startsWith('#') && cur.id === p.slice(1)) return cur;
            const am = /^\[([^=\]]+)="([^"]+)"\]$/.exec(p);
            if (am && cur.getAttribute(am[1]) === am[2]) return cur;
          }
        }
        return null;
      },
      appendChild(child) { child.parentElement = this; this.children.push(child); return child; },
      append(...nodes) { for (const n of nodes) this.appendChild(n); },
      insertBefore(node, ref) {
        node.parentElement = this;
        const idx = ref ? this.children.indexOf(ref) : -1;
        if (idx === -1) this.children.push(node);
        else this.children.splice(idx, 0, node);
        return node;
      },
      removeChild(node) { const i = this.children.indexOf(node); if (i >= 0) this.children.splice(i, 1); },
      remove() { if (this.parentElement) this.parentElement.removeChild(this); },
      addEventListener(k, fn) { if (!this._listeners.has(k)) this._listeners.set(k, []); this._listeners.get(k).push(fn); },
      removeEventListener(k, fn) { const l = this._listeners.get(k); if (l) this._listeners.set(k, l.filter((x) => x !== fn)); },
      contains(target) { for (let cur = target; cur; cur = cur.parentElement) if (cur === this) return true; return false; },
      querySelectorAll(sel) {
        const res = [];
        const walk = (node) => {
          for (const c of node.children) {
            if (sel === '[role="option"]' && c.getAttribute('role') === 'option') res.push(c);
            else if (sel === '[role="option"][data-ag-ps-sf-hide="1"]' && c.getAttribute('role') === 'option' && c.getAttribute('data-ag-ps-sf-hide') === '1') res.push(c);
            else if (sel === 'span, div' && (c.tagName === 'SPAN' || c.tagName === 'DIV')) res.push(c);
            else if (sel === '.ag-prism-ps-sf-bar' && c.className === 'ag-prism-ps-sf-bar') res.push(c);
            walk(c);
          }
        };
        walk(this);
        return res;
      },
      querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    };
    el.className = attrs.class || '';
    el.id = attrs.id || '';
    return el;
  };

  const makeOpt = (name, desc, src) => {
    const opt = makeEl('div', { role: 'option' });
    opt.appendChild(makeEl('span', {}, name));
    opt.appendChild(makeEl('span', {}, desc));
    if (src) opt.appendChild(makeEl('span', {}, src));
    return opt;
  };

  const docListeners = new Map();
  const dict = {
    'Read, search, and send Gmail messages.': '\u8bfb\u5199\u3001\u641c\u7d22\u4e0e\u53d1\u9001 Gmail \u90ae\u4ef6\u3002',
    'Audit accessibility issues.': '\u5ba1\u8ba1\u7f51\u9875\u65e0\u969c\u788d\u95ee\u9898\u3002',
  };
  const win = {
    navigator: { language: 'zh-CN' },
    __agPrismHostI18n: { translateText: (s) => dict[s] || null },
  };
  const modelWrap = makeEl('div', { 'data-testid': 'model-selector-panel' });
  const modelLb = makeEl('div', { role: 'listbox' });
  modelLb.appendChild(makeOpt('Gemini Neon', 'Fast model', 'Google'));
  modelWrap.appendChild(modelLb);

  const mentionLb = makeEl('div', { role: 'listbox', 'aria-label': 'Typeahead menu' });
  mentionLb.appendChild(makeOpt('@src/index.ts', 'file path', 'workspace'));

  const slashLb = makeEl('div', { role: 'listbox', 'aria-label': 'Typeahead menu' });
  const listWrap = makeEl('div', { class: 'overflow-y-auto' });
  const oBuiltin = makeOpt('compact', 'Compact context window');
  const oPersonal = makeOpt('licy-doc', 'PPT 视觉风格库。存放所有可用的样式');
  const oGoogle = makeOpt('gmail', 'Read, search, and send Gmail messages.', 'Gmail');
  const oDev = makeOpt('a11y-debugging', 'Audit accessibility issues.', 'Chrome DevTools');
  listWrap.append(oBuiltin, oPersonal, oGoogle, oDev);
  slashLb.appendChild(listWrap);

  let activeLbs = [modelLb, mentionLb];
  const doc = {
    documentElement: makeEl('html', { lang: 'zh-CN' }),
    createDocumentFragment: () => { const f = makeEl('div'); f._isFrag = true; return f; },
    createElement: (tag) => makeEl(tag),
    querySelectorAll: (sel) => (sel === '[role="listbox"]' ? activeLbs : []),
    addEventListener: (k, fn) => { if (!docListeners.has(k)) docListeners.set(k, []); docListeners.get(k).push(fn); },
    removeEventListener: (k, fn) => { const l = docListeners.get(k); if (l) docListeners.set(k, l.filter((x) => x !== fn)); },
  };

  const patchFrag = (node) => {
    const prev = node.appendChild.bind(node);
    node.appendChild = (ch) => {
      if (ch?._isFrag) { for (const x of ch.children) prev(x); return ch; }
      return prev(ch);
    };
  };
  const origCreate = doc.createElement;
  doc.createElement = (tag) => { const el = origCreate(tag); patchFrag(el); return el; };

  const mod = createSlashFilterModule({ win, doc });
  mod.sync();
  assert.equal(modelLb.querySelector('.ag-prism-ps-sf-bar'), null);
  assert.equal(mentionLb.querySelector('.ag-prism-ps-sf-bar'), null);

  activeLbs = [modelLb, mentionLb, slashLb];
  mod.sync();
  const bar = slashLb.querySelector('.ag-prism-ps-sf-bar');
  assert.ok(bar, 'bar should mount on body-portal Typeahead menu');
  assert.equal(slashLb.children[0], bar, 'bar should be inserted before scrolling list wrapper');
  assert.equal(oPersonal.children[0].textContent, 'licy-doc');
  assert.equal(oPersonal.children[1].textContent, '挑选和整理网页 PPT 风格库');
  assert.equal(oGoogle.children[0].textContent, 'gmail');
  assert.equal(oGoogle.children[1].textContent, '\u8bfb\u5199\u3001\u641c\u7d22\u4e0e\u53d1\u9001 Gmail \u90ae\u4ef6\u3002');
  assert.equal(oGoogle.children[2].textContent, 'Gmail');
  assert.equal(oDev.children[1].textContent, '\u5ba1\u8ba1\u7f51\u9875\u65e0\u969c\u788d\u95ee\u9898\u3002');

  let prevented = false;
  for (const fn of docListeners.get('keydown') || []) {
    fn({ key: 'Tab', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, preventDefault: () => { prevented = true; }, stopImmediatePropagation: () => {} });
  }
  assert.equal(prevented, true);
  assert.equal(mod.getActiveGroup(), 'personal');
  assert.equal(oPersonal.getAttribute('data-ag-ps-sf-hide'), null);
  assert.equal(oGoogle.getAttribute('data-ag-ps-sf-hide'), '1');
  mod.destroy();
});

test('7. slash-filter updates React-owned Text nodes in-place without replacing node identity, preventing removeChild crashes', () => {
  const { createSlashFilterModule } = require(path.join(ROOT, 'vendor', 'power-suite', 'slash-filter.js'));

  const makeTextNode = (val) => ({ nodeType: 3, nodeValue: String(val), parentElement: null, get textContent() { return this.nodeValue; } });
  const makeEl = (tag, attrs = {}) => {
    const attrMap = new Map(Object.entries(attrs));
    const el = {
      tagName: tag.toUpperCase(),
      nodeType: 1,
      childNodes: [],
      children: [],
      parentElement: null,
      style: {},
      isConnected: true,
      get firstChild() { return this.childNodes[0] || null; },
      get lastElementChild() { return this.children[this.children.length - 1] || null; },
      get textContent() { return this.childNodes.map((c) => c.textContent).join(''); },
      set textContent(v) {
        const tn = makeTextNode(v);
        tn.parentElement = this;
        this.childNodes = [tn];
        this.children = [];
      },
      getAttribute: (k) => (attrMap.has(k) ? attrMap.get(k) : null),
      setAttribute: (k, v) => attrMap.set(k, String(v)),
      removeAttribute: (k) => attrMap.delete(k),
      closest: (sel) => {
        for (let cur = el; cur; cur = cur.parentElement) {
          for (const part of sel.split(',')) {
            const p = part.trim();
            const am = /^\[([^=\]]+)="([^"]+)"\]$/.exec(p);
            if (am && cur.getAttribute(am[1]) === am[2]) return cur;
          }
        }
        return null;
      },
      appendChild(child) {
        child.parentElement = this;
        this.childNodes.push(child);
        if (child.nodeType === 1) this.children.push(child);
        return child;
      },
      append(...nodes) { for (const n of nodes) this.appendChild(n); },
      insertBefore(node, ref) {
        node.parentElement = this;
        const idx = ref ? this.childNodes.indexOf(ref) : -1;
        if (idx === -1) this.childNodes.push(node); else this.childNodes.splice(idx, 0, node);
        if (node.nodeType === 1) {
          const ci = ref ? this.children.indexOf(ref) : -1;
          if (ci === -1) this.children.push(node); else this.children.splice(ci, 0, node);
        }
        return node;
      },
      removeChild(node) {
        const i = this.childNodes.indexOf(node);
        if (i === -1) throw new Error("NotFoundError: Failed to execute 'removeChild' on 'Node'");
        this.childNodes.splice(i, 1);
        if (node.nodeType === 1) this.children = this.children.filter((c) => c !== node);
        node.parentElement = null;
        return node;
      },
      remove() { if (this.parentElement) this.parentElement.removeChild(this); },
      addEventListener() {},
      removeEventListener() {},
      contains(target) { for (let cur = target; cur; cur = cur.parentElement) if (cur === this) return true; return false; },
      querySelectorAll(sel) {
        const res = [];
        const walk = (node) => {
          for (const c of node.children) {
            if (sel === '[role="option"]' && c.getAttribute('role') === 'option') res.push(c);
            else if (sel === '[role="option"][data-ag-ps-sf-hide="1"]' && c.getAttribute('role') === 'option' && c.getAttribute('data-ag-ps-sf-hide') === '1') res.push(c);
            else if (sel === 'span, div' && (c.tagName === 'SPAN' || c.tagName === 'DIV')) res.push(c);
            else if (sel === '.ag-prism-ps-sf-bar[data-ag-ps-owned]' && c.className === 'ag-prism-ps-sf-bar' && c.getAttribute('data-ag-ps-owned') === '1') res.push(c);
            else if (sel === '.ag-prism-ps-sf-bar' && c.className === 'ag-prism-ps-sf-bar') res.push(c);
            walk(c);
          }
        };
        walk(this);
        return res;
      },
      querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    };
    el.className = attrs.class || '';
    return el;
  };

  const makeOptWithTextNodes = (name, desc, extraText, src) => {
    const opt = makeEl('div', { role: 'option' });
    const nameEl = makeEl('span');
    nameEl.appendChild(makeTextNode(name));
    const descEl = makeEl('span');
    const origNode = makeTextNode(desc);
    const tailNode = extraText ? makeTextNode(extraText) : null;
    descEl.appendChild(origNode);
    if (tailNode) descEl.appendChild(tailNode);
    opt.append(nameEl, descEl);
    if (src) {
      const sEl = makeEl('span');
      sEl.appendChild(makeTextNode(src));
      opt.appendChild(sEl);
    }
    return { opt, descEl, origNode, tailNode };
  };

  const dict = {
    'Read, search, and send Gmail messages.': '读写、搜索与发送 Gmail 邮件。',
    'Audit accessibility issues.': '审计网页无障碍问题。',
  };
  const win = { navigator: { language: 'zh-CN' }, __agPrismHostI18n: { translateText: (s) => dict[s] || null } };
  const slashLb = makeEl('div', { role: 'listbox', 'aria-label': 'Typeahead menu' });
  const listWrap = makeEl('div', { class: 'overflow-y-auto' });
  const oGmail = makeOptWithTextNodes('gmail', 'Read, search, and send ', 'Gmail messages.', 'Gmail');
  const oPersonal = makeOptWithTextNodes('licy-doc', 'PPT 视觉风格库。存放所有可用的样式');
  listWrap.append(oGmail.opt, oPersonal.opt);
  slashLb.appendChild(listWrap);

  const doc = {
    documentElement: makeEl('html', { lang: 'zh-CN' }),
    createDocumentFragment: () => { const f = makeEl('div'); f._isFrag = true; return f; },
    createElement: (tag) => {
      const el = makeEl(tag);
      const prev = el.appendChild.bind(el);
      el.appendChild = (ch) => { if (ch?._isFrag) { for (const x of ch.children) prev(x); return ch; } return prev(ch); };
      return el;
    },
    querySelectorAll: (sel) => (sel === '[role="listbox"]' ? [slashLb] : []),
    addEventListener() {},
    removeEventListener() {},
  };

  const mod = createSlashFilterModule({ win, doc });
  mod.sync();
  assert.equal(oGmail.descEl.childNodes[0], oGmail.origNode, 'must preserve original React Text node reference');
  assert.equal(oGmail.descEl.childNodes[1], oGmail.tailNode, 'must preserve trailing React Text node reference');
  assert.equal(oGmail.descEl.textContent, '读写、搜索与发送 Gmail 邮件。');
  assert.equal(oGmail.tailNode.nodeValue, '');
  assert.equal(oPersonal.descEl.childNodes[0], oPersonal.origNode, 'must preserve personal skill Text node reference');
  assert.equal(oPersonal.descEl.textContent, '挑选和整理网页 PPT 风格库');

  // React reuses the same option DOM and updates textContent in place.
  oGmail.origNode.nodeValue = 'Audit accessibility issues.';
  mod.sync();
  assert.equal(oGmail.descEl.textContent, '审计网页无障碍问题。');

  // React commitDeletion removes original Text nodes without NotFoundError.
  assert.doesNotThrow(() => oGmail.descEl.removeChild(oGmail.origNode));
  assert.doesNotThrow(() => oGmail.descEl.removeChild(oGmail.tailNode));
  assert.doesNotThrow(() => oPersonal.descEl.removeChild(oPersonal.origNode));
  mod.destroy();
  assert.equal(slashLb.querySelector('.ag-prism-ps-sf-bar'), null);
});

test('8. composer mount cleans up stale .ag-ps-orb-host nodes to prevent duplicate orbs on remount', () => {
  const { create } = require(path.join(ROOT, 'vendor', 'power-suite', 'composer.js'));
  const makeEl = (cls = '') => {
    const el = {
      className: cls,
      children: [],
      parentElement: null,
      isConnected: true,
      style: {},
      setAttribute() {},
      getAttribute: () => null,
      removeAttribute() {},
      addEventListener() {},
      removeEventListener() {},
      appendChild(c) { c.parentElement = this; this.children.push(c); return c; },
      remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter((x) => x !== this); this.parentElement = null; },
      closest: () => null,
      querySelectorAll(sel) { return sel === '.ag-ps-orb-host' ? this.children.filter((c) => c.className === 'ag-ps-orb-host') : []; },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 32, height: 32 }),
      checkVisibility: () => true,
    };
    return el;
  };
  const slot = makeEl('ag-br-orb-slot');
  const stale1 = makeEl('ag-ps-orb-host');
  const stale2 = makeEl('ag-ps-orb-host');
  slot.appendChild(stale1);
  slot.appendChild(stale2);
  let destroyedCount = 0;
  const origEng = globalThis.__agPrismPowerSuiteOrbEngine;
  globalThis.__agPrismPowerSuiteOrbEngine = { create: () => ({ setPointer() {}, setPaused() {}, setReducedMotion() {}, setState() {}, destroy() { destroyedCount++; }, snapshot: () => ({ state: 'idle' }) }) };
  const win = {
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {},
    removeEventListener() {},
  };
  const doc = {
    hidden: false,
    documentElement: {
      getAttribute: (k) => (k === 'data-ag-theme-id' ? 'borealis' : k === 'data-ag-br-view' ? 'workspace' : null),
      matches: (s) => s === 'html[data-ag-theme-id="borealis"][data-ag-br-view="workspace"]',
    },
    head: makeEl('head'),
    body: makeEl('body'),
    createElement: () => makeEl(),
    getElementById: () => null,
    querySelectorAll: (sel) => (sel.includes('.ag-br-orb-slot') ? [slot] : []),
    querySelector: () => null,
    addEventListener() {},
    removeEventListener() {},
  };
  try {
    const ctrl = create(win, doc);
    ctrl.sync();
    assert.equal(slot.children.length, 1, 'stale hosts must be removed before mounting');
    ctrl.destroy();
    assert.equal(slot.children.length, 0);
    assert.equal(destroyedCount, 1);
  } finally {
    if (origEng === undefined) delete globalThis.__agPrismPowerSuiteOrbEngine;
    else globalThis.__agPrismPowerSuiteOrbEngine = origEng;
  }
});
