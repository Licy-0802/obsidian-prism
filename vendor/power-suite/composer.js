// Borealis workspace composer styling + procedural SVG orb bridge.
// Keep all interaction and native button semantics intact; zero input/keydown listeners, zero :has().
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : null);
  if (!G) return;
  const workspace = 'html[data-ag-theme-id="borealis"][data-ag-br-view="workspace"]';
  const ready = '.ag-br-orb-slot[data-orb-state="ready"]';
  const idle = '.ag-br-orb-slot:is([data-orb-state="idle"],[data-orb-state="voice"][data-voice-phase="idle"])';
  const active = '.ag-br-orb-slot:not([data-orb-state="idle"]):not([data-orb-state="voice"][data-voice-phase="idle"])';
  const button = '[data-testid="borealis-action-orb"]:enabled:not([aria-disabled="true"])';
  const SCOPE_SEL = '[data-tiling-pane],[data-pane-id],[data-testid="conversation-view"],[data-testid="subagent-tab-conversation"]';
  const THINK_SEL = '[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"],.ag-br-status-slot[data-state="thinking"]';
  const TOOL_SEL = '[data-testid="tool-call-row"][aria-busy="true"],[data-testid="running-row"],.ag-br-status-slot[data-state="tool"]';
  const ED_SEL = '[data-lexical-editor="true"],[contenteditable="true"],textarea';
  const REDUCED_HTML_SEL = '[data-ag-borealis-motion="off"],[data-ag-borealis-motion="reduced"]';
  const IDLE_SLEEP_MS = 90000;
  const FINISH_HOLD_MS = 1700;
  const FAIL_HOLD_MS = 1200;
  const WAKE_HOLD_MS = 1100;

  const css = `
    .agy-composer-footer button[data-hakimi-picker]{display:none!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) [data-testid="agent-input-box"] :is([data-testid="voice-start-button"],[data-testid="voice-live-pill"])[data-ag-br-native-send-hidden="1"]:not([hidden],[aria-hidden="true"]){display:inline-flex!important;align-items:center;justify-content:center}
    /* The theme scopes its important composer declarations with three ID guards. */
    ${workspace}:not(#_):not(#_):not(#_) body {
      --ps-honey:color-mix(in srgb,var(--b-sf,#fff) 91%,#eea463);
      --ps-edge:color-mix(in srgb,#b96a34 18%,transparent);
      --ps-lift:0 2px 5px #7335100a,0 8px 24px -12px #78340c38;
      [data-bh-bub]{background:color-mix(in srgb,var(--b-bu) 65%,var(--ps-honey))!important;border-radius:21px 21px 7px 21px!important;box-shadow:inset 0 0 0 1px var(--ps-edge),0 3px 10px #62351006!important}
      [data-testid="user-message-actions"] button:hover{background:var(--ps-honey)!important;border-radius:50%!important}
      [data-testid="agent-input-box"] .surface-composer-card{border-radius:24px!important;box-shadow:0 0 0 1px var(--ps-edge),0 12px 38px -12px #7335102b!important;transition:box-shadow .18s ease-out}
      [data-testid="agent-input-box"] .surface-composer-card:focus-within{box-shadow:0 0 0 1.5px #e18b526b,0 12px 38px -12px #73351033!important}
      .ag-prism-ps-git-bar{gap:7px;margin:0 6px 9px}
      .ag-prism-ps-git-pill{background:var(--ps-honey);border-color:var(--ps-edge);height:27px;padding-inline:11px;box-shadow:var(--ps-lift)}
      .ag-prism-ps-git-pill:hover{border-color:#dc794f85;background:var(--b-sf)}
      :is(.ag-prism-ps-git-pill,.ag-br-orb-btn,[data-testid="model-selector-trigger"]):focus-visible{outline:2px solid var(--b-i1,CanvasText)!important;outline-offset:3px}
      @media (forced-colors:none){
        .ag-br-orb-slot{position:relative;overflow:visible!important}
        .ag-br-orb-slot .ag-br-orb-canvas{opacity:0!important;visibility:hidden!important}
        .ag-br-orb-slot .ag-br-orb-btn{background:transparent!important;box-shadow:none!important;border-radius:99px!important}
        .ag-ps-orb-host{position:absolute;left:50%;top:50%;width:48px;height:48px;transform:translate(-50%,-50%);display:grid;place-items:center;pointer-events:none;z-index:1;transition:opacity .14s ease-out}
        .ag-ps-orb-svg{display:block;width:48px;height:48px;overflow:visible;pointer-events:none}
        ${idle}{display:inline-grid!important;place-items:center;width:38px!important;height:34px!important;flex:none;cursor:pointer}
        ${idle}[data-orb-state="voice"] .ag-br-orb-btn{display:none!important}
        ${idle} .ag-br-orb-glyph-layer{visibility:hidden!important;opacity:0!important}
        ${idle} .ag-ps-orb-host{opacity:.9}
        ${active} ${button}::before{content:'';position:absolute;left:calc(50% - 16px);top:calc(50% - 16px);width:32px;height:32px;border-radius:99px;background:linear-gradient(145deg,#e58240,#bd5722);box-shadow:inset 0 0 0 1px #ffffff66,0 3px 8px #8c371147;opacity:0;pointer-events:none;z-index:0;transition:opacity .14s ease-out}
        .ag-br-orb-slot[data-orb-state="steer"] ${button}::before{left:calc(50% - 24px);width:48px}
        ${active} .ag-br-orb-glyph-layer{z-index:3!important;transition:opacity .12s ease-out}
        @media (hover:hover){
          ${active} .ag-br-orb-glyph-layer{opacity:0!important}
          ${active}:is([data-hovered="true"],:hover) .ag-ps-orb-host,${active} ${button}:is(:hover,:focus-visible) .ag-ps-orb-host{opacity:0!important}
          ${active}:is([data-hovered="true"],:hover) ${button}::before,${active} ${button}:is(:hover,:focus-visible)::before{opacity:1!important}
          ${active}:is([data-hovered="true"],:hover) .ag-br-orb-glyph-layer,${active} ${button}:is(:hover,:focus-visible) .ag-br-orb-glyph-layer{opacity:1!important;visibility:visible!important}
          ${ready}:is([data-hovered="true"],:hover) .ag-br-orb-g-arrow,${ready} ${button}:is(:hover,:focus-visible) .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="running"]:is([data-hovered="true"],:hover) .ag-br-orb-g-stop,.ag-br-orb-slot[data-orb-state="running"] ${button}:is(:hover,:focus-visible) .ag-br-orb-g-stop{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="steer"]:is([data-hovered="true"],:hover) .ag-br-orb-g-steer,.ag-br-orb-slot[data-orb-state="steer"] ${button}:is(:hover,:focus-visible) .ag-br-orb-g-steer{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="waiting"]:is([data-hovered="true"],:hover) .ag-br-orb-g-waiting,.ag-br-orb-slot[data-orb-state="waiting"] ${button}:is(:hover,:focus-visible) .ag-br-orb-g-waiting{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="voice"][data-voice-live="1"]:is([data-hovered="true"],:hover) .ag-br-orb-g-arrow,.ag-br-orb-slot[data-orb-state="voice"][data-voice-live="1"] ${button}:is(:hover,:focus-visible) .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
        }
        @media (hover:none){
          ${active} .ag-br-orb-glyph-layer{opacity:1!important;visibility:visible!important}
          ${active} .ag-br-orb-scrim{opacity:1!important}
        }
      }
    }`;
  const earCss = `:host-context(${workspace}) .ag-pe-ear[data-pe-state="idle"]{background:var(--ps-honey)!important;color:var(--b-i1)!important;box-shadow:inset 0 0 0 1px var(--ps-edge),var(--ps-lift)!important}
    :host-context(${workspace}) .ag-pe-ear[data-pe-state="idle"]:hover{background:var(--b-hi)!important}`;

  function classifyToolText(raw) {
    const t = String(raw || '').slice(0, 120);
    if (/search|web|fetch|browser|搜索|检索|浏览/i.test(t)) return 'searching';
    if (/read|view|list|grep|find|inspect|读取|查看|查找/i.test(t)) return 'reading';
    if (/edit|write|patch|create|modify|diff|修改|编辑|写入/i.test(t)) return 'coding';
    if (/run|command|terminal|shell|bash|test|build|npm|node|命令|终端|测试|构建/i.test(t)) return 'running';
    return 'working';
  }

  function resolveOrbState(slot, doc) {
    const st = slot?.getAttribute?.('data-orb-state') || 'idle';
    if (st === 'voice') {
      const vp = slot.getAttribute('data-voice-phase') || 'idle';
      if (vp === 'recording') return 'listening';
      if (vp === 'transcribing') return 'dictating';
      if (vp === 'paused') return 'waiting';
      return 'idle';
    }
    if (st === 'ready') return 'ready';
    if (st === 'steer') return 'sending';
    if (st === 'waiting') return 'waiting';
    if (st === 'settling') return slot.getAttribute('data-settle-reason') === 'abort' ? 'failed' : 'finished';
    if (st === 'running') {
      const sc = slot.closest?.(SCOPE_SEL) || doc;
      const think = sc?.querySelector?.(THINK_SEL);
      if (think && !think.hidden && think.getAttribute?.('aria-hidden') !== 'true') return 'thinking';
      const rows = sc?.querySelectorAll?.(TOOL_SEL);
      if (rows && rows.length > 0) {
        for (let i = rows.length - 1; i >= 0; i--) {
          const r = rows[i];
          if (!r || r.hidden || r.getAttribute?.('aria-hidden') === 'true') continue;
          return classifyToolText(r.textContent);
        }
      }
      return 'streaming';
    }
    return 'idle';
  }

  function create(win, doc) {
    const engine = G.__agPrismPowerSuiteOrbEngine;
    const style = doc.createElement('style');
    style.textContent = css;
    (doc.head || doc.documentElement)?.appendChild?.(style);

    const ears = new Set();
    const media = typeof win.matchMedia === 'function' ? win.matchMedia('(prefers-reduced-motion: reduce), (hover: none)') : null;
    const motionMedia = typeof win.matchMedia === 'function' ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;

    let frame = 0, mx = 0, my = 0, destroyed = false;
    let slot = null, host = null, orb = null, slotMo = null;
    let holdTimer = 0, sleepTimer = 0, wakeTimer = 0;
    let holdState = null, currentResolved = 'idle', sleeping = false;

    const clearT = (id) => { if (id) win.clearTimeout?.(id); return 0; };
    const isReduced = () => Boolean(motionMedia?.matches || doc.documentElement?.matches?.(REDUCED_HTML_SEL));
    const isWindowActive = () => Boolean(!doc.hidden && win.document?.hasFocus?.() !== false);
    const inWorkspace = () => Boolean(doc.documentElement?.matches?.(workspace));

    function cancelGaze() {
      if (frame) { win.cancelAnimationFrame?.(frame); frame = 0; }
      orb?.clearPointer?.();
    }

    function clearTimers() {
      holdTimer = clearT(holdTimer);
      sleepTimer = clearT(sleepTimer);
      wakeTimer = clearT(wakeTimer);
      holdState = null;
    }

    function scheduleSleep() {
      sleepTimer = clearT(sleepTimer);
      if (destroyed || sleeping || currentResolved !== 'idle' || holdState || !orb) return;
      sleepTimer = win.setTimeout?.(() => {
        sleepTimer = 0;
        if (!destroyed && currentResolved === 'idle' && !holdState && orb) {
          sleeping = true;
          orb.setState('sleeping');
        }
      }, IDLE_SLEEP_MS) || 0;
    }

    function wakeIfSleeping() {
      if (!sleeping || !orb) return;
      sleeping = false;
      sleepTimer = clearT(sleepTimer);
      if (currentResolved === 'idle') {
        wakeTimer = clearT(wakeTimer);
        orb.setState('waking');
        wakeTimer = win.setTimeout?.(() => {
          wakeTimer = 0;
          if (!destroyed && currentResolved === 'idle' && !holdState && orb) {
            orb.setState('idle');
            scheduleSleep();
          }
        }, WAKE_HOLD_MS) || 0;
      }
    }

    function applyState() {
      if (destroyed || !slot || !orb) return;
      const next = resolveOrbState(slot, doc);
      const isSettle = next === 'finished' || next === 'failed';
      const isIdle = next === 'idle';
      const prev = currentResolved;
      currentResolved = next;

      if (isSettle) {
        holdState = next;
        sleepTimer = clearT(sleepTimer);
        wakeTimer = clearT(wakeTimer);
        sleeping = false;
        holdTimer = clearT(holdTimer);
        orb.setState(next, { restart: true });
        holdTimer = win.setTimeout?.(() => {
          holdTimer = 0;
          holdState = null;
          if (!destroyed && orb && slot) {
            const after = resolveOrbState(slot, doc);
            currentResolved = after;
            orb.setState(after);
            if (after === 'idle') scheduleSleep();
          }
        }, next === 'finished' ? FINISH_HOLD_MS : FAIL_HOLD_MS) || 0;
        return;
      }

      if (!isIdle) {
        // Active host state immediately interrupts any settle hold or sleep.
        holdState = null;
        holdTimer = clearT(holdTimer);
        sleepTimer = clearT(sleepTimer);
        wakeTimer = clearT(wakeTimer);
        sleeping = false;
        orb.setState(next);
        return;
      }

      // Idle: honor ongoing settle hold or wake animation before settling back to idle.
      if (holdState) return;
      if (wakeTimer) return;
      if (sleeping) {
        if (prev !== 'idle') wakeIfSleeping();
        return;
      }
      orb.setState('idle');
      scheduleSleep();
    }

    function onSlotClick(ev) {
      if (destroyed || !slot || !slot.matches?.(idle)) return;
      if (ev?.target?.closest?.('[data-testid="voice-start-button"],[data-testid="voice-live-pill"]')) return;
      wakeIfSleeping();
      orb?.poke?.();
      const box = slot.closest?.('[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"]');
      box?.querySelector?.(ED_SEL)?.focus?.();
    }

    function unmountOrb() {
      cancelGaze();
      clearTimers();
      sleeping = false;
      currentResolved = 'idle';
      if (slotMo) { try { slotMo.disconnect(); } catch {} slotMo = null; }
      if (slot) slot.removeEventListener?.('click', onSlotClick);
      if (orb) { try { orb.destroy(); } catch {} orb = null; }
      if (host) { host.remove?.(); host = null; }
      slot = null;
    }

    function mountOrb(nextSlot) {
      unmountOrb();
      slot = nextSlot;
      if (!slot || !engine?.create) return;
      host = doc.createElement('span');
      host.className = 'ag-ps-orb-host';
      host.setAttribute('aria-hidden', 'true');
      slot.appendChild?.(host);
      orb = engine.create(host, win, doc, {
        size: 48,
        compact: true,
        state: resolveOrbState(slot, doc),
        paused: !isWindowActive(),
        reducedMotion: isReduced(),
      });
      slot.addEventListener?.('click', onSlotClick);
      if (typeof win.MutationObserver === 'function') {
        slotMo = new win.MutationObserver(() => { if (!destroyed) applyState(); });
        slotMo.observe(slot, { attributes: true, attributeFilter: ['data-orb-state', 'data-voice-phase', 'data-settle-reason'] });
      }
      applyState();
    }

    function drawGaze() {
      frame = 0;
      if (destroyed || !slot?.isConnected || !orb) return;
      if (media?.matches || isReduced() || doc.hidden || !inWorkspace()) { cancelGaze(); return; }
      if (currentResolved !== 'idle' && currentResolved !== 'ready') { orb.clearPointer?.(); return; }
      const r = slot.getBoundingClientRect?.();
      if (!r || !r.width || !r.height) return;
      const dx = mx - r.left - r.width / 2;
      const dy = my - r.top - r.height / 2;
      const unit = Math.max(96, Math.hypot(dx, dy));
      orb.setPointer((dx / unit) * 0.42, (-dy / unit) * 0.34);
    }

    function onMove(e) {
      if (destroyed || !slot?.isConnected || !orb || media?.matches || isReduced() || doc.hidden || !inWorkspace()) return;
      if (sleeping) wakeIfSleeping();
      else if (currentResolved === 'idle') scheduleSleep();
      if (currentResolved !== 'idle' && currentResolved !== 'ready') return;
      mx = e.clientX; my = e.clientY;
      if (!frame && typeof win.requestAnimationFrame === 'function') frame = win.requestAnimationFrame(drawGaze);
    }

    function onPause() {
      cancelGaze();
      orb?.setPaused?.(true);
    }

    function onResume() {
      if (destroyed || !orb) return;
      orb.setReducedMotion?.(isReduced());
      if (!doc.hidden) orb.setPaused?.(false);
    }

    function onMediaChange() {
      cancelGaze();
      orb?.setReducedMotion?.(isReduced());
    }

    function onVis() {
      if (doc.hidden) onPause();
      else onResume();
    }

    const events = [
      [doc, 'pointermove', onMove, { passive: true }],
      [doc, 'pointerleave', cancelGaze, { passive: true }],
      [win, 'blur', onPause, { passive: true }],
      [win, 'focus', onResume, { passive: true }],
      [doc, 'visibilitychange', onVis, { passive: true }],
      [media, 'change', onMediaChange, { passive: true }],
    ];
    for (const [el, k, fn, opt] of events) el?.addEventListener?.(k, fn, opt);

    return {
      sync() {
        if (destroyed) return;
        const nextSlot = inWorkspace() ? doc.querySelector(`${workspace} .ag-br-orb-slot`) : null;
        if (!nextSlot) {
          if (slot) unmountOrb();
        } else if (nextSlot !== slot || !host?.isConnected) {
          mountOrb(nextSlot);
        } else {
          orb?.setReducedMotion?.(isReduced());
          applyState();
        }
        for (const s of ears) if (!s.isConnected) ears.delete(s);
        for (const pe of doc.querySelectorAll('.ag-pe-root')) {
          const shadow = pe.shadowRoot;
          if (!shadow || shadow.querySelector('[data-ps-ear]')) continue;
          const s = doc.createElement('style');
          s.setAttribute('data-ps-ear', ''); s.textContent = earCss;
          shadow.appendChild(s); ears.add(s);
        }
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        unmountOrb();
        style.remove?.();
        for (const s of ears) s.remove?.();
        ears.clear();
        for (const [el, k, fn] of events) el?.removeEventListener?.(k, fn);
      },
      _debug: () => ({ state: currentResolved, holdState, sleeping, mounted: Boolean(orb), orb: orb?.snapshot?.() || null }),
    };
  }

  G.__agPrismPowerSuiteComposer = create;
  if (typeof module === 'object' && module.exports) module.exports = { create, resolveOrbState, classifyToolText };
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
