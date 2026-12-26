import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = (file) => fs.readFileSync(new URL('../vendor/' + file, import.meta.url), 'utf8');

const GALLERY_53 = [
  'idle', 'listening', 'thinking', 'streaming', 'searching', 'reading', 'working', 'coding',
  'running', 'computing', 'controlling', 'waiting', 'blocked', 'finished', 'failed', 'sleeping', 'waking',
  'happy', 'excited', 'laughing', 'proud', 'curious', 'playful', 'shy', 'surprised',
  'suspicious', 'angry', 'confused', 'sad', 'drowsy', 'bored', 'scared', 'celebrate', 'approving',
  'orbit', 'radar', 'progress', 'spawning', 'loading', 'dictating', 'sending', 'receiving',
  'uploading', 'writing', 'alerting', 'bouncing', 'powering-down',
  'humming', 'notifying', 'dragging',
  'logo', 'showcase', 'turntable',
];

function createMiniDom() {
  class MiniNode {
    constructor(tag, doc) {
      this.nodeType = 1;
      this.tagName = tag;
      this.ownerDocument = doc;
      this.attrs = new Map();
      this.children = [];
      this.parentNode = null;
      this.textContent = '';
      this.className = '';
      this.hidden = false;
      this.style = { setProperty() {}, removeProperty() {} };
      this._listeners = new Map();
      this._matches = () => false;
      this._closest = () => null;
      this._querySelector = () => null;
      this._querySelectorAll = () => [];
      this.getBoundingClientRect = () => ({ left: 86, top: 86, width: 38, height: 34 });
    }
    get isConnected() { return Boolean(this._connected); }
    set isConnected(v) { this._connected = v; }
    setAttribute(k, v) { this.attrs.set(k, String(v)); }
    getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
    hasAttribute(k) { return this.attrs.has(k); }
    removeAttribute(k) { this.attrs.delete(k); }
    contains(n) {
      if (n === this) return true;
      for (const c of this.children) if (c.contains?.(n)) return true;
      return false;
    }
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      child._connected = true;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const i = this.children.indexOf(child);
      if (i >= 0) this.children.splice(i, 1);
      child.parentNode = null;
      child._connected = false;
      return child;
    }
    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
      this._connected = false;
    }
    matches(sel) { return this._matches(sel); }
    closest(sel) { return this._closest(sel); }
    querySelector(sel) { return this._querySelector(sel); }
    querySelectorAll(sel) { return this._querySelectorAll(sel); }
    addEventListener(k, fn) {
      if (!this._listeners.has(k)) this._listeners.set(k, new Set());
      this._listeners.get(k).add(fn);
    }
    removeEventListener(k, fn) { this._listeners.get(k)?.delete(fn); }
    dispatchEvent(ev) {
      const set = this._listeners.get(ev.type);
      if (set) for (const fn of [...set]) fn(ev);
      return true;
    }
    collectIds(out = []) {
      if (this.attrs.has('id')) out.push(this.attrs.get('id'));
      for (const c of this.children) c.collectIds(out);
      return out;
    }
    collectAttr(key, out = []) {
      if (this.attrs.has(key)) out.push(this.attrs.get(key));
      for (const c of this.children) c.collectAttr(key, out);
      return out;
    }
  }
  const docListeners = new Map();
  const doc = {
    hidden: false,
    activeElement: null,
    documentElement: new MiniNode('html', null),
    head: null,
    createElement(tag) { return new MiniNode(tag, doc); },
    createElementNS(_ns, tag) { return new MiniNode(tag, doc); },
    addEventListener(k, fn) {
      if (!docListeners.has(k)) docListeners.set(k, new Set());
      docListeners.get(k).add(fn);
    },
    removeEventListener(k, fn) { docListeners.get(k)?.delete(fn); },
    dispatchEvent(ev) {
      const set = docListeners.get(ev.type);
      if (set) for (const fn of [...set]) fn(ev);
      return true;
    },
    listenerCount() {
      let total = 0;
      for (const s of docListeners.values()) total += s.size;
      return total;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    hasFocus: () => true,
  };
  doc.head = new MiniNode('head', doc);
  doc.documentElement.ownerDocument = doc;
  return { doc, MiniNode };
}

function createFakeWin(doc) {
  const listeners = new Map();
  const rafs = new Map();
  const timers = new Map();
  let rafSeq = 0;
  let timerSeq = 0;
  let fakeNow = 10000;
  const media = new EventTarget();
  media.matches = false;
  const mos = [];
  const win = {
    document: doc,
    Date: { now: () => fakeNow },
    advanceNow(ms) { fakeNow += ms; },
    matchMedia: () => media,
    getComputedStyle: () => ({ backgroundColor: 'rgba(0, 0, 0, 0)' }),
    queueMicrotask: (fn) => fn(),
    addEventListener(k, fn) {
      if (!listeners.has(k)) listeners.set(k, new Set());
      listeners.get(k).add(fn);
    },
    removeEventListener(k, fn) { listeners.get(k)?.delete(fn); },
    dispatchEvent(ev) {
      const set = listeners.get(ev.type);
      if (set) for (const fn of [...set]) fn(ev);
      return true;
    },
    requestAnimationFrame(fn) { const id = ++rafSeq; rafs.set(id, fn); return id; },
    cancelAnimationFrame(id) { rafs.delete(id); },
    setTimeout(fn, ms) { const id = ++timerSeq; timers.set(id, { fn, ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    MutationObserver: class {
      constructor(cb) { this.cb = cb; this.disconnected = false; mos.push(this); }
      observe() {}
      disconnect() { this.disconnected = true; }
      trigger(muts = []) { if (!this.disconnected) this.cb(muts); }
    },
    _media: media,
    _rafs: rafs,
    _timers: timers,
    _mos: mos,
    listenerCount() {
      let total = 0;
      for (const s of listeners.values()) total += s.size;
      return total;
    },
    activeMoCount() { return mos.filter((m) => !m.disconnected).length; },
    flushRaf(now = 16) {
      const list = [...rafs.entries()];
      rafs.clear();
      for (const [, fn] of list) fn(now);
    },
    flushTimersByMs(ms) {
      for (const [id, entry] of [...timers.entries()]) {
        if (entry.ms === ms) { timers.delete(id); entry.fn(); }
      }
    },
  };
  return win;
}

test('orb-engine renders all 54 states (53 gallery + ready) cleanly with unique defs IDs and zero NaN', () => {
  const { doc } = createMiniDom();
  const win = createFakeWin(doc);
  const ctx = { window: win };
  ctx.globalThis = ctx;
  vm.runInNewContext(source('power-suite/orb-states.js'), ctx);
  vm.runInNewContext(source('power-suite/orb-engine.js'), ctx);
  const api = ctx.__agPrismPowerSuiteOrbEngine;
  assert.equal(api.STATES.length, 54);
  for (const id of GALLERY_53) assert.ok(api.STATES.includes(id), `Missing gallery state: ${id}`);
  assert.ok(api.STATES.includes('ready'));

  const hostA = doc.createElement('span');
  const hostB = doc.createElement('span');
  const orbA = api.create(hostA, win, doc, { size: 48, compact: true, state: 'idle' });
  const orbB = api.create(hostB, win, doc, { size: 48, compact: true, state: 'thinking' });

  const idsA = orbA.svg.collectIds();
  const idsB = orbB.svg.collectIds();
  assert.equal(idsA.length, 6);
  assert.equal(idsB.length, 6);
  assert.equal(idsA.filter((id) => idsB.includes(id)).length, 0);

  for (const st of api.STATES) {
    orbA.setState(st, { restart: true }).step(0.32);
    assert.equal(orbA.snapshot().state, st);
    assert.equal(orbA.snapshot().compact, true);
    for (const d of orbA.svg.collectAttr('d')) assert.ok(!/NaN|Infinity/.test(d), `bad d in ${st}: ${d}`);
    for (const tr of orbA.svg.collectAttr('transform')) assert.ok(!/NaN|Infinity/.test(tr), `bad transform in ${st}: ${tr}`);
  }

  orbA.setState('progress', { restart: true }).setProgress(0.62).step(0.1);
  assert.equal(orbA.snapshot().progress, 0.62);
  orbA.poke();
  orbA.setReducedMotion(true);
  assert.equal(orbA.snapshot().particles, 0);
  orbA.setPaused(true);
  orbA.destroy();
  orbA.destroy();
  orbB.destroy();
  assert.equal(api._activeCount(), 0);
  assert.equal(hostA.children.length, 0);
  assert.equal(win._rafs.size, 0);
});

test('composer wires all 54 states, real Antigravity DOM sensors, scopeMo, pools, and 0-leak hot swaps', () => {
  const { doc, MiniNode } = createMiniDom();
  const win = createFakeWin(doc);
  const ctx = { window: win };
  ctx.globalThis = ctx;
  vm.runInNewContext(source('power-suite/orb-states.js'), ctx);
  vm.runInNewContext(source('power-suite/orb-engine.js'), ctx);
  vm.runInNewContext(source('power-suite/orb-sensors.js'), ctx);
  vm.runInNewContext(source('power-suite/composer.js'), ctx);

  let inWorkspace = true;
  let reducedHtml = false;
  doc.documentElement._matches = (sel) => {
    if (sel.includes('data-ag-borealis-motion')) return reducedHtml;
    return inWorkspace && sel.includes('data-ag-theme-id="borealis"');
  };

  let thinkNode = null, toolRows = [], respNodes = [], waitCardNode = null, blockedNodes = [], busyNodes = [];
  let browserHoleOpen = false;
  let voiceTransNode = null, voiceRecNode = null, spinnerNode = null, uploadNode = null;
  let attNodes = [], modelText = 'Gemini Neon Medium';
  let modelMenuOpen = false, permMenuOpen = false, slashOpen = false, gitPopOpen = false, hsOpen = false, settingsOpen = false;
  let pulseExpanded = false, pulseWarn = '0', pulseIsCtx = false, pulseText = '5h 88%';
  let enhancerBusy = false, focusCalls = 0;

  const scope = new MiniNode('section', doc);
  scope._querySelector = (sel) => {
    if (sel.includes('inline-permission-card')) return waitCardNode;
    if (sel.includes('ag-br-thinking-live')) return thinkNode;
    return null;
  };
  scope._querySelectorAll = (sel) => {
    if (sel.includes('tool-group-collapsible') || sel.includes('tool-call-row')) return toolRows;
    if (sel.includes('planner-response-text')) return respNodes;
    if (sel.includes('[role="alert"]')) return blockedNodes;
    if (sel.includes('aria-busy')) return busyNodes;
    return [];
  };

  const editor = new MiniNode('div', doc);
  editor.value = '';
  editor.focus = () => { focusCalls += 1; };
  const modelTrigger = new MiniNode('button', doc);
  Object.defineProperty(modelTrigger, 'textContent', { get: () => modelText });

  const box = new MiniNode('div', doc);
  box._querySelector = (sel) => {
    if (sel.includes('data-transcribing')) return voiceTransNode;
    if (sel.includes('bg-red-600')) return voiceRecNode;
    if (sel.includes('animate-spin')) return spinnerNode;
    if (sel.includes('data-uploading')) return uploadNode;
    if (sel.includes('lexical')) return editor;
    if (sel.includes('model-selector-trigger')) return modelTrigger;
    return null;
  };
  box._querySelectorAll = (sel) => (sel.includes('attached-context-pill') ? attNodes : []);
  box.appendChild(editor);

  const slot = new MiniNode('div', doc);
  slot.isConnected = true;
  slot.setAttribute('data-orb-state', 'idle');
  slot._matches = (sel) => {
    const st = slot.getAttribute('data-orb-state');
    const vp = slot.getAttribute('data-voice-phase');
    if (sel.includes('voice-phase="idle"')) return st === 'idle' || (st === 'voice' && vp === 'idle');
    if (sel.includes('"ready"')) return st === 'ready';
    return false;
  };
  slot._closest = (sel) => {
    if (sel.includes('conversation-view')) return scope;
    if (sel.includes('agent-input-box')) return box;
    return null;
  };
  box.appendChild(slot);

  const mpNode = new MiniNode('div', doc);
  const permNode = new MiniNode('div', doc);
  const gitNode = new MiniNode('div', doc);
  const hsNode = new MiniNode('div', doc);
  const setNode = new MiniNode('div', doc);
  const holeNode = new MiniNode('div', doc);
  const slashLb = new MiniNode('div', doc);
  slashLb._querySelector = (sel) => (sel.includes('role="option"') && slashOpen ? new MiniNode('div', doc) : null);
  const pulsePct = new MiniNode('span', doc);
  Object.defineProperty(pulsePct, 'textContent', { get: () => pulseText });
  const pulseChip = new MiniNode('button', doc);
  Object.defineProperty(pulseChip, 'hidden', { get: () => false });
  Object.defineProperty(pulseChip, 'textContent', { get: () => pulseText });
  pulseChip.getAttribute = (k) => {
    if (k === 'data-warn') return pulseWarn;
    if (k === 'aria-expanded') return String(pulseExpanded);
    if (k === 'data-card') return pulseIsCtx ? 'context' : 'five';
    return null;
  };
  pulseChip._querySelector = (s) => (s.includes('context-percent') && pulseIsCtx ? pulsePct : null);
  const pulseBar = new MiniNode('div', doc);
  pulseBar.shadowRoot = { querySelector: (s) => (s.includes('aria-expanded') && pulseExpanded ? pulseChip : s.includes('data-warn="2"') && pulseWarn === '2' ? pulseChip : null) };
  const peRoot = new MiniNode('div', doc);
  peRoot.shadowRoot = { querySelector: (s) => (s.includes('loading') && enhancerBusy ? new MiniNode('div', doc) : null), appendChild() {} };

  doc.querySelector = (sel) => {
    if (sel.includes('.ag-br-orb-slot')) return inWorkspace ? slot : null;
    if (sel.includes('ag-prism-ps-pop')) return gitPopOpen ? gitNode : null;
    if (sel.includes('ag-prism-ps-modal[data-open="1"]')) return hsOpen ? hsNode : null;
    if (sel.includes('ag-prism-ps-modal')) return hsNode; // Permanently mounted closed modal MUST NOT trigger radar!
    if (sel.includes('#ag-cs-settings-sec')) return settingsOpen ? setNode : null;
    if (sel.includes('permissions-menu')) return permMenuOpen ? permNode : null;
    if (sel.includes('ag-br-mp-portal')) return modelMenuOpen ? mpNode : null;
    if (sel.includes('data-browser-hole')) return browserHoleOpen ? holeNode : null;
    if (sel.includes('ag-prism-pulse-bar')) return pulseBar;
    return null;
  };
  doc.querySelectorAll = (sel) => {
    if (sel.includes('role="listbox"') && slashOpen) return [slashLb];
    if (sel.includes('.ag-pe-root')) return [peRoot];
    return [];
  };

  const ctrl = ctx.__agPrismPowerSuiteComposer(win, doc);
  ctrl.sync();
  const triggerSlot = () => win._mos[0].trigger();
  const triggerBox = () => win._mos[1].trigger();

  // 0. Mount spawns cleanly then settles to idle (closed always-mounted modal must NOT lock radar!).
  assert.equal(ctrl._debug().mounted, true);
  assert.equal(ctrl._debug().state, 'spawning');
  win.flushTimersByMs(1100);
  assert.equal(ctrl._debug().state, 'idle');
  assert.equal(ctrl._debug().scopeWatching, false);

  // 1. Idle random click picks from 6-state IDLE_RAND pool without repeating consecutively.
  const idlePool = new Set(['playful', 'happy', 'laughing', 'surprised', 'humming', 'bouncing']);
  let prevPick = null;
  for (let i = 0; i < 10; i++) {
    slot.dispatchEvent({ type: 'click', target: slot });
    const st = ctrl._debug().state;
    assert.ok(idlePool.has(st), `Unexpected idle random state: ${st}`);
    if (prevPick) assert.notEqual(st, prevPick, 'Consecutive idle clicks must not repeat same state');
    prevPick = st;
    win.flushTimersByMs(1200);
    win.advanceNow(2000);
  }
  assert.equal(focusCalls, 10);

  // 2. Gestures: rapid 5x click -> angry; dblclick -> logo; contextmenu -> showcase; wheel -> turntable; hover -> shy; hold -> dragging.
  for (let i = 0; i < 5; i++) { slot.dispatchEvent({ type: 'click', target: slot }); win.advanceNow(100); }
  assert.equal(ctrl._debug().state, 'angry');
  win.flushTimersByMs(1600);
  slot.dispatchEvent({ type: 'dblclick', target: slot });
  assert.equal(ctrl._debug().state, 'logo');
  win.flushTimersByMs(2400);
  slot.dispatchEvent({ type: 'contextmenu', target: slot, preventDefault() {} });
  assert.equal(ctrl._debug().state, 'showcase');
  win.flushTimersByMs(12000);
  slot.dispatchEvent({ type: 'wheel', target: slot });
  assert.equal(ctrl._debug().state, 'turntable');
  win.flushTimersByMs(2400);
  slot.dispatchEvent({ type: 'pointerenter', target: slot });
  win.flushTimersByMs(700);
  assert.equal(ctrl._debug().state, 'shy');
  slot.dispatchEvent({ type: 'pointerleave', target: slot });
  assert.equal(ctrl._debug().state, 'idle');
  slot.dispatchEvent({ type: 'pointerdown', target: slot, button: 0, clientX: 10, clientY: 10 });
  win.flushTimersByMs(360);
  assert.equal(ctrl._debug().state, 'dragging');
  doc.dispatchEvent({ type: 'pointerup' });
  assert.equal(ctrl._debug().state, 'idle');

  // 3. Idle progressive timeline: spontaneous (18s) -> bored (35s) -> drowsy (60s) -> powering-down (87.8s) -> sleeping (90s) -> waking.
  win.flushTimersByMs(18000);
  assert.ok(idlePool.has(ctrl._debug().state));
  win.flushTimersByMs(1600);
  win.flushTimersByMs(17000);
  assert.equal(ctrl._debug().state, 'bored');
  win.flushTimersByMs(25000);
  assert.equal(ctrl._debug().state, 'drowsy');
  win.flushTimersByMs(27800);
  assert.equal(ctrl._debug().state, 'powering-down');
  win.flushTimersByMs(2200);
  assert.equal(ctrl._debug().state, 'sleeping');
  doc.dispatchEvent({ type: 'keydown', target: editor, key: 'Shift' });
  assert.equal(ctrl._debug().state, 'waking');
  win.flushTimersByMs(1100);
  assert.equal(ctrl._debug().state, 'idle');

  // 4. Typing/keyword/paste/shortcut/file-change reactions.
  const typeVal = (val, expected, ms) => {
    editor.value = val;
    doc.dispatchEvent({ type: 'input', target: editor });
    assert.equal(ctrl._debug().state, expected, `Expected ${expected} for "${val}"`);
    win.flushTimersByMs(ms);
    editor.value = '';
    doc.dispatchEvent({ type: 'input', target: editor });
    win.flushTimersByMs(1000);
    win.flushTimersByMs(650);
  };
  typeVal('哈哈哈', 'laughing', 1300);
  typeVal('嘿嘿喵', 'playful', 1200);
  typeVal('你真棒', 'shy', 1500);
  typeVal('真的吗', 'suspicious', 1300);
  typeVal('为什么?', 'confused', 1300);
  typeVal('rm -rf /tmp/x', 'scared', 1400);
  typeVal('/orb', 'showcase', 12000);
  typeVal('a'.repeat(110), 'surprised', 1300);
  editor.value = '';
  doc.dispatchEvent({ type: 'keydown', target: editor, key: 'Enter' });
  assert.equal(ctrl._debug().state, 'blocked');
  win.flushTimersByMs(1300);
  doc.dispatchEvent({ type: 'paste', target: editor, clipboardData: { getData: () => 'x'.repeat(130) } });
  assert.equal(ctrl._debug().state, 'surprised');
  win.flushTimersByMs(1300);
  doc.dispatchEvent({ type: 'keydown', target: editor, key: 'z', metaKey: true });
  assert.equal(ctrl._debug().state, 'confused');
  win.flushTimersByMs(1300);

  // 5. Delegated & Shadow DOM composedPath clicks.
  const clickBtn = (lbl, act, isScroll, exp, ms) => {
    const btn = new MiniNode('button', doc);
    btn.setAttribute('aria-label', lbl);
    if (act) btn.setAttribute('data-pe-act', act);
    if (isScroll) btn.classList = { contains: (c) => c === 'agy-scroll-bottom' };
    btn._closest = (s) => {
      if (act && s.includes('data-pe-act')) return btn;
      if (s.includes('button') || s.includes('agy-scroll-bottom')) return btn;
      return null;
    };
    const hostEvTarget = act ? new MiniNode('div', doc) : btn;
    doc.dispatchEvent({ type: 'click', target: hostEvTarget, composedPath: () => [btn] });
    assert.equal(ctrl._debug().state, exp);
    win.flushTimersByMs(ms);
  };
  clickBtn('Good response', null, false, 'happy', 1400);
  clickBtn('Bad response', null, false, 'angry', 1600);
  clickBtn('Copy', null, false, 'proud', 1300);
  clickBtn('Approve', null, false, 'approving', 1200);
  clickBtn('替换', 'replace', false, 'celebrate', 1600);
  clickBtn('', null, true, 'bouncing', 1200);

  // 6. Panels: orbit (Git), radar (history search), logo (settings), suspicious (permissions), progress (Pulse context), alerting, curious, computing.
  gitPopOpen = true; triggerBox(); assert.equal(ctrl._debug().state, 'orbit'); gitPopOpen = false;
  hsOpen = true; triggerBox(); assert.equal(ctrl._debug().state, 'radar'); hsOpen = false;
  settingsOpen = true; triggerBox(); assert.equal(ctrl._debug().state, 'logo'); settingsOpen = false;
  permMenuOpen = true; triggerBox(); assert.equal(ctrl._debug().state, 'suspicious'); permMenuOpen = false;
  enhancerBusy = true; triggerBox(); assert.equal(ctrl._debug().state, 'computing'); enhancerBusy = false;
  pulseExpanded = true; pulseIsCtx = true; pulseText = '64%'; triggerBox();
  assert.equal(ctrl._debug().state, 'progress');
  assert.equal(ctrl._debug().orb.progress, 0.64);
  pulseWarn = '2'; triggerBox(); assert.equal(ctrl._debug().state, 'alerting'); pulseExpanded = false; pulseWarn = '0'; pulseIsCtx = false;
  modelMenuOpen = true; triggerBox(); assert.equal(ctrl._debug().state, 'curious'); modelMenuOpen = false;
  slashOpen = true; triggerBox(); assert.equal(ctrl._debug().state, 'curious'); slashOpen = false;

  // 7. File upload input change, drag/upload, blocked alert, waiting card, page busy loading.
  const fileIn = new MiniNode('input', doc);
  fileIn._matches = (s) => s.includes('input[type="file"]');
  box.appendChild(fileIn);
  doc.dispatchEvent({ type: 'change', target: fileIn });
  assert.equal(ctrl._debug().state, 'uploading');
  win.flushTimersByMs(1000);
  doc.dispatchEvent({ type: 'dragenter', dataTransfer: { types: ['Files'] } });
  assert.equal(ctrl._debug().state, 'uploading');
  doc.dispatchEvent({ type: 'drop' });
  waitCardNode = new MiniNode('div', doc); triggerBox(); assert.equal(ctrl._debug().state, 'waiting'); waitCardNode = null;
  const blk = new MiniNode('div', doc); blk.textContent = 'Permission denied'; blockedNodes = [blk];
  triggerBox(); assert.equal(ctrl._debug().state, 'blocked'); blockedNodes = [];
  busyNodes = [new MiniNode('div', doc)]; triggerBox(); assert.equal(ctrl._debug().state, 'loading'); busyNodes = [];

  // 8. Real Antigravity running sensors + dynamic scopeMo + multi-state BIG_DONE_POOL + notifying.
  voiceRecNode = new MiniNode('button', doc); triggerBox(); assert.equal(ctrl._debug().state, 'listening'); voiceRecNode = null;
  spinnerNode = new MiniNode('span', doc); triggerBox(); assert.equal(ctrl._debug().state, 'dictating'); spinnerNode = null;
  triggerBox(); assert.equal(ctrl._debug().state, 'idle');

  slot.setAttribute('data-orb-state', 'running'); triggerSlot();
  assert.equal(ctrl._debug().state, 'sending');
  assert.equal(ctrl._debug().scopeWatching, true, 'scopeMo must attach while running');
  win.flushTimersByMs(480);

  // Active tool-group-collapsible (正在探索) with spinner overrides stale thinking-live!
  thinkNode = new MiniNode('div', doc);
  const spin = new MiniNode('span', doc);
  const tgRow = new MiniNode('div', doc);
  tgRow.setAttribute('data-testid', 'tool-group-collapsible');
  tgRow.textContent = '正在探索 3m 1s';
  tgRow._querySelector = (s) => (s.includes('status-loading-spinner') ? spin : null);
  toolRows = [tgRow];
  triggerSlot();
  assert.equal(ctrl._debug().state, 'searching');

  // Analyzed Chinese verb -> reading; subagent-node -> orbit; browser-hole -> controlling; growing resp -> streaming.
  tgRow.textContent = '已分析 partitions-host.js';
  triggerSlot();
  assert.equal(ctrl._debug().state, 'reading');
  tgRow.setAttribute('data-testid', 'subagent-node');
  tgRow.setAttribute('data-ag-sub-running', '1');
  triggerSlot();
  assert.equal(ctrl._debug().state, 'orbit');
  toolRows = [];
  browserHoleOpen = true;
  triggerSlot();
  assert.equal(ctrl._debug().state, 'controlling');
  browserHoleOpen = false;
  const resp = new MiniNode('div', doc);
  resp.textContent = 'hello world';
  respNodes = [resp];
  triggerSlot();
  assert.equal(ctrl._debug().state, 'streaming', 'growing planner-response-text must override settling thinking-live');
  respNodes = [];

  // Deep thinking >= 12s upgrades thinking -> computing.
  triggerSlot();
  assert.equal(ctrl._debug().state, 'thinking');
  win.advanceNow(13000);
  triggerSlot();
  assert.equal(ctrl._debug().state, 'computing');
  thinkNode = null;

  // Big turn completion rotates through BIG_DONE_POOL and disconnects scopeMo!
  const bigPool = new Set(['celebrate', 'excited', 'proud']);
  slot.setAttribute('data-orb-state', 'idle'); triggerSlot();
  assert.ok(bigPool.has(ctrl._debug().state));
  assert.equal(ctrl._debug().scopeWatching, false, 'scopeMo must disconnect when leaving running');
  win.flushTimersByMs(2200);

  // Short no-tool run finished while hidden -> pendingNotify -> notifying on focus.
  doc.hidden = true;
  slot.setAttribute('data-orb-state', 'running'); triggerSlot(); win.flushTimersByMs(480);
  slot.setAttribute('data-orb-state', 'idle'); triggerSlot();
  assert.equal(ctrl._debug().pendingNotify, true);
  doc.hidden = false; win.dispatchEvent({ type: 'focus' });
  assert.equal(ctrl._debug().state, 'notifying');
  win.flushTimersByMs(1600);

  // 9. Clean teardown & 20-cycle hot-swap zero-leak check.
  ctrl.destroy();
  for (let i = 0; i < 20; i++) {
    const c = ctx.__agPrismPowerSuiteComposer(win, doc);
    c.sync();
    c.destroy();
  }
  assert.equal(doc.listenerCount(), 0);
  assert.equal(win.listenerCount(), 0);
  assert.equal(win._rafs.size, 0);
  assert.equal(win._timers.size, 0);
  assert.equal(win.activeMoCount(), 0);
  assert.equal(ctx.__agPrismPowerSuiteOrbEngine._activeCount(), 0);
});

test('composer fixes orb slot order/size, keeps orb visible without solid orange circle, cools down sent hover, and picks visible slot', () => {
  const { doc, MiniNode } = createMiniDom();
  const win = createFakeWin(doc);
  const ctx = { window: win };
  ctx.globalThis = ctx;
  vm.runInNewContext(source('power-suite/orb-states.js'), ctx);
  vm.runInNewContext(source('power-suite/orb-engine.js'), ctx);
  vm.runInNewContext(source('power-suite/orb-sensors.js'), ctx);
  vm.runInNewContext(source('power-suite/composer.js'), ctx);

  doc.documentElement._matches = (sel) => sel.includes('data-ag-theme-id="borealis"');

  const mkSlot = (hidden) => {
    const sl = new MiniNode('div', doc);
    sl.isConnected = true;
    sl.hidden = hidden;
    sl.setAttribute('data-orb-state', 'idle');
    sl.checkVisibility = () => !sl.hidden;
    sl._matches = (sel) => {
      const st = sl.getAttribute('data-orb-state');
      if (sel.includes('voice-phase="idle"')) return st === 'idle';
      if (sel.includes('"ready"')) return st === 'ready';
      return false;
    };
    return sl;
  };

  const hiddenSlot = mkSlot(true);
  const visSlot = mkSlot(false);
  const actionBtn = new MiniNode('button', doc);
  let blurred = false;
  actionBtn.blur = () => { blurred = true; };
  visSlot._querySelector = (sel) => (sel.includes('borealis-action-orb') ? actionBtn : null);
  doc.activeElement = actionBtn;
  doc.querySelectorAll = (sel) => (sel.includes('.ag-br-orb-slot') ? [hiddenSlot, visSlot] : []);

  const ctrl = ctx.__agPrismPowerSuiteComposer(win, doc);
  ctrl.sync();

  const cssText = doc.head.children.map((n) => n.textContent).join('\n');
  assert.ok(cssText.includes('order:99!important'));
  assert.ok(cssText.includes('[data-testid="voice-start-button"]{order:10!important}'));
  assert.ok(cssText.includes('[data-testid="voice-live-pill"]{order:20!important}'));
  assert.ok(cssText.includes('html:not(#_):not(#_):not(#_) #ag-prism-theme-toggle{display:none!important}'));
  assert.ok(cssText.includes('.ag-br-orb-slot{position:relative;order:99!important;display:inline-flex!important;align-items:center;justify-content:center;width:38px!important;height:34px!important;'));
  assert.ok(!cssText.includes('display:inline-grid!important'));
  assert.ok(cssText.includes('flex:1 1 100%!important;min-width:100%!important'));
  assert.ok(cssText.includes('.ag-br-orb-glyph-layer{z-index:3!important;pointer-events:none!important'));
  assert.ok(cssText.includes('.ag-br-orb-scrim{display:block!important;pointer-events:none!important'));
  assert.ok(cssText.includes('[data-testid="voice-start-button"][data-ag-br-icon-swapped="1"]>.ag-br-kit-icon{display:none!important}'));
  assert.ok(cssText.includes('[data-ag-prism-mode="chat"]:not([data-ag-cs-telemetry="off"]):not([data-ag-prism-chat-telemetry="off"])'));
  assert.ok(cssText.includes('position:relative!important;inset:auto!important;transform:none!important;margin:0!important;padding:0!important;height:auto!important;background:transparent!important;border:0!important;font-size:inherit!important'));
  assert.ok(cssText.includes(':is(pre,.code-block,.file-viewer-root) [data-line-number]:not(.line-number):not(.code-line-number):not([data-testid="code-gutter"]){user-select:text!important;-webkit-user-select:text!important}'));
  assert.ok(cssText.includes(':is(pre,.code-block,.file-viewer-root) :is(.line-number,.code-line-number,[data-testid="code-gutter"]){user-select:none!important;-webkit-user-select:none!important}'));
  assert.ok(cssText.includes('--ag-sb-active-pill:var(--sa);--ag-sb-active-anchor:var(--saa);--ag-sb-active-text:var(--sai)'));
  assert.ok(cssText.includes('.ag-prism-chat-pane .ag-prism-sb-row[data-active="1"]{background:var(--sa)!important;box-shadow:var(--sas)!important;color:var(--sai)!important;font-weight:600!important}'));
  assert.ok(cssText.includes('.hv4-inspire-row{display:none!important}'));
  assert.ok(cssText.includes('.agy-home>div:not(.ag-cs-ripple-host,[data-testid*="home-wallpaper"],.home-wallpaper,.plugin-theme-home-wallpaper,[data-plugin-theme-wallpaper]){padding-bottom:72px!important}'));
  assert.ok(cssText.includes('.ag-br-home-bar>:is(.ag-br-ruler-controls,.ag-br-home-dock-group,.ag-br-ruler-btn[data-panel="overview"]+.ag-br-ruler-divider){display:none!important}'));
  assert.ok(cssText.includes('[data-testid="settings-sidebar"] [data-testid^="settings-nav-item-"] .ag-br-kit-lead{margin-right:0!important;width:16px!important;height:16px!important}'));
  assert.ok(cssText.includes('width:38px;height:38px'));
  assert.ok(!cssText.includes('.ag-ps-orb-host{opacity:0!important}'));
  assert.ok(!cssText.includes('linear-gradient(145deg,#e58240,#bd5722)'));
  assert.ok(cssText.includes(':not([data-ps-sent="1"]):hover .ag-br-orb-scrim'));

  assert.equal(hiddenSlot.children.length, 0);
  assert.equal(visSlot.children.length, 1);

  const triggerSlot = () => win._mos[0].trigger();
  visSlot.setAttribute('data-orb-state', 'ready'); triggerSlot();
  visSlot.setAttribute('data-orb-state', 'running'); triggerSlot();
  assert.equal(visSlot.getAttribute('data-ps-sent'), '1');
  assert.equal(blurred, true);
  win.flushTimersByMs(900);
  assert.equal(visSlot.getAttribute('data-ps-sent'), null);

  visSlot.setAttribute('data-orb-state', 'ready'); triggerSlot();
  visSlot.dispatchEvent({ type: 'click', target: visSlot });
  assert.equal(visSlot.getAttribute('data-ps-sent'), '1');
  visSlot.dispatchEvent({ type: 'pointerleave', target: visSlot });
  assert.equal(visSlot.getAttribute('data-ps-sent'), null);

  ctrl.destroy();
  assert.equal(win._timers.size, 0);
  assert.equal(ctx.__agPrismPowerSuiteOrbEngine._activeCount(), 0);
});

test('trigger keeps the menu brand after label cleanup, model switches and remount', () => {
  let scan, icon;
  const attrs = new Map();
  const doc = {
    documentElement: { getAttribute: () => 'borealis' },
    querySelectorAll: (s) => (s === '[data-testid="model-selector-trigger"]' ? [row] : []),
    createTreeWalker(n) { let done = false; return { nextNode() { if (!done) { done = true; return n; } } }; },
    createElementNS() { const a = new Map(); return { classList: new Set(), setAttribute: a.set.bind(a), getAttribute: a.get.bind(a), append() {}, remove() { icon = null; } }; },
  };
  const row = {
    ownerDocument: doc, nodeValue: 'codex/gpt-6.3-astra Medium', get textContent() { return this.nodeValue; },
    getAttribute: attrs.get.bind(attrs), setAttribute: attrs.set.bind(attrs), removeAttribute: attrs.delete.bind(attrs),
    querySelector: () => icon, prepend(n) { icon = n; }, matches: (s) => s.includes('model-selector-trigger'),
  };
  vm.runInNewContext(source('project-partitions/partitions-picker.js'), { document: doc, __agPrismProjectPartitionsUi: {}, setTimeout: (fn) => { scan = fn; } });
  scan(); assert.equal(row.nodeValue, 'GPT-6.3 Astra Medium');
  const first = icon; scan(); assert.equal(icon, first);
  for (const [label, brand] of [['DeepSeek V4 Pro High', 'deepseek'], ['GLM-5.4 High', 'glm'], ['MiniMax-M4 Low', 'minimax'], ['GPT-6.3 Astra Medium', 'openai'], ['Qwen4 Max High', 'qwen'], ['workbuddy/minimax-m4-highspeed High', 'minimax'], ['gemini-web/gemini-helium High', 'gemini']]) {
    row.nodeValue = label; attrs.clear(); icon = null; scan();
    assert.equal(icon.getAttribute('data-mark'), brand);
    assert.equal(icon.getAttribute('data-ag-br-kit-svg'), '1');
  }
  row.nodeValue = 'Gemini Neon Medium'; attrs.clear(); icon = null; scan(); assert.equal(icon, null); assert.equal(attrs.has('data-licy-mark'), false);
});
