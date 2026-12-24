// Keep all interaction and state transitions on the theme's existing button.
(function (root) {
  'use strict';
  const workspace = 'html[data-ag-theme-id="borealis"][data-ag-br-view="workspace"]';
  const ready = '.ag-br-orb-slot[data-orb-state="ready"]';
  // Leave microphone activation to the native controls, never the empty orb.
  const idle = '.ag-br-orb-slot:is([data-orb-state="idle"],[data-orb-state="voice"][data-voice-phase="idle"])';
  const button = '[data-testid="borealis-action-orb"]:enabled:not([aria-disabled="true"])';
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
        ${idle}{position:relative;display:inline-grid!important;place-items:center;width:28px!important;height:28px!important;flex:none}
        ${idle}[data-orb-state="voice"] .ag-br-orb-btn{display:none!important}
        ${idle}[data-orb-state="idle"] .ag-br-orb-btn{background:transparent!important;box-shadow:none!important}
        ${idle} .ag-br-orb-glyph-layer,${idle} .ag-br-orb-canvas{visibility:hidden!important}
        ${idle}::before{filter:saturate(.72);opacity:.84}
        ${idle},${ready} ${button},.ag-br-orb-slot[data-voice-live="1"] ${button}{
          border-radius:50%!important;background:transparent!important;box-shadow:none!important;
          &::before,&::after{content:'';position:absolute;pointer-events:none;border-radius:50%}
          &::before{width:32px;height:32px;left:calc(50% - 16px);top:calc(50% - 16px);
            background:radial-gradient(circle at 35% 22%,#ffffff66,transparent 49%),radial-gradient(ellipse 88% 53% at 6% -9%,#df7931 42%,#ffdda9 53%,#fff1cb 63%,#e89645 70%,transparent 75%),linear-gradient(147deg,#ef9144 22%,#ffdb9b 33%,#ffefc7 38%,#ce6726 47%,#ec8c37 60%,#ffbd78 86%);
            box-shadow:inset 0 0 0 1px #fff8,inset 1px 2px 4px #fff8,inset -2px -3px 5px #af451a55,0 3px 6px #ab471536}
          &::after{width:4px;height:8px;left:calc(50% - 7px);top:calc(50% - 3px);border-radius:4px;background:white;box-shadow:10px 0 white;filter:drop-shadow(0 1px 1px #8c3e2266);transform-origin:7px center;transform:translate(var(--look-x,0),var(--look-y,0)) rotate(var(--tilt,0deg)) scaleY(var(--eye,1))}
          @media(prefers-reduced-motion:no-preference){&::after{transition:transform .12s ease-out,opacity .09s ease-out}}
        }
        [data-ps-drained]::after,[data-ps-drained][data-orb-state="ready"] ${button}::after{scale:1 .34}
        [data-ps-drained]::before,[data-ps-drained][data-orb-state="ready"] ${button}::before{filter:saturate(.38)}
        .ag-br-orb-slot[data-voice-live="1"] ${button}{
          &:not(:hover,:focus-visible) .ag-br-orb-glyph-layer{opacity:0}
          &:is(:hover,:focus-visible)::after{opacity:0}
          &:is(:hover,:focus-visible) .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
        }
        [data-voice-phase="paused"] ${button}::after{scale:1 .35}
        [data-voice-phase="transcribing"] ${button}::after{rotate:-14deg}
        ${ready} ${button}{
          @media(hover:hover){&:not(:hover,:focus-visible) .ag-br-orb-g-arrow{opacity:0!important}}
          @media(hover:none){&::after{display:none}}
          &:is(:hover,:focus-visible)::after{opacity:0}
          &:is(:hover,:focus-visible)::before{filter:brightness(.82) saturate(1.2)}
          &:is(:hover,:focus-visible) .ag-br-orb-g-arrow{opacity:1!important;transform:translate(-50%,-50%)!important}
        }
      }
    }`;
  const earCss = `:host-context(${workspace}) .ag-pe-ear[data-pe-state="idle"]{background:var(--ps-honey)!important;color:var(--b-i1)!important;box-shadow:inset 0 0 0 1px var(--ps-edge),var(--ps-lift)!important}
    :host-context(${workspace}) .ag-pe-ear[data-pe-state="idle"]:hover{background:var(--b-hi)!important}`;
  // Never infer exhaustion from a rounded percentage or a different provider's pool.
  function drained(snap, model) {
    if (!model || !snap || snap.degraded || snap.quotaDegraded || snap.stale) return null;
    const key = s => String(s || '').toLowerCase().trim();
    const same = m => [m?.modelId,m?.id,m?.name,m?.displayName,m].some(x => key(x) === key(model));
    const exact = snap.models?.find?.(same);
    const groups = Array.isArray(snap.groups) ? snap.groups : [];
    const group = groups.find(g => g.models?.some?.(same) || g.modelIds?.some?.(same));
    const family = /^(gemini|neon|carbon|helium|hydrogen|orchestrator)\b/i.test(model) ? /gemini|google/i
      : /^(claude|gpt)\b/i.test(model) ? /claude|partner|openai|gpt/i : null;
    const pools = family ? groups.filter(g => family.test([g.id,g.groupId,g.name,g.displayName,g.label].join(' '))) : [];
    const g = group || (pools.length === 1 ? pools[0] : null);
    let known = false;
    const exhausted = [exact,g?.windows?.['5h'] || g?.fiveHour,g?.windows?.weekly || g?.weekly].some(w => {
      if (!w || w.disabled || w.available === false || w.expired) return false;
      const reset = w.resetAt ?? w.resetTime;
      const at = typeof reset === 'number' ? reset * (reset < 1e11 ? 1000 : 1) : Date.parse(reset);
      if (reset != null && !(at > Date.now())) return false;
      const value = w.remaining ?? w.remainingFraction;
      if (typeof value === 'number' && value >= 0 || typeof value === 'string' && /^\d+(\.\d+)?$/.test(value)) {
        known = true;
        return Number(value) === 0;
      }
      return false;
    });
    return known ? exhausted : null;
  }

  // One interruptible gesture at a time. Only the two decorative layers move.
  const poses = {
    blink: [0,.12,1,0,240], focus: [-2,1.25,1.04,-5,330],
    type: [-3,1.1,1.035,-3,210], fast: [-4,1.35,1.07,-8,245],
    erase: [2,.42,.94,8,245], back: [3,.24,.90,13,310],
    clear: [0,1.4,.92,0,580], paste: [-2,1.48,1.12,-6,440],
    model: [3,.5,1.08,18,440], attach: [-4,1.3,1.1,-12,410],
    send: [0,.18,1.12,0,280], listen: [-2,1.22,1.06,-6,650],
    pause: [0,.35,.96,7,380], transcribe: [-3,.6,1,-12,530],
    empty: [0,.28,.9,12,560], recover: [0,1.3,1.12,-7,480],
  };
  const editor = '[data-lexical-editor="true"],[contenteditable="true"],textarea';
  function createFeedback(win, doc, media) {
    let slot, box, route, observer, barObserver, bar, model, count, phase, low, timer, composing;
    let last = 0, lastKind = '', streak = 0, lastPlay = 0, animations = [];
    const off = () => !slot?.isConnected || doc.hidden || media.matches || doc.hasFocus?.() === false ||
      !doc.documentElement.matches(workspace) || doc.documentElement.matches('[data-ag-borealis-motion="off"],[data-ag-borealis-motion="reduced"],[data-ag-cs-motion="off"]');
    function stop() {
      for (const a of animations) a.cancel();
      animations = [];
    }
    function play(kind) {
      if (off()) return;
      const face = slot.matches(idle) ? slot : slot.matches(ready + ',[data-voice-live="1"]') && slot.querySelector(button);
      if (!face?.animate) return;
      const now = Date.now();
      if (kind === 'blink' && now - lastPlay < 1100) return;
      if (['type','fast','erase','back'].includes(kind) && now-lastPlay < 95 && animations.length) return;
      lastPlay = now;
      stop();
      const [x,h,size,angle,duration] = poses[kind];
      const animate = (pseudoElement,pose) => {
        const rest = {scale:'1 1',translate:'0px 0px',rotate:'0deg'};
        const frames = [rest,{...pose,offset:.32},{scale:`${1-(size-1)*.28} ${1+(size-1)*.3}`,translate:'0px 0px',rotate:`${-angle*.18}deg`,offset:.68},rest];
        const a = face.animate(frames,{pseudoElement,duration,easing:'ease-out'});
        animations.push(a);
      };
      if (size !== 1) animate('::before',{scale:`${size} ${2-size}`,rotate:`${angle}deg`,translate:`0px ${kind === 'send' ? -4 : 0}px`});
      animate('::after',{scale:`1 ${h}`,translate:`${x}px ${kind === 'focus' ? -2 : kind === 'send' ? -4 : 0}px`,rotate:`${angle}deg`});
    }
    function quota() {
      if (!slot?.isConnected) return;
      const tel = win.__agPrismTelemetry;
      const snap = tel?.getSnapshotForBar?.(bar || box) || tel?.getLatestSnapshot?.();
      const next = drained(snap,model);
      if (next !== low) {
        slot.toggleAttribute('data-ps-drained',next === true);
        if (next) play('empty'); else if (low && next === false) play('recover');
        low = next;
      }
    }
    function inspect() {
      if (!box || !slot.isConnected) return;
      const trigger = box.querySelector('[data-testid="model-selector-trigger"]');
      const label = trigger?.getAttribute('data-licy-raw-id') || trigger?.textContent?.trim().replace(/\s*(?:low|medium|high|xhigh|max|extra|ultra)$/i,'');
      if (label && label !== model) {
        if (model) play('model');
        model = label; low = undefined;
      }
      const n = box.querySelectorAll('[data-testid="input-attachment"],[data-testid="attached-context-pill"],[data-ag-attachment-chip="1"]').length;
      const added = n > count;
      count = n;
      let next = slot.getAttribute('data-voice-phase') || slot.getAttribute('data-orb-state');
      // The memo recorder is separate from the live voice pill.
      if (next === 'idle' || next === 'ready') {
        const memo = box.querySelector('.agy-composer-footer :is(button,[role="button"]):is([aria-label="Stop recording" i],[aria-label="Stop recording and send" i],[aria-label="停止录制"],[aria-label="停止录制并发送"],[aria-label^="Transcribing audio" i],[aria-label^="正在转写音频"]):not([hidden],[aria-hidden="true"],[data-testid="borealis-action-orb"])');
        if (memo) next = /transcrib|转写/i.test(memo.getAttribute('aria-label')) ? 'transcribing' : 'recording';
      }
      if (phase !== next) {
        stop(); phase = next; schedule();
        if (next === 'recording') play('listen');
        if (next === 'paused') play('pause');
        if (next === 'transcribing') play('transcribe');
      }
      if (added) play('attach');
      const host = win.__agPrismTelemetry?.getBarForView?.(box) || box.querySelector('#ag-prism-pulse-bar,[data-ag-prism-pulse-bar]');
      if (bar !== host) {
        barObserver?.disconnect(); bar = host;
        if (bar?.shadowRoot && win.MutationObserver) {
          barObserver = new win.MutationObserver(quota);
          barObserver.observe(bar.shadowRoot,{childList:true,characterData:true,subtree:true});
        }
      }
      quota();
    }
    let pending = 0, lastCommit = 0;
    function react(e) {
      const el = e.target;
      if (!box?.contains(el)) return;
      if (e.type === 'pointerdown') {
        if (el.closest?.(button) && slot.matches(ready)) play('send');
        return;
      }
      if (!el.matches?.(editor)) return;
      if (e.type === 'focusin') { play('focus'); return; }
      if (e.type === 'keydown') {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !composing && slot.matches(ready) && !el.getAttribute?.('aria-activedescendant')) play('send');
        return;
      }
      if (e.type === 'compositionstart') { composing = true; return; }
      const now = Date.now();
      if (e.type === 'compositionend') {
        composing = false;
        if (!e.data) return;
        lastCommit = now;
      } else if (composing || e.isComposing || (now-lastCommit < 35 && /^insert/.test(e.inputType))) return;
      const type = e.type === 'compositionend' ? 'insertText' : e.inputType || '';
      if (!/^(delete|insertText|insertFromPaste|insertFromDrop|insertParagraph|insertLineBreak)/.test(type)) return;
      const kind = type.startsWith('delete') ? 'erase' : type.startsWith('insertFrom') ? 'paste' : 'type';
      streak = kind === lastKind && now-last < 185 ? streak+1 : 1;
      last = now; lastKind = kind;
      if (pending) win.cancelAnimationFrame(pending);
      pending = win.requestAnimationFrame(() => {
        pending = 0;
        if (!box?.contains(el) || route !== win.location?.href) return;
        const cleared = kind === 'erase' && !(el.value ?? el.textContent ?? '').replace(/[\s\u200b]/g,'');
        play(cleared ? 'clear' : streak < 3 ? kind : kind === 'erase' ? 'back' : kind === 'type' ? 'fast' : kind);
      });
    }
    function schedule() {
      win.clearTimeout?.(timer);
      if (!box || off() || !['ready','idle','recording','transcribing'].includes(phase)) return;
      timer = win.setTimeout(() => {
        if (phase === 'recording') play('listen');
        else if (phase === 'transcribing') play('transcribe');
        else if (!low && phase !== 'paused') play('blink');
        schedule();
      }, phase === 'recording' ? 850 : phase === 'transcribing' ? 1250 : 3800 + Math.random()*3200);
    }
    function pause() {
      stop(); composing = false;
      if (pending) win.cancelAnimationFrame(pending);
      pending = 0; win.clearTimeout?.(timer);
    }
    function resume() { pause(); schedule(); }
    const events = ['focusin','input','compositionstart','compositionend','pointerdown','keydown'].map(k=>[doc,k,react]);
    events.push([win,'blur',pause],[win,'focus',resume],[doc,'visibilitychange',resume],[media,'change',resume]);
    for (const [el,k,fn] of events) el.addEventListener(k,fn,true);
    function detach() {
      pause(); observer?.disconnect(); barObserver?.disconnect();
      slot?.removeAttribute?.('data-ps-drained');
      slot = box = model = count = phase = low = bar = undefined;
      last = lastCommit = lastPlay = streak = 0;
    }
    return {
      sync(next) {
        if (slot === next && route === win.location?.href) return;
        detach(); route = win.location?.href; slot = next;
        box = slot?.closest?.('[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"]');
        if (!box) return;
        if (win.MutationObserver) {
          observer = new win.MutationObserver(inspect);
          observer.observe(box,{subtree:true,childList:true,characterData:true,attributes:true,
            attributeFilter:['data-orb-state','data-voice-phase','data-licy-raw-id','aria-label']});
        }
        inspect();
      },
      destroy() { detach(); for (const [el,k,fn] of events) el.removeEventListener(k,fn,true); },
    };
  }
  function create(win, doc) {
    const style = doc.createElement('style');
    style.textContent = css;
    doc.head.appendChild(style);
    const ears = new Set();
    const media = win.matchMedia('(prefers-reduced-motion: reduce), (hover: none)');
    const feedback = createFeedback(win, doc, media);
    let frame = 0, x, y, target, slot;
    function reset() {
      if (frame) win.cancelAnimationFrame(frame);
      frame = 0;
      if (target) for (const k of ['--look-x','--look-y','--tilt','--eye']) target.style.removeProperty(k);
      target = null;
    }
    function draw() {
      frame = 0;
      const btn = slot?.matches(idle) ? slot : slot?.matches(ready) && slot.querySelector(button);
      if (target !== btn) reset();
      if (!btn) return;
      target = btn;
      const r = btn.getBoundingClientRect();
      const dx = x - r.left - r.width/2, dy = y - r.top - r.height/2;
      const distance = Math.hypot(dx,dy), unit = Math.max(72,distance);
      btn.style.setProperty('--look-x', 5*dx/unit+'px');
      btn.style.setProperty('--look-y', 4*dy/unit+'px');
      btn.style.setProperty('--tilt', 12*dx/unit+'deg');
      btn.style.setProperty('--eye', distance < 64 ? '.42' : distance < 155 ? '1.18' : '1');
    }
    function move(e) {
      if (!slot?.isConnected || (!slot.matches(ready) && !slot.matches(idle)) || media.matches || doc.hidden || !doc.documentElement.matches(workspace) || doc.documentElement.matches('[data-ag-borealis-motion="off"],[data-ag-borealis-motion="reduced"]')) return;
      x = e.clientX; y = e.clientY;
      if (!frame) frame = win.requestAnimationFrame(draw);
    }
    const events = [[doc,'pointermove',move],[doc,'pointerleave',reset],[win,'blur',reset],[doc,'visibilitychange',reset],[media,'change',reset]];
    for (const [el,k,fn] of events) el.addEventListener(k,fn,{passive:true});
    return {
      sync() {
        slot = doc.querySelector(`${workspace} .ag-br-orb-slot`);
        feedback.sync(slot);
        if (target && !slot?.contains(target)) reset();
        for (const s of ears) if (!s.isConnected) ears.delete(s);
        for (const host of doc.querySelectorAll('.ag-pe-root')) {
          const shadow = host.shadowRoot;
          if (!shadow || shadow.querySelector('[data-ps-ear]')) continue;
          const s = doc.createElement('style');
          s.setAttribute('data-ps-ear',''); s.textContent = earCss;
          shadow.appendChild(s); ears.add(s);
        }
      },
      destroy() {
        feedback.destroy(); reset(); style.remove();
        for (const s of ears) s.remove();
        for (const [el,k,fn] of events) el.removeEventListener(k,fn);
      },
    };
  }
  root.__agPrismPowerSuiteComposer = create;
})(globalThis);
