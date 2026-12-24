// Compact procedural SVG Borealis cream-orb engine (30 states) for Obsidian Prism Power Suite.
// Zero dependencies, zero innerHTML, zero SVG filters, zero external URLs.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : null);
  if (!G) return;

  const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2, C = 60, R = 40;
  const EK = ['w', 'h', 'round', 'bend', 'tl', 'bl', 'sl', 'pi'];
  const SK = ['x', 'y', 'rot', 'sx', 'sy', 'sc', 'mo', 'op', 'yw', 'pt', 'rl', 'gp', 'bh', 'gw'];
  const M = Math, cl = (n, a, b) => (n < a ? a : n > b ? b : n), lr = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };
  const wv = (t, hz) => 0.5 - 0.5 * M.cos(TAU * hz * t), fm = (n) => (Number.isFinite(n) ? n.toFixed(2) : '0');
  const ch = (x) => ({ x, v: 0 }), wr = (a) => { let r = (a + M.PI) % TAU; if (r < 0) r += TAU; return r - M.PI; };
  const S = M.sin, Co = M.cos, Ab = M.abs, Ex = M.exp, Sq = M.sqrt, P = M.pow;

  function stepSp(s, tg, dt, w, z) {
    if (!Number.isFinite(s.x)) s.x = tg;
    if (!Number.isFinite(s.v)) s.v = 0;
    if (!(dt > 0)) return;
    w = M.max(0.5, w || 16); z = M.max(0.1, z || 1);
    const x0 = s.x - tg, v0 = s.v;
    if (Ab(z - 1) < 1e-4) {
      const e = Ex(-w * dt), b = v0 + w * x0;
      s.x = tg + (x0 + b * dt) * e; s.v = (v0 - w * b * dt) * e;
    } else if (z < 1) {
      const wd = w * Sq(1 - z * z), e = Ex(-z * w * dt), co = Co(wd * dt), si = S(wd * dt), c2 = (v0 + z * w * x0) / wd;
      s.x = tg + e * (x0 * co + c2 * si); s.v = e * ((c2 * wd - z * w * x0) * co - (x0 * wd + z * w * c2) * si);
    } else {
      const rt = w * Sq(z * z - 1), r1 = -w * z + rt, r2 = -w * z - rt, c2 = (v0 - r1 * x0) / (r2 - r1), c1 = x0 - c2;
      const e1 = Ex(r1 * dt), e2 = Ex(r2 * dt);
      s.x = tg + c1 * e1 + c2 * e2; s.v = c1 * r1 * e1 + c2 * r2 * e2;
    }
    if (!Number.isFinite(s.x) || !Number.isFinite(s.v)) { s.x = tg; s.v = 0; }
  }

  function proj(yw, pt, rl, az, el, rd) {
    const ca = Co(az), sa = S(az), ce = Co(el), se = S(el), cp = Co(pt), sp = S(pt), cy = Co(yw), sy = S(yw), cr = Co(rl), sr = S(rl);
    const x0 = ce * sa, z0 = ce * ca, y1 = se * cp - z0 * sp, z1 = se * sp + z0 * cp;
    const x2 = x0 * cy + z1 * sy, z2 = -x0 * sy + z1 * cy;
    return { x: (x2 * cr - y1 * sr) * rd, y: (x2 * sr + y1 * cr) * rd, sx: cl(Co(M.asin(cl(Ab(x2), 0, 0.985))), 0.18, 1), sy: cl(Co(M.asin(cl(Ab(y1), 0, 0.96))), 0.28, 1), v: z2 > 0.02, f: ss(0.02, 0.24, z2) };
  }

  function ePath(p) {
    const w = M.max(1.2, p.w || 5.4), h = M.max(0.45, p.h || 9), ex = 2 / cl(p.round || 2.6, 1.4, 5.5);
    const bn = p.bend || 0, tl = cl(p.tl || 0, 0, 0.9), bl = cl(p.bl || 0, 0, 0.9), sl = cl(p.sl || 0, -1.2, 1.2), pi = cl(p.pi || 0, -0.5, 0.75);
    const sy0 = M.max(0.45, h * (1 - 0.86 * cl(tl + bl, 0, 0.92))), cy = h * 0.42 * (tl - bl);
    let d = '';
    for (let i = 0; i < 36; i++) {
      const a = (i * TAU) / 36, c = Co(a), s = S(a), sx = (c < 0 ? -1 : 1) * P(Ab(c), ex), sy = (s < 0 ? -1 : 1) * P(Ab(s), ex);
      let ny = sy * sy0 + cy;
      if (sy < 0 && tl) ny = lr(ny, cy - sy0 * 0.86, tl * 0.35);
      if (sy > 0 && bl) ny = lr(ny, cy + sy0 * 0.86, bl * 0.35);
      const u = cl(sx, -1, 1);
      d += (i ? 'L' : 'M') + fm(sx * w) + ' ' + fm((ny - cy) * (1 - pi * 0.28 * u * u) + cy + sl * sx * M.min(w, 9) * 0.52 + bn * (u * u - 0.45));
    }
    return d + 'Z';
  }

  function star(ro, ri) {
    let d = '';
    for (let i = 0; i < 8; i++) { const a = (i * M.PI) / 4 - M.PI / 2, r = i % 2 ? ri : ro; d += (i ? 'L' : 'M') + fm(Co(a) * r) + ' ' + fm(S(a) * r); }
    return d + 'Z';
  }

  const E = (o) => Object.assign({ w: 5.5, h: 9.6, round: 2.7, bend: 0, tl: 0, bl: 0, sl: 0, pi: 0 }, o || null);
  const Pr = (l, r) => ({ l: E(l), r: E(r ? Object.assign({}, l, r) : l) });
  const Po = (o) => {
    const e = o.e || Pr();
    return { x: o.x || 0, y: o.y || 0, rot: o.rot || 0, sx: o.sx ?? 1, sy: o.sy ?? 1, sc: o.sc ?? 1, mo: o.mo || 0, op: o.op ?? 1, tn: o.tn || 'w', yw: o.yw || 0, pt: o.pt || 0, rl: o.rl || 0, gp: o.gp ?? 0.34, l: e.l, r: e.r, bh: o.bh || 0, dt: o.dt || null, dp: o.dp || 0, gw: o.gw || 0, bu: o.bu || 0 };
  };
  const mo = (dt, dp) => Po({ mo: 1, op: 0, sc: 0.25, dt, dp });

  // 30 scenario-mapped states. All pulses <= 1.5Hz (WCAG 2.3.1 safe).
  const D = {
    idle: [14, 0.92, 1, 1, (t, r) => Po({ y: r ? 0 : S(t * 1.65) * 1.7, sc: r ? 1 : 1 + S(t * 1.65) * 0.014, yw: r ? 0 : S(t * 0.52) * 0.14, pt: r ? 0 : Co(t * 0.37) * 0.08, rl: r ? 0 : S(t * 0.45) * 0.04, e: Pr({ w: 5.6, h: 10.2, round: 2.8 }) })],
    ready: [18, 0.84, 1, 1, (t, r) => Po({ y: r ? -0.8 : -0.8 + S(t * 2.4) * 1.4, sc: r ? 1.03 : 1.03 + S(t * 2.4) * 0.02, tn: 'b', bh: 0.35, gw: 0.18, e: Pr({ w: 5.9, h: 10.8, round: 2.5, bend: 1.2 }) })],
    sleeping: [8, 1, 0, 0, (t, r) => { const b = r ? 0 : S(t * 1.15); return Po({ y: 2.5 + b * 2, sx: 1.03 + b * 0.03, sy: 0.96 - b * 0.03, rot: -5, tn: 'm', pt: 0.16, e: Pr({ w: 6.2, h: 1.15, bend: -2.2, round: 2 }), dt: 'zzz', dp: r ? 0.45 : t }); }],
    waking: [14, 0.78, 0, 0, (t, r) => { const u = r ? 0.55 : t % 2.4, op = ss(0.25, 1.05, u), st = S(cl(u / 1.1, 0, 1) * M.PI); return Po({ y: 2 - st * 4.5, sx: 1 - st * 0.08, sy: 1 + st * 0.11, rot: -4 * (1 - op), pt: lr(0.18, 0, op), e: Pr({ w: lr(6, 5.8, op), h: lr(1.2, 11.2, op), bend: lr(-2, 0.8, op), round: 2.6 }) }); }],
    writing: [20, 0.84, 1, 0, (t, r) => { const s = r ? 0 : S(t * 6); return Po({ x: r ? 0 : S(t * 1.4) * 2.8 + s * 0.7, y: r ? 0 : Co(t * 6) * 1.2, rot: r ? -4 : -6 + s * 4, yw: r ? 0.1 : S(t * 1.4) * 0.26, pt: 0.14, e: Pr({ w: 5.1, h: 7.4, round: 2.4, tl: 0.16 }), dt: 'write', dp: r ? 0.45 : t }); }],
    curious: [18, 0.78, 1, 1, (t, r) => Po({ y: r ? -1 : -1 + S(t * 1.9) * 1.3, rot: 10 + (r ? 0 : S(t * 1.15) * 4), yw: -0.2 + (r ? 0 : S(t * 1.1) * 0.08), pt: -0.14, e: Pr({ w: 6.2, h: 11.4, round: 2.4 }, { w: 4.9, h: 7.4, round: 2.7 }) })],
    playful: [20, 0.68, 0, 1, (t, r) => { const w = r || S(t * 2.2) > -0.25, b = r ? 0 : S(t * 3.6); return Po({ x: r ? 0 : S(t * 1.8) * 2.4, y: -Ab(b) * 2.8, rot: -7 + (r ? 0 : S(t * 1.8) * 5), bh: 0.55, e: Pr({ w: 5.9, h: 10.2, round: 2.5 }, w ? { w: 6.4, h: 2.8, bend: 5.4, round: 2.2 } : null) }); }],
    happy: [16, 0.72, 0, 1, (t, r) => { const s = r ? 0.3 : S(t * 2.8); return Po({ y: r ? -1 : -Ab(s) * 3.2, rot: s * 6, sx: 1 + Ab(s) * 0.03, sy: 1 - Ab(s) * 0.02, bh: 0.65, tn: 'b', e: Pr({ w: 6.4, h: 4.1, bend: 6.2, round: 2.3 }) }); }],
    laughing: [22, 0.6, 0, 0, (t, r) => { const c = r ? 0.4 : S(t * 10.5); return Po({ y: r ? 0 : -1.5 + c * 2.2, rot: r ? -5 : -6 + S(t * 2.6) * 5, sx: 1.04 + c * 0.04, sy: 0.95 - c * 0.04, pt: -0.16, bh: 0.8, e: Pr({ w: 6.8, h: 3.1, bend: 6.6, pi: 0.55, round: 2.1 }) }); }],
    surprised: [28, 0.58, 0, 0, (t, r) => { const j = r ? 0.4 : Ex(-((t % 2.4) * 3.2)); return Po({ y: -4.2 - j * 4.5, sx: 0.94 - j * 0.05, sy: 1.07 + j * 0.06, pt: -0.08, gp: 0.36, e: Pr({ w: 6.2, h: 6.8, round: 1.8 }), dt: 'bang', dp: r ? 0.2 : t }); }],
    excited: [24, 0.56, 0, 1, (t, r) => { const h = r ? 0.5 : Ab(S(t * 5.8)); return Po({ y: -h * 7.5, sx: 1 + (0.5 - h) * 0.09, sy: 1 - (0.5 - h) * 0.09, rot: r ? 4 : S(t * 2.9) * 7, bh: 0.55, tn: 'b', e: Pr({ w: 6.4, h: 10.6, round: 2.3 }), dt: 'sp', dp: r ? 0.4 : t, bu: 1 }); }],
    proud: [14, 0.84, 0, 1, (t, r) => { const c = r ? 0.3 : S(t * 2); return Po({ y: -1.6 - c * 1.4, sc: 1.04 + c * 0.025, rot: r ? 6 : 5 + S(t * 1.1) * 3, pt: -0.2, yw: r ? 0.12 : S(t * 0.9) * 0.14, bh: 0.35, tn: 'b', e: Pr({ w: 6.1, h: 4.5, bend: 5, bl: 0.25, round: 2.4 }) }); }],
    approving: [18, 0.78, 0, 1, (t, r) => { const u = r ? 0.35 : t % 2.1, n = u < 1.1 ? S(u * M.PI * 3.6) * (1 - u / 1.1) : 0; return Po({ y: n * 3.5, pt: n * 0.24, bh: 0.35, e: Pr({ w: 5.8, h: 6.2, bend: 4, round: 2.5 }), dt: 'ok', dp: u }); }],
    drowsy: [8, 0.96, 0, 0, (t, r) => { const n = r ? 0.4 : P(wv(t, 0.32), 2); return Po({ y: 2 + n * 3, rot: -3 - n * 6, pt: 0.08 + n * 0.22, tn: 'm', e: Pr({ w: 5.8, h: lr(6, 2.2, n), tl: lr(0.45, 0.78, n), round: 2.4 }) }); }],
    receiving: [20, 0.62, 1, 0, (t, r) => { const u = r ? 0.5 : t % 2, dr = ss(0, 0.45, u), sq = u > 0.4 && u < 0.95 ? S(((u - 0.4) / 0.55) * M.PI) : 0; return Po({ y: lr(-10, 0, dr) + sq * 3.5, sx: 1 + sq * 0.1, sy: 1 - sq * 0.1, pt: lr(-0.22, 0.05, dr), e: Pr({ w: 5.8, h: 9.2, bend: 1.2, round: 2.6 }), dt: 'dn', dp: u }); }],
    sad: [10, 0.98, 0, 0, (t, r) => Po({ y: 3.4 + (r ? 0 : S(t * 1.25) * 1.3), sc: 0.94, pt: 0.22, tn: 'm', e: Pr({ w: 5.4, h: 7.2, round: 2.5, bend: -3.2, tl: 0.28, sl: -0.42 }, { sl: 0.42 }) })],
    alerting: [22, 0.72, 0, 0, (t, r) => { const p = r ? 0.5 : wv(t, 0.9); return Po({ y: r ? -1 : -p * 2.5, sc: 0.94 + p * 0.05, tn: 'e', gw: 0.22 + p * 0.4, e: Pr({ w: 5.6, h: 10.6, round: 2.1 }), dt: 'alert', dp: r ? 0.35 : t }); }],
    listening: [18, 0.82, 1, 1, (t, r) => { const p = r ? 0.4 : wv(t, 0.72); return Po({ y: r ? -1 : -1.4 - p * 1.8, sc: r ? 1.03 : 1.03 + p * 0.04, pt: 0.08, rl: r ? 0.05 : S(t * 1.3) * 0.08, e: Pr({ w: 6.2, h: 11.4, round: 2.5 }), dt: 'halo', dp: r ? 0.3 : t, gw: 0.25 + p * 0.45 }); }],
    dictating: [18, 0.85, 0, 0, (t, r) => mo('wave', r ? 0.45 : t)],
    sending: [24, 0.65, 0, 0, (t, r) => { const u = r ? 0.45 : t % 1.9; let y = 0, sx = 1, sy = 1; if (u < 0.28) { const k = u / 0.28; y = k * 4.5; sx = 1 + k * 0.09; sy = 1 - k * 0.09; } else if (u < 0.9) { const k = S(((u - 0.28) / 0.62) * M.PI); y = lr(4.5, -11, k); sx = 1 - k * 0.07; sy = 1 + k * 0.09; } return Po({ y, sx, sy, pt: u > 0.25 && u < 0.9 ? -0.32 : 0, e: Pr({ w: 5.4, h: 7.4, bend: 2.2, round: 2.5 }), dt: 'up', dp: u }); }],
    thinking: [13, 0.9, 0, 0, (t, r) => mo('dots', r ? 0.35 : t)],
    searching: [14, 0.92, 0, 0, (t, r) => mo('radar', r ? 0.45 : t)],
    reading: [22, 0.88, 1, 0, (t, r) => { const c = r ? 0.35 : (t * 0.72) % 1, sc = c < 0.82 ? c / 0.82 : 1 - (c - 0.82) / 0.18, yw = lr(-0.34, 0.34, ss(0, 1, sc)); return Po({ y: r ? 0 : S(t * 2.4) * 1.1, yw, pt: lr(-0.14, 0.16, (r ? 1 : M.floor((t * 0.72) % 3)) / 2), rl: r ? 0 : yw * 0.12 - 0.04, gp: 0.32, e: Pr({ w: 5.1, h: 7.4, round: 2.5, tl: 0.2, bl: 0.08 }), dt: 'read', dp: r ? 0.35 : t }); }],
    coding: [24, 0.78, 1, 0, (t, r) => { const tp = r ? 0 : M.max(0, S(t * 9.5) * S(t * 2.3 + 0.6)), gl = r ? 0.5 : S(t * 1.8); return Po({ y: tp * 2.2, sx: 1 + tp * 0.045, sy: 1 - tp * 0.045, yw: gl > 0.3 ? 0.24 : gl < -0.3 ? -0.22 : 0, pt: r ? 0.08 : S(t * 3.1) > 0.45 ? -0.18 : 0.14, e: Pr({ w: 4.9, h: 7.8, round: 2.2, tl: 0.16, sl: 0.08 }, { sl: -0.08 }), dt: 'code', dp: r ? 0.3 : t }); }],
    running: [22, 0.72, 1, 0, (t, r) => { const st = r ? 0.2 : S(t * 7.8); return Po({ x: r ? 0 : S(t * 3.9) * 1.6, y: r ? -1 : -Ab(st) * 3.5, rot: 8 + (r ? 0 : st * 3), sx: 1.05 - Ab(st) * 0.04, sy: 0.96 + Ab(st) * 0.05, yw: 0.28, pt: 0.04, e: Pr({ w: 5.5, h: 8.4, round: 2.4, sl: 0.12 }, { sl: -0.12 }), dt: 'spd', dp: r ? 0.4 : t }); }],
    working: [17, 0.86, 1, 0, (t, r) => Po({ y: r ? 0 : S(t * 3.1) * 1.8, rot: r ? -2 : -3 + S(t * 1.55) * 3, yw: r ? 0.06 : S(t * 1.2) * 0.18, pt: 0.06, e: Pr({ w: 5.4, h: 7.6, round: 2.4, tl: 0.22 }), dt: 'gear', dp: r ? 0.25 : t })],
    streaming: [20, 0.76, 1, 0, (t, r) => { const b = r ? 0.3 : Ab(S(t * 5.2)), sd = r ? 0 : S(t * 2.6); return Po({ y: r ? 0 : -b * 2.6, sx: 1 + (0.5 - b) * 0.05, sy: 1 - (0.5 - b) * 0.05, yw: sd * 0.16, pt: r ? 0 : -0.05 + b * 0.09, rl: sd * 0.08, e: Pr({ w: 5.5, h: r ? 8.6 : 8.2 + S(t * 7.1) * 1.4, bend: 1.8, round: 2.6 }, { h: r ? 9.2 : 8.2 + S(t * 7.1 + 1.2) * 1.4 }), dt: 'str', dp: r ? 0.4 : t, gw: 0.18 + b * 0.16 }); }],
    waiting: [13, 0.92, 0, 0, (t, r) => mo('orb', r ? 0.5 : t * 1.15)],
    finished: [18, 0.62, 0, 0, (t, r) => { const u = r ? 0.35 : t % 2.4, hp = u < 0.7 ? S((u / 0.7) * M.PI) : 0; return Po({ y: -hp * 9, sx: 1 + (hp > 0.2 ? -0.06 : 0.03), sy: 1 + (hp > 0.2 ? 0.08 : -0.02), rot: r ? 3 : S(u * 4) * 5 * (1 - ss(0.9, 1.8, u)), tn: 'b', bh: 0.55, e: Pr({ w: 6.4, h: 4, bend: 6.2, round: 2.3 }), dt: 'sp', dp: u, bu: 1 }); }],
    failed: [22, 0.6, 0, 0, (t, r) => { const u = r ? 0.4 : t % 2.6, sh = u < 0.8 ? S(u * 22) * (1 - u / 0.8) : 0; return Po({ x: sh * 5, y: 2.4 * ss(0.3, 1, u), rot: sh * 6, tn: 'e', pt: 0.18 * ss(0.2, 0.9, u), e: Pr({ w: 5.8, h: 6.4, bend: -2.8, tl: 0.25, sl: -0.35, round: 2.4 }, { sl: 0.35 }), dt: 'fail', dp: u }); }],
  };
  const STATES = Object.freeze(Object.keys(D));
  const act = new Set();
  let uidSeq = 1, rafId = 0, lastT = 0;

  const stopRaf = (win) => { if (act.size || !rafId) return; try { win?.cancelAnimationFrame?.(rafId); } catch {} rafId = 0; lastT = 0; };
  const pump = (win, now) => {
    rafId = 0;
    if (!act.size) { lastT = 0; return; }
    const dt = lastT ? cl((now - lastT) / 1000, 0, 0.05) : 1 / 60; lastT = now;
    for (const ins of Array.from(act)) {
      if (!ins.canRun()) { act.delete(ins); continue; }
      const n = M.max(1, M.ceil(dt * 120));
      for (let i = 0; i < n; i++) ins._step(dt / n);
      ins._paint();
    }
    if (act.size && typeof win?.requestAnimationFrame === 'function') rafId = win.requestAnimationFrame((t) => pump(win, t));
    else lastT = 0;
  };
  const sched = (win) => { if (!rafId && act.size && typeof win?.requestAnimationFrame === 'function') { lastT = 0; rafId = win.requestAnimationFrame((t) => pump(win, t)); } };
  const sa = (el, o) => { if (o) for (const k in o) el.setAttribute(k, String(o[k])); return el; };
  const mk = (doc, tag, o, p) => { const n = sa(doc.createElementNS(NS, tag), o); if (p) p.appendChild(n); return n; };

  function create(host, win, doc, opts) {
    const o = opts || {}, uid = uidSeq++, size = Number.isFinite(o.size) ? M.max(16, o.size) : 48, compact = o.compact ?? size < 48;
    const id = (s) => `ag-ps-orb-${uid}-${s}`;
    let st = D[o.state] ? o.state : 'idle', paused = Boolean(o.paused), red = Boolean(o.reducedMotion), dead = false;
    let time = 0, elap = 0, bAt = 2.6, bAge = -1, pAge = -1, bCd = 0, ptr = null, parts = [];
    const smp = (t) => D[st][4](t, red);
    const sp = {}, es = { l: {}, r: {} }, ini = smp(0);
    for (const k of SK) sp[k] = ch(ini[k]);
    for (const k of EK) { es.l[k] = ch(ini.l[k]); es.r[k] = ch(ini.r[k]); }

    const svg = mk(doc, 'svg', { viewBox: '0 0 120 120', width: size, height: size, class: 'ag-ps-orb-svg', role: 'img', 'aria-hidden': 'true' });
    const df = mk(doc, 'defs', null, svg);
    const gr = (t, a, l) => { const g = mk(doc, t, a, df); l.forEach(([of, co, op]) => mk(doc, 'stop', op == null ? { offset: of, 'stop-color': co } : { offset: of, 'stop-color': co, 'stop-opacity': op }, g)); };
    gr('linearGradient', { id: id('base'), x1: '14%', y1: '6%', x2: '86%', y2: '94%' }, [['0%', '#ef9144'], ['22%', '#ffd996'], ['34%', '#ffefc7'], ['52%', '#c95f22'], ['74%', '#de7930'], ['100%', '#ffb770']]);
    gr('radialGradient', { id: id('swirl'), cx: '26%', cy: '14%', r: '78%' }, [['0%', '#fff5da', '0.92'], ['40%', '#ffd898', '0.52'], ['72%', '#e88b3d', '0.18'], ['100%', '#c76123', '0']]);
    gr('radialGradient', { id: id('spec'), cx: '34%', cy: '22%', r: '46%' }, [['0%', '#ffffff', '0.68'], ['55%', '#fff7e6', '0.16'], ['100%', '#ffffff', '0']]);
    gr('radialGradient', { id: id('rim'), cx: '42%', cy: '36%', r: '62%' }, [['62%', '#a84214', '0'], ['100%', '#9e3c11', '0.44']]);
    gr('radialGradient', { id: id('halo'), cx: '50%', cy: '50%', r: '50%' }, [['0%', '#f29e56', '0.48'], ['100%', '#f29e56', '0']]);
    mk(doc, 'circle', { cx: C, cy: C, r: R - 0.3 }, mk(doc, 'clipPath', { id: id('clip') }, df));

    const shd = mk(doc, 'ellipse', { cx: C, cy: 108, rx: 28, ry: 4.6, fill: '#8b451c', opacity: '0.16' }, svg);
    const hl = mk(doc, 'circle', { cx: C, cy: C, r: 54, fill: `url(#${id('halo')})`, opacity: '0' }, svg);
    const bk = mk(doc, 'g', null, svg), ac = mk(doc, 'g', null, svg);
    mk(doc, 'circle', { cx: C, cy: C, r: R, fill: `url(#${id('base')})` }, ac);
    const swW = mk(doc, 'g', { 'clip-path': `url(#${id('clip')})` }, ac), swG = mk(doc, 'g', null, swW);
    [['M14 42 C34 20 70 12 106 28 C88 38 56 34 18 52 Z', `url(#${id('swirl')})`, '.88'], ['M12 78 C36 62 72 70 108 58 L108 68 C74 82 40 76 14 88 Z', '#ffe6ad', '.38'], ['M24 28 C46 14 78 16 98 30 C76 28 46 34 20 44 Z', '#c95c20', '.24'], ['M18 86 C44 96 76 92 102 72 C88 94 56 106 24 98 Z', '#ffcb86', '.3']].forEach(([d, f, op]) => mk(doc, 'path', { d, fill: f, opacity: op }, swG));
    const tn = mk(doc, 'circle', { cx: C, cy: C, r: R, fill: '#d94826', opacity: '0' }, swW);
    ['rim', 'spec'].forEach((k) => mk(doc, 'circle', { cx: C, cy: C, r: R, fill: `url(#${id(k)})` }, ac));
    mk(doc, 'circle', { cx: C, cy: C, r: R - 0.8, fill: 'none', stroke: '#fff7e8', 'stroke-opacity': '.62', 'stroke-width': '1.4' }, ac);
    const bL = mk(doc, 'ellipse', { rx: 6.2, ry: 3.3, fill: '#e04f32', opacity: '0' }, swW), bR = mk(doc, 'ellipse', { rx: 6.2, ry: 3.3, fill: '#e04f32', opacity: '0' }, swW);
    const ey = mk(doc, 'g', { 'clip-path': `url(#${id('clip')})` }, ac);
    const sL = mk(doc, 'path', { fill: '#7e3315', opacity: '0' }, ey), sR = mk(doc, 'path', { fill: '#7e3315', opacity: '0' }, ey);
    const eL = mk(doc, 'path', { fill: '#fff' }, ey), eR = mk(doc, 'path', { fill: '#fff' }, ey);
    const fr = mk(doc, 'g', null, svg), fx = mk(doc, 'g', { 'aria-hidden': 'true' }, svg);

    const dots = mk(doc, 'g', { visibility: 'hidden' }, fr);
    const dotI = ['#c25e28', '#df7436', '#ef9a56'].map((f, i) => mk(doc, 'circle', { cx: 34 + i * 26, cy: C, r: 10.5, fill: f }, dots));
    const rad = mk(doc, 'g', { visibility: 'hidden' }, fr);
    mk(doc, 'circle', { cx: C, cy: C, r: 42, fill: '#f8e6d2', opacity: '.5' }, rad);
    const rR1 = mk(doc, 'circle', { cx: C, cy: C, r: 42, fill: 'none', stroke: '#c25e28', 'stroke-opacity': '.4', 'stroke-width': '2.8' }, rad);
    mk(doc, 'circle', { cx: C, cy: C, r: 27, fill: 'none', stroke: '#d87a3b', 'stroke-opacity': '.5', 'stroke-width': '2.4' }, rad);
    const rSw = mk(doc, 'path', { d: 'M60 60 L60 18 A42 42 0 0 1 92 33 Z', fill: '#e68c48', opacity: '.5' }, rad);
    const rPg = mk(doc, 'circle', { cx: 74, cy: 42, r: 4.8, fill: '#c25e28' }, rad);
    mk(doc, 'circle', { cx: C, cy: C, r: 8, fill: '#c25e28' }, rad);
    mk(doc, 'circle', { cx: C, cy: C, r: 3.4, fill: '#fff3d6' }, rad);
    const obB = mk(doc, 'g', { visibility: 'hidden' }, bk), obF = mk(doc, 'g', { visibility: 'hidden' }, fr);
    mk(doc, 'ellipse', { cx: C, cy: C, rx: 43, ry: 17, fill: 'none', stroke: '#d98a50', 'stroke-opacity': '.4', 'stroke-width': '2.5', transform: 'rotate(-18 60 60)' }, obB);
    mk(doc, 'circle', { cx: C, cy: C, r: 17, fill: `url(#${id('base')})`, stroke: '#fff3db', 'stroke-width': '1.2' }, obF);
    const mC = ['#c25e28', '#ec9148', '#f5be7a'];
    const mB = mC.map((f) => mk(doc, 'circle', { r: 7.4, fill: f }, obB)), mF = mC.map((f) => mk(doc, 'circle', { r: 7.4, fill: f, stroke: '#fff6e5', 'stroke-width': '1' }, obF));
    const wG = mk(doc, 'g', { visibility: 'hidden' }, fr);
    const wB = [0, 1, 2, 3, 4].map((i) => mk(doc, 'rect', { x: 22 + i * 17.5, y: 40, width: 10.5, height: 40, rx: 5.25, fill: i === 2 ? '#c25e28' : i === 1 || i === 3 ? '#df7a38' : '#ef9d5b' }, wG));
    const pls = mk(doc, 'g', { visibility: 'hidden' }, bk);
    const pR = [46, 52].map((r, i) => mk(doc, 'circle', { cx: C, cy: C, r, fill: 'none', stroke: i ? '#f0a666' : '#df7d3a', 'stroke-width': i ? '2.6' : '3.4', opacity: '0' }, pls));
    const glG = mk(doc, 'g', { visibility: 'hidden' }, fr);
    const gP = [0, 1, 2].map(() => mk(doc, 'path', { fill: 'none', stroke: '#c25e28', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '3.8', opacity: '0' }, glG));
    const gT = [[92, 28, '#c25e28', 20], [103, 18, '#e08444', 14]].map(([x, y, f, fs]) => mk(doc, 'text', { x, y, fill: f, 'font-family': 'system-ui,sans-serif', 'font-weight': '700', 'font-size': fs, 'text-anchor': 'middle', opacity: '0' }, glG));
    const spG = mk(doc, 'g', { visibility: 'hidden' }, fr);
    const spC = [[19, 26], [100, 24], [14, 74], [105, 76]];
    const spI = spC.map((_, i) => mk(doc, 'path', { d: star(i % 2 ? 4.8 : 6, 2), fill: ['#e6883e', '#ffcf7d', '#c25e28', '#ff9e5a'][i], opacity: '0' }, spG));

    const vis = (el, on) => el.setAttribute('visibility', on ? 'visible' : 'hidden');
    const clr = () => { for (const p of parts) p.el.remove?.(); parts.length = 0; };
    const burst = (n) => {
      if (red) return;
      const cnt = M.min(n, 12 - parts.length), cs = ['#f4a259', '#ffce7a', '#c25e28', '#ff8e52'];
      for (let i = 0; i < cnt; i++) {
        const a = (i / M.max(1, cnt)) * TAU + (M.random() - 0.5) * 0.4, spd = 42 + M.random() * 40;
        parts.push({ el: mk(doc, 'path', { d: star(5.2, 1.8), fill: cs[i % 4] }, fx), x: C + Co(a) * 28, y: C + S(a) * 28, vx: Co(a) * spd, vy: S(a) * spd - 20, age: 0, ttl: 0.6 + M.random() * 0.35 });
      }
    };
    const pEye = (el, sh, pr, p, bs) => {
      if (!pr.v) { el.setAttribute('opacity', '0'); sh.setAttribute('opacity', '0'); return; }
      const d = ePath({ w: p.w * bs, h: p.h * bs, round: p.round, bend: p.bend * bs, tl: p.tl, bl: p.bl, sl: p.sl, pi: p.pi }), tx = C + pr.x, ty = C + pr.y;
      sa(el, { d, transform: `translate(${fm(tx)} ${fm(ty)}) scale(${fm(pr.sx)} ${fm(pr.sy)})`, opacity: fm(pr.f) });
      sa(sh, { d, transform: `translate(${fm(tx)} ${fm(ty + (compact ? 2 : 1.55))}) scale(${fm(pr.sx)} ${fm(pr.sy)})`, opacity: fm(pr.f * 0.42) });
    };
    const pDec = (tp, t) => {
      [dots, rad, obB, obF, wG, pls, glG, spG].forEach((n) => vis(n, 0));
      gT.forEach((n) => n.setAttribute('opacity', '0')); gP.forEach((n) => n.setAttribute('opacity', '0'));
      if (!tp) return;
      if (tp === 'dots') { vis(dots, 1); dotI.forEach((el, i) => { const h = S(t * 4.2 - i * 0.72); sa(el, { cy: fm(C - h * 11), r: fm((compact ? 11.4 : 9.6) + h * 1.4), opacity: fm(0.68 + (h + 1) * 0.16) }); }); }
      else if (tp === 'radar') { vis(rad, 1); rSw.setAttribute('transform', `rotate(${fm((t * 145) % 360)} ${C} ${C})`); const pr = (t * 0.75) % 1; sa(rR1, { r: fm(16 + pr * 34), 'stroke-opacity': fm(1 - pr) }); sa(rPg, { cx: fm(C + Co(t * 1.4 + 0.6) * 26), cy: fm(C + S(t * 1.4 + 0.6) * 26) }); }
      else if (tp === 'orb') {
        vis(obB, 1); vis(obF, 1); const tl = -0.314, ct = Co(tl), st0 = S(tl);
        for (let i = 0; i < 3; i++) {
          const a = t * 1.9 + (i * TAU) / 3, ox = Co(a) * 43, oy = S(a) * 17, rx = C + ox * ct - oy * st0, ry = C + ox * st0 + oy * ct, dp = S(a), rr = (compact ? 7.6 : 6.4) + dp * 2.1, f = dp >= 0;
          sa(mF[i], { cx: fm(rx), cy: fm(ry), r: fm(rr), opacity: f ? '1' : '0' }); sa(mB[i], { cx: fm(rx), cy: fm(ry), r: fm(rr), opacity: f ? '0' : '.78' });
        }
      } else if (tp === 'wave') { vis(wG, 1); wB.forEach((b, i) => { const h = 16 + (0.25 + 0.75 * Ab(S(t * 3.8 + i * 0.85))) * (i === 2 ? 58 : i === 1 || i === 3 ? 46 : 30); sa(b, { y: fm(C - h / 2), height: fm(h) }); }); }
      else if (tp === 'halo' || tp === 'alert') { vis(pls, 1); const p1 = (t * (tp === 'alert' ? 0.9 : 0.7)) % 1, p2 = (p1 + 0.5) % 1, co = tp === 'alert' ? '#d94826' : '#df7d3a'; pR.forEach((el, i) => { const q = i ? p2 : p1; sa(el, { stroke: co, r: fm(38 + q * 18), opacity: fm((1 - q) * (i ? 0.5 : 0.72)) }); }); }
      else if (tp === 'sp') { vis(spG, 1); spI.forEach((el, i) => { const tw = 0.25 + 0.75 * Ab(S(t * 3.4 + i * 1.15)); sa(el, { transform: `translate(${spC[i][0]} ${fm(spC[i][1] + S(t * 2 + i) * 3)}) rotate(${fm(t * 35 + i * 40)}) scale(${fm(0.6 + tw * 0.6)})`, opacity: fm(tw) }); }); }
      else if (tp === 'zzz') { vis(glG, 1); const l1 = (t * 0.55) % 1, l2 = (l1 + 0.4) % 1; gT[0].textContent = 'Z'; sa(gT[0], { x: fm(91 + S(t * 1.8) * 3), y: fm(33 - l1 * 13), 'font-size': 20, opacity: fm(S(l1 * M.PI)) }); gT[1].textContent = 'z'; sa(gT[1], { x: fm(101 + Co(t * 2) * 2), y: fm(22 - l2 * 10), opacity: fm(S(l2 * M.PI) * 0.85) }); }
      else if (tp === 'bang') { vis(glG, 1); gT[0].textContent = '!'; sa(gT[0], { x: 96, y: fm(27 + S(t * 4) * 3), 'font-size': 26, opacity: '0.95' }); }
      else {
        vis(glG, 1);
        if (tp === 'spd') for (let i = 0; i < 3; i++) { const sh = (t * 48 + i * 16) % 24; sa(gP[i], { stroke: '#e0803c', d: `M${fm(24 - sh)} ${40 + i * 18} L${fm(6 - sh * 0.5)} ${40 + i * 18}`, opacity: fm(1 - sh / 26) }); }
        else if (tp === 'code') { [['M17 50 L10 57 L17 64', 0], ['M103 50 L110 57 L103 64', M.PI]].forEach(([d, ph], i) => sa(gP[i], { stroke: '#c25e28', d, opacity: fm(0.55 + 0.4 * S(t * 5 + ph)) })); }
        else if (tp === 'read') sa(gP[0], { stroke: '#c25e28', d: 'M18 109 L102 109', opacity: '.52' });
        else if (tp === 'write') sa(gP[0], { stroke: '#c25e28', d: 'M22 108 Q38 102 54 108 T86 108 T102 106', opacity: '.72' });
        else if (tp === 'gear') { const a = t * 1.8, cx = Co(a) * 6, sy = S(a) * 6; sa(gP[0], { stroke: '#d26b2a', d: `M${fm(94 + cx)} ${fm(26 + sy)} L${fm(94 - cx)} ${fm(26 - sy)} M${fm(94 - sy)} ${fm(26 + cx)} L${fm(94 + sy)} ${fm(26 - cx)}`, opacity: '.82' }); }
        else if (tp === 'str') for (let i = 0; i < 3; i++) { const ph = t * 2.2 - i * 0.35, y = fm(22 - S(ph) * 3); sa(gP[i], { stroke: '#e0823f', d: `M${90 + i * 7} ${y} L${90 + i * 7 + 0.1} ${y}`, 'stroke-width': fm(4.5 + (0.5 + 0.5 * S(ph)) * 1.8), opacity: '.8' }); }
        else if (tp === 'up') for (let i = 0; i < 2; i++) { const l = (t * 1.2 + i * 0.5) % 1, y = 22 - l * 14; sa(gP[i], { stroke: '#c25e28', d: `M49 ${fm(y + 6)} L60 ${fm(y)} L71 ${fm(y + 6)}`, opacity: fm(S(l * M.PI) * 0.9) }); }
        else if (tp === 'dn') { const l = (t * 0.9) % 1; sa(gP[0], { stroke: '#c25e28', d: `M48 ${fm(8 + l * 10)} L60 ${fm(16 + l * 10)} L72 ${fm(8 + l * 10)}`, opacity: fm(1 - l) }); }
        else if (tp === 'ok') sa(gP[0], { stroke: '#2a8f63', d: 'M84 25 L92 33 L106 17', opacity: '.92' });
        else if (tp === 'fail') sa(gP[0], { stroke: '#c83c2c', d: 'M88 18 L102 32 M102 18 L88 32', opacity: '.88' });
      }
    };

    const ins = {
      svg,
      canRun: () => !dead && !paused && !red && !doc.hidden,
      _step(dt) {
        const [w, z, blk, gz] = D[st]; time += dt; elap += dt;
        const tg = smp(elap); let bF = 1;
        if (blk && !red) {
          if (bAge < 0 && time >= bAt) bAge = 0;
          if (bAge >= 0) { bAge += dt; if (bAge >= 0.16) { bAge = -1; bAt = time + 2.4 + M.random() * 3.4; } else bF = M.max(0.08, Ab(bAge / 0.08 - 1)); }
        } else bAge = -1;
        if (gz && ptr && !red) { tg.yw += ptr.yw; tg.pt += ptr.pt; }
        let pS = 0; if (pAge >= 0) { pAge += dt; if (pAge < 0.48) pS = 1 - pAge / 0.48; else pAge = -1; }
        if (bCd > 0) bCd -= dt;
        if (tg.bu && bCd <= 0 && !red) { burst(6); bCd = 2; }
        for (const k of SK) stepSp(sp[k], k === 'yw' ? sp.yw.x + wr(tg.yw - sp.yw.x) : tg[k], dt, k === 'yw' || k === 'pt' ? M.max(w, 18) : w, z);
        for (const s of ['l', 'r']) for (const k of EK) {
          let tv = tg[s][k];
          if (k === 'h') tv = M.max(0.45, tv * bF);
          if (k === 'bend' && pS) tv += pS * 4.5;
          if (k === 'h' && pS) tv = M.max(2.6, tv * (1 - pS * 0.45));
          stepSp(es[s][k], tv, dt, M.max(w, 20), M.max(0.72, z));
        }
        if (parts.length) {
          const nx = [];
          for (const p of parts) { p.age += dt; if (p.age >= p.ttl) { p.el.remove?.(); continue; } p.vy += 68 * dt; p.x += p.vx * dt; p.y += p.vy * dt; nx.push(p); }
          parts = nx;
        }
      },
      _paint() {
        const raw = smp(elap), p = red ? raw : { l: {}, r: {}, tn: raw.tn, dt: raw.dt, dp: raw.dp };
        if (!red) { for (const k of SK) p[k] = sp[k].x; for (const s of ['l', 'r']) for (const k of EK) p[s][k] = es[s][k].x; }
        const mp = cl(p.mo, 0, 1), shS = cl(1 - cl(-p.y, -10, 26) * 0.022, 0.45, 1.15) * cl(p.sc, 0.2, 1.2) * (1 - mp * 0.72);
        sa(svg, { 'data-state': st, 'data-compact': compact ? '1' : '0' });
        sa(shd, { rx: fm(28 * shS), ry: fm(4.6 * shS), opacity: fm(cl(0.18 * shS * p.op, 0, 0.22)) });
        hl.setAttribute('opacity', fm(cl(p.gw * (1 - mp * 0.8), 0, 0.85)));
        sa(ac, { transform: `translate(${fm(C + p.x)} ${fm(C + p.y)}) rotate(${fm(p.rot)}) scale(${fm(M.max(0.1, p.sc * p.sx))} ${fm(M.max(0.1, p.sc * p.sy))}) translate(${-C} ${-C})`, opacity: fm(cl(p.op, 0, 1)), visibility: p.op <= 0.02 ? 'hidden' : 'visible' });
        swG.setAttribute('transform', `translate(${fm(S(p.yw) * 6.5)} ${fm(S(p.pt) * 4.5)})`);
        const tC = { e: ['#cf341c', '.22'], m: ['#7a6354', '.24'], b: ['#ffecbe', '.14'] }[p.tn] || ['#d94826', '0'];
        sa(tn, { fill: tC[0], opacity: tC[1] });
        const bs = compact ? 1.18 : 1, gp = p.gp * (compact ? 1.12 : 1);
        pEye(eL, sL, proj(p.yw, p.pt, p.rl, -gp, -0.02, R * 0.86), p.l, bs);
        pEye(eR, sR, proj(p.yw, p.pt, p.rl, gp, -0.02, R * 0.86), p.r, bs);
        const pBL = proj(p.yw, p.pt, p.rl, -gp - 0.16, 0.28, R * 0.86), pBR = proj(p.yw, p.pt, p.rl, gp + 0.16, 0.28, R * 0.86), bO = cl(p.bh * 0.42, 0, 0.45);
        sa(bL, { cx: fm(C + pBL.x), cy: fm(C + pBL.y), opacity: fm(pBL.v ? bO * pBL.f : 0) });
        sa(bR, { cx: fm(C + pBR.x), cy: fm(C + pBR.y), opacity: fm(pBR.v ? bO * pBR.f : 0) });
        pDec(p.dt, p.dp);
        for (const pt of parts) { const lf = 1 - pt.age / pt.ttl; sa(pt.el, { transform: `translate(${fm(pt.x)} ${fm(pt.y)}) scale(${fm(0.4 + lf * 0.7)})`, opacity: fm(cl(lf, 0, 1)) }); }
      },
      _sync() { if (ins.canRun()) { act.add(ins); sched(win); } else { act.delete(ins); stopRaf(win); } },
      setState(n, so) {
        if (dead || !D[n] || (st === n && !(so && so.restart))) return ins;
        st = n; elap = 0; bCd = 0;
        if (paused || red) { const sn = smp(0); for (const k of SK) { sp[k].x = sn[k]; sp[k].v = 0; } for (const s of ['l', 'r']) for (const k of EK) { es[s][k].x = sn[s][k]; es[s][k].v = 0; } }
        ins._paint(); ins._sync(); return ins;
      },
      poke() { if (dead || red) return ins; pAge = 0; sp.y.v -= 130; sp.sx.v += 1.9; sp.sy.v -= 1.9; burst(5); ins._sync(); return ins; },
      setPointer(yw, pt) { if (!dead && !red) ptr = { yw: cl(yw, -0.45, 0.45), pt: cl(pt, -0.36, 0.36) }; },
      clearPointer() { ptr = null; },
      setPaused(v) { if (dead) return; paused = Boolean(v); if (paused) ptr = null; ins._sync(); },
      setReducedMotion(v) { if (dead) return; red = Boolean(v); if (red) { ptr = null; clr(); } ins._paint(); ins._sync(); },
      step(dt) { if (dead || !(dt >= 0)) return ins; const c = M.min(dt, 10), n = M.max(1, M.ceil(c * 120)); for (let i = 0; i < n; i++) ins._step(c / n); ins._paint(); return ins; },
      snapshot: () => ({ state: st, size, compact, paused, reduced: red, particles: parts.length, running: act.has(ins) && rafId !== 0, destroyed: dead, elapsed: elap }),
      destroy() { if (dead) return; dead = true; act.delete(ins); stopRaf(win); clr(); svg.remove?.(); },
    };
    host.appendChild(svg); ins._paint(); ins._sync(); return ins;
  }

  const api = { create, STATES, _activeCount: () => act.size };
  G.__agPrismPowerSuiteOrbEngine = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
