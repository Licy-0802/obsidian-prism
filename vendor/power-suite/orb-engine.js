// Compact procedural SVG Borealis cream-orb engine for Obsidian Prism Power Suite.
// Zero dependencies, zero innerHTML, zero SVG filters, zero external URLs.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : null);
  if (!G) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const CX = 60, CY = 60, R = 40;
  const MAX_PARTS = 12;
  const EK = ['w', 'h', 'round', 'bend', 'topLid', 'botLid', 'slant', 'pinch'];
  const SK = ['x', 'y', 'rot', 'sx', 'sy', 'scale', 'bodyMorph', 'orbOpacity', 'yaw', 'pitch', 'roll', 'eyeGap', 'blush', 'glow'];

  const clamp = (n, a, b) => (n < a ? a : n > b ? b : n);
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };
  const wave = (t, hz) => 0.5 - 0.5 * Math.cos(TAU * hz * t);
  const fmt = (n) => (Number.isFinite(n) ? n.toFixed(2) : '0');
  const ch = (x) => ({ x, v: 0 });
  const wrapA = (a) => { let r = (a + Math.PI) % TAU; if (r < 0) r += TAU; return r - Math.PI; };

  function advanceSpring(s, tgt, dt, omega, zeta) {
    if (!Number.isFinite(s.x)) s.x = tgt;
    if (!Number.isFinite(s.v)) s.v = 0;
    if (!(dt > 0)) return s;
    const w = Math.max(0.5, omega || 16), z = Math.max(0.1, zeta || 1);
    const x0 = s.x - tgt, v0 = s.v;
    if (Math.abs(z - 1) < 1e-4) {
      const e = Math.exp(-w * dt), b = v0 + w * x0;
      s.x = tgt + (x0 + b * dt) * e; s.v = (v0 - w * b * dt) * e;
    } else if (z < 1) {
      const wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt);
      const co = Math.cos(wd * dt), si = Math.sin(wd * dt), c2 = (v0 + z * w * x0) / wd;
      s.x = tgt + e * (x0 * co + c2 * si);
      s.v = e * ((c2 * wd - z * w * x0) * co - (x0 * wd + z * w * c2) * si);
    } else {
      const rt = w * Math.sqrt(z * z - 1), r1 = -w * z + rt, r2 = -w * z - rt;
      const c2 = (v0 - r1 * x0) / (r2 - r1), c1 = x0 - c2;
      const e1 = Math.exp(r1 * dt), e2 = Math.exp(r2 * dt);
      s.x = tgt + c1 * e1 + c2 * e2; s.v = c1 * r1 * e1 + c2 * r2 * e2;
    }
    if (!Number.isFinite(s.x) || !Number.isFinite(s.v)) { s.x = tgt; s.v = 0; }
    return s;
  }

  function projectSphere(yaw, pitch, roll, az, el, rad) {
    const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
    const x0 = ce * sa, y0 = se, z0 = ce * ca;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const y1 = y0 * cp - z0 * sp, z1 = y0 * sp + z0 * cp;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const x2 = x0 * cy + z1 * sy, z2 = -x0 * sy + z1 * cy;
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const x3 = x2 * cr - y1 * sr, y3 = x2 * sr + y1 * cr;
    return {
      x: x3 * rad, y: y3 * rad, z: z2,
      sx: clamp(Math.cos(Math.asin(clamp(Math.abs(x2), 0, 0.985))), 0.18, 1),
      sy: clamp(Math.cos(Math.asin(clamp(Math.abs(y1), 0, 0.96))), 0.28, 1),
      vis: z2 > 0.02, fade: sstep(0.02, 0.24, z2),
    };
  }

  function eyePath(p) {
    const w = Math.max(1.2, p.w || 5.4), h = Math.max(0.45, p.h || 9.0);
    const exp = 2 / clamp(p.round || 2.6, 1.4, 5.5);
    const bend = p.bend || 0, tl = clamp(p.topLid || 0, 0, 0.9), bl = clamp(p.botLid || 0, 0, 0.9);
    const sl = clamp(p.slant || 0, -1.2, 1.2), pi = clamp(p.pinch || 0, -0.5, 0.75);
    const spanY = Math.max(0.45, h * (1 - 0.86 * clamp(tl + bl, 0, 0.92)));
    const cy = h * 0.42 * (tl - bl);
    let d = '';
    for (let i = 0; i < 36; i++) {
      const a = (i * TAU) / 36, c = Math.cos(a), s = Math.sin(a);
      const sx = (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), exp);
      const sy = (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), exp);
      let ny = sy * spanY + cy;
      if (sy < 0 && tl > 0) ny = lerp(ny, cy - spanY * 0.86, tl * 0.35);
      if (sy > 0 && bl > 0) ny = lerp(ny, cy + spanY * 0.86, bl * 0.35);
      const u = clamp(sx, -1, 1);
      const x = sx * w;
      const y = (ny - cy) * (1 - pi * 0.28 * u * u) + cy + sl * sx * Math.min(w, 9) * 0.52 + bend * (u * u - 0.45);
      d += (i ? 'L' : 'M') + fmt(x) + ' ' + fmt(y);
    }
    return d + 'Z';
  }

  function starPath(cx, cy, ro, ri) {
    let d = '';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? ri : ro;
      d += (i ? 'L' : 'M') + fmt(cx + Math.cos(a) * r) + ' ' + fmt(cy + Math.sin(a) * r);
    }
    return d + 'Z';
  }

  const eye = (o) => Object.assign({ w: 5.5, h: 9.6, round: 2.7, bend: 0, topLid: 0, botLid: 0, slant: 0, pinch: 0 }, o || null);
  const pair = (l, r) => ({ l: eye(l), r: eye(r ? Object.assign({}, l, r) : l) });
  const pose = (o) => {
    const e = o.eyes || pair();
    return {
      x: o.x || 0, y: o.y || 0, rot: o.rot || 0, sx: o.sx ?? 1, sy: o.sy ?? 1, scale: o.scale ?? 1,
      bodyMorph: o.bodyMorph || 0, orbOpacity: o.orbOpacity ?? 1, tone: o.tone || 'warm',
      yaw: o.yaw || 0, pitch: o.pitch || 0, roll: o.roll || 0, eyeGap: o.eyeGap ?? 0.34,
      l: e.l, r: e.r, blush: o.blush || 0, ov: o.ov || null, dt: o.dt || null, dp: o.dp || 0, glow: o.glow || 0, burst: o.burst || 0,
    };
  };

  // 17 real host-mapped states (strictly <= 1.5Hz pulsing, WCAG 2.3.1 safe).
  const STATE_DEFS = {
    idle: { w: 14, z: 0.92, blink: 1, gaze: 1, zh: '待机', f: (t, rm) => pose({
      y: rm ? 0 : Math.sin(t * 1.65) * 1.7, scale: rm ? 1 : 1 + Math.sin(t * 1.65) * 0.014,
      yaw: rm ? 0 : Math.sin(t * 0.52) * 0.14, pitch: rm ? 0 : Math.cos(t * 0.37) * 0.08,
      roll: rm ? 0 : Math.sin(t * 0.45) * 0.04, eyes: pair({ w: 5.6, h: 10.2, round: 2.8 }),
    }) },
    ready: { w: 18, z: 0.84, blink: 1, gaze: 1, zh: '就绪', f: (t, rm) => pose({
      y: rm ? -0.8 : -0.8 + Math.sin(t * 2.4) * 1.4, scale: rm ? 1.03 : 1.03 + Math.sin(t * 2.4) * 0.02,
      tone: 'bright', blush: 0.35, glow: 0.18,
      eyes: pair({ w: 5.9, h: 10.8, round: 2.5, bend: 1.2 }),
    }) },
    listening: { w: 18, z: 0.82, blink: 1, gaze: 1, zh: '聆听中', f: (t, rm) => {
      const p = rm ? 0.4 : wave(t, 0.72);
      return pose({
        y: rm ? -1 : -1.4 - p * 1.8, scale: rm ? 1.03 : 1.03 + p * 0.04,
        pitch: 0.08, roll: rm ? 0.05 : Math.sin(t * 1.3) * 0.08,
        eyes: pair({ w: 6.2, h: 11.4, round: 2.5 }), dt: 'halo', dp: rm ? 0.3 : t, glow: 0.25 + p * 0.45,
      });
    } },
    dictating: { w: 18, z: 0.85, blink: 0, gaze: 0, zh: '转写中', f: (t, rm) => pose({
      bodyMorph: 1, orbOpacity: 0, scale: 0.25, dt: 'wave', dp: rm ? 0.45 : t,
    }) },
    thinking: { w: 13, z: 0.9, blink: 0, gaze: 0, zh: '思考中', f: (t, rm) => pose({
      bodyMorph: 1, orbOpacity: 0, scale: 0.25, dt: 'dots', dp: rm ? 0.35 : t,
    }) },
    searching: { w: 14, z: 0.92, blink: 0, gaze: 0, zh: '搜索中', f: (t, rm) => pose({
      bodyMorph: 1, orbOpacity: 0, scale: 0.25, dt: 'radar', dp: rm ? 0.45 : t,
    }) },
    reading: { w: 22, z: 0.88, blink: 1, gaze: 0, zh: '阅读中', f: (t, rm) => {
      const c = rm ? 0.35 : (t * 0.72) % 1;
      const sc = c < 0.82 ? c / 0.82 : 1 - (c - 0.82) / 0.18;
      const yaw = lerp(-0.34, 0.34, sstep(0, 1, sc));
      const pitch = lerp(-0.14, 0.16, (rm ? 1 : Math.floor((t * 0.72) % 3)) / 2);
      return pose({
        y: rm ? 0 : Math.sin(t * 2.4) * 1.1, yaw, pitch, roll: rm ? 0 : yaw * 0.12 - 0.04,
        eyeGap: 0.32, eyes: pair({ w: 5.1, h: 7.4, round: 2.5, topLid: 0.2, botLid: 0.08 }),
        dt: 'read', dp: rm ? 0.35 : t,
      });
    } },
    coding: { w: 24, z: 0.78, blink: 1, gaze: 0, zh: '写代码中', f: (t, rm) => {
      const tap = rm ? 0 : Math.max(0, Math.sin(t * 9.5) * Math.sin(t * 2.3 + 0.6));
      const gl = rm ? 0.5 : Math.sin(t * 1.8);
      return pose({
        y: tap * 2.2, sx: 1 + tap * 0.045, sy: 1 - tap * 0.045,
        yaw: gl > 0.3 ? 0.24 : gl < -0.3 ? -0.22 : 0, pitch: rm ? 0.08 : (Math.sin(t * 3.1) > 0.45 ? -0.18 : 0.14),
        eyes: pair({ w: 4.9, h: 7.8, round: 2.2, topLid: 0.16, slant: 0.08 }, { slant: -0.08 }),
        dt: 'code', dp: rm ? 0.3 : t,
      });
    } },
    running: { w: 22, z: 0.72, blink: 1, gaze: 0, zh: '运行中', f: (t, rm) => {
      const st = rm ? 0.2 : Math.sin(t * 7.8);
      return pose({
        x: rm ? 0 : Math.sin(t * 3.9) * 1.6, y: rm ? -1 : -Math.abs(st) * 3.5, rot: 8 + (rm ? 0 : st * 3),
        sx: 1.05 - Math.abs(st) * 0.04, sy: 0.96 + Math.abs(st) * 0.05, yaw: 0.28, pitch: 0.04,
        eyes: pair({ w: 5.5, h: 8.4, round: 2.4, slant: 0.12 }, { slant: -0.12 }),
        dt: 'speed', dp: rm ? 0.4 : t,
      });
    } },
    working: { w: 17, z: 0.86, blink: 1, gaze: 0, zh: '工作中', f: (t, rm) => pose({
      y: rm ? 0 : Math.sin(t * 3.1) * 1.8, rot: rm ? -2 : -3 + Math.sin(t * 1.55) * 3,
      yaw: rm ? 0.06 : Math.sin(t * 1.2) * 0.18, pitch: 0.06,
      eyes: pair({ w: 5.4, h: 7.6, round: 2.4, topLid: 0.22 }), dt: 'gear', dp: rm ? 0.25 : t,
    }) },
    streaming: { w: 20, z: 0.76, blink: 1, gaze: 0, zh: '输出中', f: (t, rm) => {
      const b = rm ? 0.3 : Math.abs(Math.sin(t * 5.2)), sd = rm ? 0 : Math.sin(t * 2.6);
      return pose({
        y: rm ? 0 : -b * 2.6, sx: 1 + (0.5 - b) * 0.05, sy: 1 - (0.5 - b) * 0.05,
        yaw: sd * 0.16, pitch: rm ? 0 : -0.05 + b * 0.09, roll: sd * 0.08,
        eyes: pair({ w: 5.5, h: rm ? 8.6 : 8.2 + Math.sin(t * 7.1) * 1.4, bend: 1.8, round: 2.6 }, { h: rm ? 9.2 : 8.2 + Math.sin(t * 7.1 + 1.2) * 1.4 }),
        dt: 'stream', dp: rm ? 0.4 : t, glow: 0.18 + b * 0.16,
      });
    } },
    sending: { w: 24, z: 0.65, blink: 0, gaze: 0, zh: '排队发送', f: (t, rm) => {
      const u = rm ? 0.45 : t % 1.9;
      let y = 0, sx = 1, sy = 1;
      if (u < 0.28) { const k = u / 0.28; y = k * 4.5; sx = 1 + k * 0.09; sy = 1 - k * 0.09; }
      else if (u < 0.9) { const k = Math.sin(((u - 0.28) / 0.62) * Math.PI); y = lerp(4.5, -11, k); sx = 1 - k * 0.07; sy = 1 + k * 0.09; }
      return pose({
        y, sx, sy, pitch: u > 0.25 && u < 0.9 ? -0.32 : 0,
        eyes: pair({ w: 5.4, h: 7.4, bend: 2.2, round: 2.5 }), dt: 'up', dp: u,
      });
    } },
    waiting: { w: 13, z: 0.92, blink: 0, gaze: 0, zh: '等待确认', f: (t, rm) => pose({
      bodyMorph: 1, orbOpacity: 0, scale: 0.25, dt: 'orbit', dp: rm ? 0.5 : t * 1.15,
    }) },
    finished: { w: 18, z: 0.62, blink: 0, gaze: 0, zh: '已完成', f: (t, rm) => {
      const u = rm ? 0.35 : t % 2.4, hop = u < 0.7 ? Math.sin((u / 0.7) * Math.PI) : 0;
      return pose({
        y: -hop * 9.0, sx: 1 + (hop > 0.2 ? -0.06 : 0.03), sy: 1 + (hop > 0.2 ? 0.08 : -0.02),
        rot: rm ? 3 : Math.sin(u * 4) * 5 * (1 - sstep(0.9, 1.8, u)),
        tone: 'bright', blush: 0.55, ov: 'sparkle',
        eyes: pair({ w: 6.4, h: 4.0, bend: 6.2, round: 2.3 }), dt: 'sparkle', dp: u, burst: 1,
      });
    } },
    failed: { w: 22, z: 0.6, blink: 0, gaze: 0, zh: '已中断', f: (t, rm) => {
      const u = rm ? 0.4 : t % 2.6, sh = u < 0.8 ? Math.sin(u * 22) * (1 - u / 0.8) : 0;
      return pose({
        x: sh * 5.0, y: 2.4 * sstep(0.3, 1.0, u), rot: sh * 6, tone: 'ember', pitch: 0.18 * sstep(0.2, 0.9, u),
        eyes: pair({ w: 5.8, h: 6.4, bend: -2.8, topLid: 0.25, slant: -0.35, round: 2.4 }, { slant: 0.35 }),
        dt: 'fail', dp: u,
      });
    } },
    sleeping: { w: 8, z: 1.0, blink: 0, gaze: 0, zh: '休眠中', f: (t, rm) => {
      const br = rm ? 0 : Math.sin(t * 1.15);
      return pose({
        y: 2.5 + br * 2.0, sx: 1.03 + br * 0.03, sy: 0.96 - br * 0.03, rot: -5, tone: 'muted', pitch: 0.16,
        eyes: pair({ w: 6.2, h: 1.15, bend: -2.2, round: 2.0 }), dt: 'zzz', dp: rm ? 0.45 : t,
      });
    } },
    waking: { w: 14, z: 0.78, blink: 0, gaze: 0, zh: '苏醒中', f: (t, rm) => {
      const u = rm ? 0.55 : t % 2.4, op = sstep(0.25, 1.05, u), st = Math.sin(clamp(u / 1.1, 0, 1) * Math.PI);
      return pose({
        y: 2 - st * 4.5, sx: 1 - st * 0.08, sy: 1 + st * 0.11, rot: -4 * (1 - op), pitch: lerp(0.18, 0, op),
        eyes: pair({ w: lerp(6.0, 5.8, op), h: lerp(1.2, 11.2, op), bend: lerp(-2, 0.8, op), round: 2.6 }),
      });
    } },
  };
  const STATES = Object.freeze(Object.keys(STATE_DEFS));

  const activeSet = new Set();
  let nextUid = 1, sharedRaf = 0, lastNow = 0;

  function stopIdleRaf(win) {
    if (activeSet.size || !sharedRaf) return;
    try { win?.cancelAnimationFrame?.(sharedRaf); } catch {}
    sharedRaf = 0; lastNow = 0;
  }

  function pumpRaf(win, now) {
    sharedRaf = 0;
    if (!activeSet.size) { lastNow = 0; return; }
    const dt = lastNow ? clamp((now - lastNow) / 1000, 0, 0.05) : 1 / 60;
    lastNow = now;
    for (const inst of Array.from(activeSet)) {
      if (!inst.canRun()) { activeSet.delete(inst); continue; }
      const steps = Math.max(1, Math.ceil(dt * 120)), sub = dt / steps;
      for (let i = 0; i < steps; i++) inst._step(sub);
      inst._paint();
    }
    if (activeSet.size && typeof win?.requestAnimationFrame === 'function') {
      sharedRaf = win.requestAnimationFrame((t) => pumpRaf(win, t));
    } else lastNow = 0;
  }

  function schedRaf(win) {
    if (sharedRaf || !activeSet.size || typeof win?.requestAnimationFrame !== 'function') return;
    lastNow = 0;
    sharedRaf = win.requestAnimationFrame((t) => pumpRaf(win, t));
  }

  function svgEl(doc, tag, attrs, parent) {
    const n = doc.createElementNS(SVG_NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, String(attrs[k]));
    if (parent) parent.appendChild(n);
    return n;
  }

  function create(host, win, doc, opts) {
    const o = opts || {};
    const uid = nextUid++;
    const size = Number.isFinite(o.size) ? Math.max(16, o.size) : 48;
    const compact = o.compact ?? size < 48;
    const id = (s) => `ag-ps-orb-${uid}-${s}`;
    let state = STATE_DEFS[o.state] ? o.state : 'idle';
    let paused = Boolean(o.paused), reduced = Boolean(o.reducedMotion), destroyed = false;
    let time = 0, elapsed = 0, blinkAt = 2.6, blinkAge = -1, pokeAge = -1, burstCd = 0;
    let pointer = null, parts = [];

    const sample = (t) => STATE_DEFS[state].f(t, reduced);
    const init = sample(0);
    const sp = {};
    for (const k of SK) sp[k] = ch(init[k]);
    const es = { l: {}, r: {} };
    for (const k of EK) { es.l[k] = ch(init.l[k]); es.r[k] = ch(init.r[k]); }

    const svg = svgEl(doc, 'svg', { viewBox: '0 0 120 120', width: size, height: size, class: 'ag-ps-orb-svg', role: 'img', 'aria-hidden': 'true' });
    const defs = svgEl(doc, 'defs', null, svg);
    const addStops = (p, list) => list.forEach(([off, col, op]) => svgEl(doc, 'stop', op == null ? { offset: off, 'stop-color': col } : { offset: off, 'stop-color': col, 'stop-opacity': op }, p));
    addStops(svgEl(doc, 'linearGradient', { id: id('base'), x1: '14%', y1: '6%', x2: '86%', y2: '94%' }, defs), [['0%', '#ef9144'], ['22%', '#ffd996'], ['34%', '#ffefc7'], ['52%', '#c95f22'], ['74%', '#de7930'], ['100%', '#ffb770']]);
    addStops(svgEl(doc, 'radialGradient', { id: id('swirl'), cx: '26%', cy: '14%', r: '78%' }, defs), [['0%', '#fff5da', '0.92'], ['40%', '#ffd898', '0.52'], ['72%', '#e88b3d', '0.18'], ['100%', '#c76123', '0']]);
    addStops(svgEl(doc, 'radialGradient', { id: id('spec'), cx: '34%', cy: '22%', r: '46%' }, defs), [['0%', '#ffffff', '0.68'], ['55%', '#fff7e6', '0.16'], ['100%', '#ffffff', '0']]);
    addStops(svgEl(doc, 'radialGradient', { id: id('rim'), cx: '42%', cy: '36%', r: '62%' }, defs), [['62%', '#a84214', '0'], ['100%', '#9e3c11', '0.44']]);
    addStops(svgEl(doc, 'radialGradient', { id: id('halo'), cx: '50%', cy: '50%', r: '50%' }, defs), [['0%', '#f29e56', '0.48'], ['100%', '#f29e56', '0']]);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: R - 0.3 }, svgEl(doc, 'clipPath', { id: id('clip') }, defs));

    const shadow = svgEl(doc, 'ellipse', { cx: CX, cy: 108, rx: 28, ry: 4.6, fill: '#8b451c', opacity: '0.16' }, svg);
    const halo = svgEl(doc, 'circle', { cx: CX, cy: CY, r: 54, fill: `url(#${id('halo')})`, opacity: '0' }, svg);
    const back = svgEl(doc, 'g', null, svg);
    const actor = svgEl(doc, 'g', null, svg);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: R, fill: `url(#${id('base')})` }, actor);
    const swWrap = svgEl(doc, 'g', { 'clip-path': `url(#${id('clip')})` }, actor);
    const swGrp = svgEl(doc, 'g', null, swWrap);
    svgEl(doc, 'path', { d: 'M14 42 C34 20 70 12 106 28 C88 38 56 34 18 52 Z', fill: `url(#${id('swirl')})`, opacity: '0.88' }, swGrp);
    svgEl(doc, 'path', { d: 'M12 78 C36 62 72 70 108 58 L108 68 C74 82 40 76 14 88 Z', fill: '#ffe6ad', opacity: '0.38' }, swGrp);
    svgEl(doc, 'path', { d: 'M24 28 C46 14 78 16 98 30 C76 28 46 34 20 44 Z', fill: '#c95c20', opacity: '0.24' }, swGrp);
    svgEl(doc, 'path', { d: 'M18 86 C44 96 76 92 102 72 C88 94 56 106 24 98 Z', fill: '#ffcb86', opacity: '0.3' }, swGrp);
    const tint = svgEl(doc, 'circle', { cx: CX, cy: CY, r: R, fill: '#d94826', opacity: '0' }, swWrap);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: R, fill: `url(#${id('rim')})` }, actor);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: R, fill: `url(#${id('spec')})` }, actor);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: R - 0.8, fill: 'none', stroke: '#fff7e8', 'stroke-opacity': '0.62', 'stroke-width': '1.4' }, actor);
    const blushL = svgEl(doc, 'ellipse', { rx: 6.2, ry: 3.3, fill: '#e04f32', opacity: '0' }, swWrap);
    const blushR = svgEl(doc, 'ellipse', { rx: 6.2, ry: 3.3, fill: '#e04f32', opacity: '0' }, swWrap);
    const eyes = svgEl(doc, 'g', { 'clip-path': `url(#${id('clip')})` }, actor);
    const eShL = svgEl(doc, 'path', { fill: '#7e3315', opacity: '0' }, eyes);
    const eShR = svgEl(doc, 'path', { fill: '#7e3315', opacity: '0' }, eyes);
    const eL = svgEl(doc, 'path', { fill: '#ffffff' }, eyes);
    const eR = svgEl(doc, 'path', { fill: '#ffffff' }, eyes);
    const front = svgEl(doc, 'g', null, svg);
    const fxLayer = svgEl(doc, 'g', { 'aria-hidden': 'true' }, svg);

    // Pre-built reusable decor nodes (zero DOM thrashing).
    const dots = svgEl(doc, 'g', { visibility: 'hidden' }, front);
    const dotItems = [0, 1, 2].map((i) => svgEl(doc, 'circle', { cx: 34 + i * 26, cy: CY, r: 10.5, fill: ['#c25e28', '#df7436', '#ef9a56'][i] }, dots));
    const radar = svgEl(doc, 'g', { visibility: 'hidden' }, front);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: 42, fill: '#f8e6d2', opacity: '0.5' }, radar);
    const rR1 = svgEl(doc, 'circle', { cx: CX, cy: CY, r: 42, fill: 'none', stroke: '#c25e28', 'stroke-opacity': '0.4', 'stroke-width': '2.8' }, radar);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: 27, fill: 'none', stroke: '#d87a3b', 'stroke-opacity': '0.5', 'stroke-width': '2.4' }, radar);
    const rSw = svgEl(doc, 'path', { d: 'M60 60 L60 18 A42 42 0 0 1 92 33 Z', fill: '#e68c48', opacity: '0.5' }, radar);
    const rPg = svgEl(doc, 'circle', { cx: 74, cy: 42, r: 4.8, fill: '#c25e28' }, radar);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: 8, fill: '#c25e28' }, radar);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: 3.4, fill: '#fff3d6' }, radar);
    const obB = svgEl(doc, 'g', { visibility: 'hidden' }, back);
    const obF = svgEl(doc, 'g', { visibility: 'hidden' }, front);
    svgEl(doc, 'ellipse', { cx: CX, cy: CY, rx: 43, ry: 17, fill: 'none', stroke: '#d98a50', 'stroke-opacity': '0.4', 'stroke-width': '2.5', transform: 'rotate(-18 60 60)' }, obB);
    svgEl(doc, 'circle', { cx: CX, cy: CY, r: 17, fill: `url(#${id('base')})`, stroke: '#fff3db', 'stroke-width': '1.2' }, obF);
    const mB = [0, 1, 2].map((i) => svgEl(doc, 'circle', { r: 7.4, fill: ['#c25e28', '#ec9148', '#f5be7a'][i] }, obB));
    const mF = [0, 1, 2].map((i) => svgEl(doc, 'circle', { r: 7.4, fill: ['#c25e28', '#ec9148', '#f5be7a'][i], stroke: '#fff6e5', 'stroke-width': '1' }, obF));
    const wv = svgEl(doc, 'g', { visibility: 'hidden' }, front);
    const wBars = [0, 1, 2, 3, 4].map((i) => svgEl(doc, 'rect', { x: 22 + i * 17.5, y: 40, width: 10.5, height: 40, rx: 5.25, fill: i === 2 ? '#c25e28' : i === 1 || i === 3 ? '#df7a38' : '#ef9d5b' }, wv));
    const pulse = svgEl(doc, 'g', { visibility: 'hidden' }, back);
    const pR1 = svgEl(doc, 'circle', { cx: CX, cy: CY, r: 46, fill: 'none', stroke: '#df7d3a', 'stroke-width': '3.4', opacity: '0' }, pulse);
    const pR2 = svgEl(doc, 'circle', { cx: CX, cy: CY, r: 52, fill: 'none', stroke: '#f0a666', 'stroke-width': '2.6', opacity: '0' }, pulse);
    const glG = svgEl(doc, 'g', { visibility: 'hidden' }, front);
    const gP = [0, 1, 2].map(() => svgEl(doc, 'path', { fill: 'none', stroke: '#c25e28', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '3.8', opacity: '0' }, glG));
    const gT1 = svgEl(doc, 'text', { x: 92, y: 28, fill: '#c25e28', 'font-family': 'system-ui,sans-serif', 'font-weight': '700', 'font-size': '20', 'text-anchor': 'middle', opacity: '0' }, glG);
    const gT2 = svgEl(doc, 'text', { x: 103, y: 18, fill: '#e08444', 'font-family': 'system-ui,sans-serif', 'font-weight': '700', 'font-size': '14', 'text-anchor': 'middle', opacity: '0' }, glG);
    const spG = svgEl(doc, 'g', { visibility: 'hidden' }, front);
    const spI = [[19, 26], [100, 24], [14, 74], [105, 76]].map((_, i) => svgEl(doc, 'path', { d: starPath(0, 0, i % 2 ? 4.8 : 6.0, 2.0), fill: ['#e6883e', '#ffcf7d', '#c25e28', '#ff9e5a'][i], opacity: '0' }, spG));

    function clearParts() {
      for (let i = 0; i < parts.length; i++) parts[i].el.remove?.();
      parts.length = 0;
    }

    function burst(n) {
      if (reduced) return;
      const cnt = Math.min(n, MAX_PARTS - parts.length);
      const cols = ['#f4a259', '#ffce7a', '#c25e28', '#ff8e52'];
      for (let i = 0; i < cnt; i++) {
        const a = (i / Math.max(1, cnt)) * TAU + (Math.random() - 0.5) * 0.4;
        const spd = 42 + Math.random() * 40;
        const el = svgEl(doc, 'path', { d: starPath(0, 0, 5.2, 1.8), fill: cols[i % cols.length] }, fxLayer);
        parts.push({ el, x: CX + Math.cos(a) * 28, y: CY + Math.sin(a) * 28, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 20, age: 0, ttl: 0.62 + Math.random() * 0.35 });
      }
    }

    function paintEye(el, sh, proj, p, boost) {
      if (!proj.vis) { el.setAttribute('opacity', '0'); sh.setAttribute('opacity', '0'); return; }
      const d = eyePath({ w: p.w * boost, h: p.h * boost, round: p.round, bend: p.bend * boost, topLid: p.topLid, botLid: p.botLid, slant: p.slant, pinch: p.pinch });
      const tx = CX + proj.x, ty = CY + proj.y;
      el.setAttribute('d', d);
      el.setAttribute('transform', `translate(${fmt(tx)} ${fmt(ty)}) scale(${fmt(proj.sx)} ${fmt(proj.sy)})`);
      el.setAttribute('opacity', fmt(proj.fade));
      sh.setAttribute('d', d);
      sh.setAttribute('transform', `translate(${fmt(tx)} ${fmt(ty + (compact ? 2.0 : 1.55))}) scale(${fmt(proj.sx)} ${fmt(proj.sy)})`);
      sh.setAttribute('opacity', fmt(proj.fade * 0.42));
    }

    function paintDecor(type, t) {
      dots.setAttribute('visibility', 'hidden'); radar.setAttribute('visibility', 'hidden');
      obB.setAttribute('visibility', 'hidden'); obF.setAttribute('visibility', 'hidden');
      wv.setAttribute('visibility', 'hidden'); pulse.setAttribute('visibility', 'hidden');
      glG.setAttribute('visibility', 'hidden'); spG.setAttribute('visibility', 'hidden');
      gT1.setAttribute('opacity', '0'); gT2.setAttribute('opacity', '0');
      for (let i = 0; i < 3; i++) gP[i].setAttribute('opacity', '0');
      if (!type) return;
      if (type === 'dots') {
        dots.setAttribute('visibility', 'visible');
        for (let i = 0; i < 3; i++) {
          const h = Math.sin(t * 4.2 - i * 0.72);
          dotItems[i].setAttribute('cy', fmt(CY - h * 11));
          dotItems[i].setAttribute('r', fmt((compact ? 11.4 : 9.6) + h * 1.4));
          dotItems[i].setAttribute('opacity', fmt(0.68 + (h + 1) * 0.16));
        }
      } else if (type === 'radar') {
        radar.setAttribute('visibility', 'visible');
        rSw.setAttribute('transform', `rotate(${fmt((t * 145) % 360)} ${CX} ${CY})`);
        const pr = (t * 0.75) % 1;
        rR1.setAttribute('r', fmt(16 + pr * 34)); rR1.setAttribute('stroke-opacity', fmt(1 - pr));
        rPg.setAttribute('cx', fmt(CX + Math.cos(t * 1.4 + 0.6) * 26));
        rPg.setAttribute('cy', fmt(CY + Math.sin(t * 1.4 + 0.6) * 26));
      } else if (type === 'orbit') {
        obB.setAttribute('visibility', 'visible'); obF.setAttribute('visibility', 'visible');
        const tilt = (-18 * Math.PI) / 180, ct = Math.cos(tilt), st = Math.sin(tilt);
        for (let i = 0; i < 3; i++) {
          const a = t * 1.9 + (i * TAU) / 3, ox = Math.cos(a) * 43, oy = Math.sin(a) * 17;
          const rx = CX + ox * ct - oy * st, ry = CY + ox * st + oy * ct, dp = Math.sin(a);
          const rr = (compact ? 7.6 : 6.4) + dp * 2.1, fr = dp >= 0;
          mF[i].setAttribute('cx', fmt(rx)); mF[i].setAttribute('cy', fmt(ry)); mF[i].setAttribute('r', fmt(rr)); mF[i].setAttribute('opacity', fr ? '1' : '0');
          mB[i].setAttribute('cx', fmt(rx)); mB[i].setAttribute('cy', fmt(ry)); mB[i].setAttribute('r', fmt(rr)); mB[i].setAttribute('opacity', fr ? '0' : '0.78');
        }
      } else if (type === 'wave') {
        wv.setAttribute('visibility', 'visible');
        for (let i = 0; i < 5; i++) {
          const amp = 0.25 + 0.75 * Math.abs(Math.sin(t * 3.8 + i * 0.85));
          const h = 16 + amp * (i === 2 ? 58 : i === 1 || i === 3 ? 46 : 30);
          wBars[i].setAttribute('y', fmt(CY - h / 2)); wBars[i].setAttribute('height', fmt(h));
        }
      } else if (type === 'halo') {
        pulse.setAttribute('visibility', 'visible');
        const p1 = (t * 0.7) % 1, p2 = (p1 + 0.5) % 1;
        pR1.setAttribute('r', fmt(38 + p1 * 18)); pR1.setAttribute('opacity', fmt((1 - p1) * 0.72));
        pR2.setAttribute('r', fmt(38 + p2 * 18)); pR2.setAttribute('opacity', fmt((1 - p2) * 0.5));
      } else if (type === 'sparkle') {
        spG.setAttribute('visibility', 'visible');
        const cs = [[19, 26], [100, 24], [14, 74], [105, 76]];
        for (let i = 0; i < 4; i++) {
          const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * 3.4 + i * 1.15));
          spI[i].setAttribute('transform', `translate(${cs[i][0]} ${fmt(cs[i][1] + Math.sin(t * 2 + i) * 3)}) rotate(${fmt(t * 35 + i * 40)}) scale(${fmt(0.6 + tw * 0.6)})`);
          spI[i].setAttribute('opacity', fmt(tw));
        }
      } else if (type === 'zzz') {
        glG.setAttribute('visibility', 'visible');
        const l1 = (t * 0.55) % 1, l2 = (l1 + 0.4) % 1;
        gT1.textContent = 'Z'; gT1.setAttribute('x', fmt(91 + Math.sin(t * 1.8) * 3)); gT1.setAttribute('y', fmt(33 - l1 * 13)); gT1.setAttribute('opacity', fmt(Math.sin(l1 * Math.PI)));
        gT2.textContent = 'z'; gT2.setAttribute('x', fmt(101 + Math.cos(t * 2.0) * 2)); gT2.setAttribute('y', fmt(22 - l2 * 10)); gT2.setAttribute('opacity', fmt(Math.sin(l2 * Math.PI) * 0.85));
      } else {
        glG.setAttribute('visibility', 'visible');
        if (type === 'speed') {
          for (let i = 0; i < 3; i++) {
            const sh = (t * 48 + i * 16) % 24;
            gP[i].setAttribute('stroke', '#e0803c'); gP[i].setAttribute('d', `M${fmt(24 - sh)} ${40 + i * 18} L${fmt(6 - sh * 0.5)} ${40 + i * 18}`); gP[i].setAttribute('opacity', fmt(1 - sh / 26));
          }
        } else if (type === 'code') {
          gP[0].setAttribute('stroke', '#c25e28'); gP[0].setAttribute('d', 'M17 50 L10 57 L17 64');
          gP[1].setAttribute('stroke', '#c25e28'); gP[1].setAttribute('d', 'M103 50 L110 57 L103 64');
          for (let i = 0; i < 2; i++) gP[i].setAttribute('opacity', fmt(0.55 + 0.4 * Math.sin(t * 5 + i * Math.PI)));
        } else if (type === 'read') {
          gP[0].setAttribute('stroke', '#c25e28'); gP[0].setAttribute('d', 'M18 109 L102 109'); gP[0].setAttribute('opacity', '0.52');
        } else if (type === 'gear') {
          const a = t * 1.8;
          gP[0].setAttribute('stroke', '#d26b2a');
          gP[0].setAttribute('d', `M${fmt(94 + Math.cos(a) * 6)} ${fmt(26 + Math.sin(a) * 6)} L${fmt(94 - Math.cos(a) * 6)} ${fmt(26 - Math.sin(a) * 6)} M${fmt(94 - Math.sin(a) * 6)} ${fmt(26 + Math.cos(a) * 6)} L${fmt(94 + Math.sin(a) * 6)} ${fmt(26 - Math.cos(a) * 6)}`);
          gP[0].setAttribute('opacity', '0.82');
        } else if (type === 'stream') {
          for (let i = 0; i < 3; i++) {
            const ph = t * 2.2 - i * 0.35;
            gP[i].setAttribute('stroke', '#e0823f'); gP[i].setAttribute('d', `M${90 + i * 7} ${fmt(22 - Math.sin(ph) * 3)} L${90 + i * 7 + 0.1} ${fmt(22 - Math.sin(ph) * 3)}`);
            gP[i].setAttribute('stroke-width', fmt(4.5 + (0.5 + 0.5 * Math.sin(ph)) * 1.8)); gP[i].setAttribute('opacity', '0.8');
          }
        } else if (type === 'up') {
          for (let i = 0; i < 2; i++) {
            const l = (t * 1.2 + i * 0.5) % 1, y = 22 - l * 14;
            gP[i].setAttribute('stroke', '#c25e28'); gP[i].setAttribute('d', `M49 ${fmt(y + 6)} L60 ${fmt(y)} L71 ${fmt(y + 6)}`); gP[i].setAttribute('opacity', fmt(Math.sin(l * Math.PI) * 0.9));
          }
        } else if (type === 'fail') {
          gP[0].setAttribute('stroke', '#c83c2c'); gP[0].setAttribute('d', 'M88 18 L102 32 M102 18 L88 32'); gP[0].setAttribute('opacity', '0.88');
        }
      }
    }

    const inst = {
      svg,
      canRun: () => !destroyed && !paused && !reduced && !doc.hidden,
      _step(dt) {
        const def = STATE_DEFS[state];
        time += dt; elapsed += dt;
        const tgt = sample(elapsed);
        let bF = 1;
        if (def.blink && !reduced) {
          if (blinkAge < 0 && time >= blinkAt) blinkAge = 0;
          if (blinkAge >= 0) {
            blinkAge += dt;
            if (blinkAge >= 0.16) { blinkAge = -1; blinkAt = time + 2.4 + Math.random() * 3.4; }
            else bF = Math.max(0.08, Math.abs(blinkAge / 0.08 - 1));
          }
        } else blinkAge = -1;
        if (def.gaze && pointer && !reduced) { tgt.yaw += pointer.yaw; tgt.pitch += pointer.pitch; }
        let pSm = 0;
        if (pokeAge >= 0) { pokeAge += dt; if (pokeAge < 0.48) pSm = 1 - pokeAge / 0.48; else pokeAge = -1; }
        if (burstCd > 0) burstCd -= dt;
        if (tgt.burst > 0 && burstCd <= 0 && !reduced) { burst(6); burstCd = 2.0; }
        for (const k of SK) {
          const tv = k === 'yaw' ? sp.yaw.x + wrapA(tgt.yaw - sp.yaw.x) : tgt[k];
          advanceSpring(sp[k], tv, dt, k === 'yaw' || k === 'pitch' ? Math.max(def.w, 18) : def.w, def.z);
        }
        for (const side of ['l', 'r']) {
          for (const k of EK) {
            let tv = tgt[side][k];
            if (k === 'h') tv = Math.max(0.45, tv * bF);
            if (k === 'bend' && pSm > 0) tv += pSm * 4.5;
            if (k === 'h' && pSm > 0) tv = Math.max(2.6, tv * (1 - pSm * 0.45));
            advanceSpring(es[side][k], tv, dt, Math.max(def.w, 20), Math.max(0.72, def.z));
          }
        }
        if (parts.length) {
          const next = [];
          for (const p of parts) {
            p.age += dt;
            if (p.age >= p.ttl) { p.el.remove?.(); continue; }
            p.vy += 68 * dt; p.x += p.vx * dt; p.y += p.vy * dt; next.push(p);
          }
          parts = next;
        }
      },
      _paint() {
        const raw = sample(elapsed);
        const p = reduced ? raw : { l: {}, r: {}, tone: raw.tone, dt: raw.dt, dp: raw.dp };
        if (!reduced) {
          for (const k of SK) p[k] = sp[k].x;
          for (const s of ['l', 'r']) for (const k of EK) p[s][k] = es[s][k].x;
        }
        const def = STATE_DEFS[state], morph = clamp(p.bodyMorph, 0, 1);
        svg.setAttribute('data-state', state);
        svg.setAttribute('data-compact', compact ? '1' : '0');
        svg.setAttribute('aria-label', def.zh);
        const shS = clamp(1 - clamp(-p.y, -10, 26) * 0.022, 0.45, 1.15) * clamp(p.scale, 0.2, 1.2) * (1 - morph * 0.72);
        shadow.setAttribute('rx', fmt(28 * shS)); shadow.setAttribute('ry', fmt(4.6 * shS));
        shadow.setAttribute('opacity', fmt(clamp(0.18 * shS * p.orbOpacity, 0, 0.22)));
        halo.setAttribute('opacity', fmt(clamp(p.glow * (1 - morph * 0.8), 0, 0.85)));
        actor.setAttribute('transform', `translate(${fmt(CX + p.x)} ${fmt(CY + p.y)}) rotate(${fmt(p.rot)}) scale(${fmt(Math.max(0.1, p.scale * p.sx))} ${fmt(Math.max(0.1, p.scale * p.sy))}) translate(${-CX} ${-CY})`);
        actor.setAttribute('opacity', fmt(clamp(p.orbOpacity, 0, 1)));
        actor.setAttribute('visibility', p.orbOpacity <= 0.02 ? 'hidden' : 'visible');
        swGrp.setAttribute('transform', `translate(${fmt(Math.sin(p.yaw) * 6.5)} ${fmt(Math.sin(p.pitch) * 4.5)})`);
        const tMap = { ember: ['#cf341c', 0.22], muted: ['#7a6354', 0.24], bright: ['#ffecbe', 0.14] }[p.tone] || ['#d94826', 0];
        tint.setAttribute('fill', tMap[0]); tint.setAttribute('opacity', fmt(tMap[1]));
        const boost = compact ? 1.18 : 1, gap = p.eyeGap * (compact ? 1.12 : 1);
        paintEye(eL, eShL, projectSphere(p.yaw, p.pitch, p.roll, -gap, -0.02, R * 0.86), p.l, boost);
        paintEye(eR, eShR, projectSphere(p.yaw, p.pitch, p.roll, gap, -0.02, R * 0.86), p.r, boost);
        const bL = projectSphere(p.yaw, p.pitch, p.roll, -gap - 0.16, 0.28, R * 0.86);
        const bR = projectSphere(p.yaw, p.pitch, p.roll, gap + 0.16, 0.28, R * 0.86);
        const bO = clamp(p.blush * 0.42, 0, 0.45);
        blushL.setAttribute('cx', fmt(CX + bL.x)); blushL.setAttribute('cy', fmt(CY + bL.y)); blushL.setAttribute('opacity', fmt(bL.vis ? bO * bL.fade : 0));
        blushR.setAttribute('cx', fmt(CX + bR.x)); blushR.setAttribute('cy', fmt(CY + bR.y)); blushR.setAttribute('opacity', fmt(bR.vis ? bO * bR.fade : 0));
        paintDecor(p.dt, p.dp);
        for (const pt of parts) {
          const lf = 1 - pt.age / pt.ttl;
          pt.el.setAttribute('transform', `translate(${fmt(pt.x)} ${fmt(pt.y)}) scale(${fmt(0.4 + lf * 0.7)})`);
          pt.el.setAttribute('opacity', fmt(clamp(lf, 0, 1)));
        }
      },
      _sync() {
        if (inst.canRun()) { activeSet.add(inst); schedRaf(win); }
        else { activeSet.delete(inst); stopIdleRaf(win); }
      },
      setState(name, sOpts) {
        if (destroyed || !STATE_DEFS[name]) return inst;
        if (state === name && !(sOpts && sOpts.restart)) return inst;
        state = name; elapsed = 0; burstCd = 0;
        if (paused || reduced) {
          const sn = sample(0);
          for (const k of SK) { sp[k].x = sn[k]; sp[k].v = 0; }
          for (const s of ['l', 'r']) for (const k of EK) { es[s][k].x = sn[s][k]; es[s][k].v = 0; }
        }
        inst._paint(); inst._sync();
        return inst;
      },
      poke() {
        if (destroyed || reduced) return inst;
        pokeAge = 0; sp.y.v -= 130; sp.sx.v += 1.9; sp.sy.v -= 1.9;
        burst(5); inst._sync();
        return inst;
      },
      setPointer(yaw, pitch) {
        if (destroyed || reduced) return;
        pointer = { yaw: clamp(yaw, -0.45, 0.45), pitch: clamp(pitch, -0.36, 0.36) };
      },
      clearPointer() { pointer = null; },
      setPaused(v) {
        if (destroyed) return;
        paused = Boolean(v);
        if (paused) pointer = null;
        inst._sync();
      },
      setReducedMotion(v) {
        if (destroyed) return;
        reduced = Boolean(v);
        if (reduced) { pointer = null; clearParts(); }
        inst._paint(); inst._sync();
      },
      step(dt) {
        if (destroyed || !(dt >= 0)) return inst;
        const c = Math.min(dt, 10), n = Math.max(1, Math.ceil(c * 120));
        for (let i = 0; i < n; i++) inst._step(c / n);
        inst._paint();
        return inst;
      },
      snapshot: () => ({ state, size, compact, paused, reduced, particles: parts.length, running: activeSet.has(inst) && sharedRaf !== 0, destroyed, elapsed }),
      destroy() {
        if (destroyed) return;
        destroyed = true; activeSet.delete(inst); stopIdleRaf(win);
        clearParts(); svg.remove?.();
      },
    };

    host.appendChild(svg);
    inst._paint();
    inst._sync();
    return inst;
  }

  const api = { create, STATES, _activeCount: () => activeSet.size };
  G.__agPrismPowerSuiteOrbEngine = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
