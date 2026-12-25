// Licy Model Motion 236df37 (MIT). See THIRD_PARTY_NOTICES.md.
globalThis.__agPrismBorealisPaint = function createPaint(reduced) {
  const random = (i, k = 1) => {
    let x = Math.sin(i * 76.823 + k * 31.367) * 43758.5453;
    return x - Math.floor(x);
  };
  function rounded(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }

  function logo(it, x, y, size, alpha, angle = 0) {
    if (alpha < 0.03) return;
    const c = it.c,
      mark = it.sprite;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(angle);
    if (mark) {
      c.drawImage(mark, -size / 2, -size / 2, size, size);
    } else {
      c.strokeStyle = "#ac8534";
      c.lineWidth = 1;
      c.beginPath();
      c.arc(0, 0, size * 0.37, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, size * 0.13, 0, Math.PI * 2);
      c.fillStyle = "#ac8534";
      c.fill();
    }
    c.restore();
  }
  // The moving monochrome starfield follows the reference's horizontal motion principle;
  // rendering, geometry and density here are original. Other providers use independent shapes.
  function drawGPT(it, t, e, dark) {
    const { c, w, h, kind } = it,
      pad = 15,
      a = pad,
      b = w - pad,
      span = Math.max(1, b - a),
      tip = a + span * e;

    const fract = (x) => x - Math.floor(x);

    // Approved GPT 02: preserve the gallery's mist structure, density and movement.
    const rnd = (i, k = 1) =>
      fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
    const hh = (h * 26) / 32,
      y = (h - hh) / 2,
      mid = h / 2,
      edge = Math.min(w - 2, tip + 10);
    const delta = Math.max(0, Math.min(0.25, t - (it.gptMistClock ?? t)));
    it.gptMistClock = t;
    it.gptMistPhase = (it.gptMistPhase || 0) + delta * (0.3 + e * 1.3);
    const phase = it.gptMistPhase;
    rounded(c, 1, y, w - 2, hh, hh / 2);
    c.fillStyle = dark ? "#33353b" : "#ece9e5";
    c.fill();
    if (span * e > 1) {
      c.save();
      rounded(c, 1, y, edge, hh, Math.min(hh / 2, edge / 2));
      c.clip();
      const fill = c.createLinearGradient(1, 0, 1 + tip, h);
      fill.addColorStop(0, dark ? "#303239" : "#c8cacf");
      fill.addColorStop(0.52, dark ? "#5d606a" : "#92959b");
      fill.addColorStop(1, dark ? "#888a94" : "#85888e");
      c.fillStyle = fill;
      c.fillRect(0, y, tip + 12, hh);
      for (let j = 0; j < 4; j++) {
        const gx = fract(j * 0.25 + phase * 0.18) * tip,
          rg = c.createRadialGradient(
            gx,
            mid,
            0,
            gx,
            mid,
            Math.max(18, tip * 0.26),
          );
        rg.addColorStop(0, "#ffffff39");
        rg.addColorStop(1, "#ffffff00");
        c.fillStyle = rg;
        c.fillRect(0, y, tip + 12, hh);
      }
      for (let i = 0; i < 28; i++) {
        const v = Math.min(1, Math.max(0, e * 28 - i + 0.6)),
          u = fract(i * 0.618 - phase * (0.3 + rnd(i, 4) * 0.08)),
          x = 4 + u * (tip - 3),
          py = (h * (8 + rnd(i, 6) * 16)) / 32,
          f = Math.min(1, u * 16, (1 - u) * 16);
        if (i % 2 === 0) {
          logo(
            it,
            x,
            py,
            3.6 + rnd(i, 1) * 1.6,
            v * f * (0.72 + rnd(i, 2) * 0.28),
          );
        } else {
          c.globalAlpha = v * f * 0.65;
          c.beginPath();
          c.arc(x, py, 0.55 + rnd(i, 8) * 0.7, 0, Math.PI * 2);
          c.fillStyle = dark ? "#fff" : "#18191d";
          c.fill();
          c.globalAlpha = 1;
        }
      }
      c.restore();
      c.globalAlpha = 1;
    }
  }
  function draw(it, t, dark) {
    const { c, w, h, d, kind } = it;
    if (!w || !h) return;
    const target = it.chosen;
    const renderNow = performance.now();
    if (it.family === "Gemini") {
      const dt = Math.max(
        0,
        Math.min(0.05, (renderNow - (it.lastRenderNow ?? renderNow)) / 1000),
      );
      it.lastRenderNow = renderNow;
      it.visual = reduced.matches
        ? target
        : it.visual + (target - it.visual) * (1 - Math.exp(-dt / 0.07));
    } else
      it.visual = reduced.matches
        ? target
        : it.visual + (target - it.visual) * 0.21;
    if (Math.abs(target - it.visual) < 0.001) it.visual = target;
    const energy = it.visual,
      L = 30 + (w - 30) * energy,
      speed = 0.34 + energy * 1.36;
    if (it.family === "Gemini") {
      const elapsed = Math.max(
        0,
        Math.min(0.25, t - (it.lastGeminiClock ?? t)),
      );
      it.lastGeminiClock = t;
      it.geminiFlow = (it.geminiFlow || 0) + elapsed * speed;
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    it.e.style.setProperty("--pos", energy * 100 + "%");
    if (kind === "claude-ember") {
      const a = 15,
        tip = a + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.claudeClock ?? t)));
      it.claudeClock = t;
      it.claudePhase = (it.claudePhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.claudePhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#372b27" : "#efe5dc";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, hh);
        g.addColorStop(0, dark ? "#664038" : "#fff0dc");
        g.addColorStop(0.45, dark ? "#865545" : "#f8d1aa");
        g.addColorStop(1, dark ? "#a7543b" : "#e8a28c");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.14) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * 0.24),
            );
          rg.addColorStop(0, ["#fff6ddaa", "#ffb17e77", "#ffedd1aa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.88;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 30; i++) {
          const vis = Math.min(1, Math.max(0, energy * 30 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.32 + rnd(i, 4) * 0.035)),
            x = 4 + u * (active - 7),
            y =
              (h * (7 + rnd(i, 6) * 18 + Math.sin(phase * 1.2 + i) * 1.1)) / 32,
            f = Math.min(1, u * 18, (1 - u) * 18);
          if (i % 5 !== 0)
            logo(
              it,
              x,
              y,
              3.2 + rnd(i, 1) * 2.3,
              vis *
                f *
                (0.48 + 0.52 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))),
            );
          else {
            c.globalAlpha = vis * f;
            c.beginPath();
            c.arc(x, y, 0.7, 0, Math.PI * 2);
            c.fillStyle = "#d9775790";
            c.fill();
            c.globalAlpha = 1;
          }
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "deep-shoal") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.deepClock ?? t)));
      it.deepClock = t;
      it.deepPhase = (it.deepPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.deepPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#242a42" : "#e9edf8";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, hh);
        g.addColorStop(0, dark ? "#233e68" : "#e0f4ff");
        g.addColorStop(0.46, dark ? "#304ba1" : "#b7d6ff");
        g.addColorStop(1, dark ? "#434883" : "#aebaff");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.17) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * 0.24),
            );
          rg.addColorStop(0, ["#efffffaa", "#c4d2ff99", "#dfeeffaa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.8;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 32; i++) {
          const v = Math.min(1, Math.max(0, energy * 32 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.33 + rnd(i, 4) * 0.05)),
            x = 4 + u * (active - 7),
            y = (h * (7 + rnd(i, 6) * 18 + Math.sin(phase + i) * 1.2)) / 32,
            f = Math.min(1, u * 18, (1 - u) * 18);
          logo(
            it,
            x,
            y,
            3.4 + rnd(i, 1) * 2.7,
            v * f * (0.52 + 0.48 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))),
          );
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "other-random") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.otherClock ?? t)));
      it.otherClock = t;
      it.otherPhase = (it.otherPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.otherPhase,
        style = it.otherStyle ?? 0;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#393832" : "#ebe8e2";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const colors =
          style === 0
            ? dark
              ? ["#785f38", "#8a6b38", "#6d5737"]
              : ["#fff1d6", "#ead6aa", "#dcc18a"]
            : style === 1
              ? dark
                ? ["#405e54", "#557b66", "#486653"]
                : ["#e6f2eb", "#b5d2bf", "#a2c2a8"]
              : dark
                ? ["#696b77", "#827b80", "#77747c"]
                : ["#f7f5f2", "#ded8dd", "#d6dce4"];
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, colors[0]);
        g.addColorStop(0.5, colors[1]);
        g.addColorStop(1, colors[2]);
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        const accents = dark
          ? ["#fff1ce", "#e8fff2", "#fffaf4"]
          : ["#a77e3c", "#487a5e", "#85818e"];
        const n = style === 1 ? 4 : 3;
        for (let k = 0; k < n; k++) {
          let u = fract(phase * (style === 2 ? 0.12 : 0.16) + k / n),
            x = u * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * (style === 1 ? 0.18 : 0.24)),
            );
          rg.addColorStop(0, ["#fffae5b5", "#effff6aa", "#ffffffc0"][style]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = Math.sin(Math.PI * u) ** (style === 0 ? 1 : 2);
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        function spark(x, y, r, a) {
          if (a < 0.02) return;
          c.save();
          c.globalAlpha = a;
          c.fillStyle = accents[style];
          c.beginPath();
          c.moveTo(x, y - r);
          c.quadraticCurveTo(x + r * 0.23, y - r * 0.23, x + r, y);
          c.quadraticCurveTo(x + r * 0.23, y + r * 0.23, x, y + r);
          c.quadraticCurveTo(x - r * 0.23, y + r * 0.23, x - r, y);
          c.quadraticCurveTo(x - r * 0.23, y - r * 0.23, x, y - r);
          c.fill();
          c.restore();
        }
        const count = style === 0 ? 35 : 38;
        for (let i = 0; i < count; i++) {
          const vis = Math.min(1, Math.max(0, energy * count - i + 0.6));
          let x, y, f, r, a;
          if (style === 0) {
            const u = fract(i * 0.61803399 - phase * (0.28 + rnd(i, 4) * 0.05));
            x = 4 + u * (active - 8);
            y = (h * (7 + rnd(i, 6) * 18)) / 32;
            f = Math.min(1, u * 18, (1 - u) * 18);
            r = 1.3 + rnd(i, 1) * 1.3;
            a =
              vis *
              f *
              (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4)));
          } else if (style === 1) {
            x = 5 + fract(i * 0.61803399) * (active - 10);
            y = (h * (7 + rnd(i, 8) * 18)) / 32;
            const pulse =
              (0.5 + 0.5 * Math.cos(phase * 2.7 - x * 0.039 + i * 0.08)) ** 1.6;
            r = 1.3 + rnd(i, 4) * 0.8 + pulse * 0.35;
            a = vis * (0.22 + 0.73 * pulse);
          } else {
            const u = fract(rnd(i, 2) + phase * (0.25 + rnd(i, 9) * 0.23));
            f = Math.sin(Math.PI * u) ** 2;
            x = 5 + fract(i * 0.61803399) * (active - 10) + (u - 0.5) * 6;
            y = (h * (7 + rnd(i, 6) * 18)) / 32;
            r = 1.4 + rnd(i, 1) * 1.05 + f * 0.45;
            a = vis * f;
          }
          spark(x, y, r, a);
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "grok-eclipse") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.grokClock ?? t)));
      it.grokClock = t;
      it.grokPhase = (it.grokPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.grokPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#383a41" : "#e4e3e3";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#222630");
        g.addColorStop(0.5, "#343b46");
        g.addColorStop(1, "#101419");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const u = fract(phase * 0.13 + k / 3),
            x = u * active,
            fade = Math.sin(Math.PI * u),
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(25, active * 0.14),
            );
          rg.addColorStop(0, "#edf1ff92");
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = fade * 0.8;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          const shadow = c.createRadialGradient(x, mid, 0, x, mid, 11);
          shadow.addColorStop(0, "#101318ed");
          shadow.addColorStop(0.53, "#171c24b8");
          shadow.addColorStop(1, "#10131800");
          c.globalAlpha = fade;
          c.fillStyle = shadow;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        const source = it.sprite;
        if (source && !it.whiteGrok) {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 64;
          const cx = cv.getContext("2d");
          cx.drawImage(source, 0, 0, 64, 64);
          cx.globalCompositeOperation = "source-in";
          cx.fillStyle = "#fff";
          cx.fillRect(0, 0, 64, 64);
          it.whiteGrok = cv;
        }
        if (it.whiteGrok)
          for (let i = 0; i < 40; i++) {
            const vis = Math.min(1, Math.max(0, energy * 40 - i + 0.6)),
              u = fract(i * 0.61803399 - phase * (0.26 + rnd(i, 4) * 0.065)),
              f = Math.min(1, u * 17, (1 - u) * 17),
              x = 4 + u * (active - 8),
              y = (h * (7 + rnd(i, 6) * 18)) / 32,
              size = 3.3 + rnd(i, 7) * 1.9;
            c.globalAlpha =
              vis *
              f *
              (0.36 + 0.64 * (0.5 + 0.5 * Math.sin(phase * 2.2 + i * 2.4)));
            c.drawImage(it.whiteGrok, x - size / 2, y - size / 2, size, size);
          }
        c.globalAlpha = 1;
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "minimax-ruby") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.miniClock ?? t)));
      it.miniClock = t;
      it.miniPhase = (it.miniPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.miniPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#432d32" : "#f0e4e5";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#8c3445");
        g.addColorStop(0.5, "#6e253c");
        g.addColorStop(1, "#461e2b");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 4; k++) {
          let u = fract(phase * 0.13 + k / 4),
            x = u * active,
            y = mid + (Math.sin(k) * 5 * h) / 32,
            rg = c.createRadialGradient(
              x,
              y,
              0,
              x,
              y,
              Math.max(22, active * 0.18),
            );
          rg.addColorStop(0, "#ed7f7070");
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.85;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 40; i++) {
          let vis = Math.min(1, Math.max(0, energy * 40 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.28 + rnd(i, 4) * 0.06)),
            x = 4 + u * (active - 8),
            y = (h * (7 + rnd(i, 6) * 18)) / 32,
            f = Math.min(1, u * 17, (1 - u) * 17),
            pulse = 0.5 + 0.5 * Math.sin(phase * 1.8 + i * 2.4);
          logo(it, x, y, 3.4 + rnd(i, 7) * 2.2, vis * f * (0.4 + 0.6 * pulse));
          if (i % 5 === 0) {
            c.fillStyle = "rgba(255,205,178," + vis * f * pulse * 0.8 + ")";
            c.beginPath();
            c.arc(x + 1, y, 0.54 + pulse * 0.44, 0, Math.PI * 2);
            c.fill();
          }
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "glm-obsidian") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.glmClock ?? t)));
      it.glmClock = t;
      it.glmPhase = (it.glmPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.glmPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#37383c" : "#e4e4e4";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#5d5f64");
        g.addColorStop(0.45, "#36373b");
        g.addColorStop(1, "#202124");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(phase * 0.14 + k / 3) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(24, active * 0.23),
            );
          rg.addColorStop(0, "#ffffff31");
          rg.addColorStop(1, "#ffffff00");
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
        }
        const source = it.sprite;
        if (source && !it.whiteGLM) {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 64;
          const cx = cv.getContext("2d");
          cx.drawImage(source, 0, 0, 64, 64);
          cx.globalCompositeOperation = "source-in";
          cx.fillStyle = "#fff";
          cx.fillRect(0, 0, 64, 64);
          it.whiteGLM = cv;
        }
        if (it.whiteGLM)
          for (let i = 0; i < 34; i++) {
            const vis = Math.min(1, Math.max(0, energy * 34 - i + 0.7)),
              u = fract(i * 0.61803399 - phase * (0.23 + rnd(i, 7) * 0.055)),
              f = Math.min(1, u * 16, (1 - u) * 16),
              x = 4 + u * (active - 8),
              y = (h * (7 + rnd(i, 6) * 18)) / 32,
              size = 3.3 + rnd(i, 4) * 2.2;
            c.globalAlpha =
              vis *
              f *
              (0.26 + 0.7 * (0.5 + 0.5 * Math.sin(phase * 1.8 + i * 2.4)));
            c.drawImage(it.whiteGLM, x - size / 2, y - size / 2, size, size);
          }
        c.globalAlpha = 1;
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "qwen-cloud") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.qwenClock ?? t)));
      it.qwenClock = t;
      it.qwenPhase = (it.qwenPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.qwenPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#302a42" : "#eae7f4";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, dark ? "#343769" : "#dce8ff");
        g.addColorStop(0.42, dark ? "#544391" : "#c9ccff");
        g.addColorStop(1, dark ? "#6b478a" : "#dfbcf7");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.16) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * 0.24),
            );
          rg.addColorStop(0, ["#f4f9ffbb", "#c6b3ff88", "#ffdefaaa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.88;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 30; i++) {
          const vis = Math.min(1, Math.max(0, energy * 30 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.31 + rnd(i, 4) * 0.05)),
            x = 4 + u * (active - 7),
            y = (h * (7 + rnd(i, 6) * 18 + Math.sin(phase + i) * 1.3)) / 32,
            f = Math.min(1, u * 18, (1 - u) * 18);
          logo(
            it,
            x,
            y,
            3.5 + rnd(i, 1) * 2.3,
            vis * f * (0.5 + 0.5 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))),
          );
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "gpt-vortex") {
      drawGPT(it, t, energy, dark);
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    c.save();
    rounded(c, 0, 0, L, h, h / 2);
    c.clip();
    const pale = (hex, amount = 0.73) => {
      const num = parseInt(hex.slice(1), 16);
      const channels = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map(
        (x) => Math.round(x + (255 - x) * amount),
      );
      return "rgb(" + channels.join(",") + ")";
    };
    const g = c.createLinearGradient(0, 0, L, h),
      strength = 0.8 - energy * 0.1;
    if (it.family === "Gemini") {
      const spectrum = ["#3186FF", "#08B962", "#FABC12", "#F94543"],
        shade = it.sampleShade?.(renderNow) || [0, 0.015, 0.03, 0];
      spectrum.forEach((col, i) =>
        g.addColorStop(i / 3, pale(col, strength + shade[i])),
      );
    }

    c.fillStyle = g;
    c.globalAlpha = 1;
    c.fillRect(0, 0, L, h);
    // Animated large-scale energy field; scale/speed tied to effort.
    if (energy > 0.01) {
      for (let k = 0; k < 3; k++) {
        const phaseTime = it.geminiFlow || 0;
        const x =
            (0.2 + k * 0.3 + Math.sin(phaseTime * 0.62 + k * 2.1) * 0.16) * L,
          y = (0.35 + Math.cos(t * 0.9 + k) * 0.27) * h;
        const rg = c.createRadialGradient(
          x,
          y,
          1,
          x,
          y,
          Math.max(h * 1.4, L * 0.32),
        );
        rg.addColorStop(0, ["#a7ecff", "#ffc2ec", "#ffdfac"][k] + "49");
        rg.addColorStop(1, "#fff0");
        c.globalAlpha = 0.6 + energy * 0.25;
        c.fillStyle = rg;
        c.fillRect(0, 0, L, h);
      }
      for (let i = 0; i < 22; i++) {
        const continuous = it.geminiFlow || 0;
        const phase =
          (i * 0.61803398875 +
            1 -
            ((continuous * (0.17 + random(i, 2) * 0.045)) % 1)) %
          1;
        const x = 6 + phase * Math.max(1, L - 12),
          y = 7 + random(i, 8) * (h - 14) + Math.sin(continuous + i) * 1.7,
          a =
            (0.52 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.27))) *
            (0.8 + energy * 0.2);
        const size = 4.8 + random(i, 4) * 1.8 + energy * 0.4;
        const visibility =
          Math.min(1, Math.max(0, energy * 22 - i + 0.5)) *
          Math.min(1, phase * 14, (1 - phase) * 14);
        logo(it, x, y, size, a * visibility);
      }
    }
    if (it.burst > 0.025) {
      const x = L - h / 2,
        r = (1 - it.burst) * 25 + 3;
      c.globalAlpha = it.burst * 0.65;
      c.strokeStyle = "#fff";
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(x, h / 2, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    c.globalAlpha = 1;
    it.last = t;
    it.burst *= 0.91;
  }
  return draw;
};
