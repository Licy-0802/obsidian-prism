// Ch32 Full-Text History Search Modal & Google Drive Sync quick actions
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SEARCH_PATH = 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35';

  function createSearchSvg(doc, size) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', String(size || 15));
    svg.setAttribute('height', String(size || 15));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.85');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', SEARCH_PATH);
    svg.appendChild(p);
    return svg;
  }

  function createHistorySearchModule({ win, doc, rootEl, rpc, showToast }) {
    let enabled = true;
    let allowSecrets = false;
    let isOpen = false;
    let scope = 'all';
    let searchTimer = null;
    let generation = 0;

    // Sidebar nav entry (placed right after Bookmarks or New Chat, skipped by sidebarNavFold)
    const navBtn = doc.createElement('button');
    navBtn.type = 'button';
    navBtn.className = 'ag-prism-ps-nav-btn';
    navBtn.setAttribute('data-ag-bm-owned', '1');
    navBtn.setAttribute('data-ag-ps-owned', '1');
    navBtn.setAttribute('data-testid', 'ag-prism-history-search-nav');
    navBtn.setAttribute('data-open', '0');
    navBtn.title = '\u5386\u53f2\u5168\u6587\u641c\u7d22 (\u2318\u21e7F)';
    const navLead = doc.createElement('span');
    navLead.className = 'ag-prism-ps-nav-lead';
    navLead.appendChild(createSearchSvg(doc, 15));
    const navLbl = doc.createElement('span');
    navLbl.textContent = '\u5168\u6587\u641c\u7d22';
    navLead.appendChild(navLbl);
    const navKbd = doc.createElement('span');
    navKbd.className = 'ag-prism-ps-nav-kbd';
    navKbd.textContent = '\u2318\u21e7F';
    navBtn.append(navLead, navKbd);

    // Modal
    const backdrop = doc.createElement('div');
    backdrop.className = 'ag-prism-ps-backdrop';
    const modal = doc.createElement('section');
    modal.className = 'ag-prism-ps-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', '\u5386\u53f2\u5bf9\u8bdd\u5168\u6587\u641c\u7d22');

    const head = doc.createElement('div');
    head.className = 'ag-prism-ps-mhead';
    const headRow = doc.createElement('div');
    headRow.className = 'ag-prism-ps-mhead-row';
    const input = doc.createElement('input');
    input.type = 'search';
    input.className = 'ag-prism-ps-input';
    input.placeholder = '\u641c\u7d22\u5386\u53f2\u6d88\u606f\u6b63\u6587\u3001\u4ee3\u7801\u5757\u6216\u7ec8\u7aef\u547d\u4ee4\u2026';
    headRow.appendChild(input);

    const tabsRow = doc.createElement('div');
    tabsRow.className = 'ag-prism-ps-tabs';
    const tabGrp = doc.createElement('div');
    tabGrp.className = 'ag-prism-ps-tab-grp';
    const tabBtns = [];
    for (const [id, label] of [['all', '\u5168\u90e8'], ['text', '\u6b63\u6587'], ['code', '\u4ee3\u7801'], ['command', '\u547d\u4ee4']]) {
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'ag-prism-ps-tab';
      b.setAttribute('data-scope', id);
      b.setAttribute('data-active', id === 'all' ? '1' : '0');
      b.textContent = label;
      b.addEventListener('click', () => {
        scope = id;
        for (const t of tabBtns) t.setAttribute('data-active', t === b ? '1' : '0');
        runSearch(input.value);
      });
      tabGrp.appendChild(b);
      tabBtns.push(b);
    }
    const metaEl = doc.createElement('span');
    metaEl.className = 'ag-prism-ps-meta';
    tabsRow.append(tabGrp, metaEl);
    head.append(headRow, tabsRow);

    const resultsEl = doc.createElement('div');
    resultsEl.className = 'ag-prism-ps-results';

    // Footer with Google Drive Sync quick buttons
    const foot = doc.createElement('div');
    foot.className = 'ag-prism-ps-foot';
    const syncInfo = doc.createElement('span');
    syncInfo.textContent = 'Google Drive \u914d\u7f6e\u540c\u6b65';
    const syncActs = doc.createElement('div');
    syncActs.className = 'ag-prism-ps-sync-acts';
    const pushBtn = doc.createElement('button');
    pushBtn.type = 'button';
    pushBtn.className = 'ag-prism-ps-mini-btn';
    pushBtn.textContent = '\u540c\u6b65\u5230\u4e91\u76d8';
    const pullBtn = doc.createElement('button');
    pullBtn.type = 'button';
    pullBtn.className = 'ag-prism-ps-mini-btn';
    pullBtn.textContent = '\u4ece\u4e91\u76d8\u6062\u590d';
    syncActs.append(pushBtn, pullBtn);
    foot.append(syncInfo, syncActs);

    modal.append(head, resultsEl, foot);
    rootEl.append(backdrop, modal);

    async function refreshSyncStatus() {
      const st = await rpc.call('gdrive-status', {}).catch(() => null);
      if (!st?.ok) return;
      if (!st.driveAvailable) syncInfo.textContent = '\u672a\u68c0\u6d4b\u5230\u672c\u673a Google Drive';
      else if (st.lastSyncAt) syncInfo.textContent = `\u4e91\u76d8\u5df2\u540c\u6b65 (${st.files.length} \u9879)`;
      else syncInfo.textContent = 'Google Drive \u5c31\u7eea';
    }

    pushBtn.addEventListener('click', async () => {
      const excludeSecrets = !allowSecrets;
      if (!excludeSecrets && !win.confirm?.('Include private keys and tokens in this Drive backup?')) return;
      const res = await rpc.call('gdrive-push', { excludeSecrets }).catch(() => null);
      if (res?.ok) {
        showToast?.(`\u5df2\u540c\u6b65 ${res.files.length} \u4e2a\u914d\u7f6e/\u6570\u636e\u6587\u4ef6\u5230 Google Drive`);
        refreshSyncStatus();
      } else {
        showToast?.('\u540c\u6b65\u5230 Google Drive \u5931\u8d25');
      }
    });

    pullBtn.addEventListener('click', async () => {
      const res = await rpc.call('gdrive-pull', {}).catch(() => null);
      if (res?.ok) {
        showToast?.(`\u5df2\u4ece Google Drive \u6062\u590d ${res.restored.length} \u4e2a\u6587\u4ef6`);
        refreshSyncStatus();
      } else {
        showToast?.(res?.error === 'sync_snapshot_not_found' ? '\u4e91\u76d8\u5c1a\u65e0\u540c\u6b65\u5feb\u7167' : '\u4ece\u4e91\u76d8\u6062\u590d\u5931\u8d25');
      }
    });

    function jumpToHit(hit) {
      setOpen(false);
      const anchor = G.__agPrismMessageBookmarksAnchor;
      if (!anchor) return;
      const ctx = anchor.readActiveContext(win, doc);
      const fakeBm = {
        conversationId: hit.conversationId,
        role: hit.role,
        stepIndex: hit.stepIndex,
        fingerprint: hit.fingerprint,
        excerpt: hit.snippet,
      };
      if (ctx.conversationId === hit.conversationId) {
        const jc = anchor.createJumpController(win, doc);
        jc.jumpInCurrent(fakeBm).finally(() => setTimeout(() => jc.destroy(), 3200));
        return;
      }
      anchor.navigateToConversation(win, doc, hit.conversationId);
      setTimeout(() => {
        const jc = anchor.createJumpController(win, doc);
        jc.jumpInCurrent(fakeBm).finally(() => setTimeout(() => jc.destroy(), 3200));
      }, 650);
    }

    async function runSearch(rawQ) {
      const q = String(rawQ || '').trim();
      const id = ++generation;
      if (q.length < 2) {
        resultsEl.textContent = '';
        metaEl.textContent = '\u8f93\u5165\u81f3\u5c11 2 \u4e2a\u5b57\u7b26\u5f00\u59cb\u68c0\u7d22';
        return;
      }
      metaEl.textContent = '\u641c\u7d22\u4e2d\u2026';
      const res = await rpc.call('history-search', { query: q, scope, limit: 40 }).catch(() => null);
      if (id !== generation) return;
      resultsEl.textContent = '';
      if (!res?.ok) { metaEl.textContent = '\u641c\u7d22\u5931\u8d25'; return; }
      metaEl.textContent = `${res.results.length} \u6761\u5339\u914d \u00b7 \u5df2\u626b\u63cf ${res.scannedConversations} \u4e2a\u4f1a\u8bdd`;
      if (!res.results.length) {
        const empty = doc.createElement('div');
        empty.className = 'ag-prism-ps-meta';
        empty.style.padding = '28px 12px';
        empty.style.textAlign = 'center';
        empty.textContent = '\u672a\u627e\u5230\u5339\u914d\u7684\u5386\u53f2\u8bb0\u5f55';
        resultsEl.appendChild(empty);
        return;
      }
      const kindMap = { text: '\u6b63\u6587', code: '\u4ee3\u7801', command: '\u547d\u4ee4' };
      for (const hit of res.results) {
        const card = doc.createElement('div');
        card.className = 'ag-prism-ps-hit';
        const top = doc.createElement('div');
        top.className = 'ag-prism-ps-hit-top';
        const title = doc.createElement('span');
        title.className = 'ag-prism-ps-hit-title';
        title.textContent = hit.conversationTitle || hit.conversationId;
        const badge = doc.createElement('span');
        badge.className = 'ag-prism-ps-badge';
        badge.textContent = `${kindMap[hit.kind] || hit.kind} \u00b7 ${hit.role === 'user' ? '\u7528\u6237' : 'AI'}`;
        top.append(title, badge);
        const snip = doc.createElement('div');
        snip.className = 'ag-prism-ps-hit-snip';
        if (hit.kind === 'code' || hit.kind === 'command') snip.setAttribute('data-mono', '1');
        snip.textContent = hit.snippet;
        card.append(top, snip);
        card.addEventListener('click', () => jumpToHit(hit));
        resultsEl.appendChild(card);
      }
    }

    function setOpen(next) {
      isOpen = Boolean(next);
      backdrop.setAttribute('data-open', isOpen ? '1' : '0');
      modal.setAttribute('data-open', isOpen ? '1' : '0');
      navBtn.setAttribute('data-open', isOpen ? '1' : '0');
      if (isOpen) {
        refreshSyncStatus();
        setTimeout(() => { try { input.focus(); input.select(); } catch {} }, 20);
      }
    }

    function mountNav() {
      if (!enabled) { navBtn.remove(); return false; }
      const container = doc.querySelector('[data-testid="sidebar-navigation-items"]');
      if (!container) return false;
      const anchor = container.querySelector('[data-testid="ag-prism-bookmarks-nav"]')
        || container.querySelector('[data-testid="new-conversation-button"]')
        || container.firstElementChild;
      if (anchor && anchor !== navBtn) {
        if (navBtn.previousElementSibling !== anchor) anchor.insertAdjacentElement('afterend', navBtn);
      } else if (navBtn.parentElement !== container) {
        container.appendChild(navBtn);
      }
      return true;
    }

    navBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); setOpen(!isOpen); });
    backdrop.addEventListener('click', () => setOpen(false));
    input.addEventListener('input', () => {
      generation++;
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => runSearch(input.value), 160);
    });
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') setOpen(false);
    });

    const onKey = (e) => {
      if (!enabled) return;
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && String(e.key || '').toLowerCase() === 'f') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        setOpen(false);
      }
    };
    doc.addEventListener('keydown', onKey, true);

    return {
      setAllowSecrets(v) { allowSecrets = v === true; },
      setEnabled(v) {
        enabled = Boolean(v);
        if (!enabled) { setOpen(false); navBtn.remove(); }
        else mountNav();
      },
      mountNav,
      open() { setOpen(true); },
      close() { setOpen(false); },
      isOpen() { return isOpen; },
      destroy() {
        enabled = false;
        generation++;
        if (searchTimer) clearTimeout(searchTimer);
        doc.removeEventListener('keydown', onKey, true);
        navBtn.remove();
        backdrop.remove();
        modal.remove();
      },
    };
  }

  const api = { createHistorySearchModule };
  G.__agPrismPowerSuiteHistorySearch = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
