import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import assets from '../src/channels/channel-assets.cjs';

test('Borealis effort motion follows host positions, motion preferences and lifecycle', () => {
  const scheduled = new Set();
  const listeners = new Set();
  const reduced = {
    matches: true,
    addEventListener(_, cb) { listeners.add(cb); },
    removeEventListener(_, cb) { listeners.delete(cb); },
  };
  const ctx = new Proxy({}, {get(target,key) {
    return target[key] ?? (() => ({addColorStop(){}}));
  }});
  let position;
  class Canvas {
    dataset = {};
    clientWidth = 300;
    clientHeight = 32;
    style = {setProperty(_,v){position=v;}};
    getContext(){return ctx;}
  }
  let observed=0;
  const scope = vm.createContext({
    performance, HTMLCanvasElement: Canvas, Image: class {}, devicePixelRatio: 2,
    matchMedia: () => reduced, document: {hidden:false},
    ResizeObserver: class {observe(){observed++;} disconnect(){observed--;}},
    requestAnimationFrame(cb){scheduled.add(cb);return cb;},
    cancelAnimationFrame(cb){scheduled.delete(cb);},
  });
  const files=['model-paint','model-motion'].map(name=>
    fs.readFileSync(new URL('../src/runtime/'+name+'.js',import.meta.url),'utf8'));
  vm.runInContext(assets.minifyFiles(files),scope);
  const motion=scope.__agPrismBorealisMotion;
  assert.equal(motion.familyOf('OpenAI-compatible / Qwen3'), 'Qwen');
  assert.equal(motion.familyOf('openai/deepseek-v3'), 'DeepSeek');
  assert.equal(motion.familyOf('OpenAI'), 'GPT');
  const canvas=new Canvas();
  const card=new Canvas();ctx.canvas=card;
  const controller=motion.createRenderer({canvas,card,family:'Gemini'});
  for(const family of ['Gemini','GPT','Claude','DeepSeek','Qwen','GLM','MiniMax','Grok']){
    assert.equal(motion.familyOf(family+'-4'),family);
    controller.setModel(family);
    controller.setTheme("dark");
    assert.equal(card.dataset.dark,String(["GLM","Grok","MiniMax"].includes(family)));
    for(const value of [0,1.5,3]){
      controller.setEffort(value);
      assert.equal(position,value/3*100+'%');
    }
  }
  assert.equal(canvas.width,600);
  controller.setModel('unknown A');
  const first=controller.styleIndex;
  assert.ok([0,1,2].includes(first));
  controller.setEffort(1);
  assert.equal(controller.styleIndex,first);
  controller.setModel('unknown B');
  assert.notEqual(controller.styleIndex,first);
  assert.equal(scheduled.size,0);
  reduced.matches=false;
  listeners.forEach(cb=>cb());
  assert.equal(scheduled.size,1);
  controller.destroy();
  controller.destroy();
  assert.deepEqual([scheduled.size,listeners.size,observed],[0,0,0]);
});
