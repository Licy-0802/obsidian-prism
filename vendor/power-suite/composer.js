// Borealis workspace composer styling + procedural SVG orb bridge (all 53 gallery states + ready = 54).
// Zero :has(), zero setInterval, zero innerHTML, zero quota guessing, preserves all native controls.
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
  const BLK_SEL = '[role="alert"],[data-testid*="error"],[data-testid*="blocked"]';
  const BLK_RE = /denied|blocked|permission|forbidden|limit|error|\u62d2\u7edd|\u53d7\u963b|\u6743\u9650|\u8d85\u9650/i;
  const DANGER_RE = /rm\s+-rf|drop\s+(?:table|database)|git\s+reset\s+--hard|force\s+push|delete\s+all|\u6e05\u7a7a\u6570\u636e\u5e93|\u5f3a\u5236\u8986\u76d6/i;
  const LAUGH_RE = /(?:\u54c8\u54c8\u54c8|\blol\b|\blmao\b|\ud83d\ude02|\ud83e\udd23)$/i;
  const PLAY_RE = /(?:\u563b\u563b|\u563f\u563f|\u55b5|\ud83d\ude1c|\ud83d\ude09)$/i;
  const SHY_RE = /(?:\u5389\u5bb3|\u592a\u68d2|\u725b\u903c|\u597d\u5f3a|\u771f\u68d2|\u53ef\u7231|\u8c22\u8c22|\u8f9b\u82e6|\bawesome\b|\bamazing\b|\bnice\b|\bgreat\b)$/i;
  const SUSP_RE = /(?:\?\?|\uff1f\uff1f|\u771f\u7684\u5417|\u786e\u5b9a\u5417|are\s+you\s+sure|@)$/i;
  const CONF_RE = /[?\uff1f]$/;
  const IDLE_RAND = ['playful', 'happy', 'laughing', 'surprised'];
  const SPONT_RAND = ['playful', 'happy', 'laughing', 'surprised', 'humming'];
  const RUN_SET = new Set(['thinking', 'streaming', 'searching', 'reading', 'coding', 'running', 'computing', 'controlling', 'working']);
  const SPONT_MS = 18000, BORED_MS = 35000, DROWSY_MS = 60000, POWER_MS = 87800, SLEEP_MS = 90000;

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
  const readDraftText = (box) => {
    const ed = box?.querySelector?.(ED_SEL);
    return ed ? String(ed.value !== undefined ? ed.value : ed.textContent || '') : '';
  };
  const readDraftLen = (box) => readDraftText(box).trim().length;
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
  const hasFiles = (dt) => {
    const ts = dt?.types;
    if (!ts) return false;
    if (typeof ts.includes === 'function') return ts.includes('Files');
    for (let i = 0; i < ts.length; i++) if (ts[i] === 'Files') return true;
    return false;
  };

  function classifyTool(raw) {
    const t = String(raw || '').slice(0, 140);
    if (/search|web|fetch|browser|\u641c\u7d22|\u68c0\u7d22|\u6d4f\u89c8/i.test(t)) return 'searching';
    if (/read|view|list|grep|find|inspect|\u8bfb\u53d6|\u67e5\u770b|\u67e5\u627e/i.test(t)) return 'reading';
    if (/edit|write|patch|create|modify|diff|\u4fee\u6539|\u7f16\u8f91|\u5199\u5165/i.test(t)) return 'coding';
    if (/run|command|terminal|shell|bash|test|build|npm|node|\u547d\u4ee4|\u7ec8\u7aef|\u6d4b\u8bd5|\u6784\u5efa/i.test(t)) return 'running';
    if (/calc|compute|analy|math|sql|query|plan|reason|bench|metric|\u7edf\u8ba1|\u8ba1\u7b97|\u5206\u6790|\u63a8\u7406|\u89c4\u5212/i.test(t)) return 'computing';
    if (/click|type|scroll|window|desktop|cua|mouse|keyboard|screenshot|drag|navigate|\u70b9\u51fb|\u7a97\u53e3|\u684c\u9762|\u64cd\u63a7|\u622a\u56fe/i.test(t)) return 'controlling';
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
        if (/stop\s+(?:recording|voice)|\u505c\u6b62\u5f55\u97f3|\u505c\u6b62\u8bed\u97f3/i.test(lbl)) return 'listening';
        const tid = b.getAttribute?.('data-testid');
        if ((tid === 'voice-start-button' || tid === 'voice-live-pill') && isRedBg(b, win)) return 'listening';
      }
    }
    if (st !== 'running') {
      const spin = box.querySelector?.('[data-testid="voice-transcribing-spinner"], .animate-spin');
      if (isVis(spin)) return 'dictating';
    }
    return null;
  }

  function detectOpenPopover(doc) {
    const gitPop = doc.querySelector?.('.ag-prism-ps-pop');
    if (isVis(gitPop)) return { state: 'orbit', gaze: null };
    const hsModal = doc.querySelector?.('.ag-prism-ps-modal,[data-testid="ag-prism-history-search-nav"][data-open="1"]');
    if (isVis(hsModal)) return { state: 'radar', gaze: null };
    const ae = doc.activeElement;
    if (ae && ae.matches?.('input[type="search"],[placeholder*="\u641c\u7d22"],[placeholder*="Search"]')) return { state: 'radar', gaze: null };
    const settings = doc.querySelector?.('.ag-cs-settings-sec,[data-ag-prism-settings-bridge]');
    if (isVis(settings)) return { state: 'logo', gaze: null };
    const mp = doc.querySelector?.(MP_OPEN_SEL);
    if (isVis(mp)) return { state: 'curious', gaze: [0.22, -0.06] };
    const lbs = doc.querySelectorAll?.(SLASH_LB_SEL);
    if (lbs) {
      for (let i = 0; i < lbs.length; i++) {
        if (isVis(lbs[i]) && lbs[i].querySelector?.('[role="option"]')) return { state: 'curious', gaze: [-0.18, -0.22] };
      }
    }
    const pulse = doc.querySelector?.('#ag-prism-pulse-bar');
    const sr = pulse?.shadowRoot;
    const exp = sr?.querySelector?.('.chip[aria-expanded="true"]');
    if (exp) {
      if (exp.getAttribute?.('data-warn') === '2' || sr.querySelector?.('.chip[data-warn="2"]')) return { state: 'alerting', gaze: null };
      const txt = String(exp.textContent || '');
      const pm = txt.match(/(\d+(?:\.\d+)?)%/);
      if (pm && /ctx|context|\u4e0a\u4e0b\u6587|ring/i.test(`${exp.className || ''} ${txt}`)) {
        return { state: 'progress', progress: Math.max(0, Math.min(1, Number(pm[1]) / 100)), gaze: null };
      }
      return { state: 'curious', gaze: [-0.1, 0.14] };
    }
    return null;
  }

  function detectEnhancerBusy(doc) {
    const pes = doc.querySelectorAll?.('.ag-pe-root');
    if (!pes) return false;
    for (let i = 0; i < pes.length; i++) {
      const sh = pes[i]?.shadowRoot;
      if (sh?.querySelector?.('.ag-pe-ear[data-pe-state="loading"],.ag-pe-ear[data-pe-state="optimizing"],.ag-pe-ear[data-pe-state="busy"]')) return true;
    }
    return false;
  }

  function resolveRunningSub(slot, doc) {
    const sc = slot.closest?.(SCOPE_SEL) || doc;
    const rows = sc?.querySelectorAll?.(TOOL_SEL);
    if (rows && rows.length) {
      for (let i = rows.length - 1; i >= 0; i--) {
        const r = rows[i];
        if (!isVis(r) || r.closest?.('[data-testid="overview-panel"]')) continue;
        return classifyTool(r.textContent);
      }
    }
    const th = sc?.querySelector?.(LIVE_THINK_SEL);
    if (isVis(th) && !th.closest?.('[data-testid="overview-panel"]')) return 'thinking';
    return 'streaming';
  }

  function hasBlockedAlert(slot, doc) {
    const sc = slot.closest?.(SCOPE_SEL);
    if (!sc) return false;
    const ns = sc.querySelectorAll?.(BLK_SEL);
    if (!ns) return false;
    for (let i = ns.length - 1; i >= 0; i--) {
      if (isVis(ns[i]) && BLK_RE.test(String(ns[i].textContent || '').slice(0, 160))) return true;
    }
    return false;
  }

  function hasPageBusy(slot, doc) {
    const sc = slot.closest?.(SCOPE_SEL) || doc;
    const ns = sc?.querySelectorAll?.('[aria-busy="true"]');
    if (!ns) return false;
    for (let i = 0; i < ns.length; i++) {
      const el = ns[i];
      if (!isVis(el) || el.closest?.('[data-testid="overview-panel"]') || el.matches?.(TOOL_SEL)) continue;
      return true;
    }
    return false;
  }

  function resolveBaseState(slot, box, win, doc) {
    const vSt = detectVoiceState(slot, box, win);
    if (vSt) return vSt;
    const st = slot?.getAttribute?.('data-orb-state') || 'idle';
    if (st === 'steer') return 'sending';
    if (st === 'waiting') return 'waiting';
    if (st === 'running') return resolveRunningSub(slot, doc);
    if (st === 'settling') return slot.getAttribute('data-settle-reason') === 'abort' ? 'failed' : 'finished';
    if (box?.querySelector?.('[data-uploading="true"]')) return 'uploading';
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
    let reactTimer = 0, idleTimer = 0, wakeTimer = 0, hoverTimer = 0, holdTimer = 0, postClickTimer = 0;
    let reactState = null, reactPri = 0, prevBase = 'idle', idleStage = 'idle', activePopGaze = null;
    let prevDraft = 0, prevDraftTxt = '', prevAtt = 0, prevModel = '', composing = false, lastProgStep = 0;
    let lastIdlePick = '', clickTimes = [], inputTimes = [], lastEscAt = 0, spontDone = false;
    let runStartAt = 0, hadToolInRun = false, pendingNotify = false;
    let dragMode = null, downPt = null, heldDrag = false, suppressNextClick = false, hoverShy = false;

    const nowMs = () => (typeof win.Date?.now === 'function' ? win.Date.now() : Date.now());
    const clrT = (id) => { if (id) win.clearTimeout?.(id); return 0; };
    const isRed = () => Boolean(motionMedia?.matches || doc.documentElement?.matches?.(RED_SEL));
    const isWinOn = () => Boolean(!doc.hidden && win.document?.hasFocus?.() !== false);
    const inWs = () => Boolean(doc.documentElement?.matches?.(WS));

    const cancelGaze = () => { if (frame) { win.cancelAnimationFrame?.(frame); frame = 0; } orb?.clearPointer?.(); };
    const clearTimers = () => {
      reactTimer = clrT(reactTimer); idleTimer = clrT(idleTimer); wakeTimer = clrT(wakeTimer);
      hoverTimer = clrT(hoverTimer); holdTimer = clrT(holdTimer); postClickTimer = clrT(postClickTimer);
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
            setReact(pickRand(SPONT_RAND), 1600, 1);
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
      const wasRun = RUN_SET.has(prevBase);
      const isRun = RUN_SET.has(base);
      const isHigh = base === 'listening' || base === 'dictating' || base === 'waiting' || base === 'sending' || base === 'uploading' || isRun;
      const prev = prevBase;
      prevBase = base;

      if (isRun && !wasRun) { runStartAt = nowMs(); hadToolInRun = false; }
      if (isRun && base !== 'thinking' && base !== 'streaming') hadToolInRun = true;

      if (isRun && (prev === 'ready' || prev === 'idle')) { setReact('sending', 480, 5); return; }
      if (base === 'failed') { runStartAt = 0; hadToolInRun = false; setReact('failed', 1200, 5); return; }
      if (base === 'finished' || (wasRun && (base === 'idle' || base === 'ready'))) {
        const dur = runStartAt ? nowMs() - runStartAt : 0;
        const big = dur >= 20000 || hadToolInRun;
        runStartAt = 0; hadToolInRun = false;
        if (!isWinOn()) { pendingNotify = true; return; }
        setReact(big ? 'celebrate' : 'finished', big ? 2200 : 1700, 5);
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
      if (detectEnhancerBusy(doc)) { idleTimer = clrT(idleTimer); orb.setState('computing'); return; }

      const pop = detectOpenPopover(doc);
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
      if (hasBlockedAlert(slot, doc)) { idleTimer = clrT(idleTimer); orb.setState('blocked'); return; }
      if (hasPageBusy(slot, doc)) { idleTimer = clrT(idleTimer); orb.setState('loading'); return; }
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
      if (destroyed || !slot || !slot.matches?.(IDL)) return;
      if (ev?.target?.closest?.(`${V_START},${V_PILL}`)) return;
      if (suppressNextClick) { suppressNextClick = false; return; }
      wake();
      const now = nowMs();
      clickTimes = clickTimes.filter((t) => now - t < 1800);
      clickTimes.push(now);
      if (clickTimes.length >= 5) {
        clickTimes = [];
        orb?.poke?.();
        setReact('angry', 1600, 3);
      } else {
        orb?.poke?.();
        setReact(pickRand(IDLE_RAND), 1150, 2);
      }
      box?.querySelector?.(ED_SEL)?.focus?.();
    }

    function onSlotDblClick(ev) {
      if (destroyed || !slot || !slot.matches?.(IDL)) return;
      if (ev?.target?.closest?.(`${V_START},${V_PILL}`)) return;
      setReact('logo', 2400, 3);
    }
    function onSlotContext(ev) {
      if (destroyed || !slot || !slot.matches?.(IDL)) return;
      ev?.preventDefault?.();
      setReact('showcase', 12000, 3);
    }
    function onSlotWheel() {
      if (destroyed || !slot || (prevBase !== 'idle' && prevBase !== 'ready')) return;
      setReact('turntable', 2400, 3);
    }
    function onSlotEnter() {
      if (destroyed || !slot || !slot.matches?.(IDL) || reactState) return;
      hoverTimer = clrT(hoverTimer);
      hoverTimer = win.setTimeout?.(() => { hoverTimer = 0; if (!destroyed && slot?.matches?.(IDL) && !reactState) { hoverShy = true; applyState(); } }, 700) || 0;
    }
    function onSlotLeave() {
      hoverTimer = clrT(hoverTimer);
      if (hoverShy) { hoverShy = false; applyState(); }
    }
    function onSlotDown(ev) {
      if (destroyed || !slot || !slot.matches?.(IDL) || ev?.button === 2) return;
      downPt = { x: ev.clientX || 0, y: ev.clientY || 0 };
      holdTimer = clrT(holdTimer);
      holdTimer = win.setTimeout?.(() => { holdTimer = 0; if (!destroyed && downPt) { heldDrag = true; suppressNextClick = true; applyState(); } }, 360) || 0;
    }
    function onGlobalUp() {
      holdTimer = clrT(holdTimer); downPt = null;
      if (heldDrag) { heldDrag = false; applyState(); }
    }

    function onInput(ev) {
      if (destroyed || !box || !orb) return;
      const t = ev?.target;
      if (!t || (t !== box && !box.contains?.(t))) return;
      wake();
      if (prevBase !== 'idle' && prevBase !== 'ready') return;
      const txt = readDraftText(box), trim = txt.trim(), len = trim.length;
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
      if (destroyed || !box || !orb) return;
      if (!box.contains?.(ev?.target)) return;
      const str = String(ev?.clipboardData?.getData?.('text') || '');
      if (str.length >= 120) setReact('surprised', 1300, 3);
    }

    function onKeyDown(ev) {
      if (destroyed || !box || !orb) return;
      wake();
      if (ev.key === 'Escape' && (prevBase === 'idle' || prevBase === 'ready') && !detectOpenPopover(doc)) {
        const now = nowMs();
        if (now - lastEscAt < 600) { lastEscAt = 0; setReact('powering-down', 1600, 3); return; }
        lastEscAt = now;
      }
      if (!box.contains?.(ev?.target) || (prevBase !== 'idle' && prevBase !== 'ready')) return;
      const mod = ev.metaKey || ev.ctrlKey;
      if (mod && String(ev.key || '').toLowerCase() === 'z') { setReact('confused', 1300, 3); return; }
      if (mod && String(ev.key || '').toLowerCase() === 'a' && readDraftLen(box) >= 40) { setReact('scared', 1400, 3); return; }
      if (ev.key === 'Enter' && !ev.shiftKey && !mod && !ev.altKey && !composing && readDraftLen(box) === 0 && !detectOpenPopover(doc)) {
        setReact('blocked', 1300, 3);
      }
    }

    function onDocClick(ev) {
      if (destroyed || !orb) return;
      const t = ev?.target;
      const b = t?.closest?.('button,[role="button"]');
      if (b && !slot?.contains?.(b)) {
        const lbl = `${b.getAttribute?.('data-testid') || ''} ${b.getAttribute?.('aria-label') || ''} ${b.getAttribute?.('title') || ''} ${String(b.textContent || '').slice(0, 24)}`;
        if (/thumbs-?up|upvote|like|\u70b9\u8d5e|\u597d\u8bc4/i.test(lbl)) setReact('happy', 1400, 3);
        else if (/thumbs-?down|downvote|dislike|\u70b9\u8e29|\u5dee\u8bc4/i.test(lbl)) setReact('angry', 1600, 3);
        else if (/\bcopy\b|\u590d\u5236/i.test(lbl)) setReact('proud', 1300, 3);
        else if (/approve|allow|accept|confirm|\u6279\u51c6|\u5141\u8bb8|\u786e\u8ba4|\u63a5\u53d7/i.test(lbl)) setReact('approving', 1200, 3);
        else if (b.closest?.('.ag-pe-root,.ag-pe-card') && /replace|apply|\u66ff\u6362|\u5e94\u7528/i.test(lbl)) setReact('celebrate', 1600, 3);
        else if (/scroll.*bottom|to-bottom|\u56de\u5230\u5e95\u90e8|\u6eda\u52a8\u5230\u5e95/i.test(lbl)) setReact('bouncing', 1200, 2);
      }
      schedPostClick();
    }

    const onDragEnter = (ev) => { if (destroyed || !orb) return; dragMode = hasFiles(ev?.dataTransfer) ? 'uploading' : 'dragging'; applyState(); };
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
      prevDraftTxt = readDraftText(box); prevDraft = prevDraftTxt.trim().length;
      prevAtt = countAtt(box); prevModel = readModelText(box); lastProgStep = Math.floor(prevDraft / 100);
      host = doc.createElement('span');
      host.className = 'ag-ps-orb-host';
      host.setAttribute('aria-hidden', 'true');
      slot.appendChild?.(host);
      const initBase = resolveBaseState(slot, box, win, doc);
      orb = engine.create(host, win, doc, { size: 48, compact: true, state: initBase, paused: !isWinOn(), reducedMotion: isRed() });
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
      _debug: () => ({ state: orb?.snapshot?.()?.state || prevBase, base: prevBase, react: reactState, idleStage, sleeping: idleStage === 'sleeping', pendingNotify, mounted: Boolean(orb), orb: orb?.snapshot?.() || null }),
    };
  }

  G.__agPrismPowerSuiteComposer = create;
  if (typeof module === 'object' && module.exports) module.exports = { create, resolveBaseState, detectVoiceState, detectOpenPopover, classifyTool };
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
