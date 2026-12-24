import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function fixture() {
  const ctx = {}, win = new EventTarget(), doc = new EventTarget(), media = new EventTarget();
  let now = 10000, frame, inspect, timer, count = 0, low = false;
  const plays = [], handlers = new Map(), snap = {groups:[{id:'Gemini', windows:{'5h':{remaining:1}}}]};
  const trigger = {textContent:'Gemini Neon',getAttribute:()=>null};
  const el = {matches:()=>true,textContent:'abc'};
  const memo = {label:'',getAttribute:()=>memo.label};
  const box = {contains:n=>n===el, querySelector:s=>s.includes('model-selector') ? trigger : memo.label && s.includes(memo.label) ? memo : null,querySelectorAll:()=>({length:count})};
  const slot = {phase:'ready',isConnected:true,closest:()=>box,getAttribute:k=>k==='data-orb-state'?slot.phase:null,
    matches:s=>s.includes('"'+slot.phase+'"') || (s.includes('voice-live') && ['recording','paused','transcribing'].includes(slot.phase)),
    animate(f,o){plays.push([o.duration,f[1].scale]);return {cancel(){}};},querySelector:()=>slot,
    toggleAttribute(k,v){low=v;},removeAttribute(){low=false;}};
  Object.assign(doc,{head:{appendChild(){}},createElement:()=>({remove(){}}),documentElement:{matches:s=>s.startsWith('html')},
    querySelector:()=>slot,querySelectorAll:()=>[],addEventListener:(k,f)=>handlers.set(k,f),removeEventListener:k=>handlers.delete(k)});
  Object.assign(win,{matchMedia:()=>media,requestAnimationFrame:f=>{frame=f;return 1;},cancelAnimationFrame:()=>{frame=null;},
    setTimeout:f=>{timer=f;return 1;},clearTimeout:()=>{timer=null;},MutationObserver:class{constructor(fn){inspect=fn;}observe(){} disconnect(){}},
    __agPrismTelemetry:{getSnapshotForBar:()=>snap}});
  ctx.Date = class extends Date { static now(){ return now; } };
  vm.runInNewContext(source('power-suite/composer.js'),ctx);
  const controller=ctx.__agPrismPowerSuiteComposer(win,doc);controller.sync();
  return {el,slot,trigger,snap,plays,media,inspect,controller,memo,low:()=>low,timer:()=>timer,attach(){count++;inspect();},
    fire(type,inputType,data){now+=120;handlers.get(type)?.({target:el,type,inputType,data});const fn=frame;frame=null;fn?.();}};
}

test('composer responds once per IME commit and distinguishes typing, deletion and paste',()=>{
  const f=fixture();
  f.fire('compositionstart');f.fire('input','insertCompositionText');assert.equal(f.plays.length,0);
  f.fire('compositionend',null,'字');assert.equal(f.plays.length,2);
  f.fire('input','insertText');f.fire('input','insertText');assert.equal(f.plays.at(-1)[1],'1 1.35');
  f.fire('input','deleteContentBackward');assert.equal(f.plays.at(-1)[1],'1 0.42');
  f.el.textContent='';f.slot.phase='idle';f.inspect();f.fire('input','deleteContentBackward');assert.equal(f.plays.at(-1)[0],580);
  f.fire('input','insertFromPaste');assert.equal(f.plays.at(-1)[0],440);
  f.attach();assert.equal(f.plays.at(-1)[0],410);
  f.controller.destroy();assert.equal(f.timer(),null);
});

test('voice phases, model switch, exact quota and reduced motion stay isolated',()=>{
  const f=fixture(), w=f.snap.groups[0].windows['5h'];
  w.remaining=.001;f.inspect();assert.equal(f.low(),false);
  w.remaining=0;f.inspect();assert.equal(f.low(),true);
  w.resetAt=1;f.inspect();assert.equal(f.low(),false);delete w.resetAt;
  f.trigger.textContent='DeepSeek V4 Pro';f.inspect();assert.equal(f.low(),false);assert.equal(f.plays.at(-1)[0],440);
  f.snap.models=[{id:'DeepSeek V4 Pro',remainingFraction:0}];f.inspect();assert.equal(f.low(),true);
  f.snap.quotaDegraded=true;f.inspect();assert.equal(f.low(),false);
  f.memo.label='停止录制';f.inspect();assert.equal(f.plays.at(-1)[0],650);
  f.memo.label='Transcribing audio';f.inspect();assert.equal(f.plays.at(-1)[0],530);
  f.memo.label='';f.inspect();
  for(const [phase,duration] of [['recording',650],['paused',380],['transcribing',530]]){
    f.slot.phase=phase;f.inspect();assert.equal(f.plays.at(-1)[0],duration);
  }
  const n=f.plays.length;f.slot.phase='running';f.inspect();f.fire('focusin');assert.equal(f.plays.length,n);
  f.media.matches=true;f.slot.phase='ready';f.inspect();f.fire('input','insertText');assert.equal(f.plays.length,n);
  f.controller.destroy();
});

const source = file => fs.readFileSync(new URL('../vendor/' + file, import.meta.url), 'utf8');

test('ready orb coalesces input, respects reduced motion and cleans up on replacement', () => {
  const ctx = {}, win = new EventTarget(), doc = new EventTarget(), media = new EventTarget();
  vm.runInNewContext(source('power-suite/composer.js'), ctx);
  const vars = new Map(), frames = new Map();
  let count = 0, ready = true, removed = false;
  const btn = { style: { setProperty: vars.set.bind(vars), removeProperty: vars.delete.bind(vars) },
    getBoundingClientRect: () => ({ left: 86, top: 86, width: 28, height: 28 }) };
  let empty = false;
  const slot = { ...btn, isConnected:true, matches: s => s.includes('"ready"') ? ready : empty,
    contains: n => n === btn || n === slot, querySelector: () => btn};
  Object.assign(doc, { head: {appendChild() {}}, createElement: () => ({remove(){removed = true;}}),
    documentElement:{matches: s => s.startsWith('html')}, querySelector: () => slot, querySelectorAll: () => [] });
  Object.assign(win, {matchMedia: () => media, requestAnimationFrame(fn){frames.set(++count,fn);return count;}, cancelAnimationFrame:id=>frames.delete(id)});
  const controller = ctx.__agPrismPowerSuiteComposer(win, doc);
  controller.sync();
  const move = x => doc.dispatchEvent(Object.assign(new Event('pointermove'), {clientX:x,clientY:100}));
  move(10); move(140);
  assert.equal(count,1); frames.get(1)(); frames.clear();
  assert.ok(parseFloat(vars.get('--look-x')) > 0);
  assert.equal(vars.get('--eye'),'.42');
  ready = false; move(10); assert.equal(count,1);
  ready = true; move(5); media.matches = true; media.dispatchEvent(new Event('change'));
  assert.equal(frames.size,0); assert.equal(vars.size,0); move(20); assert.equal(count,2);
  media.matches = false; ready = false; empty = true;
  slot.querySelector = () => { throw new Error('empty state must not use the voice button'); };
  move(10); frames.get(3)(); assert.ok(parseFloat(vars.get('--look-x')) < 0);
  controller.destroy(); move(70);
  assert.equal(vars.size,0); assert.equal(count,3); assert.equal(removed,true);
});

test('trigger keeps the menu brand after label cleanup, model switches and remount', () => {
  let scan, icon;
  const attrs = new Map();
  const doc = {documentElement:{getAttribute:()=> 'borealis'},querySelectorAll:s=>s==='[data-testid="model-selector-trigger"]'?[row]:[],
    createTreeWalker(n){let done=false;return {nextNode(){if(!done){done=true;return n;}}};},
    createElementNS(){const a=new Map();return {classList:new Set(),setAttribute:a.set.bind(a),getAttribute:a.get.bind(a),append(){},remove(){icon=null;}};}};
  const row = { ownerDocument:doc, nodeValue:'codex/gpt-6.3-astra Medium',get textContent(){return this.nodeValue;},
    getAttribute:attrs.get.bind(attrs),setAttribute:attrs.set.bind(attrs),removeAttribute:attrs.delete.bind(attrs),
    querySelector:()=>icon,prepend(n){icon=n;},matches:s=>s.includes('model-selector-trigger') };
  vm.runInNewContext(source('project-partitions/partitions-move.js'), {document:doc,__agPrismProjectPartitionsUi:{},setTimeout:fn=>{scan=fn;}});
  scan();assert.equal(row.nodeValue,'GPT-6.3 Astra Medium');
  const first=icon;scan();assert.equal(icon,first);
  for(const [label,brand] of [['DeepSeek V4 Pro High','deepseek'],['GLM-5.4 High','glm'],['MiniMax-M4 Low','minimax'],['GPT-6.3 Astra Medium','openai']]){
    row.nodeValue=label;attrs.clear();icon=null;scan();
    assert.equal(icon.getAttribute('data-mark'),brand);
    assert.equal(icon.getAttribute('data-ag-br-kit-svg'),'1');
  }
  row.nodeValue='Gemini Neon Medium';scan();assert.equal(icon,null);assert.equal(attrs.has('data-licy-mark'),false);
});
