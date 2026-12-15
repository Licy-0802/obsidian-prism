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

  // Model picker source tabs + brand logos (zero React node reparenting)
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
    { key: 'official', label: '官方', order: 0 },
    { key: 'deepseek', label: 'DeepSeek', order: 10 },
    { key: 'minimax', label: 'MiniMax', order: 20 },
    { key: 'codex', label: 'ChatGPT', order: 30 },
    { key: 'workbuddy', label: 'WorkBuddy', order: 40 },
    { key: 'other', label: '其他', order: 50 },
  ];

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
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('class', 'ag-licy-brand-svg');
    svg.setAttribute('data-ag-owned', '1');
    svg.style.cssText = `flex-shrink:0;color:${spec.color};margin-right:8px;display:inline-block;vertical-align:middle;`;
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
      '.ag-licy-mp-tabs{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px 6px;border-bottom:1px solid color-mix(in srgb,var(--border,#888) 38%,transparent);background:transparent;}',
      '.ag-licy-mp-tab{appearance:none;border:1px solid transparent;background:color-mix(in srgb,var(--foreground,#000) 5%,transparent);color:var(--muted-foreground,#666);font-family:inherit;font-size:11.5px;font-weight:500;line-height:1;padding:5px 9px;border-radius:999px;cursor:pointer;transition:background .12s,color .12s,border-color .12s;}',
      '.ag-licy-mp-tab:hover{background:color-mix(in srgb,var(--primary,#8b5cf6) 12%,transparent);color:var(--foreground,#111);}',
      '.ag-licy-mp-tab[data-active="1"]{background:color-mix(in srgb,var(--primary,#8b5cf6) 18%,transparent);border-color:color-mix(in srgb,var(--primary,#8b5cf6) 45%,transparent);color:var(--primary,#7c3aed);font-weight:600;}',
      '[data-licy-mp-hidden="1"]{display:none!important;}',
    ].join('');
    d.head.appendChild(s);
  }

  function applyTabFilter(panel, activeKey) {
    panel.setAttribute('data-licy-active-tab', activeKey);
    const tabs = panel.querySelectorAll('.ag-licy-mp-tab');
    for (const tb of tabs) tb.setAttribute('data-active', tb.getAttribute('data-group') === activeKey ? '1' : '0');
    const items = panel.querySelectorAll('[data-licy-mp-group]');
    for (const row of items) {
      if (row.getAttribute('data-licy-mp-group') === activeKey) row.removeAttribute('data-licy-mp-hidden');
      else row.setAttribute('data-licy-mp-hidden', '1');
    }
  }

  function enhanceModelPanel(panel) {
    const d = panel?.ownerDocument;
    if (!d) return;
    ensureMpStyle(d);
    const items = Array.from(panel.querySelectorAll('[data-testid="model-selector-item"],[data-testid="model-selector-effort-group-row"],[data-testid="model-selector-orchestrator"]'));
    if (items.length < 2) return;

    const presentGroups = new Set();
    let selectedGroup = '';
    for (const row of items) {
      const { group, brand } = detectSourceAndBrand(row.textContent);
      row.setAttribute('data-licy-mp-group', group);
      presentGroups.add(group);
      if (!selectedGroup && (row.getAttribute('data-ces-model-selected') === 'true' || row.getAttribute('aria-selected') === 'true' || row.getAttribute('data-selected') === 'true')) {
        selectedGroup = group;
      }
      if (brand && !row.querySelector('.ag-licy-brand-svg')) {
        const iconSlot = row.querySelector('[data-testid="model-selector-icon"]');
        if (iconSlot) {
          iconSlot.replaceChildren(makeBrandSvg(d, brand));
        } else {
          const inner = row.querySelector('div,span') || row;
          if (inner.firstChild) inner.insertBefore(makeBrandSvg(d, brand), inner.firstChild);
          else inner.appendChild(makeBrandSvg(d, brand));
        }
      }
    }

    const orderedGroups = GROUPS.filter((g) => presentGroups.has(g.key));
    if (orderedGroups.length <= 1) return;

    let tabBar = panel.querySelector('.ag-licy-mp-tabs');
    const sig = orderedGroups.map((g) => g.key).join(',');
    if (!tabBar || tabBar.getAttribute('data-sig') !== sig) {
      if (tabBar) tabBar.remove();
      tabBar = d.createElement('div');
      tabBar.className = 'ag-licy-mp-tabs';
      tabBar.setAttribute('data-ag-owned', '1');
      tabBar.setAttribute('data-sig', sig);
      for (const g of orderedGroups) {
        const btn = d.createElement('button');
        btn.type = 'button';
        btn.className = 'ag-licy-mp-tab';
        btn.setAttribute('data-group', g.key);
        btn.textContent = g.label;
        btn.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyTabFilter(panel, g.key); });
        btn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyTabFilter(panel, g.key); });
        tabBar.appendChild(btn);
      }
      panel.insertBefore(tabBar, panel.firstChild);
    }

    const cur = panel.getAttribute('data-licy-active-tab');
    const targetTab = (cur && presentGroups.has(cur)) ? cur : (selectedGroup && presentGroups.has(selectedGroup) ? selectedGroup : orderedGroups[0].key);
    applyTabFilter(panel, targetTab);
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
