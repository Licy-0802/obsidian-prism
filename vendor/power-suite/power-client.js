// Ch32 Power Suite main client controller
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const BINDING_NAME = '__agPrismPowerSuiteCall';
  const RESOLVER_NAME = '__agPrismPowerSuiteResolve';

  function createRpc(win) {
    let seq = 0;
    const pending = new Map();
    const prev = win[RESOLVER_NAME];
    const resolveFn = (id, res) => {
      const k = Number(id);
      if (!Number.isFinite(k) || !pending.has(k)) return;
      const entry = pending.get(k);
      pending.delete(k);
      clearTimeout(entry.timer);
      if (res && res.ok === false && res.error) entry.resolve(res);
      else entry.resolve(res);
    };
    win[RESOLVER_NAME] = resolveFn;

    const call = (action, payload) => new Promise((resolve, reject) => {
      const fn = win[BINDING_NAME];
      if (typeof fn !== 'function') return reject(new Error('binding_unavailable'));
      const id = ++seq;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error('rpc_timeout')); }, 8000);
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
        for (const [, e] of pending) { clearTimeout(e.timer); e.reject(new Error('destroyed')); }
        pending.clear();
        if (win[RESOLVER_NAME] === resolveFn) {
          if (prev) win[RESOLVER_NAME] = prev;
          else delete win[RESOLVER_NAME];
        }
      },
    };
  }

  // Borealis catalog polish. Keep the host's model/effort buttons as the source of truth.
  // A native range previews during dragging and commits only on change.
  function mountPickerPolish(win, doc) {
    if (!doc?.body || !win.MutationObserver) return null;
    win.__agLicyPickerPolish?.destroy?.();
    const selector = '.ag-br-mp-portal';
    const stages = new Map();
    let lastModel, lastStyle;
    const accents={Gemini:'#2869d8',Claude:'#AF573A',DeepSeek:'#3a55dc',Qwen:'#2946c8',MiniMax:'#D63B3B'};
    function release(state) {
      state.card.remove();
      state.renderer?.destroy();
      state.renderer=null;
      state.box.style.removeProperty('--pos');
      if(state.dragging) cancelActiveDrag?.();
    }
    function refreshMotion(state, name, fraction) {
      const motion=win.__agPrismBorealisMotion;
      if(!motion || !state.canvas.getContext('2d')) return;
      const theme=doc.body.classList.contains('theme-dark')?'dark':'light';
      const family=motion.familyOf(name);
      if(!state.renderer) {
        state.renderer=motion.createRenderer({canvas:state.canvas,card:state.card,host:state.box,family,theme,effort:fraction*3,otherStyle:lastModel===name?lastStyle:undefined});
      } else {
        if(family!==state.family) state.renderer.setModel(family);
        if(theme!==state.theme) state.renderer.setTheme(theme);
        if(fraction!==state.fraction) state.renderer.setEffort(fraction*3);
      }
      if(state.card.dataset.brand!==family){
        state.card.dataset.brand=family;
        state.box.dataset.brand=family;
      }
      lastModel=name;
      lastStyle=state.renderer.styleIndex;
      const dark=theme==='dark';
      const accent=accents[family] || (['GPT','GLM','Grok'].includes(family)
        ? (dark?'#f1f1f1':'#171717')
        : (dark?['#e0c791','#a4d6b8','#ddd9e0']:['#987338','#487a5e','#777580'])[lastStyle]);
      state.box.dataset.rail=family==='Gemini'?'nebula':['Claude','DeepSeek'].includes(family)?'wide':'silver';
      state.box.style.setProperty('--eff-ac',accent);
      Object.assign(state,{theme,family,fraction});
    }
    let cancelActiveDrag = null;
    const style = doc.createElement('style');
    style.id = 'ag-licy-picker-polish';
    style.setAttribute('data-ag-ps-owned', '1');
    style.textContent=win.__agPrismBorealisMotion?.pickerCSS || '';
    (doc.head || doc.documentElement).appendChild(style);
    const localized = { low:'\u4f4e',medium:'\u4e2d',high:'\u9ad8',xhigh:'\u6781\u9ad8',max:'\u6700\u9ad8' };
    const visibleButtons = stage => Array.from(stage.querySelectorAll('.ag-br-mp-effort-seg[data-visible="true"]'));
    const catalogs = new WeakMap();
    const make = (tag, cls) => { const e=doc.createElement(tag); e.className=cls; return e; };
    function makeBars(count){
      const b=make('span','ag-licy-level-bars');b.setAttribute('aria-hidden','true');
      for(let i=0;i<count;i++){const bar=doc.createElement('i');bar.style.setProperty('--bar-h',(5+i*2.5)+'px');b.appendChild(bar);}
      return b;
    }
    // Read the already-open native model catalog, never guess effort or quota.
    function decorateRows(portal){
      const rows=Array.from(portal.querySelectorAll('.ag-br-mp-sheet-top .ag-br-mp-row'));
      if(!rows.length)return;
      let c=catalogs.get(portal);
      if(!c){
        const fiber=win.__agPrismBorealisModules?.modelFiber;
        const trigger=doc.querySelector('[data-testid="model-selector-trigger"][aria-expanded="true"]');
        if(!fiber||!trigger)return;
        try {
          const ctx=fiber.readRealHostModelContext(trigger,doc);if(!ctx)return;
          c=new Map(fiber.buildCatalogFromFiber(ctx).models.map(m=>[m.id,m]));catalogs.set(portal,c);
        } catch { return; }
      }
      for(const row of rows){
        const m=c.get(row.getAttribute('data-model-id')), host=row.querySelector('.ag-br-mp-row-right');
        if(!m||!host||m.isOrchEntry||m.efforts.length<2||host.querySelector('.ag-licy-effort-cap'))continue;
        const cap=make('span','ag-licy-effort-cap'), bars=makeBars(m.efforts.length), label=doc.createElement('span');
        cap.setAttribute('data-ag-ps-owned','1');cap.title=m.efforts.join(' / ');label.textContent=m.efforts.length+'\u6863';
        Array.from(bars.children).forEach(x=>x.setAttribute('data-on','1'));cap.append(bars,label);host.prepend(cap);
      }
    }
    function sync(stage) {
      if(!win.__agPrismBorealisMotion)return;
      if(!style.textContent)style.textContent=win.__agPrismBorealisMotion.pickerCSS;
      const buttons = visibleButtons(stage);
      const locked = stage.getAttribute('data-locked') === 'true' || buttons.length < 2;
      const sheet=stage.closest('.ag-br-mp-sheet-bot'), portal=stage.closest(selector);
      let state = stages.get(stage);
      if (locked) {
        stage.removeAttribute('data-licy-slider');sheet?.removeAttribute('data-licy-dial');
        if (state) {state.box.hidden = true;release(state);}
        return;
      }
      if (!state) {
        const box=make('div','ag-licy-effort-slider'), head=make('div','ag-licy-effort-head'), icon=makeBars(4), info=make('div','ag-licy-effort-info'), level=make('div','ag-licy-effort-level'), model=make('span','ag-licy-effort-model');
        box.setAttribute('data-ag-ps-owned','1');const caption=make('span','ag-licy-caption');
        info.append(caption,level,model);head.append(icon,info);
        const rail=make('div','ag-licy-effort-rail'),canvas=doc.createElement('canvas'),axis=make('div','ag-licy-effort-axis'),ticks=make('div','ag-licy-effort-ticks'),anchor=make('div','ag-licy-effort-thumb-anchor'),thumb=make('div','ag-licy-effort-thumb');
        canvas.setAttribute('aria-hidden','true');
        anchor.appendChild(thumb);axis.append(ticks,anchor);
        const range=doc.createElement('input'), labels=make('div','ag-licy-effort-labels');
        range.type='range';range.min='0';range.step='1';range.setAttribute('aria-label',sheet?.querySelector('.ag-br-mp-effort-head span')?.textContent || 'Reasoning effort');
        caption.textContent=(/[^\x00-\x7F]/.test(range.getAttribute('aria-label'))?'\u601d\u8003\u7b49\u7ea7':range.getAttribute('aria-label'))+' \u00b7 ';
        const card=doc.createElement('canvas');
        card.className='ag-licy-cloud';card.setAttribute('aria-hidden','true');
        rail.append(canvas,axis,range);box.append(head,rail,labels);stage.appendChild(box);
        state={canvas,card,box,range,labels,ticks,level,model,icon,signature:'',buttons:[],dragging:false,last:-1};
        stages.set(stage,state);
        const paint=i=>{
          const b=state.buttons[i];if(!b)return;
          const ef=b.getAttribute('data-effort'),label=b.textContent.trim(),fraction=i/Math.max(1,state.buttons.length-1);
          range.value=String(i);range.setAttribute('aria-valuetext',label);
          if(box.getAttribute('data-eff-key')!==ef)box.setAttribute('data-eff-key',ef);
          box.style.setProperty('--eff-fill',(fraction*100)+'%');
          const lang=doc.documentElement.lang||''; const title=lang.startsWith('zh')||/[^\x00-\x7F]/.test(range.getAttribute('aria-label'))?localized[ef]||label:label;
          if(level.textContent!==title){level.textContent=title;if(state.last>=0&&!win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)level.animate?.([{transform:'translateY(3px)',opacity:.35},{transform:'translateY(0)',opacity:1}],{duration:210,easing:'cubic-bezier(.2,.8,.2,1)'});}
          Array.from(state.icon.children).forEach((el,j)=>el.setAttribute('data-on',String(j<=i?'1':'0')));
          Array.from(labels.children).forEach((el,j)=>el.setAttribute('aria-current',String(j===i)));
          Array.from(ticks.children).forEach((el,j)=>{el.setAttribute('data-filled',String(j<=i?'1':'0'));el.setAttribute('data-current',String(j===i?'1':'0'));});
          refreshMotion(state,state.model.textContent,fraction);
          state.last=i;
        };
        const commit=i=>{
          const b=state.buttons[i];
          if(!b||stage.getAttribute('data-locked')==='true'||b.getAttribute('data-visible')!=='true')return;
          if(b.getAttribute('aria-pressed')!=='true')b.click();
          win.requestAnimationFrame(()=>{if(!dead&&stage.isConnected&&stage.closest(selector)?.dataset.open==="1")sync(stage);});
        };
        const dragging=on=>{state.dragging=on;box.setAttribute('data-dragging',on?'1':'0');};
        state.paint=paint;state.setDragging=dragging;
        // Window capture handles Electron's early lostpointercapture without discarding a drag.
        const previewPointer=e=>{
          const rect=range.getBoundingClientRect(), fraction=Math.max(0,Math.min(1,(e.clientX-rect.left-15)/Math.max(1,rect.width-30)));
          paint(Math.round(fraction*(state.buttons.length-1)));
        };
        range.addEventListener('pointerdown',e=>{
          if(e.button!==0)return;e.preventDefault();range.focus({preventScroll:true});
          cancelActiveDrag?.();dragging(true);previewPointer(e);
          const same=x=>x.pointerId===e.pointerId;
          const move=x=>{if(same(x)&&stage.isConnected)previewPointer(x);};
          const clear=()=>{win.removeEventListener('pointermove',move,true);win.removeEventListener('pointerup',up,true);win.removeEventListener('pointercancel',cancel,true);win.removeEventListener('blur',cancel,true);dragging(false);cancelActiveDrag=null;};
          const cancel=x=>{if(x?.pointerId!==undefined&&!same(x))return;clear();if(!dead&&stage.isConnected&&stage.closest(selector)?.dataset.open==="1")sync(stage);};
          const up=x=>{if(!same(x))return;const live=stage.isConnected;if(live)previewPointer(x);clear();if(live)commit(Number(range.value));};
          win.addEventListener('pointermove',move,true);win.addEventListener('pointerup',up,true);win.addEventListener('pointercancel',cancel,true);win.addEventListener('blur',cancel,true);
          cancelActiveDrag=cancel;
        });
        range.addEventListener('input',()=>paint(Number(range.value)));
        range.addEventListener('change',()=>{dragging(false);commit(Number(range.value));});
        labels.addEventListener('click',e=>{const b=e.target.closest('button[data-index]');if(b){const i=Number(b.getAttribute('data-index'));paint(i);commit(i);}});
      }
      state.box.hidden=false;
      const sig=buttons.map(b=>b.getAttribute('data-effort')).join(',');
      const selected=portal?.querySelector('.ag-br-mp-sheet-top .ag-br-mp-row[aria-selected="true"]');
      if(selected&&state.card.parentNode!==selected)selected.prepend(state.card);
      if(!selected)state.card.remove();
      const name=selected?.querySelector('.ag-br-mp-row-name')?.textContent?.trim();
      const planner=selected?.classList.contains('is-orch-entry')?selected.querySelector('.ag-br-mp-tag')?.textContent?.split('\u00b7')[0]?.trim():'';
      const text=[name,planner].filter(Boolean).join(' \u00b7 ');
      if(state.model.textContent!==text || state.signature!==sig){
        if(state.dragging) cancelActiveDrag?.();
        state.model.textContent=text;
      }
      state.buttons=buttons;
      if(state.signature!==sig){
        state.icon.replaceWith(state.icon=makeBars(buttons.length));
        state.signature=sig;state.range.max=String(buttons.length-1);state.setDragging(false);
        state.labels.replaceChildren(...buttons.map((b,i)=>{const l=make('button','');l.type='button';l.tabIndex=-1;l.textContent=b.textContent.trim();l.setAttribute('data-index',String(i));return l;}));
        state.ticks.replaceChildren(...buttons.map((_,i)=>{const t=make('span','ag-licy-effort-tick');t.style.left=(i/(buttons.length-1)*100)+'%';return t;}));
      }
      stage.setAttribute('data-licy-slider','1');sheet?.setAttribute('data-licy-dial','1');
      if(!state.dragging)state.paint(Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')));
    }
    // Chromium/macOS overlay scrollbars can ignore pseudo-element styling.
    // A programmatically scrollable (overflow:hidden) viewport has no native bar.
    function scrollList(e){
      const t=e.target?.closest?.('.ag-br-mp-sheet-top');
      if(!t||!t.closest(selector)||e.ctrlKey||doc.documentElement.getAttribute('data-ag-theme-id')!=='borealis'||!e.deltaY||t.scrollHeight<=t.clientHeight)return;
      e.preventDefault();e.stopPropagation();
      t.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?t.clientHeight:1);
    }
    doc.addEventListener('wheel',scrollList,{capture:true,passive:false});
    let frame=0;
    function scan(){
      frame=0;if(dead)return;
      for(const [stage,state] of stages){
        if(!stage.isConnected||!state.box.isConnected){
          stages.delete(stage);release(state);
        }else if(stage.closest(selector)?.dataset.open!=='1') release(state);
      }
      for(const p of doc.querySelectorAll(selector+'[data-open="1"]')){decorateRows(p);for(const s of p.querySelectorAll('.ag-br-mp-effort-stage'))sync(s);}}
    function schedule(){if(!frame) frame=win.requestAnimationFrame(scan);}
    const obs=new win.MutationObserver(muts=>{
      if(muts.some(m=>!m.target.closest?.('.ag-licy-effort-slider,.ag-licy-effort-cap')&&(m.target.closest?.(selector)||[...m.addedNodes,...m.removedNodes].some(n=>n.matches?.(selector)||n.querySelector?.(selector)))))schedule();
    });
    obs.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-selected','data-visible','data-locked','data-open']});
    const themeObserver=new win.MutationObserver(schedule);
    themeObserver.observe(doc.body,{attributes:true,attributeFilter:['class']});
    let dead=false;
    scan();
    const controller={destroy(){if(dead)return;dead=true;cancelActiveDrag?.();doc.removeEventListener('wheel',scrollList,true);obs.disconnect();themeObserver.disconnect();stages.forEach(release);stages.clear();if(frame)win.cancelAnimationFrame(frame);style.remove();for(const stage of doc.querySelectorAll('[data-licy-slider]'))stage.removeAttribute('data-licy-slider');for(const bot of doc.querySelectorAll('[data-licy-dial]'))bot.removeAttribute('data-licy-dial');for(const box of doc.querySelectorAll('.ag-licy-effort-slider,.ag-licy-effort-cap'))box.remove();if(win.__agLicyPickerPolish===controller)delete win.__agLicyPickerPolish;}};
    win.__agLicyPickerPolish=controller;
    return controller;
  }

  function createPowerSuiteController(opts) {
    const win = opts?.win || G;
    const doc = opts?.doc || win.document;
    const styles = G.__agPrismPowerSuiteStyles;
    const lpApi = G.__agPrismPowerSuiteLongPaste;
    const gitApi = G.__agPrismPowerSuiteGitPill;
    const hsApi = G.__agPrismPowerSuiteHistorySearch;
    const mcpApi = G.__agPrismPowerSuiteMcpCollapse;
    const sfApi = G.__agPrismPowerSuiteSlashFilter;
    if (!doc || !styles || !lpApi || !gitApi || !hsApi || !mcpApi) return null;

    let destroyed = false;
    const composer = G.__agPrismPowerSuiteComposer?.(win, doc);
    mountPickerPolish(win, doc);
    let toastTimer = null;
    let scanTimer = null;

    let styleEl = doc.getElementById(styles.STYLE_ID);
    if (!styleEl) {
      styleEl = doc.createElement('style');
      styleEl.id = styles.STYLE_ID;
      styleEl.textContent = styles.CSS;
      (doc.head || doc.documentElement).appendChild(styleEl);
    }

    const rootEl = doc.createElement('div');
    rootEl.id = 'ag-prism-power-root';
    rootEl.setAttribute('data-ag-ps-owned', '1');
    const toastEl = doc.createElement('div');
    toastEl.className = 'ag-prism-ps-toast';
    toastEl.setAttribute('data-visible', '0');
    const toastTxt = doc.createElement('span');
    const toastBtn = doc.createElement('button');
    toastBtn.type = 'button';
    toastBtn.className = 'ag-prism-ps-toast-btn';
    toastBtn.style.display = 'none';
    toastEl.append(toastTxt, toastBtn);
    rootEl.appendChild(toastEl);
    if (doc.body) doc.body.appendChild(rootEl);

    function showToast(msg, actLbl, onAct) {
      if (toastTimer) clearTimeout(toastTimer);
      toastTxt.textContent = String(msg || '');
      if (actLbl && typeof onAct === 'function') {
        toastBtn.textContent = actLbl;
        toastBtn.style.display = 'inline-flex';
        toastBtn.onclick = () => { toastEl.setAttribute('data-visible', '0'); onAct(); };
      } else {
        toastBtn.style.display = 'none';
        toastBtn.onclick = null;
      }
      toastEl.setAttribute('data-visible', '1');
      toastTimer = setTimeout(() => toastEl.setAttribute('data-visible', '0'), 3200);
    }

    const rpc = opts?.call ? { call: opts.call, destroy() {} } : createRpc(win);
    const longPaste = lpApi.createLongPasteModule({ win, doc, showToast });
    const gitPill = gitApi.createGitPillModule({ win, doc, rootEl, rpc, showToast });
    const historySearch = hsApi.createHistorySearchModule({ win, doc, rootEl, rpc, showToast });
    const mcpCollapse = mcpApi.createMcpCollapseModule({ doc });
    const slashFilter = sfApi ? sfApi.createSlashFilterModule({ win, doc }) : null;

    // Prevent Borealis workspace-fx from tagging image-preview button clicks as ag-br-chip-exiting
    const onAttPreviewGuard = (ev) => {
      if (destroyed) return;
      const t = ev?.target?.nodeType === 1 ? ev.target : ev?.target?.parentElement;
      const ch = t?.closest?.('[data-testid="input-attachment"],[data-testid="attached-context-pill"],[data-ag-attachment-chip="1"]');
      if (!ch) return;
      const btn = t.closest('button');
      if (!(t.tagName === 'IMG' || (btn && btn.querySelector('img,canvas,video')))) return;
      const clearExit = () => { if (!destroyed && ch.isConnected) ch.classList.remove('ag-br-chip-exiting'); };
      clearExit();
      setTimeout(clearExit, 0);
      setTimeout(clearExit, 60);
    };
    if (doc?.addEventListener) doc.addEventListener('click', onAttPreviewGuard, false);

    let cfgState = {
      longPasteToAttachment: 'on',
      gitBranchPill: 'on',
      historyFulltextSearch: 'off',
      mcpAutoCollapse: 'on',
      gdriveConfigSync: 'off',
    };

    function applyConfig(cfg) {
      if (!cfg || typeof cfg !== 'object') return;
      cfgState = {
        longPasteToAttachment: cfg.longPasteToAttachment === 'off' || cfg.longPasteToAttachment === false ? 'off' : 'on',
        gitBranchPill: cfg.gitBranchPill === 'off' || cfg.gitBranchPill === false ? 'off' : 'on',
        historyFulltextSearch: cfg.historyFulltextSearch === 'on' || cfg.historyFulltextSearch === true ? 'on' : 'off',
        mcpAutoCollapse: cfg.mcpAutoCollapse === 'off' || cfg.mcpAutoCollapse === false ? 'off' : 'on',
        gdriveConfigSync: cfg.gdriveConfigSync === 'on' || cfg.gdriveConfigSync === true ? 'on' : 'off',
      };
      longPaste.setEnabled(cfgState.longPasteToAttachment === 'on');
      gitPill.setEnabled(cfgState.gitBranchPill === 'on');
      historySearch.setAllowSecrets?.(cfg.gdriveSyncExcludeSecrets === 'off');
      historySearch.setEnabled(cfgState.historyFulltextSearch === 'on');
      mcpCollapse.setEnabled(cfgState.mcpAutoCollapse === 'on');
      scheduleMount();
    }

    function scheduleMount() {
      if (destroyed || scanTimer) return;
      scanTimer = setTimeout(() => {
        scanTimer = null;
        if (destroyed) return;
        gitPill.mountBar();
        historySearch.mountNav();
        mcpCollapse.sync();
        slashFilter?.sync();
        composer?.sync();
      }, 90);
    }

    let mo = null;
    if (typeof win.MutationObserver === 'function' && doc.body) {
      mo = new win.MutationObserver((muts) => {
        for (const m of muts) {
          const t = m.target;
          if (t && t.nodeType === 1 && t.closest?.('#ag-prism-power-root,#ag-prism-bookmarks-root')) continue;
          scheduleMount();
          return;
        }
      });
      mo.observe(doc.body, { childList: true, subtree: true });
    }

    applyConfig(opts?.config || cfgState);

    return {
      sync(cfg) { applyConfig(cfg); },
      openSearch() { historySearch.open(); },
      closeSearch() { historySearch.close(); },
      refreshGit() { return gitPill.refresh(true); },
      callRpc(action, payload) { return rpc.call(action, payload); },
      async saveMd(markdown, title) {
        const res = await rpc.call('save-md-download', { markdown, title: title || doc.title || 'conversation' }).catch(() => null);
        if (res?.ok) showToast(`\u5df2\u4fdd\u5b58\u81f3 ~/Downloads/${res.filename}`);
        return res;
      },
      getStatus() {
        return { destroyed, ...cfgState, searchOpen: historySearch.isOpen() };
      },
      getDebugState() {
        return { destroyed, ...cfgState, searchOpen: historySearch.isOpen(), git: gitPill.getDebug?.() || null };
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (toastTimer) clearTimeout(toastTimer);
        if (scanTimer) clearTimeout(scanTimer);
        if (mo) { try { mo.disconnect(); } catch {} mo = null; }
        if (doc?.removeEventListener) doc.removeEventListener('click', onAttPreviewGuard, false);
        longPaste.destroy();
        gitPill.destroy();
        historySearch.destroy();
        mcpCollapse.destroy();
        composer?.destroy();
        win.__agLicyPickerPolish?.destroy();
        slashFilter?.destroy();
        rpc.destroy();
        rootEl.remove();
        for (const el of doc.querySelectorAll('[data-ag-ps-owned="1"]')) el.remove();
        const st = doc.getElementById(styles.STYLE_ID);
        if (st) st.remove();
      },
    };
  }

  const factory = { createPowerSuiteController, mountPickerPolish };
  G.__agPrismPowerSuiteFactory = factory;
  if (typeof module === 'object' && module.exports) module.exports = factory;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
