// Ch32 Auto-collapse finished MCP tool cards (never collapses running, waiting, errored, or manually expanded cards)
// Adapted from agy-powertools/lib/native-ui.js (MIT, Copyright (c) 2026 WhiteBr1ck and contributors).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const MCP_STEP_SEL = '[data-testid="mcp-tool-step"]';
  const TERMINAL_STATUSES = new Set([3, 4, 5, 6, 8]); // DONE / COMPLETED / CANCELLED / etc.
  const WAITING_RE = /\b(allow|deny|approve|confirm|waiting|accept|reject|run command)\b|等待|确认|审批|允许|拒绝/i;

  function findFiber(el) {
    if (!el || typeof el !== 'object') return null;
    for (const k of Object.keys(el)) if (k.startsWith('__reactFiber$')) return el[k];
    return null;
  }

  function getMcpHeader(stepEl) {
    if (!stepEl) return null;
    try {
      const direct = stepEl.querySelector(':scope > [role="button"][aria-expanded]');
      if (direct) return direct;
    } catch {}
    for (const ch of stepEl.children || []) {
      if (ch?.getAttribute?.('role') === 'button' && ch.getAttribute?.('aria-expanded') != null) return ch;
    }
    return null;
  }

  function inspectFiber(stepEl) {
    let node = findFiber(stepEl);
    let found = false, status = null, loading = false, error = false, waiting = false;
    for (let d = 0; node && d <= 4; d += 1, node = node.return) {
      const p = node.memoizedProps;
      if (!p || typeof p !== 'object') continue;
      for (const src of [p, p.step]) {
        if (!src || typeof src !== 'object') continue;
        if (status === null && typeof src.status === 'number') { status = src.status; found = true; }
        if ('loading' in src) { if (src.loading) loading = true; found = true; }
        if ('error' in src) { if (src.error) error = true; found = true; }
        if ('requestedInteraction' in src) { if (src.requestedInteraction) waiting = true; found = true; }
      }
    }
    return found ? { status, loading, error, waiting } : null;
  }

  function isProtected(stepEl, header, fs) {
    if (fs) return fs.status === 9 || fs.status === 7 || Boolean(fs.error) || Boolean(fs.waiting) || Boolean(fs.loading);
    if (!header) return true;
    const st = String(stepEl.getAttribute?.('data-status') || '').toLowerCase();
    if (st === 'running' || st === 'loading' || st === 'waiting' || st === 'error' || st === 'failed') return true;
    if (stepEl.getAttribute?.('data-error') === 'true' || header.getAttribute?.('data-error') === 'true') return true;
    if (stepEl.querySelector?.('input,textarea,select,form,[data-status="waiting"],.animate-shimmer-text')) return true;
    if (header.classList?.contains?.('text-destructive') || header.classList?.contains?.('text-error')) return true;
    for (const btn of stepEl.querySelectorAll?.('button') || []) {
      if (btn === header || header.contains?.(btn)) continue;
      const txt = String(btn.textContent || '').trim();
      if (txt && txt.length <= 32 && WAITING_RE.test(txt)) return true;
    }
    return false;
  }

  function createMcpCollapseModule({ doc }) {
    let enabled = true;
    let programmatic = false;
    const userExpanded = new WeakSet();
    const attempted = new WeakSet();

    const onUserClick = (e) => {
      if (!enabled || programmatic || e?.isTrusted !== true) return;
      const t = e.target?.nodeType === 3 ? e.target.parentElement : e.target;
      const stepEl = t?.closest?.(MCP_STEP_SEL);
      if (!stepEl) return;
      const header = getMcpHeader(stepEl);
      if (!header || (t !== header && !header.contains?.(t))) return;
      const expanded = header.getAttribute('aria-expanded');
      if (expanded === 'false') userExpanded.add(stepEl);
      else if (expanded === 'true') userExpanded.delete(stepEl);
    };

    doc.addEventListener('click', onUserClick, true);

    function sync() {
      if (!enabled || !doc?.querySelectorAll) return;
      for (const stepEl of doc.querySelectorAll(MCP_STEP_SEL)) {
        if (!stepEl.isConnected) continue;
        const header = getMcpHeader(stepEl);
        if (!header) continue;
        const expanded = header.getAttribute('aria-expanded');
        if (expanded === 'false') { attempted.delete(stepEl); continue; }
        if (expanded !== 'true' || userExpanded.has(stepEl) || attempted.has(stepEl)) continue;
        const fs = inspectFiber(stepEl);
        if (isProtected(stepEl, header, fs)) continue;
        if (fs && !TERMINAL_STATUSES.has(fs.status)) continue;
        attempted.add(stepEl);
        programmatic = true;
        try { header.click(); } catch {} finally { programmatic = false; }
      }
    }

    return {
      setEnabled(v) { enabled = Boolean(v); if (enabled) sync(); },
      sync,
      destroy() { enabled = false; doc.removeEventListener('click', onUserClick, true); },
    };
  }

  const api = { createMcpCollapseModule };
  G.__agPrismPowerSuiteMcpCollapse = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
