'use strict';
(function (G) {
  if (!G) return;
  const UI = G.__agPrismProjectPartitionsUi || (typeof require === 'function' ? require('./partitions-ui.js') : null);
  if (!UI) return;
  const { markOwned, el, makeIcon } = UI;
  const ML = { 'zh-CN': '移到项目|恢复原位置|归类已达上限', 'zh-TW': '移到專案|恢復原位置|歸類已達上限', en: 'Move to project|Restore|Limit', ja: '移動|戻す|上限', ko: '이동|복원|한도', fr: 'Déplacer|Rétablir|Limite', de: 'Verschieben|Zurück|Limit', es: 'Mover|Restaurar|Límite', tr: 'Taşı|Geri|Limit' };
  const trig = (d, l, n) => {
    const it = markOwned(el(d, 'button', `${n ? 'agy-overlay-item ag-prism-part-move-conv' : 'ag-prism-part-popup-item'} ag-prism-part-menu-item`, null, { type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': 'false' }));
    it.append(makeIcon(d, 'folder', 15), el(d, 'span', 'ag-prism-part-popup-label', l), makeIcon(d, 'chevronRight', 13));
    return it;
  };
  function addNativeMoveItem(d, m, lang, open, sched, bind) {
    if (m.querySelector?.('.ag-prism-part-move-conv')) return;
    const it = trig(d, (ML[lang] || ML.en).split('|')[0], 1);
    bind(it, open, sched);
    m.insertBefore(it, Array.from(m.children).find((n) => /^(?:Archive|归档|封存|Delete|删除|刪除)$/i.test(n.textContent?.trim())) || null);
  }
  function showConversationMoveMenu(e, row, lang, projs, cur, openPop, onChoose, nat, sub, sched, bind) {
    const [label, restore, limit] = (ML[lang] || ML.en).split('|');
    const items = projs.map((p) => ({ icon: 'folder', label: p.name, checked: cur === p.id, disabled: cur === p.id, onClick: () => onChoose(p, limit) }));
    if (cur) items.push({ sep: true }, { icon: 'undo', label: restore, onClick: () => onChoose(null, limit) });
    const open = (ev) => { const a = ev.currentTarget; sub(a, label, items, ev.type !== 'pointerenter'); a.setAttribute('aria-expanded', 'true'); };
    if (nat) return open(e);
    const it = trig(row.ownerDocument, label, 0);
    bind(it, open, sched);
    e.preventDefault(); e.stopPropagation();
    openPop(row, 'ag-prism-part-popup', [{ node: it }], e.clientX || e.clientY ? { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY } : null, label);
  }
  Object.assign(UI, { showConversationMoveMenu, addNativeMoveItem });

  // Model picker source grouping + brand logos (zero React node reparenting)
  const MP_STYLE_ID = 'ag-licy-model-picker-enhancer-style';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const BRANDS = {
    deepseek: { color: '#4D6BFE', d: 'M12 2.5C7 2.5 3 6.2 3 10.8c0 2.9 1.6 5.5 4.1 7l-.6 2.7 3-1.4c.8.2 1.6.3 2.5.3 5 0 9-3.7 9-8.6S17 2.5 12 2.5zm-2.5 9.2a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm5 0a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6z' },
    minimax: { color: '#F43F5E', d: 'M3.5 17.5V6.5h2.6l3.9 5.4 3.9-5.4h2.6v11h-2.5v-6.9L10 15.8 6 10.6v6.9H3.5z' },
    openai: { color: '#10A37F', d: 'M12 2.4a4.2 4.2 0 00-3.7 2.2 4.2 4.2 0 00-4.4 5.9 4.2 4.2 0 001.5 5.4 4.2 4.2 0 005.1 2.9A4.2 4.2 0 0015.7 19a4.2 4.2 0 004.4-5.9 4.2 4.2 0 00-1.5-5.4 4.2 4.2 0 00-5.1-2.9A4.2 4.2 0 0012 2.4zm0 5.6a4 4 0 110 8 4 4 0 010-8z' },
    glm: { color: '#3B82F6', d: 'M5 5h14v2.6L9.4 16.4H19V19H5v-2.6l9.6-8.8H5V5z' },
    kimi: { color: '#6366F1', d: 'M15.8 3.2A8.8 8.8 0 1019.6 17a7.2 7.2 0 01-9.6-9.6 8.8 8.8 0 015.8-4.2z' },
    other: { color: '#8B5CF6', d: 'M12 2l2.6 6.8L21.5 12l-6.9 3.2L12 22l-2.6-6.8L2.5 12l6.9-3.2L12 2z' },
  };
  const GROUPS = [
    { key: 'official', label: '官方模型', order: 0 },
    { key: 'deepseek', label: 'DeepSeek', order: 10 },
    { key: 'minimax', label: 'MiniMax', order: 20 },
    { key: 'codex', label: 'ChatGPT', order: 30 },
    { key: 'workbuddy', label: 'WorkBuddy', order: 40 },
    { key: 'other', label: '其他第三方', order: 50 },
  ];
  const GROUP_MAP = Object.fromEntries(GROUPS.map((g) => [g.key, g]));

  function detectSourceAndBrand(text) {
    const t = String(text || '').toLowerCase();
    let group = 'official';
    if (t.includes('workbuddy/')) group = 'workbuddy';
    else if (t.includes('deepseek/')) group = 'deepseek';
    else if (t.includes('minimax-cn/') || t.includes('minimax/')) group = 'minimax';
    else if (t.includes('codex/')) group = 'codex';
    else if (/\//.test(t)) group = 'other';

    let brand = '';
    if (group !== 'official') {
      if (t.includes('deepseek')) brand = 'deepseek';
      else if (t.includes('minimax')) brand = 'minimax';
      else if (t.includes('gpt') || t.includes('codex') || t.includes('openai')) brand = 'openai';
      else if (t.includes('glm') || t.includes('zhipu')) brand = 'glm';
      else if (t.includes('kimi') || t.includes('moonshot')) brand = 'kimi';
      else brand = 'other';
    }
    return { group, brand };
  }

  function makeBrandSvg(d, brandKey) {
    const spec = BRANDS[brandKey] || BRANDS.other;
    const svg = d.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('class', 'ag-licy-brand-svg');
    svg.setAttribute('data-ag-owned', '1');
    svg.style.cssText = `flex-shrink:0;color:${spec.color};margin-right:6px;`;
    const path = d.createElementNS(SVG_NS, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', spec.d);
    svg.appendChild(path);
    return svg;
  }

  function ensureMpStyle(d) {
    if (!d || !d.head || d.getElementById(MP_STYLE_ID)) return;
    const s = d.createElement('style');
    s.id = MP_STYLE_ID;
    s.setAttribute('data-ag-owned', '1');
    s.textContent = [
      '[data-licy-mp-list="1"]{display:flex!important;flex-direction:column!important;}',
      '[data-licy-group-head]{position:relative!important;margin-top:22px!important;}',
      '[data-licy-group-head]::before{content:attr(data-licy-group-head);position:absolute;left:10px;right:10px;top:-20px;font-size:11px;font-weight:600;line-height:16px;letter-spacing:.02em;color:var(--muted-foreground,#71717a);border-top:1px solid color-mix(in srgb,var(--border,#888) 45%,transparent);padding-top:3px;pointer-events:none;}',
      '[data-licy-group-head][data-licy-first-group="1"]{margin-top:18px!important;}',
      '[data-licy-group-head][data-licy-first-group="1"]::before{border-top:none;top:-17px;}',
    ].join('');
    d.head.appendChild(s);
  }

  function enhanceModelPanel(panel) {
    const d = panel?.ownerDocument;
    if (!d) return;
    ensureMpStyle(d);
    const items = Array.from(panel.querySelectorAll('[data-testid="model-selector-item"],[data-testid="model-selector-effort-group-row"],[data-testid="model-selector-orchestrator"]'));
    if (items.length < 2) return;
    const parent = items[0].parentElement;
    if (!parent) return;
    parent.setAttribute('data-licy-mp-list', '1');

    const grouped = [];
    for (let i = 0; i < items.length; i++) {
      const row = items[i];
      if (row.parentElement !== parent) continue;
      const { group, brand } = detectSourceAndBrand(row.textContent);
      const g = GROUP_MAP[group] || GROUP_MAP.other;
      row.style.order = String(g.order * 100 + i);
      row.removeAttribute('data-licy-group-head');
      row.removeAttribute('data-licy-first-group');
      grouped.push({ row, group, order: g.order * 100 + i, label: g.label });
      if (brand && !row.querySelector('svg')) {
        const anchor = row.querySelector('span,div') || row.firstChild;
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(makeBrandSvg(d, brand), anchor);
        else row.prepend(makeBrandSvg(d, brand));
      }
    }
    grouped.sort((a, b) => a.order - b.order);
    let prevGroup = '';
    for (let i = 0; i < grouped.length; i++) {
      const it = grouped[i];
      if (it.group !== prevGroup) {
        it.row.setAttribute('data-licy-group-head', it.label);
        if (i === 0) it.row.setAttribute('data-licy-first-group', '1');
        prevGroup = it.group;
      }
    }
  }

  if (typeof document !== 'undefined' && document && !G.__agLicyModelPickerEnhancerInstalled) {
    G.__agLicyModelPickerEnhancerInstalled = true;
    let mpTimer = 0;
    const scan = () => {
      mpTimer = 0;
      const panels = document.querySelectorAll('[data-testid="model-selector-panel"]');
      for (const p of panels) enhanceModelPanel(p);
    };
    const sched = () => { if (!mpTimer) mpTimer = setTimeout(scan, 40); };
    const MO = typeof MutationObserver !== 'undefined' ? MutationObserver : null;
    if (MO && document.body) {
      new MO((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes || []) {
            if (n && n.nodeType === 1 && (n.matches?.('[data-testid="model-selector-panel"]') || n.querySelector?.('[data-testid="model-selector-panel"]'))) {
              sched();
              return;
            }
          }
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
    sched();
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
