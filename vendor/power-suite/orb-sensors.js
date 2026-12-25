// Borealis composer DOM sensors & real-time Antigravity activity classifiers (zero :has(), zero innerHTML).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : null);
  if (!G) return;

  const SCOPE_SEL = '[data-tiling-pane],[data-pane-id],[data-testid="conversation-view"],[data-testid="subagent-tab-conversation"],[data-testid="side-question-tab-conversation"]';
  const LIVE_THINK_SEL = '[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"]';
  const THINK_TRIG_SEL = 'button[data-testid="thinking-collapsible-trigger"]';
  const SPIN_SEL = '[data-testid="status-loading-spinner"],[data-testid="status-task-running"],.animate-shimmer-text,.animate-spin';
  const STEP_ROW_SEL = '[data-testid="mcp-tool-step"],[data-testid="tool-call-row"],[data-ag-tool-row="1"],[data-testid="running-row"],[data-testid="background-task-row"],[data-testid="subagent-node"],[data-testid="tool-group-collapsible"],[data-testid="step-plan-item"][data-status="in_progress"],.ag-br-status-slot[data-state="tool"]';
  const RESP_SEL = '[data-testid="planner-response-text"],[data-testid="agent-response"]';
  const WAIT_CARD_SEL = '[data-testid="inline-permission-card"],[data-testid="computer-confirmation-card"],[data-testid="computer-permissions-card"],[data-testid="interaction-takeover-card"],.agy-takeover-frame,[data-testid="mcp-tool-step"][data-status="waiting"]';
  const ATT_SEL = '[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-testid="user-message-document-chip"],[data-testid="quote-scope-pill"],[data-ag-attachment-chip="1"]';
  const ED_SEL = '[data-lexical-editor="true"],[contenteditable="true"],textarea';
  const MP_OPEN_SEL = '[data-testid="model-selector-panel"],.ag-br-mp-portal[data-open="1"],.ag-br-orch-subcard[data-open="1"],.agy-overlay[data-ag-cs-model-overlay="1"],[data-testid="model-selector-trigger"][aria-expanded="true"]';
  const SLASH_LB_SEL = '.surface-composer [role="listbox"],[data-testid="agent-input-box"] [role="listbox"],[aria-label="Typeahead menu"][role="listbox"]';
  const V_PILL = '[data-testid="voice-live-pill"]', V_START = '[data-testid="voice-start-button"]';
  const V_TR_SEL = `${V_PILL}[data-transcribing="true"],${V_PILL}[data-phase="transcribing"],${V_PILL}[data-ag-br-voice-phase="transcribing"]`;
  const V_RC_SEL = `${V_PILL}:is(.bg-red-600,.bg-red-500,[data-recording="true"],[data-phase="recording"],[data-ag-br-voice-phase="recording"]),${V_START}:is(.bg-red-600,.bg-red-500,.text-red-500,.text-red-600,[aria-pressed="true"],[data-recording="true"])`;
  const BLK_SEL = '[role="alert"],[data-testid*="error"],[data-testid*="blocked"],[data-testid="mcp-tool-step"][data-error="true"]';
  const BLK_RE = /denied|blocked|permission|forbidden|limit|error|\u62d2\u7edd|\u53d7\u963b|\u6743\u9650|\u8d85\u9650|\u5931\u8d25/i;

  const isVis = (el) => Boolean(el && !el.hidden && el.getAttribute?.('aria-hidden') !== 'true');
  const inOv = (el) => Boolean(el?.closest?.('[data-testid="overview-panel"]'));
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
    const t = String(raw || '').slice(0, 180);
    if (/spawn|subagent|\u5df2\u6d3e\u751f|\u6b63\u5728\u6d3e\u751f|\u5b50\u4ee3\u7406/i.test(t)) return 'orbit';
    if (/click|type_text|scroll|window|desktop|cua|mouse|keyboard|screenshot|drag|navigate|zoom|\u70b9\u51fb|\u7a97\u53e3|\u684c\u9762|\u64cd\u63a7|\u622a\u56fe/i.test(t)) return 'controlling';
    if (/search|web|fetch|browser|explor|\u641c\u7d22|\u68c0\u7d22|\u6d4f\u89c8|\u6b63\u5728\u63a2\u7d22|\u5df2\u63a2\u7d22/i.test(t)) return 'searching';
    if (/edit|write|patch|create|modify|diff|apply_edits|\u4fee\u6539|\u7f16\u8f91|\u5199\u5165|\u5df2\u7f16\u8f91|\u5df2\u521b\u5efa|\u5df2\u66f4\u65b0/i.test(t)) return 'coding';
    if (/run_command|command|terminal|shell|bash|test|build|npm|node|git\s|\u547d\u4ee4|\u7ec8\u7aef|\u6d4b\u8bd5|\u6784\u5efa|\u5df2\u8fd0\u884c|\u6b63\u5728\u8fd0\u884c|\u5df2\u6267\u884c|\u6b63\u5728\u6267\u884c/i.test(t)) return 'running';
    if (/calc|compute|math|sql|query|plan|reason|bench|metric|\u7edf\u8ba1|\u8ba1\u7b97|\u63a8\u7406|\u89c4\u5212/i.test(t)) return 'computing';
    if (/read|view|list|grep|find|inspect|analyz|outline|slice|\u8bfb\u53d6|\u5df2\u8bfb\u53d6|\u67e5\u770b|\u5df2\u67e5\u770b|\u67e5\u627e|\u5df2\u5206\u6790|\u5df2\u5217\u51fa|\u5df2\u68c0\u67e5/i.test(t)) return 'reading';
    return 'working';
  }

  function isStepActive(el) {
    if (!isVis(el) || inOv(el)) return false;
    if (el.getAttribute?.('aria-busy') === 'true' || el.getAttribute?.('data-ag-sub-running') === '1') return true;
    const ds = String(el.getAttribute?.('data-status') || '').toLowerCase();
    if (ds === 'running' || ds === 'loading' || ds === 'in_progress') return true;
    const tid = el.getAttribute?.('data-testid') || '';
    if (tid === 'running-row' || el.matches?.('.ag-br-status-slot[data-state="tool"]')) return true;
    const sp = el.querySelector?.(SPIN_SEL);
    return Boolean(sp && isVis(sp));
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
    const hsModal = doc.querySelector?.('.ag-prism-ps-modal[data-open="1"],[data-testid="ag-prism-history-search-nav"][data-open="1"]');
    if (isVis(hsModal)) return { state: 'radar', gaze: null };
    const ae = doc.activeElement;
    if (ae && ae.matches?.('input[type="search"],[placeholder*="\u641c\u7d22"],[placeholder*="Search"]')) return { state: 'radar', gaze: null };
    const settings = doc.querySelector?.('#ag-cs-settings-sec,[data-ag-prism-settings-bridge],[data-testid="settings-main-scroller"]');
    if (isVis(settings)) return { state: 'logo', gaze: null };
    const permMenu = doc.querySelector?.('[data-testid="permissions-menu"]');
    if (isVis(permMenu)) return { state: 'suspicious', gaze: [0.16, -0.06] };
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
      const isCtx = exp.getAttribute?.('data-card') === 'context' || Boolean(exp.querySelector?.('#context-percent,.context-ring'));
      const txt = String(exp.querySelector?.('#context-percent')?.textContent || exp.textContent || '');
      const pm = txt.match(/(\d+(?:\.\d+)?)%/);
      if (pm && (isCtx || /ctx|context|\u4e0a\u4e0b\u6587|ring/i.test(`${exp.className || ''} ${txt}`))) {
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
      const pe = pes[i];
      const st = String(pe?.getAttribute?.('data-pe-state') || '').toLowerCase();
      if (st === 'loading' || st === 'optimizing' || st === 'busy') return true;
      const sh = pe?.shadowRoot;
      if (sh?.querySelector?.('.ag-pe-ear[data-pe-state="loading"],.ag-pe-ear[data-pe-state="optimizing"],.ag-pe-ear[data-pe-state="busy"],.ag-pe-ear[aria-busy="true"]')) return true;
    }
    return false;
  }

  function detectWaitingCard(slot, doc) {
    const sc = slot?.closest?.(SCOPE_SEL) || doc;
    const card = sc?.querySelector?.(WAIT_CARD_SEL);
    return Boolean(card && isVis(card) && !inOv(card));
  }

  function resolveRunningSub(slot, box, doc, stRef, nowMs) {
    const sc = slot.closest?.(SCOPE_SEL) || doc;
    if (detectWaitingCard(slot, doc)) return 'waiting';

    // 1. Real active tool/step rows (newest visible active row wins over stale thinking).
    const rows = sc?.querySelectorAll?.(STEP_ROW_SEL);
    if (rows && rows.length) {
      for (let i = rows.length - 1; i >= 0; i--) {
        const r = rows[i];
        if (!isStepActive(r)) continue;
        if (r.getAttribute?.('data-testid') === 'subagent-node') return 'orbit';
        return classifyTool(r.textContent);
      }
    }

    // 2. Fallback active spinner/shimmer inside conversation scope (outside box/overview/thinking trigger).
    const spins = sc?.querySelectorAll?.(SPIN_SEL);
    if (spins && spins.length) {
      for (let i = spins.length - 1; i >= 0; i--) {
        const sp = spins[i];
        if (!isVis(sp) || inOv(sp) || box?.contains?.(sp) || sp.closest?.(THINK_TRIG_SEL)) continue;
        const row = sp.closest?.('li,article,section,[role="button"],div') || sp.parentElement;
        const txt = String(row?.textContent || '').trim();
        if (txt && !/^(?:thinking|thought|\u5df2\u601d\u8003|\u601d\u8003)/i.test(txt)) return classifyTool(txt);
      }
    }

    // 3. Active built-in browser surface -> controlling.
    const hole = doc.querySelector?.('[data-browser-hole]:not([data-browser-hole="false"])');
    if (isVis(hole)) return 'controlling';

    // 4. Active streaming response text beats settling thinking markers.
    const resps = sc?.querySelectorAll?.(RESP_SEL);
    if (resps && resps.length) {
      const last = resps[resps.length - 1];
      if (isVis(last) && !inOv(last)) {
        const len = String(last.textContent || '').length;
        const explicitStream = last.getAttribute?.('data-is-streaming') === 'true' || last.getAttribute?.('data-streaming') === 'true' || last.getAttribute?.('data-status') === 'streaming';
        const grew = stRef && len > (stRef.lastRespLen || 0);
        if (stRef) stRef.lastRespLen = len;
        if (explicitStream || grew) return 'streaming';
      }
    }

    // 5. Real live thought stream (deep thought >= 12s upgrades to computing).
    const th = sc?.querySelector?.(LIVE_THINK_SEL);
    const thTrig = !th ? sc?.querySelector?.(THINK_TRIG_SEL) : null;
    const liveTh = (th && isVis(th) && !inOv(th)) || Boolean(thTrig && isVis(thTrig) && thTrig.querySelector?.(SPIN_SEL));
    if (liveTh) {
      if (stRef) {
        if (!stRef.thinkStartAt) stRef.thinkStartAt = nowMs;
        if (nowMs - stRef.thinkStartAt >= 12000) return 'computing';
      }
      return 'thinking';
    }
    if (stRef) stRef.thinkStartAt = 0;
    return 'streaming';
  }

  function hasBlockedAlert(slot, doc) {
    const sc = slot.closest?.(SCOPE_SEL);
    if (!sc) return false;
    const ns = sc.querySelectorAll?.(BLK_SEL);
    if (!ns) return false;
    for (let i = ns.length - 1; i >= 0; i--) {
      if (isVis(ns[i]) && !inOv(ns[i]) && BLK_RE.test(String(ns[i].textContent || '').slice(0, 160))) return true;
    }
    return false;
  }

  function hasPageBusy(slot, doc) {
    const sc = slot.closest?.(SCOPE_SEL) || doc;
    const ns = sc?.querySelectorAll?.('[aria-busy="true"]');
    if (!ns) return false;
    for (let i = 0; i < ns.length; i++) {
      const el = ns[i];
      if (!isVis(el) || inOv(el) || el.matches?.(STEP_ROW_SEL)) continue;
      return true;
    }
    return false;
  }

  function resolveBaseState(slot, box, win, doc, stRef, nowMs) {
    const vSt = detectVoiceState(slot, box, win);
    if (vSt) return vSt;
    const st = slot?.getAttribute?.('data-orb-state') || 'idle';
    if (st === 'steer') return 'sending';
    if (st === 'waiting') return 'waiting';
    if (st === 'running') return resolveRunningSub(slot, box, doc, stRef, nowMs || Date.now());
    if (st === 'settling') return slot.getAttribute('data-settle-reason') === 'abort' ? 'failed' : 'finished';
    if (box?.querySelector?.('[data-uploading="true"]')) return 'uploading';
    if (st === 'ready') return 'ready';
    return 'idle';
  }

  function classifyClickedAction(ev, slot) {
    const path = typeof ev?.composedPath === 'function' ? ev.composedPath() : null;
    const raw = (path && path[0]) || ev?.target;
    if (!raw || slot?.contains?.(raw)) return null;
    const actEl = raw.closest?.('[data-pe-act]');
    if (actEl) {
      const act = actEl.getAttribute?.('data-pe-act');
      if (act === 'replace' || act === 'apply') return ['celebrate', 1600, 3];
      return null;
    }
    const b = raw.closest?.('button,[role="button"],.agy-scroll-bottom');
    if (!b || slot?.contains?.(b)) return null;
    if (b.classList?.contains?.('agy-scroll-bottom')) return ['bouncing', 1200, 2];
    const lbl = `${b.getAttribute?.('data-testid') || ''} ${b.getAttribute?.('aria-label') || ''} ${b.getAttribute?.('title') || ''} ${String(b.textContent || '').slice(0, 24)}`;
    if (/thumbs-?up|upvote|good\s+response|like|\u70b9\u8d5e|\u597d\u8bc4/i.test(lbl)) return ['happy', 1400, 3];
    if (/thumbs-?down|downvote|bad\s+response|dislike|\u70b9\u8e29|\u5dee\u8bc4/i.test(lbl)) return ['angry', 1600, 3];
    if (/\bcopy\b|\u590d\u5236/i.test(lbl)) return ['proud', 1300, 3];
    if (/approve|allow|accept|confirm|\u6279\u51c6|\u5141\u8bb8|\u786e\u8ba4|\u63a5\u53d7/i.test(lbl)) return ['approving', 1200, 3];
    if (b.closest?.('.ag-pe-root,.ag-pe-card') && /replace|apply|\u66ff\u6362|\u5e94\u7528/i.test(lbl)) return ['celebrate', 1600, 3];
    if (/scroll.*bottom|to-bottom|\u56de\u5230\u5e95\u90e8|\u6eda\u52a8\u5230\u5e95/i.test(lbl)) return ['bouncing', 1200, 2];
    return null;
  }

  const api = {
    SCOPE_SEL, ED_SEL, V_PILL, V_START,
    isVis, readDraftText, readDraftLen, countAtt, readModelText, hasFiles,
    classifyTool, isStepActive, detectVoiceState, detectOpenPopover, detectEnhancerBusy,
    detectWaitingCard, resolveRunningSub, hasBlockedAlert, hasPageBusy,
    resolveBaseState, classifyClickedAction,
  };
  G.__agPrismPowerSuiteOrbSensors = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
