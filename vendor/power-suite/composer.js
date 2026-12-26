// Borealis workspace composer styling + procedural SVG orb controller (all 53 gallery states + ready = 54).
// Zero :has(), zero setInterval, zero innerHTML, zero quota guessing, preserves all native controls.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : null);
  if (!G) return;

  const S = G.__agPrismPowerSuiteOrbSensors || (typeof require === 'function' ? require('./orb-sensors.js') : null);
  if (!S) return;

  const WS = 'html[data-ag-theme-id="borealis"][data-ag-br-view="workspace"]';
  const RDY = '.ag-br-orb-slot[data-orb-state="ready"]';
  const IDL = '.ag-br-orb-slot:is([data-orb-state="idle"],[data-orb-state="voice"][data-voice-phase="idle"])';
  const ACT = '.ag-br-orb-slot:not([data-orb-state="idle"]):not([data-orb-state="voice"][data-voice-phase="idle"])';
  const BTN = '[data-testid="borealis-action-orb"]:enabled:not([aria-disabled="true"])';
  const BOX_SEL = '[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"]';
  const RED_SEL = '[data-ag-borealis-motion="off"],[data-ag-borealis-motion="reduced"]';
  const DANGER_RE = /rm\s+-rf|drop\s+(?:table|database)|git\s+reset\s+--hard|force\s+push|delete\s+all|\u6e05\u7a7a\u6570\u636e\u5e93|\u5f3a\u5236\u8986\u76d6/i;
  const LAUGH_RE = /(?:\u54c8\u54c8\u54c8|\blol\b|\blmao\b|\ud83d\ude02|\ud83e\udd23)$/i;
  const PLAY_RE = /(?:\u563b\u563b|\u563f\u563f|\u55b5|\ud83d\ude1c|\ud83d\ude09)$/i;
  const SHY_RE = /(?:\u5389\u5bb3|\u592a\u68d2|\u725b\u903c|\u597d\u5f3a|\u771f\u68d2|\u53ef\u7231|\u8c22\u8c22|\u8f9b\u82e6|\bawesome\b|\bamazing\b|\bnice\b|\bgreat\b)$/i;
  const SUSP_RE = /(?:\?\?|\uff1f\uff1f|\u771f\u7684\u5417|\u786e\u5b9a\u5417|are\s+you\s+sure|@)$/i;
  const CONF_RE = /[?\uff1f]$/;
  const IDLE_RAND = ['playful', 'happy', 'laughing', 'surprised', 'humming', 'bouncing'];
  const BIG_DONE_POOL = ['celebrate', 'excited', 'proud'];
  const RUN_SET = new Set(['thinking', 'streaming', 'searching', 'reading', 'coding', 'running', 'computing', 'controlling', 'working', 'orbit']);
  const SPONT_MS = 18000, BORED_MS = 35000, DROWSY_MS = 60000, POWER_MS = 87800, SLEEP_MS = 90000;

  const css = `
    .agy-composer-footer button[data-hakimi-picker],html:not(#_):not(#_):not(#_) #ag-prism-theme-toggle{display:none!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) [data-testid="agent-input-box"] :is(${S.V_START},${S.V_PILL})[data-ag-br-native-send-hidden="1"]:not([hidden],[aria-hidden="true"]){display:inline-flex!important;align-items:center;justify-content:center}
    ${WS}:not(#_):not(#_):not(#_) [data-testid="agent-input-box"] [data-testid="voice-start-button"][data-ag-br-icon-swapped="1"]>.ag-br-kit-icon{display:none!important}
    ${WS}[data-ag-prism-mode="chat"]:not([data-ag-cs-telemetry="off"]):not([data-ag-prism-chat-telemetry="off"]):not(#_):not(#_):not(#_) body #antigravity\\.agentSidePanelInputBox .agy-composer-footer>:is(#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],#ag-pulse-status-bar):not([hidden]):not([data-ag-prism-hidden="1"]){position:relative!important;inset:auto!important;transform:none!important;margin:0!important;padding:0!important;height:auto!important;background:transparent!important;border:0!important;font-size:inherit!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) :is(pre,.code-block,.file-viewer-root) [data-line-number]:not(.line-number):not(.code-line-number):not([data-testid="code-gutter"]){user-select:text!important;-webkit-user-select:text!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) :is(pre,.code-block,.file-viewer-root) :is(.line-number,.code-line-number,[data-testid="code-gutter"]){user-select:none!important;-webkit-user-select:none!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_){--ag-sb-active-pill:var(--sa);--ag-sb-active-anchor:var(--saa);--ag-sb-active-text:var(--sai)}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-prism-chat-pane .ag-prism-sb-row{position:relative!important;min-height:34px!important;height:34px!important;padding:0 10px 0 26px!important;margin-bottom:1px!important;border-radius:12px!important;background:0 0!important;color:var(--sj)!important;font-size:13px!important;font-weight:440!important;letter-spacing:-.005em!important;line-height:1.4!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-prism-chat-pane .ag-prism-sb-row::before,html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-prism-chat-pane .ag-prism-sb-row::after{display:none!important;content:none!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-prism-chat-pane .ag-prism-sb-row:hover{background:var(--sv)!important;color:var(--s1)!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-prism-chat-pane .ag-prism-sb-row:active{background:var(--sih)!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-prism-chat-pane .ag-prism-sb-row[data-active="1"]{background:var(--sa)!important;box-shadow:var(--sas)!important;color:var(--sai)!important;font-weight:600!important}
    html[data-ag-theme-id="borealis"][data-ag-cs-sidebar-compact="on"]:not(#_):not(#_):not(#_) .ag-prism-chat-pane .ag-prism-sb-row{min-height:28px!important;height:28px!important;border-radius:10px!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .hv4-inspire-row{display:none!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .agy-home>div:not(.ag-cs-ripple-host,[data-testid*="home-wallpaper"],.home-wallpaper,.plugin-theme-home-wallpaper,[data-plugin-theme-wallpaper]){padding-bottom:72px!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-br-home-bar{display:inline-flex!important;width:auto!important;max-width:calc(100% - 32px)!important;justify-content:center!important;padding:0 16px!important;gap:12px!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) [data-testid="settings-sidebar"] [data-testid^="settings-nav-item-"] .ag-br-kit-lead{margin-right:0!important;width:16px!important;height:16px!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) [data-testid="settings-sidebar"] [data-testid^="settings-nav-item-"]>svg{width:16px!important;height:16px!important;flex:none!important}
    html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-br-home-bar>:is(.ag-br-ruler-controls,.ag-br-home-dock-group,.ag-br-ruler-btn[data-panel="overview"]+.ag-br-ruler-divider){display:none!important}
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
      [data-testid="agent-input-box"] [data-testid="voice-start-button"]{order:10!important}
      [data-testid="agent-input-box"] [data-testid="voice-live-pill"]{order:20!important}
      @media (forced-colors:none){
        .ag-br-orb-slot{position:relative;order:99!important;display:inline-flex!important;align-items:center;justify-content:center;width:38px!important;height:34px!important;margin-left:4px!important;flex:none;overflow:visible!important;cursor:pointer}
        .ag-br-orb-slot[data-orb-wide="1"],.ag-br-orb-slot[data-orb-state="steer"]{width:46px!important}
        .ag-br-orb-slot .ag-br-orb-canvas{opacity:0!important;visibility:hidden!important}
        .ag-br-orb-slot .ag-br-orb-btn{display:flex!important;align-items:center;justify-content:center;flex:1 1 100%!important;min-width:100%!important;width:100%!important;height:100%!important;position:relative!important;z-index:2!important;padding:0!important;background:transparent!important;box-shadow:none!important;border-radius:99px!important}
        .ag-ps-orb-host{position:absolute;left:50%;top:calc(50% - 1px);width:38px;height:38px;transform:translate(-50%,-50%);display:grid;place-items:center;pointer-events:none;z-index:1;transition:transform .18s cubic-bezier(.22,1,.36,1),opacity .14s ease-out}
        .ag-ps-orb-svg{display:block;width:38px;height:38px;overflow:visible;pointer-events:none}
        ${IDL}[data-orb-state="voice"] .ag-br-orb-btn{display:none!important}
        ${IDL} .ag-br-orb-glyph-layer{visibility:hidden!important;opacity:0!important}
        ${IDL} .ag-ps-orb-host{opacity:.94}
        ${ACT} .ag-br-orb-glyph-layer{z-index:3!important;pointer-events:none!important;transition:opacity .14s ease-out}
        ${ACT} .ag-br-orb-scrim{display:block!important;pointer-events:none!important;opacity:0!important;transition:opacity .14s ease-out,transform .18s cubic-bezier(.22,1,.36,1)}
        @media (hover:hover){
          ${ACT} .ag-br-orb-glyph-layer{opacity:0!important}
          ${ACT}:not([data-ps-sent="1"]):hover .ag-ps-orb-host{transform:translate(-50%,-50%) scale(1.07)!important}
          ${ACT}:not([data-ps-sent="1"]):hover .ag-br-orb-scrim{display:block!important;width:25px!important;height:25px!important;border-radius:99px!important;background:radial-gradient(circle,#7c2e1099 0%,#a8481a5c 62%,#a8481a00 84%)!important;opacity:1!important;transform:translate(-50%,-50%) scale(1)!important}
          ${ACT}:not([data-ps-sent="1"]):hover .ag-br-orb-glyph-layer{opacity:1!important;visibility:visible!important}
          ${RDY}:not([data-ps-sent="1"]):hover .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="running"]:not([data-ps-sent="1"]):hover .ag-br-orb-g-stop{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="steer"]:not([data-ps-sent="1"]):hover .ag-br-orb-g-steer{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="waiting"]:not([data-ps-sent="1"]):hover .ag-br-orb-g-waiting{opacity:1!important;transform:translate(-50%,-50%)!important}
          .ag-br-orb-slot[data-orb-state="voice"][data-voice-live="1"]:not([data-ps-sent="1"]):hover .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
        }
        @media (hover:none){
          ${ACT} .ag-br-orb-glyph-layer{opacity:1!important;visibility:visible!important}
          ${ACT} .ag-br-orb-scrim{opacity:1!important}
        }
      }
    }`;
  const earCss = `:host-context(${WS}) .ag-pe-ear[data-pe-state="idle"]{background:var(--ps-honey)!important;color:var(--b-i1)!important;box-shadow:inset 0 0 0 1px var(--ps-edge),var(--ps-lift)!important}
    :host-context(${WS}) .ag-pe-ear[data-pe-state="idle"]:hover{background:var(--b-hi)!important}`;

  function create(win, doc) {
    const engine = G.__agPrismPowerSuiteOrbEngine;
    const style = doc.createElement('style');
    style.textContent = css;
    (doc.head || doc.documentElement)?.appendChild?.(style);

    const ears = new Set();
    const media = typeof win.matchMedia === 'function' ? win.matchMedia('(prefers-reduced-motion: reduce), (hover: none)') : null;
    const motionMedia = typeof win.matchMedia === 'function' ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;

    let frame = 0, mx = 0, my = 0, destroyed = false, boxScanQueued = false;
    let slot = null, box = null, host = null, orb = null, slotMo = null, boxMo = null, scopeMo = null;
    let reactTimer = 0, idleTimer = 0, wakeTimer = 0, hoverTimer = 0, holdTimer = 0, postClickTimer = 0, scopeTimer = 0, sentTimer = 0;
    let reactState = null, reactPri = 0, prevBase = 'idle', idleStage = 'idle', activePopGaze = null;
    let prevDraft = 0, prevDraftTxt = '', prevAtt = 0, prevModel = '', composing = false, lastProgStep = 0;
    let lastIdlePick = '', lastDoneIdx = 0, clickTimes = [], inputTimes = [], lastEscAt = 0, spontDone = false;
    let runStartAt = 0, hadToolInRun = false, pendingNotify = false;
    let dragMode = null, downPt = null, heldDrag = false, suppressNextClick = false, hoverShy = false;
    const runRef = { lastRespLen: 0, thinkStartAt: 0 };

    const nowMs = () => (typeof win.Date?.now === 'function' ? win.Date.now() : Date.now());
    const clrT = (id) => { if (id) win.clearTimeout?.(id); return 0; };
    const isRed = () => Boolean(motionMedia?.matches || doc.documentElement?.matches?.(RED_SEL));
    const isWinOn = () => Boolean(!doc.hidden && win.document?.hasFocus?.() !== false);
    const inWs = () => Boolean(doc.documentElement?.matches?.(WS));

    const cancelGaze = () => { if (frame) { win.cancelAnimationFrame?.(frame); frame = 0; } orb?.clearPointer?.(); };
    const detachScopeMo = () => {
      scopeTimer = clrT(scopeTimer);
      if (scopeMo) { try { scopeMo.disconnect(); } catch {} scopeMo = null; }
    };
    const attachScopeMo = () => {
      if (destroyed || scopeMo || !slot || typeof win.MutationObserver !== 'function') return;
      const sc = slot.closest?.(S.SCOPE_SEL);
      if (!sc) return;
      scopeMo = new win.MutationObserver((muts) => {
        if (destroyed || scopeTimer) return;
        if (Array.isArray(muts) && muts.length && muts.every((m) => m?.target?.closest?.('.ag-ps-orb-host,.ag-br-orb-slot'))) return;
        scopeTimer = win.setTimeout?.(() => { scopeTimer = 0; if (!destroyed) applyState(); }, 120) || 0;
      });
      scopeMo.observe(sc, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-status', 'aria-busy', 'data-ag-sub-running', 'data-ag-br-thinking-live', 'data-ag-cs-thought-streaming', 'data-is-streaming', 'data-streaming', 'class'] });
    };

    const clearSentCooldown = () => {
      sentTimer = clrT(sentTimer);
      slot?.removeAttribute?.('data-ps-sent');
    };
    const markSentCooldown = () => {
      if (!slot) return;
      const btn = slot.querySelector?.('[data-testid="borealis-action-orb"]');
      if (btn && doc.activeElement === btn) btn.blur?.();
      slot.setAttribute?.('data-ps-sent', '1');
      sentTimer = clrT(sentTimer);
      sentTimer = win.setTimeout?.(() => { sentTimer = 0; slot?.removeAttribute?.('data-ps-sent'); }, 900) || 0;
    };
    const clearTimers = () => {
      reactTimer = clrT(reactTimer); idleTimer = clrT(idleTimer); wakeTimer = clrT(wakeTimer);
      hoverTimer = clrT(hoverTimer); holdTimer = clrT(holdTimer); postClickTimer = clrT(postClickTimer);
      clearSentCooldown();
      detachScopeMo();
      reactState = null; reactPri = 0; idleStage = 'idle'; spontDone = false; hoverShy = false; heldDrag = false; dragMode = null; downPt = null;
    };

    function pickRand(pool) {
      if (pool.length <= 1) return pool[0];
      const opts = pool.filter((s) => s !== lastIdlePick);
      const next = opts[Math.floor(Math.random() * opts.length)] || pool[0];
      lastIdlePick = next;
      return next;
    }

    function setReact(name, ms, pri, prog) {
      if (destroyed || !orb || (reactState && pri < reactPri)) return;
      reactState = name; reactPri = pri;
      idleTimer = clrT(idleTimer); wakeTimer = clrT(wakeTimer); idleStage = 'idle';
      reactTimer = clrT(reactTimer);
      if (prog !== undefined) orb.setProgress?.(prog);
      orb.setState(name, { restart: true });
      if (ms > 0) {
        reactTimer = win.setTimeout?.(() => {
          reactTimer = 0; reactState = null; reactPri = 0;
          applyState();
        }, ms) || 0;
      }
    }

    function schedIdle(stage) {
      idleTimer = clrT(idleTimer);
      if (destroyed || !orb || reactState || prevBase !== 'idle' || wakeTimer || hoverShy || heldDrag || dragMode) return;
      const cur = stage || idleStage;
      if (cur === 'sleeping') return;
      if (cur === 'idle' && !spontDone) {
        idleTimer = win.setTimeout?.(() => {
          idleTimer = 0;
          spontDone = true;
          if (!destroyed && !reactState && prevBase === 'idle' && orb && !isRed() && isWinOn()) {
            setReact(pickRand(IDLE_RAND), 1600, 1);
            return;
          }
          schedIdle('spont-done');
        }, SPONT_MS) || 0;
      } else if (cur === 'spont-done' || (cur === 'idle' && spontDone)) {
        idleTimer = win.setTimeout?.(() => { idleTimer = 0; if (!destroyed && !reactState && prevBase === 'idle' && orb) { idleStage = 'bored'; orb.setState('bored'); schedIdle('bored'); } }, BORED_MS - SPONT_MS) || 0;
      } else if (cur === 'bored') {
        idleTimer = win.setTimeout?.(() => { idleTimer = 0; if (!destroyed && !reactState && prevBase === 'idle' && orb) { idleStage = 'drowsy'; orb.setState('drowsy'); schedIdle('drowsy'); } }, DROWSY_MS - BORED_MS) || 0;
      } else if (cur === 'drowsy') {
        idleTimer = win.setTimeout?.(() => { idleTimer = 0; if (!destroyed && !reactState && prevBase === 'idle' && orb) { idleStage = 'powering-down'; orb.setState('powering-down'); schedIdle('powering-down'); } }, POWER_MS - DROWSY_MS) || 0;
      } else if (cur === 'powering-down') {
        idleTimer = win.setTimeout?.(() => { idleTimer = 0; if (!destroyed && !reactState && prevBase === 'idle' && orb) { idleStage = 'sleeping'; orb.setState('sleeping'); } }, SLEEP_MS - POWER_MS) || 0;
      }
    }

    function wake() {
      if (!orb || (idleStage === 'idle' && !spontDone)) return;
      const fromSleep = idleStage === 'sleeping' || idleStage === 'powering-down';
      idleStage = 'idle'; spontDone = false; idleTimer = clrT(idleTimer);
      if (fromSleep && prevBase === 'idle' && !reactState) {
        wakeTimer = clrT(wakeTimer);
        orb.setState('waking');
        wakeTimer = win.setTimeout?.(() => { wakeTimer = 0; applyState(); }, 1100) || 0;
      } else if (prevBase === 'idle' && !reactState) {
        orb.setState('idle');
        schedIdle('idle');
      }
    }

    function checkBoxDiffs() {
      if (!box) return;
      const att = S.countAtt(box);
      if (att !== prevAtt) {
        const added = att > prevAtt;
        prevAtt = att;
        setReact(added ? 'receiving' : 'sad', added ? 1200 : 900, 3);
      }
      const mTxt = S.readModelText(box);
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
      const now = nowMs();
      const base = S.resolveBaseState(slot, box, win, doc, runRef, now);
      const wasRun = RUN_SET.has(prevBase);
      const isRun = RUN_SET.has(base);
      const isHigh = base === 'listening' || base === 'dictating' || base === 'waiting' || base === 'sending' || base === 'uploading' || isRun;
      const prev = prevBase;
      prevBase = base;

      if (isRun) attachScopeMo();
      else detachScopeMo();

      if (isRun && !wasRun) { runStartAt = now; hadToolInRun = false; runRef.lastRespLen = 0; runRef.thinkStartAt = 0; }
      if (isRun && base !== 'thinking' && base !== 'streaming') hadToolInRun = true;

      if (isRun && (prev === 'ready' || prev === 'idle')) { markSentCooldown(); setReact('sending', 480, 5); return; }
      if (base === 'failed') { runStartAt = 0; hadToolInRun = false; setReact('failed', 1200, 5); return; }
      if (base === 'finished' || (wasRun && (base === 'idle' || base === 'ready'))) {
        const dur = runStartAt ? now - runStartAt : 0;
        const big = dur >= 15000 || hadToolInRun;
        runStartAt = 0; hadToolInRun = false; runRef.lastRespLen = 0; runRef.thinkStartAt = 0;
        if (!isWinOn()) { pendingNotify = true; return; }
        const st = big ? BIG_DONE_POOL[lastDoneIdx++ % BIG_DONE_POOL.length] : 'finished';
        setReact(st, big ? 2200 : 1700, 5);
        return;
      }
      if (isHigh) {
        if (reactState && reactPri >= 5) return;
        reactTimer = clrT(reactTimer); reactState = null; reactPri = 0;
        idleTimer = clrT(idleTimer); wakeTimer = clrT(wakeTimer); idleStage = 'idle'; activePopGaze = null;
        orb.setState(base);
        return;
      }
      if (dragMode) { orb.setState(dragMode); return; }
      if (heldDrag) { orb.setState('dragging'); return; }
      if (S.detectEnhancerBusy(doc)) { idleTimer = clrT(idleTimer); orb.setState('computing'); return; }

      const pop = S.detectOpenPopover(doc);
      if (pop) {
        idleTimer = clrT(idleTimer); wakeTimer = clrT(wakeTimer); idleStage = 'idle';
        if (!reactState || (reactPri < 3 || (pop.state === 'alerting' && reactPri < 5))) {
          if (reactState && reactPri < 3) { reactTimer = clrT(reactTimer); reactState = null; reactPri = 0; }
          activePopGaze = pop.gaze;
          if (pop.progress !== undefined) orb.setProgress?.(pop.progress);
          orb.setState(pop.state);
          if (pop.gaze) orb.setPointer(pop.gaze[0], pop.gaze[1]);
        }
        return;
      } else if (activePopGaze) { activePopGaze = null; orb.clearPointer?.(); }

      if (reactState) return;
      if (S.detectWaitingCard(slot, doc)) { idleTimer = clrT(idleTimer); orb.setState('waiting'); return; }
      if (S.hasBlockedAlert(slot, doc)) { idleTimer = clrT(idleTimer); orb.setState('blocked'); return; }
      if (S.hasPageBusy(slot, doc)) { idleTimer = clrT(idleTimer); orb.setState('loading'); return; }
      if (hoverShy && base === 'idle') { idleTimer = clrT(idleTimer); orb.setState('shy'); return; }
      if (base === 'ready') { idleTimer = clrT(idleTimer); wakeTimer = clrT(wakeTimer); idleStage = 'idle'; orb.setState('ready'); return; }
      if (wakeTimer) return;
      if (idleStage !== 'idle') { orb.setState(idleStage); return; }
      orb.setState('idle');
      schedIdle('idle');
    }

    const schedPostClick = () => {
      postClickTimer = clrT(postClickTimer);
      postClickTimer = win.setTimeout?.(() => { postClickTimer = 0; if (!destroyed) applyState(); }, 60) || 0;
    };

    function onBoxMut(muts) {
      if (destroyed || boxScanQueued) return;
      if (Array.isArray(muts) && muts.length && muts.every((m) => m?.target?.closest?.('.ag-ps-orb-host,.ag-br-orb-slot'))) return;
      boxScanQueued = true;
      const run = () => { boxScanQueued = false; if (destroyed || !box) return; checkBoxDiffs(); applyState(); };
      if (typeof win.queueMicrotask === 'function') win.queueMicrotask(run);
      else run();
    }

    function onSlotClick(ev) {
      if (destroyed || !slot) return;
      if (!slot.matches?.(IDL)) {
        if (slot.matches?.(RDY)) markSentCooldown();
        return;
      }
      if (ev?.target?.closest?.(`${S.V_START},${S.V_PILL}`)) return;
      if (suppressNextClick) { suppressNextClick = false; return; }
      wake();
      const now = nowMs();
      clickTimes = clickTimes.filter((t) => now - t < 1800);
      clickTimes.push(now);
      orb?.poke?.();
      if (clickTimes.length >= 5) { clickTimes = []; setReact('angry', 1600, 3); }
      else setReact(pickRand(IDLE_RAND), 1200, 2);
      box?.querySelector?.(S.ED_SEL)?.focus?.();
    }

    const onSlotDblClick = (ev) => { if (!destroyed && slot?.matches?.(IDL) && !ev?.target?.closest?.(`${S.V_START},${S.V_PILL}`)) setReact('logo', 2400, 3); };
    const onSlotContext = (ev) => { if (!destroyed && slot?.matches?.(IDL)) { ev?.preventDefault?.(); setReact('showcase', 12000, 3); } };
    const onSlotWheel = () => { if (!destroyed && slot && (prevBase === 'idle' || prevBase === 'ready')) setReact('turntable', 2400, 3); };
    const onSlotEnter = () => {
      if (destroyed || !slot || !slot.matches?.(IDL) || reactState) return;
      hoverTimer = clrT(hoverTimer);
      hoverTimer = win.setTimeout?.(() => { hoverTimer = 0; if (!destroyed && slot?.matches?.(IDL) && !reactState) { hoverShy = true; applyState(); } }, 700) || 0;
    };
    const onSlotLeave = () => { hoverTimer = clrT(hoverTimer); clearSentCooldown(); if (hoverShy) { hoverShy = false; applyState(); } };
    const onSlotDown = (ev) => {
      if (destroyed || !slot || !slot.matches?.(IDL) || ev?.button === 2) return;
      downPt = { x: ev.clientX || 0, y: ev.clientY || 0 };
      holdTimer = clrT(holdTimer);
      holdTimer = win.setTimeout?.(() => { holdTimer = 0; if (!destroyed && downPt) { heldDrag = true; suppressNextClick = true; applyState(); } }, 360) || 0;
    };
    const onGlobalUp = () => { holdTimer = clrT(holdTimer); downPt = null; if (heldDrag) { heldDrag = false; applyState(); } };

    function onInput(ev) {
      if (destroyed || !box || !orb) return;
      const t = ev?.target;
      if (!t || (t !== box && !box.contains?.(t))) return;
      wake();
      if (prevBase !== 'idle' && prevBase !== 'ready') return;
      const txt = S.readDraftText(box), trim = txt.trim(), len = trim.length;
      if (ev.type === 'compositionstart') { composing = true; setReact('writing', 1400, 2); return; }
      if (ev.type === 'compositionend') composing = false;
      const delta = len - prevDraft;
      const added = txt.length > prevDraftTxt.length ? txt.slice(Math.max(0, prevDraftTxt.length - 8)) : '';
      prevDraft = len; prevDraftTxt = txt;

      if (trim === '/orb') { setReact('showcase', 12000, 3); return; }
      if (DANGER_RE.test(trim) && delta > 0) { setReact('scared', 1400, 3); return; }
      if (delta >= 60) { setReact('surprised', 1300, 3); return; }
      if (delta < 0) { setReact('sad', len === 0 && delta <= -2 ? 1000 : 650, 2); return; }
      if (delta > 0) {
        if (LAUGH_RE.test(added)) { setReact('laughing', 1300, 3); return; }
        if (PLAY_RE.test(added)) { setReact('playful', 1200, 3); return; }
        if (SHY_RE.test(added)) { setReact('shy', 1500, 3); return; }
        if (SUSP_RE.test(added)) { setReact('suspicious', 1300, 3); return; }
        if (CONF_RE.test(added)) { setReact('confused', 1300, 3); return; }
        const step = Math.floor(len / 100);
        if (step >= 1 && step !== lastProgStep) { lastProgStep = step; setReact('progress', 1400, 2, Math.min(1, len / 400)); return; }
        const now = nowMs();
        inputTimes = inputTimes.filter((x) => now - x < 1200);
        inputTimes.push(now);
        if (inputTimes.length >= 10) { inputTimes = []; setReact('bouncing', 1100, 2); return; }
      }
      if (len < 100) lastProgStep = 0;
      if (composing || delta > 0) setReact('writing', composing ? 1400 : 900, 2);
    }

    function onPaste(ev) {
      if (destroyed || !box || !orb || !box.contains?.(ev?.target)) return;
      const str = String(ev?.clipboardData?.getData?.('text') || '');
      if (str.length >= 120) setReact('surprised', 1300, 3);
    }

    function onKeyDown(ev) {
      if (destroyed || !box || !orb) return;
      wake();
      if (ev.key === 'Escape' && (prevBase === 'idle' || prevBase === 'ready') && !S.detectOpenPopover(doc)) {
        const now = nowMs();
        if (now - lastEscAt < 600) { lastEscAt = 0; setReact('powering-down', 1600, 3); return; }
        lastEscAt = now;
      }
      if (!box.contains?.(ev?.target) || (prevBase !== 'idle' && prevBase !== 'ready')) return;
      const mod = ev.metaKey || ev.ctrlKey;
      if (mod && String(ev.key || '').toLowerCase() === 'z') { setReact('confused', 1300, 3); return; }
      if (mod && String(ev.key || '').toLowerCase() === 'a' && S.readDraftLen(box) >= 40) { setReact('scared', 1400, 3); return; }
      if (ev.key === 'Enter' && !ev.shiftKey && !mod && !ev.altKey && !composing && S.readDraftLen(box) === 0 && !S.detectOpenPopover(doc)) {
        setReact('blocked', 1300, 3);
      }
    }

    function onDocClick(ev) {
      if (destroyed || !orb) return;
      const hit = S.classifyClickedAction(ev, slot);
      if (hit) setReact(hit[0], hit[1], hit[2]);
      schedPostClick();
    }

    const onFileChange = (ev) => {
      if (destroyed || !box || !orb) return;
      if (ev?.target?.matches?.('input[type="file"]') && box.contains?.(ev.target)) setReact('uploading', 1000, 3);
    };
    const onDragEnter = (ev) => { if (destroyed || !orb) return; dragMode = S.hasFiles(ev?.dataTransfer) ? 'uploading' : 'dragging'; applyState(); };
    const onDragEnd = () => { if (!dragMode) return; dragMode = null; applyState(); };
    const onDragLeave = (ev) => { if (dragMode && !ev?.relatedTarget) { dragMode = null; applyState(); } };

    function unmount() {
      cancelGaze(); clearTimers(); prevBase = 'idle'; activePopGaze = null;
      if (slotMo) { try { slotMo.disconnect(); } catch {} slotMo = null; }
      if (boxMo) { try { boxMo.disconnect(); } catch {} boxMo = null; }
      if (slot) {
        slot.removeEventListener?.('click', onSlotClick);
        slot.removeEventListener?.('dblclick', onSlotDblClick);
        slot.removeEventListener?.('contextmenu', onSlotContext);
        slot.removeEventListener?.('wheel', onSlotWheel);
        slot.removeEventListener?.('pointerenter', onSlotEnter);
        slot.removeEventListener?.('pointerleave', onSlotLeave);
        slot.removeEventListener?.('pointerdown', onSlotDown);
      }
      if (orb) { try { orb.destroy(); } catch {} orb = null; }
      if (host) { host.remove?.(); host = null; }
      slot = null; box = null;
    }

    function mount(nextSlot) {
      unmount();
      slot = nextSlot;
      if (!slot || !engine?.create) return;
      box = slot.closest?.(BOX_SEL) || null;
      prevDraftTxt = S.readDraftText(box); prevDraft = prevDraftTxt.trim().length;
      prevAtt = S.countAtt(box); prevModel = S.readModelText(box); lastProgStep = Math.floor(prevDraft / 100);
      slot.querySelectorAll?.('.ag-ps-orb-host').forEach((n) => n.remove?.());
      host = doc.createElement('span');
      host.className = 'ag-ps-orb-host';
      host.setAttribute('aria-hidden', 'true');
      slot.appendChild?.(host);
      const initBase = S.resolveBaseState(slot, box, win, doc, runRef, nowMs());
      orb = engine.create(host, win, doc, { size: 38, compact: true, state: initBase, paused: !isWinOn(), reducedMotion: isRed() });
      slot.addEventListener?.('click', onSlotClick);
      slot.addEventListener?.('dblclick', onSlotDblClick);
      slot.addEventListener?.('contextmenu', onSlotContext);
      slot.addEventListener?.('wheel', onSlotWheel, { passive: true });
      slot.addEventListener?.('pointerenter', onSlotEnter, { passive: true });
      slot.addEventListener?.('pointerleave', onSlotLeave, { passive: true });
      slot.addEventListener?.('pointerdown', onSlotDown, { passive: true });
      if (typeof win.MutationObserver === 'function') {
        slotMo = new win.MutationObserver(() => { if (!destroyed) applyState(); });
        slotMo.observe(slot, { attributes: true, attributeFilter: ['data-orb-state', 'data-voice-phase', 'data-settle-reason'] });
        if (box) {
          boxMo = new win.MutationObserver(onBoxMut);
          boxMo.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-expanded', 'aria-pressed', 'data-recording', 'data-transcribing', 'data-uploading', 'data-phase', 'data-ag-br-voice-phase'] });
        }
      }
      if (initBase === 'idle' && !isRed()) setReact('spawning', 1100, 1);
      else applyState();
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
      if (downPt && !heldDrag && Math.hypot((e.clientX || 0) - downPt.x, (e.clientY || 0) - downPt.y) >= 8) {
        holdTimer = clrT(holdTimer); heldDrag = true; suppressNextClick = true; applyState(); return;
      }
      if (idleStage !== 'idle' || spontDone) wake();
      else if (prevBase === 'idle' && !reactState) schedIdle('idle');
      if (activePopGaze || (prevBase !== 'idle' && prevBase !== 'ready')) return;
      mx = e.clientX; my = e.clientY;
      if (!frame && typeof win.requestAnimationFrame === 'function') frame = win.requestAnimationFrame(drawGaze);
    };
    const onPause = () => { cancelGaze(); orb?.setPaused?.(true); };
    const onResume = () => {
      if (destroyed || !orb) return;
      orb.setReducedMotion?.(isRed());
      if (doc.hidden) return;
      orb.setPaused?.(false);
      if (pendingNotify) { pendingNotify = false; setReact('notifying', 1600, 4); }
      else if (idleStage !== 'sleeping' && idleStage !== 'powering-down' && !reactState && (prevBase === 'idle' || prevBase === 'ready') && !isRed()) {
        setReact('loading', 850, 1);
      }
    };
    const onMedia = () => { cancelGaze(); orb?.setReducedMotion?.(isRed()); };
    const onVis = () => (doc.hidden ? onPause() : onResume());

    const evs = [
      [doc, 'pointermove', onMove, { passive: true }],
      [doc, 'pointerup', onGlobalUp, { passive: true }],
      [doc, 'pointercancel', onGlobalUp, { passive: true }],
      [doc, 'pointerleave', cancelGaze, { passive: true }],
      [doc, 'input', onInput, { passive: true, capture: true }],
      [doc, 'compositionstart', onInput, { passive: true, capture: true }],
      [doc, 'compositionend', onInput, { passive: true, capture: true }],
      [doc, 'paste', onPaste, { passive: true, capture: true }],
      [doc, 'keydown', onKeyDown, { passive: true, capture: true }],
      [doc, 'click', onDocClick, { passive: true, capture: true }],
      [doc, 'change', onFileChange, { passive: true, capture: true }],
      [doc, 'focusin', schedPostClick, { passive: true }],
      [doc, 'focusout', schedPostClick, { passive: true }],
      [doc, 'dragenter', onDragEnter, { passive: true }],
      [doc, 'dragover', onDragEnter, { passive: true }],
      [doc, 'dragleave', onDragLeave, { passive: true }],
      [doc, 'drop', onDragEnd, { passive: true }],
      [doc, 'dragend', onDragEnd, { passive: true }],
      [win, 'blur', onPause, { passive: true }],
      [win, 'focus', onResume, { passive: true }],
      [doc, 'visibilitychange', onVis, { passive: true }],
      [media, 'change', onMedia, { passive: true }],
    ];
    for (const [el, k, fn, opt] of evs) el?.addEventListener?.(k, fn, opt);

    function pickVisibleSlot() {
      const list = doc.querySelectorAll?.(`${WS} .ag-br-orb-slot`);
      if (!list || !list.length) return doc.querySelector?.(`${WS} .ag-br-orb-slot`) || null;
      const vis = [];
      for (let i = 0; i < list.length; i++) {
        const el = list[i];
        if (!S.isVis(el)) continue;
        if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })) continue;
        vis.push(el);
      }
      if (!vis.length) return null;
      if (vis.length === 1) return vis[0];
      const ae = doc.activeElement;
      const aeBox = ae?.closest?.(BOX_SEL);
      const aeSc = ae?.closest?.(S.SCOPE_SEL);
      for (let i = 0; i < vis.length; i++) {
        if ((aeBox && vis[i].closest?.(BOX_SEL) === aeBox) || (aeSc && vis[i].closest?.(S.SCOPE_SEL) === aeSc)) return vis[i];
      }
      return vis[vis.length - 1];
    }

    return {
      sync() {
        if (destroyed) return;
        const nextSlot = inWs() ? pickVisibleSlot() : null;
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
      _debug: () => ({ state: orb?.snapshot?.()?.state || prevBase, base: prevBase, react: reactState, idleStage, sleeping: idleStage === 'sleeping', pendingNotify, scopeWatching: Boolean(scopeMo), mounted: Boolean(orb), orb: orb?.snapshot?.() || null }),
    };
  }

  G.__agPrismPowerSuiteComposer = create;
  if (typeof module === 'object' && module.exports) module.exports = { create, ...S };
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
