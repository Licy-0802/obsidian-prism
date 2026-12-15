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

  // Model picker source segmented tabs + official brand logos + clean model names + composer cleanup
  const MP_STYLE_ID = 'ag-licy-model-picker-enhancer-style';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DISPLAY_NAMES = {
    'codex/gpt-6.3-astra': 'GPT-6.3 Astra',
    'codex/gpt-6.2-sol': 'GPT-6.2 Sol',
    'codex/gpt-6-luna': 'GPT-6 Luna',
    'codex/gpt-6.1-terra': 'GPT-6.1 Terra',
    'deepseek/deepseek-flash': 'DeepSeek-V4.1-Flash',
    'deepseek/deepseek-v4-pro': 'DeepSeek V4 Pro',
    'minimax-cn/minimax-m4': 'MiniMax-M4',
    'minimax-cn/minimax-m3.1-flash': 'MiniMax-M3.1-Flash',
    'minimax-cn/minimax-m3': 'MiniMax-M3',
    'minimax-cn/minimax-m4-highspeed': 'MiniMax M4 Highspeed',
    'workbuddy/minimax-m4': 'MiniMax-M4',
    'workbuddy/glm-5.4': 'GLM-5.4',
    'workbuddy/glm-5.2': 'GLM-5.2',
    'workbuddy/kimi-k3.1-pro': 'Kimi K3.1 Pro',
    'workbuddy/kimi-k2.8-preview': 'Kimi K2.8 Preview',
    'workbuddy/deepseek-v4-pro': 'DeepSeek V4 Pro',
  };
  const GROUPS = [
    { key: 'official', label: 'Gemini' },
    { key: 'codex', label: 'GPT' },
    { key: 'workbuddy', label: 'WorkBuddy' },
    { key: 'minimax', label: 'MiniMax' },
    { key: 'deepseek', label: 'DeepSeek' },
    { key: 'other', label: 'Other' },
  ];

  function detectSourceAndBrand(raw) {
    const t = String(raw || '').toLowerCase();
    let group = 'official';
    if (t.includes('codex/')) group = 'codex';
    else if (t.includes('workbuddy/')) group = 'workbuddy';
    else if (t.includes('minimax-cn/') || t.includes('minimax/')) group = 'minimax';
    else if (t.includes('deepseek/')) group = 'deepseek';
    else if (/\//.test(t)) group = 'other';

    let brand = '';
    if (group !== 'official') {
      if (t.includes('gpt') || t.includes('codex') || t.includes('openai')) brand = 'openai';
      else if (t.includes('deepseek')) brand = 'deepseek';
      else if (t.includes('minimax')) brand = 'minimax';
      else if (t.includes('glm') || t.includes('zhipu')) brand = 'glm';
      else if (t.includes('kimi') || t.includes('moonshot')) brand = 'kimi';
      else brand = 'other';
    }
    return { group, brand };
  }

  function makeBrandSvg(d, brandKey) {
    const svg = d.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('class', 'ag-licy-brand-svg');
    svg.setAttribute('data-ag-owned', '1');
    svg.style.cssText = 'flex-shrink:0;margin-right:8px;display:inline-block;vertical-align:middle;';
    const addPath = (attrs) => {
      const p = d.createElementNS(SVG_NS, 'path');
      for (const [k, v] of Object.entries(attrs)) p.setAttribute(k, v);
      svg.appendChild(p);
    };
    const addRect = (attrs) => {
      const r = d.createElementNS(SVG_NS, 'rect');
      for (const [k, v] of Object.entries(attrs)) r.setAttribute(k, v);
      svg.appendChild(r);
    };
    const addCircle = (attrs) => {
      const c = d.createElementNS(SVG_NS, 'circle');
      for (const [k, v] of Object.entries(attrs)) c.setAttribute(k, v);
      svg.appendChild(c);
    };
    if (brandKey === 'openai') {
      // Official OpenAI Blossom SVG path
      addPath({ fill: '#10A37F', d: 'M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z' });
    } else if (brandKey === 'deepseek') {
      // Official DeepSeek Whale mark
      addPath({ fill: '#4D6BFE', d: 'M21.8 10.6c-.4-1.4-1.5-2.5-2.6-2.5-.8 0-1.5.5-2 1.2-1.1-2-3.4-3.7-6.4-4-2-.2-4.1.4-5.7 1.6-.9-.9-2.2-1.4-3.4-1.2-.5.1-.8.6-.6 1.1.5 1.3.7 2.5.4 3.6-.9 1.6-1.1 3.6-.3 5.5 1.1 2.7 3.8 4.6 7.4 4.9 4.5.4 8.6-1.7 10.7-5.3.7-1.2 1.7-2.6 2.3-3.5.3-.5.3-1 .2-1.4zm-9.6 6.4c-1.8 0-3.3-.8-4.1-2.1-.2-.3 0-.8.4-.9.4-.1.8.1 1 .4.5.9 1.5 1.4 2.7 1.4 1.3 0 2.4-.7 3-1.7.2-.3.6-.4 1-.2.3.2.4.6.2 1-.9 1.4-2.4 2.1-4.2 2.1zm3.4-5.1a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2z' });
    } else if (brandKey === 'minimax') {
      // Official MiniMax 5-bar wave emblem
      addRect({ x: '2', y: '9', width: '3', height: '6', rx: '1.5', fill: '#E2167E' });
      addRect({ x: '6.3', y: '6', width: '3', height: '12', rx: '1.5', fill: '#EE2D62' });
      addRect({ x: '10.5', y: '3.5', width: '3', height: '17', rx: '1.5', fill: '#F6464D' });
      addRect({ x: '14.7', y: '6', width: '3', height: '12', rx: '1.5', fill: '#FB5543' });
      addRect({ x: '19', y: '9', width: '3', height: '6', rx: '1.5', fill: '#FE6B38' });
    } else if (brandKey === 'glm') {
      // Official Zhipu / Z.ai geometric mark
      addRect({ x: '2', y: '2', width: '20', height: '20', rx: '5', fill: '#3859FF' });
      addPath({ fill: '#FFFFFF', d: 'M7 7.2h10v2.2l-6.6 5.4H17V17H7v-2.2l6.6-5.4H7V7.2z' });
    } else if (brandKey === 'kimi') {
      // Official Moonshot Kimi rounded-square K + blue dot mark
      addRect({ x: '2', y: '2', width: '20', height: '20', rx: '5.5', fill: '#18181B' });
      addPath({ fill: '#FFFFFF', d: 'M7.5 6.5h2.3v4.8l4.3-4.8h2.9l-4.5 5 4.8 6h-3l-3.7-4.7-.8.9v3.8H7.5v-11z' });
      addCircle({ cx: '16.8', cy: '7.4', r: '1.4', fill: '#38BDF8' });
    } else if (brandKey === 'orchestrator') {
      // Antigravity Orchestrator orbit star mark
      addCircle({ cx: '12', cy: '12', r: '8.5', fill: 'none', stroke: '#8B5CF6', 'stroke-width': '1.6', 'stroke-dasharray': '3.2 2.2' });
      addPath({ fill: '#6366F1', d: 'M12 5.2L13.7 10.3L18.8 12L13.7 13.7L12 18.8L10.3 13.7L5.2 12L10.3 10.3Z' });
    } else {
      addPath({ fill: '#8B5CF6', d: 'M12 2l2.6 6.8L21.5 12l-6.9 3.2L12 22l-2.6-6.8L2.5 12l6.9-3.2L12 2z' });
    }
    return svg;
  }

  function ensureMpStyle(d) {
    if (!d || !d.head) return;
    let s = d.getElementById(MP_STYLE_ID);
    const css = [
      '.ag-licy-mp-tabs{display:flex;flex-wrap:nowrap;align-items:center;gap:2px;margin:6px 8px 4px;padding:3px;border-radius:10px;background:color-mix(in srgb,var(--foreground,#000) 6%,transparent);}',
      '.ag-licy-mp-tab{flex:1 1 auto;appearance:none;border:none;background:transparent;color:var(--muted-foreground,#666);font-family:inherit;font-size:11px;font-weight:500;line-height:1.2;padding:4px 6px;border-radius:7px;cursor:pointer;white-space:nowrap;text-align:center;transition:background .14s,color .14s,box-shadow .14s;}',
      '.ag-licy-mp-tab:hover{color:var(--foreground,#111);background:color-mix(in srgb,var(--foreground,#000) 5%,transparent);}',
      '.ag-licy-mp-tab[data-active="1"]{background:color-mix(in srgb,var(--card,#fff) 88%,transparent);color:var(--primary,#7c3aed);font-weight:600;box-shadow:0 1px 3px rgba(15,23,42,.12);}',
      '[data-licy-mp-hidden="1"]{display:none!important;}',
      'html:root[data-ag-cs-style] body :is(.agy-composer-footer,[data-testid="input-box-bottom-toolbar"],[data-testid="agent-input-box"]) :is([data-testid="permissions-selector-trigger"],[data-testid*="voice"],[data-tooltip-id="input-send-button-record-tooltip"],button[aria-label*="语音"],button[aria-label*="Voice" i],button[aria-label*="Live" i]){display:none!important;}',
      'img[alt="agy-meme · 表情"],img[src*="agy-meme/assets/sticker"]{max-width:136px!important;max-height:136px!important;width:auto!important;height:auto!important;object-fit:contain!important;border-radius:12px!important;}',
    ].join('');
    if (!s) {
      s = d.createElement('style');
      s.id = MP_STYLE_ID;
      s.setAttribute('data-ag-owned', '1');
      d.head.appendChild(s);
    }
    if (s.textContent !== css) s.textContent = css;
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

  function formatCleanModelName(rawId) {
    const k = String(rawId || '').trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(DISPLAY_NAMES, k)) return DISPLAY_NAMES[k];
    const slash = String(rawId || '').indexOf('/');
    return slash >= 0 ? String(rawId).slice(slash + 1).trim() : String(rawId || '').trim();
  }

  function renameThirdPartyTextNode(row) {
    const walker = row.ownerDocument?.createTreeWalker?.(row, 4);
    if (!walker) return '';
    let n;
    while ((n = walker.nextNode())) {
      const v = (n.nodeValue || '').trim();
      if (v && v.includes('/')) {
        const clean = formatCleanModelName(v);
        if (clean && clean !== v) n.nodeValue = n.nodeValue.replace(v, clean);
        return v;
      }
    }
    return '';
  }

  function enhanceModelPanel(panel) {
    const d = panel?.ownerDocument;
    if (!d) return;
    ensureMpStyle(d);
    const items = Array.from(panel.querySelectorAll('[data-testid="model-selector-item"],[data-testid="model-selector-effort-group-row"],[data-testid="model-selector-orchestrator"]'));
    if (items.length < 2) return;

    const presentGroups = new Set();
    let selectedGroup = '';
    const isOrchRow = (row) => row.getAttribute('data-testid') === 'model-selector-orchestrator' || /\borchestrator\b/i.test(row.getAttribute('data-licy-raw-id') || row.textContent || '');
    for (const row of items) {
      let rawId = row.getAttribute('data-licy-raw-id') || '';
      if (!rawId) {
        const found = renameThirdPartyTextNode(row);
        rawId = found || (row.textContent || '').trim();
        row.setAttribute('data-licy-raw-id', rawId);
      } else {
        renameThirdPartyTextNode(row);
      }
      const { group, brand: detectedBrand } = detectSourceAndBrand(rawId);
      const brand = detectedBrand || (isOrchRow(row) ? 'orchestrator' : '');
      row.setAttribute('data-licy-mp-group', group);
      presentGroups.add(group);
      if (!selectedGroup && (row.getAttribute('data-ces-model-selected') === 'true' || row.getAttribute('aria-selected') === 'true' || row.getAttribute('data-selected') === 'true')) {
        selectedGroup = group;
      }
      if (brand) {
        const oldSvg = row.querySelector('.ag-licy-brand-svg');
        if (!oldSvg || oldSvg.getAttribute('data-licy-brand-ver') !== '2') {
          if (oldSvg) oldSvg.remove();
          const svg = makeBrandSvg(d, brand);
          svg.setAttribute('data-licy-brand-ver', '2');
          const iconSlot = row.querySelector('[data-testid="model-selector-icon"]');
          if (iconSlot) {
            iconSlot.replaceChildren(svg);
          } else {
            const walker = d.createTreeWalker?.(row, 4);
            let labelEl = null, tn;
            while (walker && (tn = walker.nextNode())) {
              if ((tn.nodeValue || '').trim()) { labelEl = tn.parentElement; break; }
            }
            if (labelEl && labelEl !== row && labelEl.parentElement) {
              labelEl.parentElement.style.display = 'flex';
              labelEl.parentElement.style.alignItems = 'center';
              labelEl.parentElement.insertBefore(svg, labelEl);
            } else {
              row.insertBefore(svg, row.firstChild);
            }
          }
        }
      }
    }

    const orderedGroups = GROUPS.filter((g) => presentGroups.has(g.key));
    if (orderedGroups.length <= 1) return;

    let tabBar = panel.querySelector('.ag-licy-mp-tabs');
    const sig = 'v2:' + orderedGroups.map((g) => `${g.key}:${g.label}`).join(',');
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

  if (typeof document !== 'undefined' && document) {
    ensureMpStyle(document);
    G.__agLicyEnhanceModelPanel = enhanceModelPanel;
    try { G.__agLicyMpObserver?.disconnect?.(); } catch {}
    let mpTimer = 0;
    const scan = () => {
      mpTimer = 0;
      const panels = document.querySelectorAll('[data-testid="model-selector-panel"]');
      for (const p of panels) G.__agLicyEnhanceModelPanel?.(p);
      // Hide 3rd-party models inside Orchestrator submenu immediately (even before app restart)
      const subs = document.querySelectorAll('[data-ag-cs-model-submenu],[data-ag-cs-orch-l2],[data-ag-cs-orch-l3]');
      for (const sub of subs) {
        const rows = sub.querySelectorAll('[role="menuitem"],[role="option"],button');
        for (const r of rows) {
          if (/\//.test(r.textContent || '')) r.setAttribute('data-licy-mp-hidden', '1');
        }
      }
    };
    const sched = () => { if (!mpTimer) mpTimer = setTimeout(scan, 40); };
    const MO = typeof MutationObserver !== 'undefined' ? MutationObserver : null;
    if (MO && document.body) {
      const obs = new MO((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes || []) {
            if (n && n.nodeType === 1 && (n.matches?.('[data-testid="model-selector-panel"],[data-ag-cs-model-submenu],[data-ag-cs-orch-l2]') || n.querySelector?.('[data-testid="model-selector-panel"],[data-ag-cs-model-submenu],[data-ag-cs-orch-l2]'))) {
              sched();
              return;
            }
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
      G.__agLicyMpObserver = obs;
    }
    sched();
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
