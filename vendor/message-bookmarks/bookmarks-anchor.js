// Ch31 Message Bookmarks anchor extraction, cross-conversation navigation, jump stabilizer, and Lexical-safe quote insertion
// Adapted from agy-bookmarks (MIT, Copyright (c) 2026 LNPANDY).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const HIGHLIGHT_MS = 1850;
  const normFp = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const parseIntNN = (v) => {
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0) return v;
    if (typeof v === 'string' && /^\d+$/.test(v.trim())) { const n = Number(v.trim()); return Number.isInteger(n) && n >= 0 ? n : null; }
    return null;
  };
  const fnv1a = (s) => {
    let h = 0x811c9dc5;
    const str = String(s || '');
    for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16).padStart(8, '0');
  };
  const strongFpMatch = (a, b) => Boolean(a && b && (a === b || (a.length >= 40 && b.length >= 40 && (a.includes(b) || b.includes(a)))));

  function findFiber(el) {
    if (!el || typeof el !== 'object') return null;
    for (const k of Object.keys(el)) if (k.startsWith('__reactFiber$')) return el[k];
    return null;
  }

  function findContext(doc, pred) {
    if (!doc) return null;
    const sample = doc.querySelector('[data-testid="agent-response"],[data-testid="user-input-step"],[data-testid="conversation-view"],main,#root') || doc.body?.firstElementChild;
    if (!sample) return null;
    let top = findFiber(sample);
    if (!top) return null;
    for (let i = 0; i < 200 && top; i += 1) {
      const v = top.memoizedProps?.value;
      if (v && pred(v)) return v;
      if (!top.return) break;
      top = top.return;
    }
    const q = [top], seen = new Set();
    let n = 0;
    while (q.length && n < 2400) {
      const cur = q.shift();
      if (!cur || seen.has(cur)) continue;
      seen.add(cur); n += 1;
      const v = cur.memoizedProps?.value;
      if (v && pred(v)) return v;
      if (cur.child) q.push(cur.child);
      if (cur.sibling) q.push(cur.sibling);
    }
    return null;
  }

  function findTurnForStep(turns, stepIdx) {
    if (!Array.isArray(turns) || !turns.length || stepIdx == null) return -1;
    let best = -1;
    for (let i = 0; i < turns.length; i += 1) {
      const t = turns[i];
      if (!t) continue;
      const st = parseIntNN(t.startStepIndex);
      if (st === null) continue;
      if (st === stepIdx) return i;
      const en = parseIntNN(t.endStepIndex);
      if (en !== null && stepIdx >= st && stepIdx <= en) return i;
      if (st <= stepIdx) best = i;
      else if (best >= 0) break;
    }
    return best;
  }

  function readActiveContext(win, doc) {
    let cid = '';
    try { cid = String(G.__agPrismHostLsBridge?.readCascadeId?.() || '').trim(); } catch {}
    if (!cid) {
      const m = /^\/c\/([a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127})/.exec(String(win?.location?.pathname || ''));
      if (m) cid = m[1];
    }
    if (!cid) {
      const sel = doc?.querySelector?.('[data-testid="conversation-row-sidebar"][data-selected="true"],.ag-prism-part-conv-row[data-selected="true"]');
      cid = String(sel?.getAttribute?.('data-cascade-id') || '').trim();
    }
    let title = String(doc?.title || '').replace(/\s*[-|–—]\s*Antigravity\s*$/i, '').trim();
    if (/^antigravity$/i.test(title)) title = '';
    let projectId = '', projectName = '';
    try {
      const parts = title.split(' - ');
      if (parts.length >= 2) {
        title = parts[0].trim();
        const candProj = parts[parts.length - 1].trim();
        if (candProj && !/^outside of project$/i.test(candProj)) projectName = candProj;
      }
      const pHost = G.__agPrismProjectPartitionsHost;
      if (cid && pHost?.createHostReader) {
        const reader = pHost.createHostReader(doc, win);
        const projRes = reader.readProjects?.();
        if (projRes?.projects?.length) {
          const map = reader.readConversationsByProject?.(projRes.projects, '');
          if (map) {
            for (const p of projRes.projects) {
              const list = map.get(p.id) || [];
              const hit = list.find((c) => c.cascadeId === cid);
              if (hit) { projectId = p.id; projectName = p.name || projectName; if (hit.title) title = hit.title; break; }
            }
          }
        }
      }
    } catch {}
    return { conversationId: cid, conversationTitle: title || cid || 'Current Chat', projectId, projectName };
  }

  function readStepIdxDom(el, role) {
    if (!el?.getAttribute) return null;
    const direct = parseIntNN(el.getAttribute('data-step-index'));
    if (direct !== null) return direct;
    const anc = el.closest?.('[data-step-index]');
    if (anc) { const a = parseIntNN(anc.getAttribute('data-step-index')); if (a !== null) return a; }
    if (role === 'assistant' && el.querySelectorAll) {
      const list = el.querySelectorAll('[data-step-index]');
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const v = parseIntNN(list[i].getAttribute('data-step-index'));
        if (v !== null) return v;
      }
    }
    return null;
  }

  function extractFiberIndices(doc, el, role) {
    let stepIndex = readStepIdxDom(el, role), turnIndex = null, cSteps = null, slice = null, turns = null;
    let cur = el;
    for (let d = 0; cur && d < 4; d += 1, cur = cur.parentElement) {
      let f = findFiber(cur);
      for (let fd = 0; f && fd < 42; fd += 1, f = f.return) {
        const p = f.memoizedProps;
        if (!p || typeof p !== 'object') continue;
        if (stepIndex === null) {
          for (const v of [p.userStepIndex, p.stepIndex, p.startStepIndex, p.metadata?.stepIndex, p.turn?.startStepIndex]) {
            const n = parseIntNN(v); if (n !== null) { stepIndex = n; break; }
          }
          if (stepIndex === null && role === 'user') {
            const k = parseIntNN(f.key); if (k !== null && (p.cascadeId || p.step || p.metadata)) stepIndex = k;
          }
        }
        if (turnIndex === null) {
          for (const v of [p.turnIndex, p.turn?.turnIndex, p.turn?.index]) {
            const n = parseIntNN(v); if (n !== null) { turnIndex = n; break; }
          }
        }
        if (!cSteps && Array.isArray(p.container?.steps) && p.container.steps.length) cSteps = p.container.steps;
        if (!slice && Array.isArray(p.trajectorySlice?.stepsInSlice)) slice = p.trajectorySlice;
        if (!turns && typeof p.value?.jumpTo === 'function' && Array.isArray(p.value?.turns)) turns = p.value.turns;
      }
    }
    if (stepIndex === null && cSteps && slice) {
      const base = parseIntNN(slice.stepsSlice?.startIndex) ?? 0;
      for (let i = cSteps.length - 1; i >= 0; i -= 1) {
        const pos = slice.stepsInSlice.indexOf(cSteps[i]);
        if (pos >= 0) { stepIndex = base + pos; break; }
      }
    }
    if (turnIndex === null && stepIndex !== null) {
      if (!turns) turns = findContext(doc, (v) => typeof v.jumpTo === 'function' && Array.isArray(v.turns))?.turns || null;
      if (turns) { const idx = findTurnForStep(turns, stepIndex); if (idx >= 0) turnIndex = idx; }
    }
    return { stepIndex, turnIndex };
  }

  function extractExcerpt(el) {
    if (!el) return '';
    const out = [];
    const skip = (n) => {
      if (!n || n.nodeType !== 1) return false;
      const tag = String(n.tagName || '').toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'BUTTON') return true;
      const cls = String(n.className || '');
      if (/\bsr-only\b/.test(cls) || n.getAttribute?.('aria-hidden') === 'true') return true;
      return Boolean(n.hasAttribute?.('data-ag-bm-owned') || n.getAttribute?.('data-testid') === 'user-message-actions');
    };
    const walk = (n) => {
      if (!n) return;
      if (n.nodeType === 3) { if (n.nodeValue) out.push(n.nodeValue); return; }
      if (n.nodeType === 1) {
        if (skip(n)) return;
        const tag = String(n.tagName || '').toUpperCase();
        if (tag === 'BR') { out.push('\n'); return; }
        for (const ch of n.childNodes || []) walk(ch);
        if (/^(P|DIV|LI|PRE|H[1-6])$/.test(tag)) out.push('\n');
      }
    };
    walk(el);
    return out.join('').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().replace(/^Agent\s+(?:said|working)\s+/i, '').slice(0, 800);
  }

  function collectMessages(doc) {
    if (!doc?.querySelectorAll) return [];
    const res = [];
    let u = 0, a = 0;
    for (const el of doc.querySelectorAll('[data-testid="user-input-step"]')) {
      if (el.closest?.('#ag-prism-bookmarks-root')) continue;
      const idx = extractFiberIndices(doc, el, 'user'), excerpt = extractExcerpt(el), fp = normFp(excerpt);
      res.push({ el, role: 'user', domIndex: u, anchor: { role: 'user', stepIndex: idx.stepIndex, turnIndex: idx.turnIndex, domIndex: u, excerpt, fingerprint: fp, fingerprintHash: fnv1a('user:' + fp), id: el.getAttribute?.('data-ag-bm-id') || '', anchorKey: el.getAttribute?.('data-ag-bm-key') || '' } });
      u += 1;
    }
    for (const el of doc.querySelectorAll('[data-testid="agent-response"]')) {
      if (el.closest?.('#ag-prism-bookmarks-root')) continue;
      const idx = extractFiberIndices(doc, el, 'assistant'), excerpt = extractExcerpt(el), fp = normFp(excerpt);
      res.push({ el, role: 'assistant', domIndex: a, anchor: { role: 'assistant', stepIndex: idx.stepIndex, turnIndex: idx.turnIndex, domIndex: a, excerpt, fingerprint: fp, fingerprintHash: fnv1a('assistant:' + fp), id: el.getAttribute?.('data-ag-bm-id') || '', anchorKey: el.getAttribute?.('data-ag-bm-key') || '' } });
      a += 1;
    }
    return res;
  }

  function findBookmarkForAnchor(bookmarks, anchor, cid) {
    if (!anchor || !Array.isArray(bookmarks)) return null;
    const cands = bookmarks.filter((b) => b.kind !== 'selection' && (!cid || !b.conversationId || b.conversationId === cid) && (!b.role || b.role === anchor.role));
    if (anchor.id) { const h = cands.find((b) => b.id === anchor.id); if (h) return h; }
    if (anchor.anchorKey) { const h = cands.find((b) => b.anchorKey === anchor.anchorKey); if (h) return h; }
    if (anchor.stepIndex != null) { const h = cands.find((b) => b.stepIndex === anchor.stepIndex); if (h) return h; }
    if (anchor.fingerprint) {
      const h = cands.find((b) => strongFpMatch(anchor.fingerprint, normFp(b.fingerprint || b.excerpt || '')));
      if (h) return h;
    }
    return cands.find((b) => b.stepIndex == null && !b.fingerprint && b.domIndex === anchor.domIndex) || null;
  }

  function findActionRow(doc, msgEl, role) {
    if (role === 'user') {
      const direct = msgEl.querySelector?.('[data-testid="user-message-actions"]');
      if (direct) return direct;
      let cur = msgEl.parentElement;
      for (let d = 0; cur && d < 3 && cur !== doc.body; d += 1, cur = cur.parentElement) {
        if (cur.querySelectorAll('[data-testid="user-input-step"]').length !== 1) break;
        const a = cur.querySelector('[data-testid="user-message-actions"]');
        if (a) return a;
      }
      return null;
    }
    const scopes = [msgEl];
    const tc = msgEl.closest?.('[data-turn-content]');
    if (tc && tc !== msgEl && tc.querySelectorAll('[data-testid="agent-response"]').length === 1) scopes.push(tc);
    let cur = msgEl.parentElement;
    for (let d = 0; cur && d < 5 && cur !== doc.body; d += 1, cur = cur.parentElement) {
      if (cur.querySelectorAll('[data-testid="agent-response"]').length === 1 && cur.querySelectorAll('[data-testid="user-input-step"]').length === 0) {
        if (!scopes.includes(cur)) scopes.push(cur);
      } else break;
    }
    for (const sc of scopes) {
      for (const sel of [
        '[aria-label="Bad response"]', '[aria-label="Good response"]', 'button[aria-label="Copy"]',
        '[aria-label="\u4e0d\u4f73\u56de\u7b54"]', '[aria-label="\u4f18\u8d28\u56de\u7b54"]', 'button[aria-label="\u590d\u5236"]',
      ]) {
        for (const btn of sc.querySelectorAll(sel)) {
          if (btn.closest?.('[data-testid="user-input-step"],#ag-prism-bookmarks-root')) continue;
          if (btn.parentElement) return btn.parentElement;
        }
      }
    }
    return null;
  }

  function findInternals(doc) {
    const sample = doc?.querySelector?.('[data-testid="agent-response"],[data-testid="user-input-step"],[data-testid="autoscroll-viewport"]');
    if (!sample) return { stopAutoScroll: null, pagination: null };
    let f = findFiber(sample), stopAutoScroll = null, pagination = null;
    for (let d = 0; f && d < 60 && (!stopAutoScroll || !pagination); d += 1, f = f.return) {
      const p = f.memoizedProps;
      if (!p || typeof p !== 'object') continue;
      if (!stopAutoScroll && typeof p.stopAutoScroll === 'function') stopAutoScroll = p.stopAutoScroll;
      if (!pagination && typeof p.paginationRef?.current?.navigateTo === 'function') pagination = p.paginationRef.current;
    }
    return { stopAutoScroll, pagination };
  }

  function locateInDom(doc, bm, allowDomFb) {
    const all = collectMessages(doc);
    const pool = bm.role ? all.filter((n) => n.role === bm.role) : all;
    const list = pool.length ? pool : all;
    if (bm.stepIndex != null) {
      const h = list.find((n) => n.anchor.stepIndex === bm.stepIndex);
      if (h) return { el: h.el, strategy: 'stepIndex' };
    }
    const fp = normFp(bm.fingerprint || bm.excerpt || '');
    if (fp) {
      const h = list.find((n) => strongFpMatch(n.anchor.fingerprint, fp));
      if (h) return { el: h.el, strategy: 'fingerprint' };
    }
    if (bm.turnIndex != null) {
      const hits = list.filter((n) => n.anchor.turnIndex === bm.turnIndex);
      if (hits.length === 1) return { el: hits[0].el, strategy: 'turnIndex' };
    }
    if (allowDomFb && bm.stepIndex == null && !fp && typeof bm.domIndex === 'number') {
      const h = list.find((n) => n.domIndex === bm.domIndex);
      if (h) return { el: h.el, strategy: 'domIndex' };
    }
    return null;
  }

  function findQuoteEl(container, quoteText) {
    const target = normFp(quoteText);
    if (!container?.querySelectorAll || target.length < 2) return null;
    const needle = target.slice(0, Math.min(48, target.length));
    let best = null, bestLen = Infinity;
    for (const node of container.querySelectorAll('p,li,pre,blockquote,td,th,h1,h2,h3,h4,h5,h6,div')) {
      if (node.closest?.('#ag-prism-bookmarks-root')) continue;
      const txt = normFp(node.textContent || '');
      if (txt && (txt.includes(target) || (needle.length >= 10 && txt.includes(needle))) && txt.length < bestLen) {
        best = node; bestLen = txt.length;
      }
    }
    return best;
  }

  function navigateToConversation(win, doc, cid) {
    const targetPath = '/c/' + encodeURIComponent(cid);
    const router = findContext(doc, (v) => typeof v.navigate === 'function');
    if (router) { try { router.navigate(targetPath); return 'router'; } catch {} }
    for (const sel of [`[data-testid="conversation-row-sidebar"][data-cascade-id="${cid}"]`, `.ag-prism-part-conv-row[data-cascade-id="${cid}"]`, `a[href*="/c/${cid}"]`]) {
      const hit = doc?.querySelector?.(sel);
      if (hit) { try { hit.click(); return 'sidebar'; } catch {} }
    }
    if (win?.history?.pushState) {
      try { win.history.pushState({}, '', targetPath); win.dispatchEvent?.(new win.PopStateEvent('popstate')); return 'history'; } catch {}
    }
    return 'none';
  }

  function createJumpController(win, doc) {
    let token = 0, unlock = null, disposed = false;
    const timers = new Set();
    const delay = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!disposed) fn(); }, ms); timers.add(id); return id; };
    const cancelLock = () => { if (unlock) { const f = unlock; unlock = null; try { f(); } catch {} } };

    const pulse = (el) => {
      if (!el?.classList) return;
      el.classList.remove('ag-prism-bm-highlight');
      void el.offsetWidth;
      el.classList.add('ag-prism-bm-highlight');
      delay(() => el.classList?.remove('ag-prism-bm-highlight'), HIGHLIGHT_MS);
    };

    const getViewport = (el) => {
      const known = doc?.querySelector?.('[data-testid="autoscroll-viewport"]');
      if (known) return known;
      for (let p = el?.parentElement; p; p = p.parentElement) {
        try {
          const st = win?.getComputedStyle?.(p);
          if (st && /(auto|scroll)/.test(st.overflowY || '') && p.scrollHeight > p.clientHeight + 20) return p;
        } catch {}
      }
      return null;
    };

    const align = (el, vp) => {
      if (vp && el?.getBoundingClientRect && vp.getBoundingClientRect && typeof vp.scrollTop === 'number') {
        const vr = vp.getBoundingClientRect(), er = el.getBoundingClientRect();
        if (vr.height > 0) {
          const offset = Math.max(72, Math.min(160, Math.round(vr.height * 0.24)));
          const drift = er.top - (vr.top + offset);
          if (Math.abs(drift) > 4) vp.scrollTop = Math.max(0, vp.scrollTop + drift);
          return;
        }
      }
      try { el.scrollIntoView?.({ behavior: 'auto', block: 'center' }); } catch {}
    };

    const lockScroll = (bm, initialEl, myTok) => {
      cancelLock();
      let target = initialEl, vp = getViewport(target);
      try { findInternals(doc).stopAutoScroll?.(); } catch {}
      align(target, vp);
      pulse(target);
      if (!vp || !vp.getBoundingClientRect || !target?.getBoundingClientRect) return;
      const start = Date.now();
      let lastFix = start, rafId = 0, released = false;
      const evs = ['wheel', 'pointerdown', 'touchstart'];
      const release = () => {
        if (released) return;
        released = true;
        if (unlock === release) unlock = null;
        if (rafId) win?.cancelAnimationFrame?.(rafId);
        for (const ev of evs) try { vp.removeEventListener(ev, release, { passive: true }); } catch {}
      };
      for (const ev of evs) try { vp.addEventListener(ev, release, { passive: true }); } catch {}
      unlock = release;
      const tick = () => {
        if (released || disposed || myTok !== token) { release(); return; }
        const now = Date.now();
        if (now - start >= 2800 || now - lastFix >= 650) { release(); return; }
        if (!target?.isConnected) {
          const hit = locateInDom(doc, bm, false);
          if (hit?.el) { target = bm.kind === 'selection' && bm.quoteText ? (findQuoteEl(hit.el, bm.quoteText) || hit.el) : hit.el; vp = getViewport(target) || vp; pulse(target); }
        }
        if (target?.isConnected) {
          const vr = vp.getBoundingClientRect(), er = target.getBoundingClientRect();
          const drift = er.top - (vr.top + Math.max(72, Math.min(160, Math.round(vr.height * 0.24))));
          if (Math.abs(drift) > 16) {
            try { findInternals(doc).stopAutoScroll?.(); } catch {}
            vp.scrollTop = Math.max(0, vp.scrollTop + drift);
            lastFix = now;
          }
        }
        if (!released && !disposed) rafId = win?.requestAnimationFrame ? win.requestAnimationFrame(tick) : delay(tick, 40);
      };
      rafId = win?.requestAnimationFrame ? win.requestAnimationFrame(tick) : delay(tick, 40);
    };

    const tryVirtual = (bm) => {
      try { findInternals(doc).stopAutoScroll?.(); } catch {}
      const nav = findContext(doc, (v) => typeof v.jumpTo === 'function' && Array.isArray(v.turns));
      if (nav) {
        let idx = bm.stepIndex != null ? findTurnForStep(nav.turns, bm.stepIndex) : -1;
        if (idx < 0 && typeof bm.turnIndex === 'number' && bm.turnIndex >= 0 && bm.turnIndex < nav.turns.length) idx = bm.turnIndex;
        if (idx >= 0) { try { nav.jumpTo(idx); return true; } catch {} }
      }
      if (bm.stepIndex != null) {
        try { const pg = findInternals(doc).pagination; if (pg?.navigateTo) { pg.navigateTo(bm.stepIndex); return true; } } catch {}
      }
      return false;
    };

    const jumpInCurrent = (bm) => {
      token += 1;
      const myTok = token;
      cancelLock();
      const focusEl = (el, strat) => {
        const finalEl = bm.kind === 'selection' && bm.quoteText ? (findQuoteEl(el, bm.quoteText) || el) : el;
        lockScroll(bm, finalEl, myTok);
        return { ok: true, jumped: true, strategy: strat };
      };
      const hit = locateInDom(doc, bm, false);
      if (hit?.el) return Promise.resolve(focusEl(hit.el, hit.strategy));
      if (tryVirtual(bm)) {
        const deadline = Date.now() + 5500;
        return new Promise((resolve) => {
          const poll = () => {
            if (disposed || myTok !== token) return resolve({ ok: false, jumped: false, reason: 'cancelled' });
            const loaded = locateInDom(doc, bm, false);
            if (loaded?.el) return resolve(focusEl(loaded.el, 'virtual+' + loaded.strategy));
            if (Date.now() >= deadline) return resolve({ ok: false, jumped: false, reason: 'not_found' });
            delay(poll, 120);
          };
          delay(poll, 100);
        });
      }
      const fb = locateInDom(doc, bm, true);
      return Promise.resolve(fb?.el ? focusEl(fb.el, fb.strategy) : { ok: false, jumped: false, reason: 'not_found' });
    };

    return {
      jumpInCurrent,
      destroy() { disposed = true; cancelLock(); for (const id of timers) clearTimeout(id); timers.clear(); },
    };
  }

  async function insertQuoteToComposer(win, doc, text) {
    const quote = String(text || '');
    if (!quote) return { ok: false, method: 'empty' };
    try {
      const dd = G.__agPrismComposerDraftsDom;
      const hit = dd?.findActiveComposerEditor ? await dd.findActiveComposerEditor(doc, win) : null;
      const ed = hit?.editor || doc?.querySelector?.('[aria-label="Message input"],[contenteditable="true"][role="textbox"],[data-testid="agent-input-box"] [contenteditable="true"],[data-testid="agent-input-box"] textarea');
      if (ed) {
        try { G.__agPrismStrictInputFocus?.allowReturnFocus?.(doc, ed, 320); } catch {}
        if (typeof dd?.appendEditorPlainText === 'function' && dd.appendEditorPlainText(win, doc, ed, quote)) {
          return { ok: true, method: 'draft-dom' };
        }
        ed.focus?.();
        if (/^(TEXTAREA|INPUT)$/i.test(ed.tagName || '')) {
          ed.value = ed.value ? ed.value + '\n' + quote : quote;
          ed.dispatchEvent?.(new (win.Event || Event)('input', { bubbles: true }));
          return { ok: true, method: 'textarea' };
        }
        try {
          const sel = win?.getSelection?.(), range = doc?.createRange?.();
          if (sel && range) { range.selectNodeContents(ed); range.collapse(false); sel.removeAllRanges(); sel.addRange(range); }
          if (typeof win.ClipboardEvent === 'function' && typeof win.DataTransfer === 'function') {
            const dt = new win.DataTransfer();
            dt.setData('text/plain', quote);
            const ev = new win.ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt });
            ed.dispatchEvent(ev);
            if (ev.defaultPrevented) return { ok: true, method: 'paste' };
          }
          if (doc.execCommand?.('insertText', false, quote)) return { ok: true, method: 'execCommand' };
        } catch {}
      }
    } catch {}
    try {
      if (win?.navigator?.clipboard?.writeText) { await win.navigator.clipboard.writeText(quote); return { ok: true, method: 'clipboard' }; }
    } catch {}
    return { ok: false, method: 'none' };
  }

  const api = {
    normFp, fnv1a, readActiveContext, collectMessages, findBookmarkForAnchor,
    findActionRow, navigateToConversation, createJumpController, insertQuoteToComposer,
  };
  G.__agPrismMessageBookmarksAnchor = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
