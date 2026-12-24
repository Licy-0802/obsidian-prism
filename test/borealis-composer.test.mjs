import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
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
