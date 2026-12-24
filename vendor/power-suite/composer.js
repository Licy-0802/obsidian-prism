// Borealis workspace composer styling + procedural SVG orb bridge (30 real scenarios).
// Zero :has(), zero setInterval, zero quota guessing, preserves all native controls.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : null);
  if (!G) return;
  const WS = 'html[data-ag-theme-id="borealis"][data-ag-br-view="workspace"]';
  const RDY = '.ag-br-orb-slot[data-orb-state="ready"]';
  const IDL = '.ag-br-orb-slot:is([data-orb-state="idle"],[data-orb-state="voice"][data-voice-phase="idle"])';
  const ACT = '.ag-br-orb-slot:not([data-orb-state="idle"]):not([data-orb-state="voice"][data-voice-phase="idle"])';
  const BTN = '[data-testid="borealis-action-orb"]:enabled:not([aria-disabled="true"])';
  const BOX_SEL = '[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"]';
  const SCOPE_SEL = '[data-tiling-pane],[data-pane-id],[data-testid="conversation-view"],[data-testid="subagent-tab-conversation"]';
  const LIVE_THINK_SEL = '[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"]';
  const TOOL_SEL = '[data-testid="tool-call-row"][aria-busy="true"],[data-testid="running-row"],.ag-br-status-slot[data-state="tool"]';
  const ATT_SEL = '[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-testid="user-message-document-chip"],[data-testid="quote-scope-pill"],[data-ag-attachment-chip="1"]';
  const ED_SEL = '[data-lexical-editor="true"],[contenteditable="true"],textarea';
  const RED_SEL = '[data-ag-borealis-motion="off"],[data-ag-borealis-motion="reduced"]';
  const MP_OPEN_SEL = '.ag-br-mp-portal[data-open="1"],.ag-br-orch-subcard[data-open="1"],[data-testid="model-selector-trigger"][aria-expanded="true"]';
  const SLASH_LB_SEL = '.surface-composer [role="listbox"],[data-testid="agent-input-box"] [role="listbox"]';
  const V_PILL = '[data-testid="voice-live-pill"]', V_START = '[data-testid="voice-start-button"]';
  const V_TR_SEL = `${V_PILL}[data-transcribing="true"],${V_PILL}[data-phase="transcribing"],${V_PILL}[data-ag-br-voice-phase="transcribing"]`;
  const V_RC_SEL = `${V_PILL}:is(.bg-red-600,.bg-red-500,[data-recording="true"],[data-phase="recording"],[data-ag-br-voice-phase="recording"]),${V_START}:is(.bg-red-600,.bg-red-500,.text-red-500,.text-red-600,[aria-pressed="true"],[data-recording="true"])`;
  const IDLE_POKES = ['playful', 'happy', 'laughing', 'surprised'];
  const SLEEP_MS = 90000;

  const css = `
    .agy-composer-footer button[data-hakimi-picker]{display:none!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) [data-testid="agent-input-box"] :is(${V_START},${V_PILL})[data-ag-br-native-send-hidden="1"]:not([hidden],[aria-hidden="true"]){display:inline-flex!important;align-items:center;justify-content:center}
    ${WS}:not(#_):not(#_):not(#_) body {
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
        ${IDL}{display:inline-grid!important;place-items:center;width:38px!important;height:34px!important;flex:none;cursor:pointer}
        ${IDL}[data-orb-state="voice"] .ag-br-orb-btn{display:none!important}
        ${IDL} .ag-br-orb-glyph-layer{visibility:hidden!important;opacity:0!important}
        ${IDL} .ag-ps-orb-host{opacity:.92}
        ${ACT} ${BTN}::before{content:'';position:absolute;left:calc(50% - 16px);top:calc(50% - 16px);width:32px;height:32px;border-radius:99px;background:linear-gradient(145deg,#e58240,#bd5722);box-shadow:inset 0 0 0 1px #ffffff66,0 3px 8px #8c371147;opacity:0;pointer-events:none;z-index:0;transition:opacity .14s ease-out}
        .ag-br-orb-slot[data-orb-state="steer"] ${BTN}::before{left:calc(50% - 24px);width:48px}
        ${ACT} .ag-br-orb-glyph-layer{z-index:3!important;transition:opacity .12s ease-out}
        @media (hover:hover){
          ${ACT} .ag-br-orb-glyph-layer{opacity:0!important}
          ${ACT}:is([data-hovered="true"],:hover) .ag-ps-orb-host,${ACT} ${BTN}:is(:hover,:focus-visible) .ag-ps-orb-host{opacity:0!important}
          ${ACT}:is([data-hovered="true"],:hover) ${BTN}::before,${ACT} ${BTN}:is(:hover,:focus-visible)::before{opacity:1!important}
          ${ACT}:is([data-hovered="true"],:hover) .ag-br-orb-glyph-layer,${ACT} ${BTN}:is(:hover,:focus-visible) .ag-br-orb-glyph-layer{opacity:1!important;visibility:visible!important}
          ${RDY}:is([data-hovered="true"],:hover) .ag-br-orb-g-arrow,${RDY} ${BTN}:is(:hover,:focus-visible) .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="running"]:is([data-hovered="true"],:hover) .ag-br-orb-g-stop,.ag-br-orb-slot[data-orb-state="running"] ${BTN}:is(:hover,:focus-visible) .ag-br-orb-g-stop{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="steer"]:is([data-hovered="true"],:hover) .ag-br-orb-g-steer,.ag-br-orb-slot[data-orb-state="steer"] ${BTN}:is(:hover,:focus-visible) .ag-br-orb-g-steer{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="waiting"]:is([data-hovered="true"],:hover) .ag-br-orb-g-waiting,.ag-br-orb-slot[data-orb-state="waiting"] ${BTN}:is(:hover,:focus-visible) .ag-br-orb-g-waiting{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="voice"][data-voice-live="1"]:is([data-hovered="true"],:hover) .ag-br-orb-g-arrow,.ag-br-orb-slot[data-orb-state="voice"][data-voice-live="1"] ${BTN}:is(:hover,:focus-visible) .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
        }
        @media (hover:none){
          ${ACT} .ag-br-orb-glyph-layer{opacity:1!important;visibility:visible!important}
          ${ACT} .ag-br-orb-scrim{opacity:1!important}
        }
      }
    }`;
  const earCss = `:host-context(${WS}) .ag-pe-ear[data-pe-state="idle"]{background:var(--ps-honey)!important;color:var(--b-i1)!important;box-shadow:inset 0 0 0 1px var(--ps-edge),var(--ps-lift)!important}
    :host-context(${WS}) .ag-pe-ear[data-pe-state="idle"]:hover{background:var(--b-hi)!important}`;

  const isVis = (el) => Boolean(el && !el.hidden && el.getAttribute?.('aria-hidden') !== 'true');
  const readDraftLen = (box) => {
    const ed = box?.querySelector?.(ED_SEL);
    if (!ed) return 0;
    return String(ed.value !== undefined ? ed.value : ed.textContent || '').trim().length;
  };
  const countAtt = (box) => {
    const ns = box?.querySelectorAll?.(ATT_SEL);
    if (!ns) return 0;
    let c = 0;
    for (let i = 0; i < ns.length; i++) if (isVis(ns[i])) c++;
    return c;
  };
  const readModelText = (box) => String(box?.querySelector?.('[data-testid="model-selector-trigger"]')?.textContent || '').replace(/\s+/g, ' ').trim();
  const isRedBg = (el, win) => {
    if (!el || typeof win?.getComputedStyle !== 'function') return false;
    const m = String(win.getComputedStyle(el)?.backgroundColor || '').match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
    return Boolean(m && Number(m[1]) > 180 && Number(m[2]) < 90 && Number(m[3]) < 90);
  };

  function classifyTool(raw) {
    const t = String(raw || '').slice(0, 120);
    if (/search|web|fetch|browser|搜索|检索|浏览/i.test(t)) return 'searching';
    if (/read|view|list|grep|find|inspect|读取|查看|查找/i.test(t)) return 'reading';
    if (/edit|write|patch|create|modify|diff|修改|编辑|写入/i.test(t)) return 'coding';
    if (/run|command|terminal|shell|bash|test|build|npm|node|命令|终端|测试|构建/i.test(t)) return 'running';
    return 'working';
  }

  function detectVoiceState(slot, box, win) {
    const st = slot?.getAttribute?.('data-orb-state') || '';
    const vp = slot?.getAttribute?.('data-voice-phase') || '';
    if (st === 'voice') {
      if (vp === 'transcribing') return 'dictating';
      if (vp === 'recording') return 'listening';
      if (vp === 'paused') return 'waiting';
    }
    if (!box) return null;
    if (box.querySelector?.(V_TR_SEL)) return 'dictating';
    if (box.querySelector?.(V_RC_SEL)) return 'listening';
    const footBtns = box.querySelectorAll?.('button');
    if (footBtns) {
      for (let i = 0; i < footBtns.length; i++) {
        const b = footBtns[i];
        if (!isVis(b)) continue;
        const lbl = String(b.getAttribute?.('aria-label') || '');
        if (/stop\s+(?:recording|voice)|停止录音|停止语音/i.test(lbl)) return 'listening';
        const tid = b.getAttribute?.('data-testid');
        if ((tid === 'voice-start-button' || tid === 'voice-live-pill') && isRedBg(b, win)) return 'listening';
      }
    }
    // Native voice transcribing spinner inside composer footer (only when turn is not running).
    if (st !== 'running') {
      const spin = box.querySelector?.('[data-testid="voice-transcribing-spinner"], .animate-spin');
      if (isVis(spin)) return 'dictating';
    }
    return null;
  }

  function detectOpenPopover(doc) {
    const mp = doc.querySelector?.(MP_OPEN_SEL);
    if (isVis(mp)) return { state: 'curious', gaze: [-0.22, -0.18] };
    const lbs = doc.querySelectorAll?.(SLASH_LB_SEL);
    if (lbs) {
      for (let i = 0; i < lbs.length; i++) {
        const lb = lbs[i];
        if (isVis(lb) && lb.querySelector?.('[role="option"]')) return { state: 'curious', gaze: [-0.18, -0.22] };
      }
    }
    const pulse = doc.querySelector?.('#ag-prism-pulse-bar');
    const sr = pulse?.shadowRoot;
    const exp = sr?.querySelector?.('.chip[aria-expanded="true"]');
    if (exp) {
      const highWarn = exp.getAttribute?.('data-warn') === '2' || sr.querySelector?.('.chip[data-warn="2"]');
      return { state: highWarn ? 'alerting' : 'curious', gaze: [-0.1, 0.14] };
    }
    return null;
  }

  function resolveRunningSub(slot, doc) {
    const sc = slot.closest?.(SCOPE_SEL) || doc;
    // Active tool calls take priority over thinking blocks!
    const rows = sc?.querySelectorAll?.(TOOL_SEL);
    if (rows && rows.length) {
      for (let i = rows.length - 1; i >= 0; i--) {
        const r = rows[i];
        if (!isVis(r) || r.closest?.('[data-testid="overview-panel"]')) continue;
        return classifyTool(r.textContent);
      }
    }
    // Only true live thought-stream markers trigger 'thinking' (never generic turn-busy status slot).
    const th = sc?.querySelector?.(LIVE_THINK_SEL);
    if (isVis(th) && !th.closest?.('[data-testid="overview-panel"]')) return 'thinking';
    return 'streaming';
  }

  function resolveBaseState(slot, box, win, doc) {
    const vSt = detectVoiceState(slot, box, win);
    if (vSt) return vSt;
    const st = slot?.getAttribute?.('data-orb-state') || 'idle';
    if (st === 'steer') return 'sending';
    if (st === 'waiting') return 'waiting';
    if (st === 'running') return resolveRunningSub(slot, doc);
    if (st === 'settling') return slot.getAttribute('data-settle-reason') === 'abort' ? 'failed' : 'finished';
    if (st === 'ready') return 'ready';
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

    let frame = 0, mx = 0, my = 0, destroyed = false, boxScanQueued = false;
    let slot = null, box = null, host = null, orb = null, slotMo = null, boxMo = null;
    let reactTimer = 0, sleepTimer = 0, wakeTimer = 0;
    let reactState = null, reactPri = 0, prevBase = 'idle', sleeping = false, pokeIdx = 0;
    let prevDraft = 0, prevAtt = 0, prevModel = '', composing = false, activePopGaze = null;

    const clrT = (id) => { if (id) win.clearTimeout?.(id); return 0; };
    const isRed = () => Boolean(motionMedia?.matches || doc.documentElement?.matches?.(RED_SEL));
    const isWinOn = () => Boolean(!doc.hidden && win.document?.hasFocus?.() !== false);
    const inWs = () => Boolean(doc.documentElement?.matches?.(WS));

    const cancelGaze = () => { if (frame) { win.cancelAnimationFrame?.(frame); frame = 0; } orb?.clearPointer?.(); };
    const clearTimers = () => { reactTimer = clrT(reactTimer); sleepTimer = clrT(sleepTimer); wakeTimer = clrT(wakeTimer); reactState = null; reactPri = 0; };

    function setReact(name, ms, pri) {
      if (destroyed || !orb || (reactState && pri < reactPri)) return;
      reactState = name; reactPri = pri;
      sleepTimer = clrT(sleepTimer); wakeTimer = clrT(wakeTimer); sleeping = false;
      reactTimer = clrT(reactTimer);
      orb.setState(name, { restart: true });
      if (ms > 0) {
        reactTimer = win.setTimeout?.(() => {
          reactTimer = 0; reactState = null; reactPri = 0;
          applyState();
        }, ms) || 0;
      }
    }

    function schedSleep() {
      sleepTimer = clrT(sleepTimer);
      if (destroyed || sleeping || reactState || !orb || prevBase !== 'idle') return;
      sleepTimer = win.setTimeout?.(() => {
        sleepTimer = 0;
        if (!destroyed && !reactState && prevBase === 'idle' && orb) { sleeping = true; orb.setState('sleeping'); }
      }, SLEEP_MS) || 0;
    }

    function wake() {
      if (!sleeping || !orb) return;
      sleeping = false; sleepTimer = clrT(sleepTimer);
      if (prevBase === 'idle' && !reactState) {
        wakeTimer = clrT(wakeTimer);
        orb.setState('waking');
        wakeTimer = win.setTimeout?.(() => { wakeTimer = 0; applyState(); }, 1100) || 0;
      }
    }

    function checkBoxDiffs() {
      if (!box) return;
      const att = countAtt(box);
      if (att !== prevAtt) {
        const added = att > prevAtt;
        prevAtt = att;
        setReact(added ? 'receiving' : 'sad', added ? 1200 : 900, 3);
      }
      const mTxt = readModelText(box);
      if (mTxt && prevModel && mTxt !== prevModel) {
        prevModel = mTxt;
        if (/\b(?:xhigh|max|ultra)\b/i.test(mTxt)) setReact('excited', 1500, 3);
        else if (/\bhigh\b/i.test(mTxt)) setReact('proud', 1300, 3);
        else if (/\blow\b/i.test(mTxt)) setReact('drowsy', 1100, 3);
        else setReact('approving', 1200, 3);
      } else if (mTxt) prevModel = mTxt;
    }

    function applyState() {
      if (destroyed || !slot || !orb) return;
      const base = resolveBaseState(slot, box, win, doc);
      const wasActiveRun = prevBase === 'thinking' || prevBase === 'streaming' || prevBase === 'searching' || prevBase === 'reading' || prevBase === 'coding' || prevBase === 'running' || prevBase === 'working';
      const isRun = base === 'thinking' || base === 'streaming' || base === 'searching' || base === 'reading' || base === 'coding' || base === 'running' || base === 'working';
      const isHigh = base === 'listening' || base === 'dictating' || base === 'waiting' || base === 'sending' || isRun;
      const prev = prevBase;
      prevBase = base;

      // Priority 1: Launch send transient when entering a running turn.
      if (isRun && (prev === 'ready' || prev === 'idle')) {
        setReact('sending', 480, 5);
        return;
      }
      // Priority 2: Settling / turn completed.
      if (base === 'failed') { setReact('failed', 1200, 5); return; }
      if (base === 'finished' || (wasActiveRun && (base === 'idle' || base === 'ready'))) {
        setReact('finished', 1700, 5);
        return;
      }
      // Priority 3: Active voice / waiting / running states interrupt lower reactions immediately.
      if (isHigh) {
        if (reactState && reactPri >= 5) return; // Let brief 480ms send launch play cleanly.
        reactTimer = clrT(reactTimer); reactState = null; reactPri = 0;
        sleepTimer = clrT(sleepTimer); wakeTimer = clrT(wakeTimer); sleeping = false;
        activePopGaze = null;
        orb.setState(base);
        return;
      }
      // Priority 4: Open menu / slash listbox / Pulse quota popover.
      const pop = detectOpenPopover(doc);
      if (pop) {
        sleepTimer = clrT(sleepTimer); wakeTimer = clrT(wakeTimer); sleeping = false;
        if (!reactState || (reactPri < 3 || (pop.state === 'alerting' && reactPri < 5))) {
          if (reactState && reactPri < 3) { reactTimer = clrT(reactTimer); reactState = null; reactPri = 0; }
          activePopGaze = pop.gaze;
          orb.setState(pop.state);
          if (pop.gaze) orb.setPointer(pop.gaze[0], pop.gaze[1]);
        }
        return;
      } else if (activePopGaze) {
        activePopGaze = null;
        orb.clearPointer?.();
      }
      // Priority 5: Honor active short event reaction (writing/sad/receiving/excited/poke).
      if (reactState) return;
      if (base === 'ready') {
        sleepTimer = clrT(sleepTimer); wakeTimer = clrT(wakeTimer); sleeping = false;
        orb.setState('ready');
        return;
      }
      // Base idle / sleep / wake.
      if (wakeTimer) return;
      if (sleeping) { if (prev !== 'idle') wake(); return; }
      orb.setState('idle');
      schedSleep();
    }

    function onBoxMut(muts) {
      if (destroyed || boxScanQueued) return;
      if (Array.isArray(muts) && muts.length && muts.every((m) => m?.target?.closest?.('.ag-ps-orb-host,.ag-br-orb-slot'))) return;
      boxScanQueued = true;
      const run = () => {
        boxScanQueued = false;
        if (destroyed || !box) return;
        checkBoxDiffs();
        applyState();
      };
      if (typeof win.queueMicrotask === 'function') win.queueMicrotask(run);
      else run();
    }

    function onSlotClick(ev) {
      if (destroyed || !slot || !slot.matches?.(IDL)) return;
      if (ev?.target?.closest?.(`${V_START},${V_PILL}`)) return;
      wake();
      const reaction = IDLE_POKES[pokeIdx++ % IDLE_POKES.length];
      orb?.poke?.();
      setReact(reaction, 1150, 2);
      box?.querySelector?.(ED_SEL)?.focus?.();
    }

    function onInput(ev) {
      if (destroyed || !box || !orb) return;
      const t = ev?.target;
      if (!t || (t !== box && !box.contains?.(t))) return;
      if (prevBase !== 'idle' && prevBase !== 'ready') return;
      const len = readDraftLen(box);
      if (ev.type === 'compositionstart') { composing = true; setReact('writing', 1400, 2); return; }
      if (ev.type === 'compositionend') composing = false;
      if (composing || len > prevDraft) setReact('writing', 900, 2);
      else if (len < prevDraft) setReact('sad', len === 0 && prevDraft >= 2 ? 1000 : 650, 2);
      prevDraft = len;
    }

    function unmount() {
      cancelGaze(); clearTimers(); sleeping = false; prevBase = 'idle'; activePopGaze = null;
      if (slotMo) { try { slotMo.disconnect(); } catch {} slotMo = null; }
      if (boxMo) { try { boxMo.disconnect(); } catch {} boxMo = null; }
      if (slot) slot.removeEventListener?.('click', onSlotClick);
      if (orb) { try { orb.destroy(); } catch {} orb = null; }
      if (host) { host.remove?.(); host = null; }
      slot = null; box = null;
    }

    function mount(nextSlot) {
      unmount();
      slot = nextSlot;
      if (!slot || !engine?.create) return;
      box = slot.closest?.(BOX_SEL) || null;
      prevDraft = readDraftLen(box);
      prevAtt = countAtt(box);
      prevModel = readModelText(box);
      host = doc.createElement('span');
      host.className = 'ag-ps-orb-host';
      host.setAttribute('aria-hidden', 'true');
      slot.appendChild?.(host);
      orb = engine.create(host, win, doc, { size: 48, compact: true, state: resolveBaseState(slot, box, win, doc), paused: !isWinOn(), reducedMotion: isRed() });
      slot.addEventListener?.('click', onSlotClick);
      if (typeof win.MutationObserver === 'function') {
        slotMo = new win.MutationObserver(() => { if (!destroyed) applyState(); });
        slotMo.observe(slot, { attributes: true, attributeFilter: ['data-orb-state', 'data-voice-phase', 'data-settle-reason'] });
        if (box) {
          boxMo = new win.MutationObserver(onBoxMut);
          boxMo.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-expanded', 'aria-pressed', 'data-recording', 'data-transcribing', 'data-phase', 'data-ag-br-voice-phase'] });
        }
      }
      applyState();
    }

    function drawGaze() {
      frame = 0;
      if (destroyed || !slot?.isConnected || !orb || activePopGaze) return;
      if (media?.matches || isRed() || doc.hidden || !inWs()) { cancelGaze(); return; }
      if (prevBase !== 'idle' && prevBase !== 'ready') return;
      const r = slot.getBoundingClientRect?.();
      if (!r || !r.width || !r.height) return;
      const dx = mx - r.left - r.width / 2, dy = my - r.top - r.height / 2, u = Math.max(96, Math.hypot(dx, dy));
      orb.setPointer((dx / u) * 0.42, (-dy / u) * 0.34);
    }

    const onMove = (e) => {
      if (destroyed || !slot?.isConnected || !orb || media?.matches || isRed() || doc.hidden || !inWs()) return;
      if (sleeping) wake();
      else if (prevBase === 'idle' && !reactState) schedSleep();
      if (activePopGaze || (prevBase !== 'idle' && prevBase !== 'ready')) return;
      mx = e.clientX; my = e.clientY;
      if (!frame && typeof win.requestAnimationFrame === 'function') frame = win.requestAnimationFrame(drawGaze);
    };
    const onPause = () => { cancelGaze(); orb?.setPaused?.(true); };
    const onResume = () => { if (!destroyed && orb) { orb.setReducedMotion?.(isRed()); if (!doc.hidden) orb.setPaused?.(false); } };
    const onMedia = () => { cancelGaze(); orb?.setReducedMotion?.(isRed()); };
    const onVis = () => (doc.hidden ? onPause() : onResume());

    const evs = [
      [doc, 'pointermove', onMove, { passive: true }],
      [doc, 'pointerleave', cancelGaze, { passive: true }],
      [doc, 'input', onInput, { passive: true, capture: true }],
      [doc, 'compositionstart', onInput, { passive: true, capture: true }],
      [doc, 'compositionend', onInput, { passive: true, capture: true }],
      [win, 'blur', onPause, { passive: true }],
      [win, 'focus', onResume, { passive: true }],
      [doc, 'visibilitychange', onVis, { passive: true }],
      [media, 'change', onMedia, { passive: true }],
    ];
    for (const [el, k, fn, opt] of evs) el?.addEventListener?.(k, fn, opt);

    return {
      sync() {
        if (destroyed) return;
        const nextSlot = inWs() ? doc.querySelector(`${WS} .ag-br-orb-slot`) : null;
        if (!nextSlot) { if (slot) unmount(); }
        else if (nextSlot !== slot || !host?.isConnected) mount(nextSlot);
        else { orb?.setReducedMotion?.(isRed()); checkBoxDiffs(); applyState(); }
        for (const s of ears) if (!s.isConnected) ears.delete(s);
        for (const pe of doc.querySelectorAll('.ag-pe-root')) {
          const sh = pe.shadowRoot;
          if (!sh || sh.querySelector('[data-ps-ear]')) continue;
          const s = doc.createElement('style'); s.setAttribute('data-ps-ear', ''); s.textContent = earCss;
          sh.appendChild(s); ears.add(s);
        }
      },
      destroy() {
        if (destroyed) return;
        destroyed = true; unmount(); style.remove?.();
        for (const s of ears) s.remove?.(); ears.clear();
        for (const [el, k, fn, opt] of evs) el?.removeEventListener?.(k, fn, opt?.capture ? { capture: true } : undefined);
      },
      _debug: () => ({ state: orb?.snapshot?.()?.state || prevBase, base: prevBase, react: reactState, sleeping, mounted: Boolean(orb), orb: orb?.snapshot?.() || null }),
    };
  }

  G.__agPrismPowerSuiteComposer = create;
  if (typeof module === 'object' && module.exports) module.exports = { create, resolveBaseState, detectVoiceState, detectOpenPopover, classifyTool };
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
