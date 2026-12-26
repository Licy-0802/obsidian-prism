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

  // Sidebar-only windows should not receive composer styles or brand assets.
  UI.watchPicker = (doc, send) => {
    const selector = '[data-testid="agent-input-box"],[data-testid="model-selector-trigger"],[data-testid="model-selector-panel"],.ag-br-mp-sheet-top,.ag-br-orb-slot,.ag-br-completion-badge,#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],img[src*="agy-meme/assets/sticker"]';
    let observer, retry, attempts = 0, stopped = false;
    const request = () => {
      if (stopped || G.__agLicyEnhanceModelPanel) return;
      observer?.disconnect();
      send({ action: 'picker' });
      if (++attempts < 8) retry = setTimeout(request, 500);
    };
    const MO = doc.defaultView?.MutationObserver || G.MutationObserver;
    if (doc.querySelector?.(selector)) request();
    else if (MO && doc.body) {
      observer = new MO(records => {
        for (const m of records) for (const n of m.addedNodes || []) {
          if (n.matches?.(selector) || n.querySelector?.(selector)) return request();
        }
      });
      observer.observe(doc.body, { childList: true, subtree: true });
    }
    return () => {
      stopped = true;
      observer?.disconnect();
      if (retry) clearTimeout(retry);
      G.__agLicyDisposePicker?.();
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
