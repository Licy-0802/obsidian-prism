// Ch32 Power Suite: Slash command source filter tabs (Scheme A, Borealis style, zero innerHTML)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const GROUP_ORDER = Object.freeze(['all', 'personal', 'builtin', 'google', 'gemini', 'devtools', 'plugin']);
  const LABELS_ZH = Object.freeze({
    all: '\u5168\u90e8',
    personal: '\u4e2a\u4eba\u6280\u80fd',
    builtin: '\u5185\u7f6e',
    google: 'Google',
    gemini: 'Gemini',
    devtools: 'DevTools',
    plugin: '\u5176\u4ed6\u63d2\u4ef6',
  });
  const LABELS_EN = Object.freeze({
    all: 'All',
    personal: 'Personal',
    builtin: 'Built-in',
    google: 'Google',
    gemini: 'Gemini',
    devtools: 'DevTools',
    plugin: 'Plugins',
  });
  const BUILTIN_CMDS = new Set(['btw', 'goal', 'compact', 'schedule', 'browser', 'plan', 'grill-me', 'teamwork', 'learn', 'boost', 'theme', 'plugin', 'automation']);

  function extractLeafTexts(optionEl) {
    const out = [];
    const nodes = optionEl.querySelectorAll('span, div');
    for (const n of nodes) {
      if (n.children.length > 0) continue;
      const t = (n.textContent || '').trim();
      if (t) out.push(t);
    }
    return out;
  }

  function classifyOption(optionEl) {
    const texts = extractLeafTexts(optionEl);
    const name = texts[0] || '';
    const src = texts.length >= 3 ? texts[texts.length - 1] : '';
    if (!src) {
      if (/^licy-/i.test(name)) return 'personal';
      return 'builtin';
    }
    if (/^(gmail|google\s*(docs|drive|sheets|slides|calendar|workspace))$/i.test(src)) return 'google';
    if (/gemini/i.test(src)) return 'gemini';
    if (/devtools/i.test(src)) return 'devtools';
    return 'plugin';
  }

  function isSlashListbox(listbox) {
    if (!listbox || !listbox.closest?.('.surface-composer,[data-testid="agent-input-box"]')) return false;
    const opts = listbox.querySelectorAll('[role="option"]');
    if (!opts.length) return false;
    let hits = 0;
    const limit = Math.min(opts.length, 15);
    for (let i = 0; i < limit; i++) {
      const texts = extractLeafTexts(opts[i]);
      const name = texts[0] || '';
      if (!name || name.includes('/') || name.includes('\\')) continue;
      if (BUILTIN_CMDS.has(name) || /^licy-/i.test(name) || texts.length >= 3) hits++;
    }
    return hits > 0;
  }

  function createSlashFilterModule({ win, doc }) {
    let enabled = true;
    let destroyed = false;
    let activeGroup = 'all';
    let visibleKeys = ['all'];
    let currentListbox = null;
    let barEl = null;

    const isZh = () => /^zh/i.test(String(doc?.documentElement?.getAttribute?.('data-ag-cs-lang') || doc?.documentElement?.lang || win?.navigator?.language || 'zh'));
    const labelOf = (key) => (isZh() ? LABELS_ZH[key] : LABELS_EN[key]) || key;

    function selectGroup(lb, key) {
      if (!lb || activeGroup === key) return;
      activeGroup = key;
      applyFilter(lb);
      const scroller = lb.querySelector('.overflow-y-auto,[style*="overflow"]') || lb.lastElementChild;
      if (scroller && typeof scroller.scrollTop === 'number') scroller.scrollTop = 0;
    }

    function onKeyDown(ev) {
      if (destroyed || !enabled || ev.key !== 'Tab' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (!currentListbox || !currentListbox.isConnected || !barEl || barEl.style.display === 'none') return;
      if (visibleKeys.length <= 1) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      const idx = Math.max(0, visibleKeys.indexOf(activeGroup));
      const delta = ev.shiftKey ? -1 : 1;
      const nextKey = visibleKeys[(idx + delta + visibleKeys.length) % visibleKeys.length];
      selectGroup(currentListbox, nextKey);
    }

    if (doc?.addEventListener) doc.addEventListener('keydown', onKeyDown, true);

    function clearListbox(lb) {
      if (!lb) return;
      for (const opt of lb.querySelectorAll('[role="option"][data-ag-ps-sf-hide="1"]')) {
        opt.removeAttribute('data-ag-ps-sf-hide');
      }
      const existing = lb.querySelector('.ag-prism-ps-sf-bar');
      if (existing) existing.remove();
    }

    function applyFilter(lb) {
      if (!lb || !barEl) return;
      const opts = [...lb.querySelectorAll('[role="option"]')];
      const counts = Object.create(null);
      counts.all = opts.length;
      const groups = new Map();
      for (const opt of opts) {
        const g = classifyOption(opt);
        groups.set(opt, g);
        counts[g] = (counts[g] || 0) + 1;
      }

      if (activeGroup !== 'all' && !counts[activeGroup]) activeGroup = 'all';

      visibleKeys = GROUP_ORDER.filter((k) => k === 'all' || counts[k] > 0);
      if (visibleKeys.length <= 2) {
        barEl.style.display = 'none';
        for (const opt of opts) opt.removeAttribute('data-ag-ps-sf-hide');
        return;
      }
      barEl.style.display = 'flex';

      const sig = visibleKeys.map((k) => `${k}:${counts[k]}:${k === activeGroup ? 1 : 0}`).join('|');
      if (barEl.getAttribute('data-sf-sig') !== sig) {
        barEl.setAttribute('data-sf-sig', sig);
        const frag = doc.createDocumentFragment();
        for (const k of visibleKeys) {
          const btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'ag-prism-ps-sf-tab';
          btn.setAttribute('data-group', k);
          btn.setAttribute('data-active', k === activeGroup ? '1' : '0');
          const lbl = doc.createElement('span');
          lbl.textContent = labelOf(k);
          const cnt = doc.createElement('span');
          cnt.className = 'ag-prism-ps-sf-cnt';
          cnt.textContent = String(counts[k]);
          btn.append(lbl, cnt);
          const onDown = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
          btn.addEventListener('pointerdown', onDown);
          btn.addEventListener('mousedown', onDown);
          btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            selectGroup(lb, k);
          });
          frag.appendChild(btn);
        }
        while (barEl.firstChild) barEl.removeChild(barEl.firstChild);
        barEl.appendChild(frag);
      }

      for (const opt of opts) {
        const show = activeGroup === 'all' || groups.get(opt) === activeGroup;
        if (show) opt.removeAttribute('data-ag-ps-sf-hide');
        else opt.setAttribute('data-ag-ps-sf-hide', '1');
      }
    }

    function sync() {
      if (destroyed || !doc) return;
      if (!enabled) {
        if (currentListbox) { clearListbox(currentListbox); currentListbox = null; barEl = null; }
        return;
      }
      const candidates = doc.querySelectorAll('.surface-composer [role="listbox"], [data-testid="agent-input-box"] [role="listbox"]');
      let found = null;
      for (const lb of candidates) {
        if (isSlashListbox(lb)) { found = lb; break; }
      }
      if (!found) {
        if (currentListbox) {
          if (currentListbox.isConnected) clearListbox(currentListbox);
          currentListbox = null;
          barEl = null;
          activeGroup = 'all';
        }
        return;
      }
      if (currentListbox !== found) {
        if (currentListbox && currentListbox.isConnected) clearListbox(currentListbox);
        currentListbox = found;
        activeGroup = 'all';
        barEl = found.querySelector('.ag-prism-ps-sf-bar');
        if (!barEl) {
          barEl = doc.createElement('div');
          barEl.className = 'ag-prism-ps-sf-bar';
          barEl.setAttribute('data-ag-ps-owned', '1');
          barEl.setAttribute('data-no-translate', 'true');
          barEl.setAttribute('data-ag-no-i18n', '1');
          const stopFocusLoss = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
          barEl.addEventListener('pointerdown', stopFocusLoss);
          barEl.addEventListener('mousedown', stopFocusLoss);
          found.insertBefore(barEl, found.firstChild);
        }
      }
      applyFilter(found);
    }

    return {
      setEnabled(v) {
        enabled = Boolean(v);
        if (!enabled && currentListbox) { clearListbox(currentListbox); currentListbox = null; barEl = null; }
      },
      sync,
      getActiveGroup() { return activeGroup; },
      destroy() {
        destroyed = true;
        if (doc?.removeEventListener) doc.removeEventListener('keydown', onKeyDown, true);
        if (currentListbox) { clearListbox(currentListbox); currentListbox = null; }
        barEl = null;
      },
    };
  }

  const api = { createSlashFilterModule, classifyOption };
  G.__agPrismPowerSuiteSlashFilter = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
