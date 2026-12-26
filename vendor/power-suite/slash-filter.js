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

  const SLASH_EXCL_SEL = '[data-testid="model-selector-panel"],.ag-br-mp-portal,#ag-prism-power-root,.ag-prism-ps-modal';
  const CMD_SLUG_RE = /^\/?[a-z][a-z0-9._-]{1,40}$/;
  const EN_ALPHA_RE = /[A-Za-z]/;
  const ZH_CHAR_RE = /[\u4e00-\u9fa5]/;

  function extractLeafNodes(optionEl) {
    const out = [];
    const nodes = optionEl.querySelectorAll('span, div');
    for (const n of nodes) {
      if (n.children.length > 0) continue;
      const t = (n.textContent || '').trim();
      if (t) out.push({ el: n, text: t });
    }
    return out;
  }

  function extractLeafTexts(optionEl) {
    return extractLeafNodes(optionEl).map((item) => item.text);
  }

  function classifyOption(optionEl) {
    const texts = extractLeafTexts(optionEl);
    const name = (texts[0] || '').replace(/^\//, '');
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
    if (!listbox || listbox.hidden === true || listbox.getAttribute?.('aria-hidden') === 'true') return false;
    if (listbox.closest?.(SLASH_EXCL_SEL)) return false;
    const opts = listbox.querySelectorAll('[role="option"]');
    if (!opts.length) return false;
    let hits = 0;
    const limit = Math.min(opts.length, 15);
    for (let i = 0; i < limit; i++) {
      const texts = extractLeafTexts(opts[i]);
      const rawName = texts[0] || '';
      if (!rawName || rawName.startsWith('@') || rawName.includes('\\')) continue;
      const name = rawName.startsWith('/') ? rawName.slice(1) : rawName;
      if (!name || name.includes('/')) continue;
      if (BUILTIN_CMDS.has(name) || /^licy-/i.test(name) || (texts.length >= 2 && CMD_SLUG_RE.test(rawName))) hits++;
    }
    return hits > 0;
  }

  function findBarMount(lb, opts) {
    if (opts && opts.length >= 2 && opts[0].parentElement) {
      let common = opts[0].parentElement;
      while (common && common !== lb && lb.contains(common)) {
        if (common.contains(opts[opts.length - 1])) break;
        common = common.parentElement;
      }
      if (common && common !== lb && common.parentElement && lb.contains(common.parentElement)) {
        return { parent: common.parentElement, before: common };
      }
    }
    return { parent: lb, before: lb.firstChild || null };
  }

  // Match personal descriptions only inside the slash menu, never in chat content.
  const summaries = new Map([
    ["Licy \u516c\u53f8\u7814\u53d1\u9700\u6c42\u4ea4", "\u5199\u4e1a\u52a1\u6280\u672f\u6587\u6863\uff0c\u6309\u6d41\u7a0b\u4ea4\u4ed8\u7814\u53d1\u9700\u6c42"],
    ["PPT \u89c6\u89c9\u98ce\u683c\u5e93\u3002\u5b58\u653e", "\u6311\u9009\u548c\u6574\u7406\u7f51\u9875 PPT \u98ce\u683c\u5e93"],
    ["\u4e00\u952e\u751f\u6210\u7559\u5b66\u7f51\u7533\u6d4b\u8bd5\u7528\u7684", "\u751f\u6210\u7559\u5b66\u7f51\u7533\u6d4b\u8bd5\u6750\u6599\u4e0e\u5907\u6ce8"],
    ["\u4e3a\u524d\u7aef\u9875\u9762\u521b\u5efa\u6216\u96c6\u6210\u539f\u521b", "\u4e3a\u524d\u7aef\u5236\u4f5c SVG \u52a8\u6001\u89d2\u8272"],
    ["\u4e3a\u684c\u9762\u548c\u79fb\u52a8 Web \u754c", "\u8bbe\u8ba1\u548c\u6392\u67e5\u7f51\u9875\u4ea4\u4e92\u52a8\u6548"],
    ["\u4e3a\u684c\u9762\u6216\u79fb\u52a8 Web \u8bbe", "\u5b9e\u73b0\u6db2\u6001\u73bb\u7483\u4e0e\u78e8\u7802\u6548\u679c"],
    ["\u4ec5\u5728\u7528\u6237\u660e\u786e\u70b9\u540d\u672c\u6280\u80fd\u6216", "\u540c\u6b65 Magpie \u7f51\u5173\u6a21\u578b"],
    ["\u5236\u4f5c\u7f51\u9875 PPT\uff08HTM", "\u5236\u4f5c\u7f51\u9875 PPT \u5e76\u8f6c\u6362\u683c\u5f0f"],
    ["\u5728 Codex \u4e2d\u6309\u9700\u4f7f", "\u5206\u914d\u5b50\u4efb\u52a1\u5e76\u72ec\u7acb\u590d\u5ba1"],
    ["\u5728\u53d1\u73b0\u6709\u8bc1\u636e\u7684\u53ef\u590d\u7528\u5931\u8d25", "\u8bb0\u5f55\u53ef\u590d\u7528\u7684\u7ecf\u9a8c\u4e0e\u7ea0\u6b63"],
    ["\u5728\u7528\u6237\u8981\u9009\u8868\u60c5\u3001\u7528\u56fe\u5e93\u56de", "\u9009\u8868\u60c5\u3001\u6536\u85cf\u548c\u5206\u4eab\u56fe\u7247"],
    ["\u6062\u590d Memory Hu", "\u6062\u590d Memory Hub \u8bb0\u5fc6\u4e0e\u63a5\u529b"],
    ["\u624b\u52a8\u66f4\u65b0\u53cd\u91cd\u529b\u514b\u9686\uff0c\u4ee5\u53ca", "\u66f4\u65b0\u53cd\u91cd\u529b\u514b\u9686\u5e76\u5408\u5e76\u4e0a\u6e38"],
    ["\u63d0\u4f9b Licy \u6587\u98ce\u89c4\u8303", "\u6309\u4e2a\u4eba\u6587\u98ce\u6da6\u8272\u4e2d\u6587\u548c\u82f1\u6587"],
    ["\u684c\u9762\u3001\u79fb\u52a8\u7f51\u9875\u548c\u539f\u751f\u5e94\u7528", "\u89c4\u5212\u79fb\u52a8\u4e0e\u684c\u9762\u754c\u9762\u8bbe\u8ba1"],
    ["\u76f4\u63a5\u5728 Licy \u7684 O", "\u8bb0\u5f55\u5de5\u4f5c\u65e5\u5fd7\u5e76\u751f\u6210\u65e5\u62a5\u5468\u62a5"],
    ["\u7ba1\u7406 Licy \u7684\u4e2a\u4eba\u6280", "\u5ba1\u8ba1\u3001\u6c49\u5316\u4e0e\u540c\u6b65\u4e2a\u4eba\u6280\u80fd\u5e93"],
    ["\u7ba1\u7406 agy-soul ", "\u7ba1\u7406 agy-soul \u9762\u677f\u548c\u89d2\u8272\u5361"],
    ["\u7ef4\u62a4 Antigravi", "\u7ef4\u62a4 Prism \u659c\u6760\u83dc\u5355\u6c49\u5316"],
    ["\u9002\u7528\u4e8e\u540c\u4e00\u957f\u671f\u9879\u76ee\u7684\u65b0\u5f00", "\u67e5\u9605\u4e0e\u66f4\u65b0\u957f\u671f\u9879\u76ee\u8bb0\u5fc6"],
    ["\u9700\u6c42\u62f7\u95ee\uff1a\u6316\u51fa\u4e3b\u4eba\u771f\u6b63\u60f3", "\u9010\u95ee\u6f84\u6e05\u76ee\u6807\u548c\u9a8c\u6536\u6807\u51c6"],
    ["\u9762\u5411\u8ba1\u7b97\u673a\u3001\u8f6f\u4ef6\u5de5\u7a0b\u3001\u4fe1", "\u64b0\u5199\u8ba1\u7b97\u673a\u8bba\u6587\u5e76\u5236\u4f5c\u6f14\u793a"]
  ]);
  function translateOptionDescs(opts, win) {
    const trFn = win?.__agPrismHostI18n?.translateText;
    if (typeof trFn !== 'function') return;
    for (const opt of opts) {
      const leaves = extractLeafNodes(opt);
      const hasSrc = leaves.length >= 3;
      for (let i = 1; i < leaves.length - (hasSrc ? 1 : 0); i++) {
        const { el, text } = leaves[i];
        if (el._agSfTr === text) continue;
        const s = summaries.get(text.slice(0, 12));
        if (!s && (!EN_ALPHA_RE.test(text) || ZH_CHAR_RE.test(text) || CMD_SLUG_RE.test(text))) continue;
        const tr = s || trFn(text);
        if (tr && tr !== text && ZH_CHAR_RE.test(tr)) {
          let h = 0;
          for (const n of el.childNodes || []) if (n.nodeType === 3) { n.nodeValue = h ? '' : tr; h = 1; }
          if (!h) el.textContent = tr;
          el._agSfTr = tr;
        }
      }
    }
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
      for (const o of lb.querySelectorAll('[role="option"][data-ag-ps-sf-hide="1"]')) o.removeAttribute('data-ag-ps-sf-hide');
      lb.querySelector('.ag-prism-ps-sf-bar[data-ag-ps-owned]')?.remove();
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
      if (isZh()) translateOptionDescs(opts, win);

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

      for (const o of opts) activeGroup === 'all' || groups.get(o) === activeGroup ? o.removeAttribute('data-ag-ps-sf-hide') : o.setAttribute('data-ag-ps-sf-hide', '1');
    }

    function sync() {
      if (destroyed || !doc) return;
      if (!enabled) {
        if (currentListbox) { clearListbox(currentListbox); currentListbox = null; barEl = null; }
        return;
      }
      const candidates = doc.querySelectorAll('[role="listbox"]');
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
          const mount = findBarMount(found, found.querySelectorAll('[role="option"]'));
          mount.parent.insertBefore(barEl, mount.before);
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
        doc?.removeEventListener?.('keydown', onKeyDown, true);
        clearListbox(currentListbox);
        currentListbox = barEl = null;
      },
    };
  }

  const api = { createSlashFilterModule, classifyOption };
  G.__agPrismPowerSuiteSlashFilter = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
