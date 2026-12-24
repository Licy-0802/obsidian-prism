// Keep all interaction and state transitions on the theme's existing button.
(function (root) {
  'use strict';
  const workspace = 'html[data-ag-theme-id="borealis"][data-ag-br-view="workspace"]';
  const ready = '.ag-br-orb-slot[data-orb-state="ready"]';
  // Empty drafts can be mapped to the hidden voice launcher. Paint its slot only.
  const idle = '.ag-br-orb-slot:is([data-orb-state="idle"],[data-orb-state="voice"][data-voice-phase="idle"])';
  const button = '[data-testid="borealis-action-orb"]:enabled:not([aria-disabled="true"])';
  const css = `
    .agy-composer-footer button[data-hakimi-picker]{display:none!important}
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
      [data-testid="agent-input-box"] :is([data-testid="model-selector-trigger"],[data-testid="add-context-button"]){background:transparent!important;box-shadow:none!important;border-color:transparent!important}
      [data-testid="agent-input-box"] :is([data-testid="model-selector-trigger"],[data-testid="add-context-button"]):is(:hover,[aria-expanded="true"]){background:color-mix(in srgb,var(--b-i1) 5%,transparent)!important}
      :is(.ag-prism-ps-git-pill,.ag-br-orb-btn,[data-testid="model-selector-trigger"]):focus-visible{outline:2px solid var(--b-i1,CanvasText)!important;outline-offset:3px}
      @media (forced-colors:none){
        ${idle}{position:relative;display:inline-grid!important;place-items:center;width:28px!important;height:28px!important;flex:none}
        ${idle}[data-orb-state="voice"] .ag-br-orb-btn{display:none!important}
        ${idle}[data-orb-state="idle"] .ag-br-orb-btn{background:transparent!important;box-shadow:none!important}
        ${idle} .ag-br-orb-glyph-layer,${idle} .ag-br-orb-canvas{visibility:hidden!important}
        ${idle}::before{filter:saturate(.72);opacity:.84}
        ${idle},${ready} ${button}{
          border-radius:50%!important;background:transparent!important;box-shadow:none!important;
          &::before,&::after{content:'';position:absolute;pointer-events:none;border-radius:50%}
          &::before{width:32px;height:32px;left:calc(50% - 16px);top:calc(50% - 16px);
            background:radial-gradient(circle at 35% 22%,#ffffff66,transparent 49%),radial-gradient(ellipse 88% 53% at 6% -9%,#df7931 42%,#ffdda9 53%,#fff1cb 63%,#e89645 70%,transparent 75%),linear-gradient(147deg,#ef9144 22%,#ffdb9b 33%,#ffefc7 38%,#ce6726 47%,#ec8c37 60%,#ffbd78 86%);
            box-shadow:inset 0 0 0 1px #fff8,inset 1px 2px 4px #fff8,inset -2px -3px 5px #af451a55,0 3px 6px #ab471536}
          &::after{width:4px;height:8px;left:calc(50% - 7px);top:calc(50% - 3px);border-radius:4px;background:white;box-shadow:10px 0 white;filter:drop-shadow(0 1px 1px #8c3e2266);transform-origin:7px center;transform:translate(var(--look-x,0),var(--look-y,0)) rotate(var(--tilt,0deg)) scaleY(var(--eye,1))}
          @media(prefers-reduced-motion:no-preference){&::after{transition:transform .12s ease-out,opacity .09s ease-out}}
        }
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
  function create(win, doc) {
    const style = doc.createElement('style');
    style.textContent = css;
    doc.head.appendChild(style);
    const ears = new Set();
    const media = win.matchMedia('(prefers-reduced-motion: reduce), (hover: none)');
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
        reset(); style.remove();
        for (const s of ears) s.remove();
        for (const [el,k,fn] of events) el.removeEventListener(k,fn);
      },
    };
  }
  root.__agPrismPowerSuiteComposer = create;
})(globalThis);
