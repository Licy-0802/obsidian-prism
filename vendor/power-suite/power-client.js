// Ch32 Power Suite main client controller
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const BINDING_NAME = '__agPrismPowerSuiteCall';
  const RESOLVER_NAME = '__agPrismPowerSuiteResolve';

  function createRpc(win) {
    let seq = 0;
    const pending = new Map();
    const prev = win[RESOLVER_NAME];
    const resolveFn = (id, res) => {
      const k = Number(id);
      if (!Number.isFinite(k) || !pending.has(k)) return;
      const entry = pending.get(k);
      pending.delete(k);
      clearTimeout(entry.timer);
      if (res && res.ok === false && res.error) entry.resolve(res);
      else entry.resolve(res);
    };
    win[RESOLVER_NAME] = resolveFn;

    const call = (action, payload) => new Promise((resolve, reject) => {
      const fn = win[BINDING_NAME];
      if (typeof fn !== 'function') return reject(new Error('binding_unavailable'));
      const id = ++seq;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error('rpc_timeout')); }, 8000);
      pending.set(id, { resolve, reject, timer });
      try {
        fn(JSON.stringify({ id, action, payload: payload || {} }));
      } catch (err) {
        clearTimeout(timer);
        pending.delete(id);
        reject(err);
      }
    });

    return {
      call,
      destroy() {
        for (const [, e] of pending) { clearTimeout(e.timer); e.reject(new Error('destroyed')); }
        pending.clear();
        if (win[RESOLVER_NAME] === resolveFn) {
          if (prev) win[RESOLVER_NAME] = prev;
          else delete win[RESOLVER_NAME];
        }
      },
    };
  }

  function createPowerSuiteController(opts) {
    const win = opts?.win || G;
    const doc = opts?.doc || win.document;
    const styles = G.__agPrismPowerSuiteStyles;
    const lpApi = G.__agPrismPowerSuiteLongPaste;
    const gitApi = G.__agPrismPowerSuiteGitPill;
    const hsApi = G.__agPrismPowerSuiteHistorySearch;
    const mcpApi = G.__agPrismPowerSuiteMcpCollapse;
    const sfApi = G.__agPrismPowerSuiteSlashFilter;
    if (!doc || !styles || !lpApi || !gitApi || !hsApi || !mcpApi) return null;

    let destroyed = false;
    const composer = G.__agPrismPowerSuiteComposer?.(win, doc);
    let toastTimer = null;
    let scanTimer = null;

    let styleEl = doc.getElementById(styles.STYLE_ID);
    if (!styleEl) {
      styleEl = doc.createElement('style');
      styleEl.id = styles.STYLE_ID;
      styleEl.textContent = styles.CSS;
      (doc.head || doc.documentElement).appendChild(styleEl);
    }

    const rootEl = doc.createElement('div');
    rootEl.id = 'ag-prism-power-root';
    rootEl.setAttribute('data-ag-ps-owned', '1');
    const toastEl = doc.createElement('div');
    toastEl.className = 'ag-prism-ps-toast';
    toastEl.setAttribute('data-visible', '0');
    const toastTxt = doc.createElement('span');
    const toastBtn = doc.createElement('button');
    toastBtn.type = 'button';
    toastBtn.className = 'ag-prism-ps-toast-btn';
    toastBtn.style.display = 'none';
    toastEl.append(toastTxt, toastBtn);
    rootEl.appendChild(toastEl);
    if (doc.body) doc.body.appendChild(rootEl);

    function showToast(msg, actLbl, onAct) {
      if (toastTimer) clearTimeout(toastTimer);
      toastTxt.textContent = String(msg || '');
      if (actLbl && typeof onAct === 'function') {
        toastBtn.textContent = actLbl;
        toastBtn.style.display = 'inline-flex';
        toastBtn.onclick = () => { toastEl.setAttribute('data-visible', '0'); onAct(); };
      } else {
        toastBtn.style.display = 'none';
        toastBtn.onclick = null;
      }
      toastEl.setAttribute('data-visible', '1');
      toastTimer = setTimeout(() => toastEl.setAttribute('data-visible', '0'), 3200);
    }

    const rpc = opts?.call ? { call: opts.call, destroy() {} } : createRpc(win);
    const longPaste = lpApi.createLongPasteModule({ win, doc, showToast });
    const gitPill = gitApi.createGitPillModule({ win, doc, rootEl, rpc, showToast });
    const historySearch = hsApi.createHistorySearchModule({ win, doc, rootEl, rpc, showToast });
    const mcpCollapse = mcpApi.createMcpCollapseModule({ doc });
    const slashFilter = sfApi ? sfApi.createSlashFilterModule({ win, doc }) : null;

    // Prevent Borealis workspace-fx from tagging image-preview button clicks as ag-br-chip-exiting
    const onAttPreviewGuard = (ev) => {
      if (destroyed) return;
      const t = ev?.target?.nodeType === 1 ? ev.target : ev?.target?.parentElement;
      const ch = t?.closest?.('[data-testid="input-attachment"],[data-testid="attached-context-pill"],[data-ag-attachment-chip="1"]');
      if (!ch) return;
      const btn = t.closest('button');
      if (!(t.tagName === 'IMG' || (btn && btn.querySelector('img,canvas,video')))) return;
      const clearExit = () => { if (!destroyed && ch.isConnected) ch.classList.remove('ag-br-chip-exiting'); };
      clearExit();
      setTimeout(clearExit, 0);
      setTimeout(clearExit, 60);
    };
    if (doc?.addEventListener) doc.addEventListener('click', onAttPreviewGuard, false);

    let cfgState = {
      longPasteToAttachment: 'on',
      gitBranchPill: 'on',
      historyFulltextSearch: 'off',
      mcpAutoCollapse: 'on',
      gdriveConfigSync: 'off',
    };

    function applyConfig(cfg) {
      if (!cfg || typeof cfg !== 'object') return;
      cfgState = {
        longPasteToAttachment: cfg.longPasteToAttachment === 'off' || cfg.longPasteToAttachment === false ? 'off' : 'on',
        gitBranchPill: cfg.gitBranchPill === 'off' || cfg.gitBranchPill === false ? 'off' : 'on',
        historyFulltextSearch: cfg.historyFulltextSearch === 'on' || cfg.historyFulltextSearch === true ? 'on' : 'off',
        mcpAutoCollapse: cfg.mcpAutoCollapse === 'off' || cfg.mcpAutoCollapse === false ? 'off' : 'on',
        gdriveConfigSync: cfg.gdriveConfigSync === 'on' || cfg.gdriveConfigSync === true ? 'on' : 'off',
      };
      longPaste.setEnabled(cfgState.longPasteToAttachment === 'on');
      gitPill.setEnabled(cfgState.gitBranchPill === 'on');
      historySearch.setEnabled(cfgState.historyFulltextSearch === 'on');
      mcpCollapse.setEnabled(cfgState.mcpAutoCollapse === 'on');
      scheduleMount();
    }

    function scheduleMount() {
      if (destroyed || scanTimer) return;
      scanTimer = setTimeout(() => {
        scanTimer = null;
        if (destroyed) return;
        gitPill.mountBar();
        historySearch.mountNav();
        mcpCollapse.sync();
        slashFilter?.sync();
        composer?.sync();
      }, 90);
    }

    let mo = null;
    if (typeof win.MutationObserver === 'function' && doc.body) {
      mo = new win.MutationObserver((muts) => {
        for (const m of muts) {
          const t = m.target;
          if (t && t.nodeType === 1 && t.closest?.('#ag-prism-power-root,#ag-prism-bookmarks-root')) continue;
          scheduleMount();
          return;
        }
      });
      mo.observe(doc.body, { childList: true, subtree: true });
    }

    applyConfig(opts?.config || cfgState);

    return {
      sync(cfg) { applyConfig(cfg); },
      openSearch() { historySearch.open(); },
      closeSearch() { historySearch.close(); },
      refreshGit() { return gitPill.refresh(true); },
      callRpc(action, payload) { return rpc.call(action, payload); },
      async saveMd(markdown, title) {
        const res = await rpc.call('save-md-download', { markdown, title: title || doc.title || 'conversation' }).catch(() => null);
        if (res?.ok) showToast(`\u5df2\u4fdd\u5b58\u81f3 ~/Downloads/${res.filename}`);
        return res;
      },
      getStatus() {
        return { destroyed, ...cfgState, searchOpen: historySearch.isOpen() };
      },
      getDebugState() {
        return { destroyed, ...cfgState, searchOpen: historySearch.isOpen(), git: gitPill.getDebug?.() || null };
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (toastTimer) clearTimeout(toastTimer);
        if (scanTimer) clearTimeout(scanTimer);
        if (mo) { try { mo.disconnect(); } catch {} mo = null; }
        if (doc?.removeEventListener) doc.removeEventListener('click', onAttPreviewGuard, false);
        longPaste.destroy();
        gitPill.destroy();
        historySearch.destroy();
        mcpCollapse.destroy();
        composer?.destroy();
        slashFilter?.destroy();
        rpc.destroy();
        rootEl.remove();
        for (const el of doc.querySelectorAll('[data-ag-ps-owned="1"]')) el.remove();
        const st = doc.getElementById(styles.STYLE_ID);
        if (st) st.remove();
      },
    };
  }

  const factory = { createPowerSuiteController };
  G.__agPrismPowerSuiteFactory = factory;
  if (typeof module === 'object' && module.exports) module.exports = factory;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
