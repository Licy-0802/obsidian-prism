import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = (file) => fs.readFileSync(new URL('../vendor/' + file, import.meta.url), 'utf8');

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
      if (this.attrs.has('id')) out.push(this.attrs.get(kId));
      for (const c of this.children) c.collectIds(out);
      return out;
    }
    collectAttr(key, out = []) {
      if (this.attrs.has(key)) out.push(this.attrs.get(key));
      for (const c of this.children) c.collectAttr(key, out);
      return out;
    }
  }
  const kId = 'id';
  const docListeners = new Map();
  const doc = {
    hidden: false,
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
  const media = new EventTarget();
  media.matches = false;
  const win = {
    document: doc,
    matchMedia: () => media,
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
    requestAnimationFrame(fn) {
      const id = ++rafSeq;
      rafs.set(id, fn);
      return id;
    },
    cancelAnimationFrame(id) { rafs.delete(id); },
    setTimeout(fn, ms) {
      const id = ++timerSeq;
      timers.set(id, { fn, ms });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    MutationObserver: null,
    _media: media,
    _rafs: rafs,
    _timers: timers,
    _listeners: listeners,
    listenerCount() {
      let total = 0;
      for (const s of listeners.values()) total += s.size;
      return total;
    },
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
  const mos = [];
  win.MutationObserver = class {
    constructor(cb) { this.cb = cb; this.disconnected = false; mos.push(this); }
    observe() {}
    disconnect() { this.disconnected = true; }
    trigger() { if (!this.disconnected) this.cb([]); }
  };
  win._mos = mos;
  return win;
}

test('orb-engine renders all 17 states cleanly with unique defs IDs and zero NaN', () => {
  const { doc } = createMiniDom();
  const win = createFakeWin(doc);
  const ctx = { window: win, globalThis: {} };
  ctx.globalThis = ctx;
  vm.runInNewContext(source('power-suite/orb-engine.js'), ctx);
  const api = ctx.__agPrismPowerSuiteOrbEngine;
  assert.equal(api.STATES.length, 17);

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
    orbA.setState(st, { restart: true }).step(0.28);
    assert.equal(orbA.snapshot().state, st);
    assert.equal(orbA.snapshot().compact, true);
    for (const d of orbA.svg.collectAttr('d')) assert.ok(!/NaN|Infinity/.test(d), `bad d in ${st}: ${d}`);
    for (const tr of orbA.svg.collectAttr('transform')) assert.ok(!/NaN|Infinity/.test(tr), `bad transform in ${st}: ${tr}`);
  }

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

test('composer maps real Borealis states, preserves empty-draft voice safety, pauses on blur/hidden, and cleans up across 20 hot swaps', () => {
  const { doc, MiniNode } = createMiniDom();
  const win = createFakeWin(doc);
  const ctx = { window: win };
  ctx.globalThis = ctx;
  vm.runInNewContext(source('power-suite/orb-engine.js'), ctx);
  vm.runInNewContext(source('power-suite/composer.js'), ctx);

  let inWorkspace = true;
  let reducedHtml = false;
  doc.documentElement._matches = (sel) => {
    if (sel.includes('data-ag-borealis-motion')) return reducedHtml;
    return inWorkspace && sel.includes('data-ag-theme-id="borealis"');
  };

  let thinkNode = null;
  let toolRows = [];
  const scope = new MiniNode('section', doc);
  scope._querySelector = (sel) => (sel.includes('thinking') ? thinkNode : null);
  scope._querySelectorAll = (sel) => (sel.includes('tool-call-row') ? toolRows : []);

  let focusCalls = 0;
  const editor = new MiniNode('div', doc);
  editor.focus = () => { focusCalls += 1; };
  const box = new MiniNode('div', doc);
  box._querySelector = (sel) => (sel.includes('lexical') ? editor : null);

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
  doc.querySelector = (sel) => (inWorkspace && sel.includes('.ag-br-orb-slot') ? slot : null);

  const ctrl = ctx.__agPrismPowerSuiteComposer(win, doc);
  ctrl.sync();
  assert.equal(ctrl._debug().mounted, true);
  assert.equal(ctrl._debug().state, 'idle');
  assert.equal(slot.children.length, 1);

  // Voice idle stays idle and clicking focuses editor (never invokes microphone).
  slot.setAttribute('data-orb-state', 'voice');
  slot.setAttribute('data-voice-phase', 'idle');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'idle');
  slot.dispatchEvent({ type: 'click', target: slot });
  assert.equal(focusCalls, 1);

  // Voice recording / transcribing / paused.
  slot.setAttribute('data-voice-phase', 'recording');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'listening');
  slot.setAttribute('data-voice-phase', 'transcribing');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'dictating');
  slot.setAttribute('data-voice-phase', 'paused');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'waiting');

  // Running sub-states: thinking, search, read, edit, run, generic, streaming.
  slot.setAttribute('data-orb-state', 'running');
  slot.removeAttribute('data-voice-phase');
  thinkNode = new MiniNode('div', doc);
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'thinking');
  thinkNode = null;

  const toolCases = [
    ['web search docs', 'searching'],
    ['Read file composer.js', 'reading'],
    ['Edit vendor/power-suite/orb-engine.js', 'coding'],
    ['Run npm test', 'running'],
    ['Custom helper action', 'working'],
  ];
  for (const [label, expected] of toolCases) {
    const r = new MiniNode('div', doc);
    r.textContent = label;
    toolRows = [r];
    win._mos[win._mos.length - 1].trigger();
    assert.equal(ctrl._debug().state, expected);
  }
  toolRows = [];
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'streaming');

  // Steer & waiting.
  slot.setAttribute('data-orb-state', 'steer');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'sending');
  slot.setAttribute('data-orb-state', 'waiting');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'waiting');

  // Settling done holds finished, then returns to idle; ready interrupts hold immediately.
  slot.setAttribute('data-orb-state', 'settling');
  slot.setAttribute('data-settle-reason', 'done');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'finished');
  slot.setAttribute('data-orb-state', 'idle');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().holdState, 'finished');
  win.flushTimersByMs(1700);
  assert.equal(ctrl._debug().state, 'idle');

  slot.setAttribute('data-orb-state', 'settling');
  slot.setAttribute('data-settle-reason', 'abort');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'failed');
  slot.setAttribute('data-orb-state', 'ready');
  win._mos[win._mos.length - 1].trigger();
  assert.equal(ctrl._debug().state, 'ready');
  assert.equal(ctrl._debug().holdState, null);

  // Pointer gaze coalescing (adds exactly 1 gaze rAF alongside orb's shared rAF), blur/hidden pause, and reduced motion.
  const baseRafs = win._rafs.size;
  doc.dispatchEvent({ type: 'pointermove', clientX: 160, clientY: 100 });
  doc.dispatchEvent({ type: 'pointermove', clientX: 20, clientY: 100 });
  assert.equal(win._rafs.size, baseRafs + 1);
  win.flushRaf(16);
  win.dispatchEvent({ type: 'blur' });
  assert.equal(ctrl._debug().orb.paused, true);
  assert.equal(win._rafs.size, 0);
  win.dispatchEvent({ type: 'focus' });
  assert.equal(ctrl._debug().orb.paused, false);
  reducedHtml = true;
  ctrl.sync();
  assert.equal(ctrl._debug().orb.reduced, true);
  reducedHtml = false;
  inWorkspace = false;
  ctrl.sync();
  assert.equal(ctrl._debug().mounted, false);
  assert.equal(slot.children.length, 0);

  inWorkspace = true;
  slot.setAttribute('data-orb-state', 'idle');
  ctrl.destroy();

  // 20-cycle hot-swap leak check.
  for (let i = 0; i < 20; i++) {
    const c = ctx.__agPrismPowerSuiteComposer(win, doc);
    c.sync();
    c.destroy();
  }
  assert.equal(doc.listenerCount(), 0);
  assert.equal(win.listenerCount(), 0);
  assert.equal(win._rafs.size, 0);
  assert.equal(win._timers.size, 0);
  assert.equal(slot.children.length, 0);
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
  vm.runInNewContext(source('project-partitions/partitions-move.js'), { document: doc, __agPrismProjectPartitionsUi: {}, setTimeout: (fn) => { scan = fn; } });
  scan(); assert.equal(row.nodeValue, 'GPT-6.3 Astra Medium');
  const first = icon; scan(); assert.equal(icon, first);
  for (const [label, brand] of [['DeepSeek V4 Pro High', 'deepseek'], ['GLM-5.4 High', 'glm'], ['MiniMax-M4 Low', 'minimax'], ['GPT-6.3 Astra Medium', 'openai']]) {
    row.nodeValue = label; attrs.clear(); icon = null; scan();
    assert.equal(icon.getAttribute('data-mark'), brand);
    assert.equal(icon.getAttribute('data-ag-br-kit-svg'), '1');
  }
  row.nodeValue = 'Gemini Neon Medium'; scan(); assert.equal(icon, null); assert.equal(attrs.has('data-licy-mark'), false);
});
