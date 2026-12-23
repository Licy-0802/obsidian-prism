// Ch31 Message Bookmarks UI (zero innerHTML, Borealis & Classic adaptive)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STAR_PATH = 'M12 2.6l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.4l-5.8 3.06 1.11-6.46-4.7-4.58 6.49-.94L12 2.6z';
  const CLOSE_PATH = 'M6 6l12 12M18 6L6 18';

  function el(doc, tag, cls, attrs) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    return node;
  }

  function createSvg(doc, d, opts) {
    const o = opts || {};
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', String(o.size || 15));
    svg.setAttribute('height', String(o.size || 15));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', o.fill || 'none');
    svg.setAttribute('stroke', o.stroke || 'currentColor');
    svg.setAttribute('stroke-width', String(o.strokeWidth || 1.85));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = doc.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }

  function colorMeta(colors, id) {
    return colors.find((c) => c.id === id) || colors[0];
  }

  function fmtRelTime(ts) {
    const diff = Math.max(0, Date.now() - (Number(ts) || 0));
    const m = Math.floor(diff / 60000);
    if (m < 1) return '\u521a\u521a';
    if (m < 60) return m + 'm';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h';
    const d = Math.floor(h / 24);
    if (d < 30) return d + 'd';
    const dt = new Date(ts);
    return (dt.getMonth() + 1) + '/' + dt.getDate();
  }

  function isolateKeydown(node, onEnter, onEsc) {
    node.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape' && onEsc) { e.preventDefault(); onEsc(); }
      else if (e.key === 'Enter' && !e.shiftKey && onEnter) { e.preventDefault(); onEnter(); }
    });
  }

  function blurHostInput(doc) {
    try {
      const ae = doc?.activeElement;
      if (ae && ae !== doc.body && !ae.closest?.('#ag-prism-bookmarks-root')) ae.blur?.();
    } catch {}
  }

  function createBookmarksUi(opts) {
    const { win, doc, styles, handlers } = opts;
    const COLORS = styles.COLORS;
    let items = [];
    let isOpen = false;
    let searchQuery = '';
    let filterColor = 'all';
    let sortBy = 'updatedAt';
    let toastTimer = null;
    let popoverEl = null;
    let popoverCleanup = null;

    const rootEl = el(doc, 'div', '', { id: 'ag-prism-bookmarks-root', 'data-ag-bm-owned': '1' });
    const backdropEl = el(doc, 'div', 'ag-prism-bm-backdrop');
    const panelEl = el(doc, 'section', 'ag-prism-bm-panel', { role: 'dialog', 'aria-label': '\u6d88\u606f\u6536\u85cf' });
    const selBarEl = el(doc, 'button', 'ag-prism-bm-selbar', { type: 'button', 'data-ag-bm-owned': '1' });
    selBarEl.appendChild(createSvg(doc, STAR_PATH, { size: 13, fill: 'currentColor', stroke: 'currentColor' }));
    const selBarTxt = el(doc, 'span');
    selBarTxt.textContent = '\u6536\u85cf\u9009\u4e2d';
    selBarEl.appendChild(selBarTxt);

    const toastEl = el(doc, 'div', 'ag-prism-bm-toast', { 'data-visible': '0' });
    const toastTxt = el(doc, 'span');
    const toastBtn = el(doc, 'button', 'ag-prism-bm-toast-btn', { type: 'button' });
    toastBtn.style.display = 'none';
    toastEl.append(toastTxt, toastBtn);

    // Header
    const headEl = el(doc, 'div', 'ag-prism-bm-head');
    const headTitle = el(doc, 'div', 'ag-prism-bm-head-title');
    headTitle.appendChild(createSvg(doc, STAR_PATH, { size: 15, fill: '#D97706', stroke: '#D97706' }));
    const headTitleTxt = el(doc, 'span');
    headTitleTxt.textContent = '\u6d88\u606f\u6536\u85cf';
    const headCount = el(doc, 'span', 'ag-prism-bm-nav-badge');
    headTitle.append(headTitleTxt, headCount);

    const headActs = el(doc, 'div', 'ag-prism-bm-head-acts');
    const expMdBtn = el(doc, 'button', 'ag-prism-bm-mini-btn', { type: 'button', title: '\u5bfc\u51fa Markdown' });
    expMdBtn.textContent = 'MD';
    const expJsonBtn = el(doc, 'button', 'ag-prism-bm-mini-btn', { type: 'button', title: '\u5bfc\u51fa JSON' });
    expJsonBtn.textContent = 'JSON';
    const syncBtn = el(doc, 'button', 'ag-prism-bm-mini-btn', { type: 'button', title: '\u540c\u6b65\u914d\u7f6e\u4e0e\u6536\u85cf\u5230 Google Drive' });
    syncBtn.textContent = '\u4e91\u540c\u6b65';
    syncBtn.addEventListener('click', async () => {
      const ps = G.__agPrismPowerSuite;
      if (!ps?.callRpc) { showToast('\u4e91\u540c\u6b65\u670d\u52a1\u672a\u5c31\u7eea'); return; }
      const r = await ps.callRpc('gdrive-push', {}).catch(() => null);
      showToast(r?.ok ? `\u5df2\u540c\u6b65 ${r.files.length} \u4e2a\u6587\u4ef6\u5230 Google Drive` : '\u4e91\u540c\u6b65\u5931\u8d25');
    });
    const closeBtn = el(doc, 'button', 'ag-prism-bm-mini-btn ag-prism-bm-close', { type: 'button', 'aria-label': '\u5173\u95ed' });
    closeBtn.appendChild(createSvg(doc, CLOSE_PATH, { size: 14 }));
    headActs.append(expMdBtn, expJsonBtn, syncBtn, closeBtn);
    headEl.append(headTitle, headActs);

    // Toolbar
    const toolbarEl = el(doc, 'div', 'ag-prism-bm-toolbar');
    const searchInput = el(doc, 'input', 'ag-prism-bm-search', {
      type: 'search',
      placeholder: '\u641c\u7d22\u6807\u9898\u3001\u5185\u5bb9\u3001\u5907\u6ce8\u6216\u4f1a\u8bdd\u2026',
    });
    const filtersRow = el(doc, 'div', 'ag-prism-bm-filters');
    const dotsWrap = el(doc, 'div', 'ag-prism-bm-dots');
    const allDot = el(doc, 'button', 'ag-prism-bm-dot ag-prism-bm-dot-all', { type: 'button', 'data-color': 'all', 'data-active': '1' });
    allDot.textContent = '\u5168\u90e8';
    dotsWrap.appendChild(allDot);
    const dotBtns = [allDot];
    for (const c of COLORS) {
      const b = el(doc, 'button', 'ag-prism-bm-dot', { type: 'button', 'data-color': c.id, 'data-active': '0', title: c.zh });
      b.style.backgroundColor = c.hex;
      dotsWrap.appendChild(b);
      dotBtns.push(b);
    }

    const sortSel = el(doc, 'select', 'ag-prism-bm-sort', { 'aria-label': '\u6392\u5e8f' });
    for (const [val, label] of [['updatedAt', '\u6700\u8fd1\u66f4\u65b0'], ['createdAt', '\u6700\u8fd1\u6536\u85cf'], ['position', '\u6d88\u606f\u987a\u5e8f']]) {
      const opt = el(doc, 'option', '', { value: val });
      opt.textContent = label;
      sortSel.appendChild(opt);
    }
    filtersRow.append(dotsWrap, sortSel);
    toolbarEl.append(searchInput, filtersRow);

    const listEl = el(doc, 'div', 'ag-prism-bm-list');
    panelEl.append(headEl, toolbarEl, listEl);
    rootEl.append(backdropEl, panelEl, selBarEl, toastEl);

    // Sidebar nav entry
    const navBtn = el(doc, 'button', 'ag-prism-bm-nav-btn', {
      type: 'button',
      'data-ag-bm-owned': '1',
      'data-testid': 'ag-prism-bookmarks-nav',
      'data-open': '0',
      title: '\u6d88\u606f\u6536\u85cf',
    });
    const navLead = el(doc, 'span', 'ag-prism-bm-nav-lead');
    navLead.appendChild(createSvg(doc, STAR_PATH, { size: 16, strokeWidth: 1.8 }));
    const navLabel = el(doc, 'span');
    navLabel.textContent = '\u6536\u85cf';
    navLead.appendChild(navLabel);
    const navBadge = el(doc, 'span', 'ag-prism-bm-nav-badge', { 'data-empty': '1' });
    navBtn.append(navLead, navBadge);

    function syncBadges() {
      const n = items.length;
      navBadge.textContent = n > 0 ? String(n) : '';
      navBadge.setAttribute('data-empty', n > 0 ? '0' : '1');
      headCount.textContent = String(n);
      headCount.setAttribute('data-empty', n > 0 ? '0' : '1');
    }

    function positionPanel() {
      try {
        const nav = doc.querySelector('[data-testid="sidebar-navigation-items"]');
        const sb = nav?.closest?.('aside,[class*="sidebar"],[data-testid*="sidebar"]') || nav?.parentElement;
        const rect = sb?.getBoundingClientRect?.();
        const left = rect && rect.right > 40 && rect.right < (win.innerWidth - 340) ? Math.round(rect.right + 10) : 16;
        panelEl.style.left = left + 'px';
      } catch {
        panelEl.style.left = '256px';
      }
    }

    function setOpen(next) {
      isOpen = Boolean(next);
      if (isOpen) {
        positionPanel();
        renderList();
      } else {
        closePopover();
      }
      backdropEl.setAttribute('data-open', isOpen ? '1' : '0');
      panelEl.setAttribute('data-open', isOpen ? '1' : '0');
      navBtn.setAttribute('data-open', isOpen ? '1' : '0');
    }

    function filteredItems() {
      const q = searchQuery.trim().toLowerCase();
      const out = items.filter((b) => {
        if (filterColor !== 'all' && (b.color || 'amber') !== filterColor) return false;
        if (!q) return true;
        const hay = [b.title, b.note, b.excerpt, b.quoteText, b.conversationTitle, b.projectName].join(' ').toLowerCase();
        return hay.includes(q);
      });
      out.sort((a, b) => {
        if (sortBy === 'createdAt') return (b.createdAt || 0) - (a.createdAt || 0);
        if (sortBy === 'position') {
          const sa = a.stepIndex ?? a.domIndex ?? 0;
          const sb = b.stepIndex ?? b.domIndex ?? 0;
          return sa !== sb ? sa - sb : (a.createdAt || 0) - (b.createdAt || 0);
        }
        return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
      });
      return out;
    }

    function renderCard(bm) {
      const cm = colorMeta(COLORS, bm.color);
      const card = el(doc, 'div', 'ag-prism-bm-card', { 'data-bm-id': bm.id });
      const stripe = el(doc, 'span', 'ag-prism-bm-card-stripe');
      stripe.style.backgroundColor = cm.hex;
      card.appendChild(stripe);

      const top = el(doc, 'div', 'ag-prism-bm-card-top');
      const title = el(doc, 'span', 'ag-prism-bm-card-title');
      title.textContent = bm.title || bm.quoteText || bm.excerpt || '\u672a\u547d\u540d\u6536\u85cf';
      const role = el(doc, 'span', 'ag-prism-bm-role');
      role.textContent = bm.kind === 'selection' ? '\u5212\u8bcd' : (bm.role === 'user' ? '\u7528\u6237' : 'AI');
      top.append(title, role);
      card.appendChild(top);

      const bodyText = bm.kind === 'selection' && bm.quoteText ? bm.quoteText : bm.excerpt;
      if (bodyText) {
        const ex = el(doc, 'div', 'ag-prism-bm-card-excerpt');
        ex.textContent = bodyText;
        card.appendChild(ex);
      }
      if (bm.note) {
        const note = el(doc, 'div', 'ag-prism-bm-card-note');
        note.textContent = bm.note;
        card.appendChild(note);
      }

      const foot = el(doc, 'div', 'ag-prism-bm-card-foot');
      const time = el(doc, 'span', 'ag-prism-bm-card-time');
      time.textContent = fmtRelTime(bm.updatedAt || bm.createdAt);
      const acts = el(doc, 'div', 'ag-prism-bm-card-acts');

      const quoteBtn = el(doc, 'button', 'ag-prism-bm-act', { type: 'button' });
      quoteBtn.textContent = '\u5f15\u7528';
      quoteBtn.addEventListener('click', (e) => { e.stopPropagation(); handlers.onQuote(bm); });

      const editBtn = el(doc, 'button', 'ag-prism-bm-act', { type: 'button' });
      editBtn.textContent = '\u7f16\u8f91';
      editBtn.addEventListener('click', (e) => { e.stopPropagation(); openPopover(bm, editBtn.getBoundingClientRect()); });

      const delBtn = el(doc, 'button', 'ag-prism-bm-act ag-prism-bm-act-del', { type: 'button' });
      delBtn.textContent = '\u5220\u9664';
      delBtn.addEventListener('click', (e) => { e.stopPropagation(); handlers.onRemove(bm); });

      acts.append(quoteBtn, editBtn, delBtn);
      foot.append(time, acts);
      card.appendChild(foot);

      card.addEventListener('click', () => {
        setOpen(false);
        handlers.onJump(bm);
      });
      return card;
    }

    function renderList() {
      listEl.textContent = '';
      const list = filteredItems();
      if (!list.length) {
        const empty = el(doc, 'div', 'ag-prism-bm-empty');
        empty.textContent = items.length
          ? '\u6ca1\u6709\u5339\u914d\u7684\u6536\u85cf\u6761\u76ee'
          : '\u8fd8\u6ca1\u6709\u6536\u85cf\uff1a\u70b9\u51fb\u6d88\u606f\u64cd\u4f5c\u680f\u661f\u6807\u6216\u5212\u8bcd\u5373\u53ef\u6536\u85cf';
        listEl.appendChild(empty);
        return;
      }

      // Group by Project -> Conversation
      const projects = new Map();
      for (const bm of list) {
        const pKey = bm.projectName || '\u672a\u5206\u7ec4\u9879\u76ee';
        if (!projects.has(pKey)) projects.set(pKey, new Map());
        const convMap = projects.get(pKey);
        const cKey = bm.conversationId || 'unknown';
        if (!convMap.has(cKey)) convMap.set(cKey, { title: bm.conversationTitle || cKey, list: [] });
        convMap.get(cKey).list.push(bm);
      }

      for (const [pName, convMap] of projects.entries()) {
        const pGroup = el(doc, 'div', 'ag-prism-bm-proj-group');
        let pTotal = 0;
        for (const c of convMap.values()) pTotal += c.list.length;
        const pHead = el(doc, 'div', 'ag-prism-bm-proj-head');
        const pTitle = el(doc, 'span');
        pTitle.textContent = pName;
        const pCnt = el(doc, 'span');
        pCnt.textContent = String(pTotal);
        pHead.append(pTitle, pCnt);
        pGroup.appendChild(pHead);

        for (const conv of convMap.values()) {
          const cGroup = el(doc, 'div', 'ag-prism-bm-conv-group');
          const cHead = el(doc, 'div', 'ag-prism-bm-conv-head');
          cHead.textContent = conv.title;
          cGroup.appendChild(cHead);
          for (const bm of conv.list) cGroup.appendChild(renderCard(bm));
          pGroup.appendChild(cGroup);
        }
        listEl.appendChild(pGroup);
      }
    }

    function closePopover() {
      if (popoverCleanup) { try { popoverCleanup(); } catch {} popoverCleanup = null; }
      if (popoverEl) { popoverEl.remove(); popoverEl = null; }
    }

    function openPopover(bm, anchorRect) {
      closePopover();
      blurHostInput(doc);
      let chosenColor = bm.color || 'amber';
      const pop = el(doc, 'div', 'ag-prism-bm-pop', { role: 'dialog', 'aria-label': '\u7f16\u8f91\u6536\u85cf' });

      const head = el(doc, 'div', 'ag-prism-bm-pop-head');
      const hTitle = el(doc, 'span');
      hTitle.textContent = '\u7f16\u8f91\u6536\u85cf';
      const hClose = el(doc, 'button', 'ag-prism-bm-mini-btn ag-prism-bm-close', { type: 'button' });
      hClose.appendChild(createSvg(doc, CLOSE_PATH, { size: 13 }));
      hClose.addEventListener('click', closePopover);
      head.append(hTitle, hClose);

      const tLbl = el(doc, 'label', 'ag-prism-bm-field-lbl');
      tLbl.textContent = '\u6807\u9898';
      const tInput = el(doc, 'input', 'ag-prism-bm-input', { type: 'text', maxlength: '160' });
      tInput.value = bm.title || '';

      const nLbl = el(doc, 'label', 'ag-prism-bm-field-lbl');
      nLbl.textContent = '\u5907\u6ce8';
      const nInput = el(doc, 'textarea', 'ag-prism-bm-textarea', { rows: '3', maxlength: '1200', placeholder: '\u6dfb\u52a0\u5907\u6ce8\u2026' });
      nInput.value = bm.note || '';

      const cLbl = el(doc, 'label', 'ag-prism-bm-field-lbl');
      cLbl.textContent = '\u989c\u8272\u6807\u7b7e';
      const cRow = el(doc, 'div', 'ag-prism-bm-dots');
      const pDots = [];
      for (const c of COLORS) {
        const b = el(doc, 'button', 'ag-prism-bm-dot', { type: 'button', 'data-active': chosenColor === c.id ? '1' : '0', title: c.zh });
        b.style.backgroundColor = c.hex;
        b.addEventListener('click', () => {
          chosenColor = c.id;
          for (const d of pDots) d.btn.setAttribute('data-active', d.id === chosenColor ? '1' : '0');
        });
        cRow.appendChild(b);
        pDots.push({ id: c.id, btn: b });
      }

      const save = () => {
        handlers.onUpdate(bm.id, { title: tInput.value.trim(), note: nInput.value.trim(), color: chosenColor });
        closePopover();
      };

      isolateKeydown(tInput, save, closePopover);
      isolateKeydown(nInput, null, closePopover);

      const acts = el(doc, 'div', 'ag-prism-bm-pop-acts');
      const delBtn = el(doc, 'button', 'ag-prism-bm-btn-del', { type: 'button' });
      delBtn.textContent = '\u53d6\u6d88\u6536\u85cf';
      delBtn.addEventListener('click', () => { handlers.onRemove(bm); closePopover(); });
      const saveBtn = el(doc, 'button', 'ag-prism-bm-btn-pri', { type: 'button' });
      saveBtn.textContent = '\u4fdd\u5b58';
      saveBtn.addEventListener('click', save);
      acts.append(delBtn, saveBtn);

      pop.append(head, tLbl, tInput, nLbl, nInput, cLbl, cRow, acts);
      rootEl.appendChild(pop);
      popoverEl = pop;

      const vw = win.innerWidth || 1200;
      const vh = win.innerHeight || 800;
      const left = anchorRect ? Math.min(Math.max(12, anchorRect.left), vw - 312) : Math.max(12, Math.round((vw - 296) / 2));
      const top = anchorRect ? Math.min(Math.max(12, anchorRect.bottom + 8), vh - 310) : Math.max(12, Math.round((vh - 280) / 2));
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';

      const onDown = (e) => { if (popoverEl && !popoverEl.contains(e.target)) closePopover(); };
      const tId = setTimeout(() => doc.addEventListener('pointerdown', onDown, true), 0);
      popoverCleanup = () => { clearTimeout(tId); doc.removeEventListener('pointerdown', onDown, true); };
      setTimeout(() => { try { tInput.focus(); tInput.select(); } catch {} }, 16);
    }

    function showToast(msg, actionLabel, onAction) {
      if (toastTimer) clearTimeout(toastTimer);
      toastTxt.textContent = String(msg || '');
      if (actionLabel && typeof onAction === 'function') {
        toastBtn.textContent = actionLabel;
        toastBtn.style.display = 'inline-flex';
        toastBtn.onclick = () => { toastEl.setAttribute('data-visible', '0'); onAction(); };
      } else {
        toastBtn.style.display = 'none';
        toastBtn.onclick = null;
      }
      toastEl.setAttribute('data-visible', '1');
      toastTimer = setTimeout(() => toastEl.setAttribute('data-visible', '0'), 2800);
    }

    let pillBtnEl = null;

    function removePillBtn() {
      if (pillBtnEl) { pillBtnEl.remove(); pillBtnEl = null; }
      for (const n of doc.querySelectorAll('.ag-prism-bm-pill-btn')) n.remove();
    }

    function showSelectionBar(rect, onClick) {
      removePillBtn();
      const nativePill = doc.querySelector('.agy-selection-pill');
      if (nativePill) {
        selBarEl.style.display = 'none';
        selBarEl.onclick = null;
        const b = el(doc, 'button', 'ag-prism-bm-pill-btn', { type: 'button', 'data-ag-bm-owned': '1', title: '\u6536\u85cf\u9009\u4e2d' });
        b.appendChild(createSvg(doc, STAR_PATH, { size: 13, strokeWidth: 1.85 }));
        const lbl = el(doc, 'span');
        lbl.textContent = '\u6536\u85cf';
        b.appendChild(lbl);
        b.onmousedown = (e) => { e.preventDefault(); e.stopPropagation(); };
        b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); hideSelectionBar(); onClick(); };
        nativePill.appendChild(b);
        pillBtnEl = b;
        return;
      }
      const vw = win.innerWidth || 1200;
      const left = Math.min(Math.max(12, Math.round(rect.left + rect.width / 2 - 48)), vw - 116);
      const top = Math.max(12, Math.round(rect.top - 38));
      selBarEl.style.left = left + 'px';
      selBarEl.style.top = top + 'px';
      selBarEl.style.display = 'inline-flex';
      selBarEl.onmousedown = (e) => { e.preventDefault(); e.stopPropagation(); };
      selBarEl.onclick = (e) => { e.preventDefault(); e.stopPropagation(); hideSelectionBar(); onClick(); };
    }

    function hideSelectionBar() {
      removePillBtn();
      selBarEl.style.display = 'none';
      selBarEl.onclick = null;
    }

    function mountNavButton() {
      const container = doc.querySelector('[data-testid="sidebar-navigation-items"]');
      if (!container) return false;
      const anchor = container.querySelector('[data-testid="new-conversation-button"]') || container.firstElementChild;
      if (anchor && anchor !== navBtn) {
        if (navBtn.previousElementSibling !== anchor) anchor.insertAdjacentElement('afterend', navBtn);
      } else if (navBtn.parentElement !== container) {
        container.appendChild(navBtn);
      }
      return true;
    }

    // Wire events
    navBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); setOpen(!isOpen); });
    backdropEl.addEventListener('click', () => setOpen(false));
    closeBtn.addEventListener('click', () => setOpen(false));
    expMdBtn.addEventListener('click', () => handlers.onExport('md'));
    expJsonBtn.addEventListener('click', () => handlers.onExport('json'));
    searchInput.addEventListener('input', () => { searchQuery = searchInput.value; renderList(); });
    isolateKeydown(searchInput, null, () => setOpen(false));
    for (const b of dotBtns) {
      b.addEventListener('click', () => {
        filterColor = b.getAttribute('data-color') || 'all';
        for (const d of dotBtns) d.setAttribute('data-active', d === b ? '1' : '0');
        renderList();
      });
    }
    sortSel.addEventListener('change', () => { sortBy = sortSel.value || 'updatedAt'; renderList(); });

    const onGlobalKey = (e) => {
      if (e.key === 'Escape') {
        if (popoverEl) closePopover();
        else if (isOpen) setOpen(false);
      }
    };
    doc.addEventListener('keydown', onGlobalKey);
    if (doc.body && !rootEl.isConnected) doc.body.appendChild(rootEl);

    return {
      setBookmarks(next) {
        items = Array.isArray(next) ? next : [];
        syncBadges();
        if (isOpen) renderList();
      },
      mountNavButton,
      openPanel() { setOpen(true); },
      closePanel() { setOpen(false); },
      isPanelOpen() { return isOpen; },
      openPopover,
      closePopover,
      showToast,
      showSelectionBar,
      hideSelectionBar,
      createStarIcon(saved, hex) {
        return createSvg(doc, STAR_PATH, { size: 15, fill: saved ? (hex || '#D97706') : 'none', stroke: saved ? (hex || '#D97706') : 'currentColor' });
      },
      destroy() {
        if (toastTimer) clearTimeout(toastTimer);
        removePillBtn();
        closePopover();
        doc.removeEventListener('keydown', onGlobalKey);
        navBtn.remove();
        rootEl.remove();
      },
    };
  }

  const api = { createBookmarksUi };
  G.__agPrismMessageBookmarksUi = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
