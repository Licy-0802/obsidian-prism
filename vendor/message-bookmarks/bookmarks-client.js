// Ch31 Message Bookmarks client controller (lifecycle, RPC, star injection, selection bookmarking, cross-chat jump)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const BINDING_NAME = '__agPrismBookmarksCall';
  const RESOLVER_NAME = '__agPrismBookmarksResolve';
  const JUMP_TTL_MS = 12000;

  function createRpc(win) {
    let seq = 0;
    const pending = new Map();
    const prevResolver = win[RESOLVER_NAME];
    const resolveFn = (id, res) => {
      try {
        const key = Number(id);
        if (!Number.isFinite(key) || !pending.has(key)) return;
        const entry = pending.get(key);
        pending.delete(key);
        clearTimeout(entry.timer);
        if (res && res.ok === false) entry.reject(new Error(res.error || 'rpc_error'));
        else entry.resolve(res);
      } catch {}
    };
    win[RESOLVER_NAME] = resolveFn;

    const call = (action, payload) => new Promise((resolve, reject) => {
      const fn = win[BINDING_NAME];
      if (typeof fn !== 'function') return reject(new Error('binding_unavailable'));
      const id = ++seq;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error('rpc_timeout'));
      }, 6000);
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
        for (const [, entry] of pending) {
          clearTimeout(entry.timer);
          entry.reject(new Error('destroyed'));
        }
        pending.clear();
        if (win[RESOLVER_NAME] === resolveFn) {
          if (prevResolver) win[RESOLVER_NAME] = prevResolver;
          else delete win[RESOLVER_NAME];
        }
      },
    };
  }

  function colorHex(colors, id) {
    const hit = colors.find((c) => c.id === id);
    return hit ? hit.hex : '#D97706';
  }

  function triggerDownload(win, doc, filename, content, mime) {
    try {
      const blob = new win.Blob([content], { type: mime });
      const url = win.URL.createObjectURL(blob);
      const a = doc.createElement('a');
      a.href = url;
      a.download = filename;
      doc.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { win.URL.revokeObjectURL(url); } catch {} }, 1500);
      return true;
    } catch { return false; }
  }

  function createMessageBookmarksController(opts) {
    const win = opts?.win || G;
    const doc = opts?.doc || win.document;
    const styles = G.__agPrismMessageBookmarksStyles;
    const anchorApi = G.__agPrismMessageBookmarksAnchor;
    const uiApi = G.__agPrismMessageBookmarksUi;
    if (!doc || !styles || !anchorApi || !uiApi) return null;

    let destroyed = false;
    let enabled = true;
    let bookmarks = [];
    let scanTimer = null;
    let pendingJump = null;
    let pendingJumpTimer = null;
    let lastPath = String(win.location?.pathname || '');

    // Inject style
    let styleEl = doc.getElementById(styles.STYLE_ID);
    if (!styleEl) {
      styleEl = doc.createElement('style');
      styleEl.id = styles.STYLE_ID;
      styleEl.textContent = styles.CSS;
      (doc.head || doc.documentElement).appendChild(styleEl);
    }

    const rpc = opts?.call ? { call: opts.call, destroy() {} } : createRpc(win);
    const jumpCtrl = anchorApi.createJumpController(win, doc);

    function setBookmarks(next) {
      bookmarks = Array.isArray(next) ? next : [];
      ui.setBookmarks(bookmarks);
      scheduleScan(16);
    }

    async function refreshFromHost() {
      if (destroyed || !enabled) return;
      try {
        const res = await rpc.call('list', {});
        if (!destroyed && Array.isArray(res?.bookmarks)) setBookmarks(res.bookmarks);
      } catch {}
    }

    async function handleStarClick(msg, btn) {
      const ctx = anchorApi.readActiveContext(win, doc);
      const existing = anchorApi.findBookmarkForAnchor(bookmarks, msg.anchor, ctx.conversationId);
      if (existing) {
        try {
          const res = await rpc.call('remove', { id: existing.id });
          if (Array.isArray(res?.bookmarks)) setBookmarks(res.bookmarks);
          ui.showToast('\u5df2\u53d6\u6d88\u6536\u85cf');
        } catch { ui.showToast('\u53d6\u6d88\u6536\u85cf\u5931\u8d25'); }
        return;
      }
      try {
        const res = await rpc.call('upsert', {
          conversationId: ctx.conversationId,
          conversationTitle: ctx.conversationTitle,
          projectId: ctx.projectId,
          projectName: ctx.projectName,
          role: msg.role,
          kind: 'message',
          stepIndex: msg.anchor.stepIndex,
          turnIndex: msg.anchor.turnIndex,
          domIndex: msg.anchor.domIndex,
          excerpt: msg.anchor.excerpt,
          fingerprint: msg.anchor.fingerprint,
          color: 'amber',
        });
        if (Array.isArray(res?.bookmarks)) setBookmarks(res.bookmarks);
        const saved = res?.bookmark;
        ui.showToast('\u5df2\u6536\u85cf', saved ? '\u7f16\u8f91' : '', () => {
          if (saved) ui.openPopover(saved, btn?.getBoundingClientRect?.());
        });
      } catch { ui.showToast('\u6536\u85cf\u5931\u8d25'); }
    }

    async function handleUpdate(id, patch) {
      try {
        const res = await rpc.call('update', { id, ...patch });
        if (Array.isArray(res?.bookmarks)) setBookmarks(res.bookmarks);
        ui.showToast('\u5df2\u4fdd\u5b58\u6536\u85cf');
      } catch { ui.showToast('\u4fdd\u5b58\u5931\u8d25'); }
    }

    async function handleRemove(bm) {
      try {
        const res = await rpc.call('remove', { id: bm.id });
        if (Array.isArray(res?.bookmarks)) setBookmarks(res.bookmarks);
        ui.showToast('\u5df2\u5220\u9664\u6536\u85cf');
      } catch { ui.showToast('\u5220\u9664\u5931\u8d25'); }
    }

    async function handleQuote(bm) {
      const body = bm.kind === 'selection' && bm.quoteText ? bm.quoteText : (bm.excerpt || bm.title || '');
      const quoted = body.split('\n').map((l) => '> ' + l).join('\n') + '\n\n';
      const r = await anchorApi.insertQuoteToComposer(win, doc, quoted);
      if (r.ok) ui.showToast(r.method === 'clipboard' ? '\u5df2\u590d\u5236\u5f15\u7528\u5230\u526a\u8d34\u677f' : '\u5df2\u5f15\u7528\u5230\u8f93\u5165\u6846');
      else ui.showToast('\u672a\u627e\u5230\u5f53\u524d\u8f93\u5165\u6846');
    }

    async function handleExport(fmt) {
      try {
        const action = fmt === 'json' ? 'export-json' : 'export-md';
        const res = await rpc.call(action, {});
        const text = fmt === 'json'
          ? (res?.data ? JSON.stringify(res.data, null, 2) : '')
          : String(res?.markdown || '');
        if (!text) { ui.showToast('\u6682\u65e0\u53ef\u5bfc\u51fa\u5185\u5bb9'); return; }
        let copied = false;
        try { if (win.navigator?.clipboard?.writeText) { await win.navigator.clipboard.writeText(text); copied = true; } } catch {}
        const d = new Date();
        const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
        const ext = fmt === 'json' ? 'json' : 'md';
        const mime = fmt === 'json' ? 'application/json;charset=utf-8' : 'text/markdown;charset=utf-8';
        triggerDownload(win, doc, 'obsidian-prism-bookmarks-' + stamp + '.' + ext, text, mime);
        ui.showToast(copied ? '\u5df2\u5bfc\u51fa\u5e76\u590d\u5236 ' + ext.toUpperCase() : '\u5df2\u5bfc\u51fa ' + ext.toUpperCase());
      } catch { ui.showToast('\u5bfc\u51fa\u5931\u8d25'); }
    }

    function clearPendingJump() {
      pendingJump = null;
      if (pendingJumpTimer) { clearTimeout(pendingJumpTimer); pendingJumpTimer = null; }
    }

    function pollPendingJump() {
      if (!pendingJump || destroyed) return;
      if (Date.now() > pendingJump.deadline) {
        clearPendingJump();
        ui.showToast('\u672a\u80fd\u5b9a\u4f4d\u5230\u76ee\u6807\u6d88\u606f');
        return;
      }
      const ctx = anchorApi.readActiveContext(win, doc);
      if (ctx.conversationId === pendingJump.bm.conversationId) {
        const bm = pendingJump.bm;
        clearPendingJump();
        setTimeout(() => {
          jumpCtrl.jumpInCurrent(bm).then((res) => {
            if (!res?.jumped) ui.showToast('\u672a\u5728\u5f53\u524d\u4f1a\u8bdd\u627e\u5230\u8be5\u6d88\u606f');
          });
        }, 220);
        return;
      }
      pendingJumpTimer = setTimeout(pollPendingJump, 260);
    }

    function handleJump(bm) {
      clearPendingJump();
      const ctx = anchorApi.readActiveContext(win, doc);
      if (!bm.conversationId || bm.conversationId === ctx.conversationId) {
        jumpCtrl.jumpInCurrent(bm).then((res) => {
          if (!res?.jumped) ui.showToast('\u672a\u5728\u5f53\u524d\u4f1a\u8bdd\u627e\u5230\u8be5\u6d88\u606f');
        });
        return;
      }
      const navMethod = anchorApi.navigateToConversation(win, doc, bm.conversationId);
      if (navMethod === 'none') {
        ui.showToast('\u65e0\u6cd5\u5207\u6362\u5230\u76ee\u6807\u4f1a\u8bdd');
        return;
      }
      pendingJump = { bm, deadline: Date.now() + JUMP_TTL_MS };
      pendingJumpTimer = setTimeout(pollPendingJump, 260);
    }

    const ui = uiApi.createBookmarksUi({
      win, doc, styles,
      handlers: {
        onJump: handleJump,
        onQuote: handleQuote,
        onUpdate: handleUpdate,
        onRemove: handleRemove,
        onExport: handleExport,
      },
    });

    function mountStarButtons() {
      if (destroyed || !enabled) return;
      ui.mountNavButton();
      const ctx = anchorApi.readActiveContext(win, doc);
      const msgs = anchorApi.collectMessages(doc);
      for (const msg of msgs) {
        const saved = anchorApi.findBookmarkForAnchor(bookmarks, msg.anchor, ctx.conversationId);
        if (saved) {
          msg.el.setAttribute('data-ag-bm-id', saved.id);
          if (saved.anchorKey) msg.el.setAttribute('data-ag-bm-key', saved.anchorKey);
        } else {
          msg.el.removeAttribute('data-ag-bm-id');
          msg.el.removeAttribute('data-ag-bm-key');
        }
        let row = anchorApi.findActionRow(doc, msg.el, msg.role);
        if (!row) {
          row = msg.el.querySelector('.ag-prism-bm-inline-actions');
          if (!row) {
            row = doc.createElement('div');
            row.className = 'ag-prism-bm-inline-actions';
            row.setAttribute('data-ag-bm-owned', '1');
            msg.el.appendChild(row);
          }
        } else {
          const staleInline = msg.el.querySelector('.ag-prism-bm-inline-actions');
          if (staleInline && staleInline !== row) staleInline.remove();
        }
        let btn = row.querySelector('.ag-prism-bm-msg-btn');
        if (!btn) {
          btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'ag-prism-bm-msg-btn';
          btn.setAttribute('data-ag-bm-owned', '1');
          row.appendChild(btn);
        }
        const savedFlag = saved ? '1' : '0';
        const hex = saved ? colorHex(styles.COLORS, saved.color) : '';
        if (btn.getAttribute('data-saved') !== savedFlag || btn.getAttribute('data-color') !== (saved?.color || '')) {
          btn.setAttribute('data-saved', savedFlag);
          btn.setAttribute('data-color', saved?.color || '');
          btn.title = saved ? '\u53d6\u6d88\u6536\u85cf\uff08\u53f3\u952e\u7f16\u8f91\uff09' : '\u6536\u85cf\u6b64\u6d88\u606f';
          btn.setAttribute('aria-label', btn.title);
          btn.textContent = '';
          btn.appendChild(ui.createStarIcon(Boolean(saved), hex));
        }
        btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); handleStarClick(msg, btn); };
        btn._agBmMsg = msg;
        if (!btn._agBmCtxBound) {
          btn._agBmCtxBound = true;
          btn.addEventListener('contextmenu', (e) => {
            const cur = anchorApi.findBookmarkForAnchor(bookmarks, btn._agBmMsg?.anchor, anchorApi.readActiveContext(win, doc).conversationId);
            if (!cur) return;
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            ui.openPopover(cur, btn.getBoundingClientRect());
          }, true);
        }
      }
    }

    function scheduleScan(ms) {
      if (destroyed || !enabled) return;
      if (scanTimer) return;
      scanTimer = setTimeout(() => {
        scanTimer = null;
        if (!destroyed && enabled) mountStarButtons();
      }, ms || 120);
    }

    // Text-selection bookmarking
    function checkSelection() {
      if (destroyed || !enabled) { ui.hideSelectionBar(); return; }
      const sel = win.getSelection?.();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) { ui.hideSelectionBar(); return; }
      const text = String(sel.toString() || '').trim();
      if (text.length < 2) { ui.hideSelectionBar(); return; }
      const range = sel.getRangeAt(0);
      const anc = range.commonAncestorContainer;
      const baseEl = anc?.nodeType === 1 ? anc : anc?.parentElement;
      if (!baseEl || baseEl.closest?.('#ag-prism-bookmarks-root')) { ui.hideSelectionBar(); return; }
      const msgEl = baseEl.closest?.('[data-testid="user-input-step"],[data-testid="agent-response"]');
      if (!msgEl) { ui.hideSelectionBar(); return; }
      const rect = range.getBoundingClientRect?.();
      if (!rect || (rect.width === 0 && rect.height === 0)) { ui.hideSelectionBar(); return; }
      ui.showSelectionBar(rect, async () => {
        const ctx = anchorApi.readActiveContext(win, doc);
        const role = msgEl.getAttribute('data-testid') === 'user-input-step' ? 'user' : 'assistant';
        const all = anchorApi.collectMessages(doc);
        const hit = all.find((m) => m.el === msgEl);
        const res = await rpc.call('upsert', {
          conversationId: ctx.conversationId,
          conversationTitle: ctx.conversationTitle,
          projectId: ctx.projectId,
          projectName: ctx.projectName,
          role,
          kind: 'selection',
          quoteText: text.slice(0, 600),
          title: text.replace(/\s+/g, ' ').slice(0, 64),
          excerpt: hit?.anchor?.excerpt || text.slice(0, 800),
          fingerprint: hit?.anchor?.fingerprint || anchorApi.normFp(text),
          stepIndex: hit?.anchor?.stepIndex ?? null,
          turnIndex: hit?.anchor?.turnIndex ?? null,
          domIndex: hit?.anchor?.domIndex ?? 0,
          color: 'amber',
        }).catch(() => null);
        try { win.getSelection?.()?.removeAllRanges?.(); } catch {}
        if (res && Array.isArray(res.bookmarks)) setBookmarks(res.bookmarks);
        if (res?.bookmark) ui.openPopover(res.bookmark, rect);
        else ui.showToast('\u5212\u8bcd\u6536\u85cf\u5931\u8d25');
      });
    }

    const onMouseUp = () => setTimeout(checkSelection, 10);
    const onScrollHide = () => ui.hideSelectionBar();
    const onPopState = () => {
      const cur = String(win.location?.pathname || '');
      if (cur !== lastPath) { lastPath = cur; scheduleScan(180); }
    };
    doc.addEventListener('mouseup', onMouseUp, true);
    doc.addEventListener('scroll', onScrollHide, true);
    win.addEventListener('popstate', onPopState);

    let mo = null;
    if (typeof win.MutationObserver === 'function' && doc.body) {
      mo = new win.MutationObserver((muts) => {
        for (const m of muts) {
          const t = m.target;
          if (t && t.nodeType === 1 && t.closest?.('#ag-prism-bookmarks-root')) continue;
          scheduleScan(140);
          return;
        }
      });
      mo.observe(doc.body, { childList: true, subtree: true });
    }

    refreshFromHost();
    scheduleScan(60);

    return {
      sync(cfg) {
        if (cfg && cfg.messageBookmarks === 'off') { enabled = false; return; }
        enabled = true;
        refreshFromHost();
        scheduleScan(60);
      },
      applyHostBookmarks(next) {
        if (!destroyed && Array.isArray(next)) setBookmarks(next);
      },
      openPanel() { ui.openPanel(); },
      closePanel() { ui.closePanel(); },
      getStatus() {
        return { enabled, destroyed, count: bookmarks.length, panelOpen: ui.isPanelOpen() };
      },
      getDebugState() {
        return { enabled, destroyed, count: bookmarks.length, panelOpen: ui.isPanelOpen(), hasPendingJump: Boolean(pendingJump) };
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        enabled = false;
        clearPendingJump();
        if (scanTimer) { clearTimeout(scanTimer); scanTimer = null; }
        if (mo) { try { mo.disconnect(); } catch {} mo = null; }
        doc.removeEventListener('mouseup', onMouseUp, true);
        doc.removeEventListener('scroll', onScrollHide, true);
        win.removeEventListener('popstate', onPopState);
        jumpCtrl.destroy();
        ui.destroy();
        rpc.destroy();
        for (const el of doc.querySelectorAll('[data-ag-bm-owned="1"]')) el.remove();
        for (const el of doc.querySelectorAll('[data-ag-bm-id],[data-ag-bm-key]')) {
          el.removeAttribute('data-ag-bm-id');
          el.removeAttribute('data-ag-bm-key');
        }
        const st = doc.getElementById(styles.STYLE_ID);
        if (st) st.remove();
      },
    };
  }

  const factory = { createMessageBookmarksController };
  G.__agPrismMessageBookmarksFactory = factory;
  if (typeof module === 'object' && module.exports) module.exports = factory;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
