/* =========================================================
   Lesson 10: Prandtl–Meyer expansion and shock-expansion theory
   ν(M) = √((γ+1)/(γ−1)) atan √((γ−1)(M²−1)/(γ+1)) − atan √(M²−1)
   Corner turning away by θ:  ν(M2) = ν(M1) + θ, isentropic (p0, T0 constant)
   Flat plate at α: upper surface expansion by α, lower surface oblique shock by α
   ========================================================= */

(function () {
  const cv = document.getElementById('pe-flow'), pc = document.getElementById('pe-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id), D = Math.PI / 180;
  const st = { mode: 'corner', M: 2, th: 20 * D, a: 8 * D, g: 1.4, particles: true };

  // ---------- gas dynamics ----------
  const nu = (M, g) => { if (M <= 1) return 0; const k = Math.sqrt((g + 1) / (g - 1)), m = Math.sqrt(M * M - 1); return k * Math.atan(m / k) - Math.atan(m); };
  const nuMax = g => Math.PI / 2 * (Math.sqrt((g + 1) / (g - 1)) - 1);
  function Mof(v, g) {                                            // inverse of ν(M), bisection on log M
    if (v <= 0) return 1; let lo = 0, hi = Math.log(1e4);
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; nu(Math.exp(m), g) < v ? lo = m : hi = m; }
    return Math.exp((lo + hi) / 2);
  }
  const Tr = (M1, M2, g) => (1 + (g - 1) / 2 * M1 * M1) / (1 + (g - 1) / 2 * M2 * M2);      // T2/T1 at the same T0
  const Pr = (M1, M2, g) => Math.pow(Tr(M1, M2, g), g / (g - 1));                             // p2/p1 at the same p0
  const thetaOf = (M, b, g) => { const s = Math.sin(b); return Math.atan(2 / Math.tan(b) * (M * M * s * s - 1) / (M * M * (g + Math.cos(2 * b)) + 2)); };
  function betaMax(M, g) {
    let a = Math.asin(1 / M), c = Math.PI / 2; const r = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 80; i++) { const x1 = c - r * (c - a), x2 = a + r * (c - a); thetaOf(M, x1, g) < thetaOf(M, x2, g) ? a = x1 : c = x2; }
    const b = (a + c) / 2; return { b, th: thetaOf(M, b, g) };
  }
  function betaWeak(M, th, g) { const bm = betaMax(M, g); if (th > bm.th) return null; if (th <= 0) return Math.asin(1 / M);
    let lo = Math.asin(1 / M), hi = bm.b; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; thetaOf(M, m, g) < th ? lo = m : hi = m; } return (lo + hi) / 2; }
  function shock(M, b, th, g) { const Mn = M * Math.sin(b), m2 = Mn * Mn, pr = 1 + 2 * g / (g + 1) * (m2 - 1), rr = (g + 1) * m2 / (2 + (g - 1) * m2);
    const Mn2 = Math.sqrt((1 + (g - 1) / 2 * m2) / (g * m2 - (g - 1) / 2)); return { pr, Tr: pr / rr, M2: Mn2 / Math.sin(b - th) }; }
  const mu = M => Math.asin(1 / M);

  let S;
  function plate(M, a, g) {                                       // shock-expansion theory for a flat plate
    const nm = nuMax(g), v1 = nu(M, g), Mu = v1 + a < nm ? Mof(v1 + a, g) : Infinity;
    const pu = isFinite(Mu) ? Pr(M, Mu, g) : 0, b = betaWeak(M, a, g);
    if (b === null) return { det: true, Mu, pu };
    const sh = shock(M, b, a, g), q = g / 2 * M * M, cn = (sh.pr - pu) / q;
    return { det: false, Mu, pu, bl: b, Ml: sh.M2, pl: sh.pr, cl: cn * Math.cos(a), cd: cn * Math.sin(a), cll: 4 * a / Math.sqrt(M * M - 1), cdl: 4 * a * a / Math.sqrt(M * M - 1) };
  }
  function solve() {
    const g = st.g, M = st.M;
    if (st.mode === 'corner') {
      const v1 = nu(M, g), nm = nuMax(g), th = Math.min(st.th, nm - v1 - 1e-4), M2 = Mof(v1 + th, g);
      S = { v1, v2: v1 + th, nm, th, M2, pr: Pr(M, M2, g), Tr: Tr(M, M2, g), mu1: mu(M), mu2: mu(M2), lim: st.th > nm - v1 };
    } else {
      S = plate(M, st.a, g); S.mu1 = mu(M);
      if (!S.det) { S.bu = betaWeak(S.Mu, st.a, g); S.ml = mu(S.Ml); }   // trailing-edge shock (upper) and fan (lower)
    }
    S.mode = st.mode;
  }

  // ---------- canvas helpers ----------
  let W, H, dpr;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  const hex = c => { c = c.trim(); if (c[0] === '#' && c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
  function label(ctx, txt, x, y, col, align, bold, box) {
    ctx.font = (bold ? '600 ' : '') + (W < 520 ? 11 : 12) + 'px Inter, system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    if (box) { const w = ctx.measureText(txt).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.fillStyle = box; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 4, y - 12, w + 8, 17); ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  function arrow(ctx, x1, y1, x2, y2, hs) {
    const an = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(an - 0.45), y2 - hs * Math.sin(an - 0.45));
    ctx.lineTo(x2 - hs * Math.cos(an + 0.45), y2 - hs * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill();
  }
  // pressure colour: blue for expansion (p < p1), warm for compression (p > p1)
  function pcol(p) {
    const stg = hex(cssVar('--stage'));
    if (p < 1) return mix(stg, hex(cssVar('--accent')), Math.min(0.55, 0.06 + 0.5 * Math.log(1 / Math.max(p, 1e-3)) / Math.log(20)));
    return mix(stg, hex(cssVar('--accent-2')), Math.min(0.6, 0.06 + 0.5 * Math.log(p) / Math.log(10)));
  }

  // ---------- corner: streamlines through the centred fan ----------
  let lines = null;
  function buildCorner() {
    const g = st.g, M1 = st.M, xv = W * (W < 520 ? 0.34 : 0.36), yv = H * 0.46, n = W < 520 ? 8 : 11, dh = (yv - 14) / n;
    const k = (g - 1) / 2, steps = 48, out = [];
    for (let j = 1; j <= n; j++) {
      const h = j * dh, r0 = h / Math.sin(S.mu1), pts = [], push = (X, Y, v) => pts.push({ x: xv + X, y: yv - Y, v });
      push(-xv - 20, h, 1); push(r0 * Math.cos(S.mu1), h, 1);
      for (let i = 1; i <= steps; i++) {
        const d = S.th * i / steps, M = Mof(S.v1 + d, g), T = (1 + k * M1 * M1) / (1 + k * M * M);     // T/T1
        const r = r0 * Math.pow(1 / T, 1 / (g - 1) + 0.5), ph = mu(M) - d;                          // ρa r = const along the ray
        push(r * Math.cos(ph), r * Math.sin(ph), M / M1 * Math.sqrt(T));
      }
      const last = pts[pts.length - 1], L = 2 * W;
      pts.push({ x: last.x + L * Math.cos(S.th), y: last.y + L * Math.sin(S.th), v: last.v });
      let t = 0; pts[0].t = 0;                                                                     // travel time along the line
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; t += Math.hypot(b.x - a.x, b.y - a.y) / ((a.v + b.v) / 2); b.t = t; }
      out.push(pts);
    }
    lines = { xv, yv, out };
  }

  function drawCorner(ctx, time) {
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), stg = cssVar('--stage');
    const small = W < 520, { xv, yv } = lines, g = st.g, R = 3 * W;
    const ray = ph => [xv + R * Math.cos(ph), yv - R * Math.sin(ph)];
    // fan coloured slice by slice, then the uniform region behind it
    const N = 24;
    for (let i = 0; i < N; i++) {
      const d0 = S.th * i / N, d1 = S.th * (i + 1) / N, Mm = Mof(S.v1 + (d0 + d1) / 2, g);
      const p0 = mu(Mof(S.v1 + d0, g)) - d0, p1 = mu(Mof(S.v1 + d1, g)) - d1;
      ctx.beginPath(); ctx.moveTo(xv, yv); ctx.lineTo(...ray(p0)); ctx.lineTo(...ray(p1)); ctx.closePath(); ctx.fillStyle = pcol(Pr(st.M, Mm, g)); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(xv, yv); ctx.lineTo(...ray(S.mu2 - S.th)); ctx.lineTo(...ray(-S.th)); ctx.closePath(); ctx.fillStyle = pcol(S.pr); ctx.fill();
    // streamlines and particles
    ctx.strokeStyle = soft; ctx.globalAlpha = 0.45; ctx.lineWidth = 1;
    lines.out.forEach(pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); });
    ctx.globalAlpha = 1;
    if (st.particles) {
      const u1 = W / 7, gap = 0.11, T = time / 1000; ctx.fillStyle = acc;
      lines.out.forEach(pts => {
        let i = 0;
        for (let tau = (T % gap) - gap; tau < 40; tau += gap) {
          const tt = tau * u1; if (tt < 0) continue;
          while (i < pts.length - 2 && pts[i + 1].t < tt) i++;
          const a = pts[i], b = pts[i + 1], f = Math.min(1, (tt - a.t) / (b.t - a.t || 1)), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
          if (x > W || y > H) break;
          ctx.beginPath(); ctx.arc(x, y, 2.1, 0, 2 * Math.PI); ctx.fill();
        }
      });
    }
    // Mach lines of the fan: a few inside, the first and last bold
    ctx.strokeStyle = acc; for (let i = 0; i <= 6; i++) { const d = S.th * i / 6, ph = mu(Mof(S.v1 + d, g)) - d;
      ctx.lineWidth = i === 0 || i === 6 ? 2.2 : 1; ctx.globalAlpha = i === 0 || i === 6 ? 1 : 0.5; ctx.beginPath(); ctx.moveTo(xv, yv); ctx.lineTo(...ray(ph)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // wall
    const wx = W + 40, wy = yv + (wx - xv) * Math.tan(S.th);
    ctx.beginPath(); ctx.moveTo(-5, yv); ctx.lineTo(xv, yv); ctx.lineTo(wx, wy); ctx.lineTo(wx, H + 5); ctx.lineTo(-5, H + 5); ctx.closePath();
    ctx.fillStyle = cssVar('--surface'); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = faint; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
    for (let x = -H; x < W; x += 12) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + H, 0); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, yv); ctx.lineTo(xv, yv); ctx.lineTo(wx, wy); ctx.stroke();
    // angle θ
    ctx.setLineDash([3, 3]); ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xv, yv); ctx.lineTo(xv + (small ? 80 : 120), yv); ctx.stroke(); ctx.setLineDash([]);
    if (S.th > 0.5 * D) { const r = small ? 50 : 70; ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(xv, yv, r, 0, S.th); ctx.stroke();
      label(ctx, 'θ', xv + (r + 10) * Math.cos(S.th / 2), yv + (r + 10) * Math.sin(S.th / 2) + 4, ink, 'left', true); }
    // labels
    label(ctx, 'M₁ = ' + st.M.toFixed(2), 12, 20, ink, 'left', true, stg);
    const p1 = ray(S.mu1), f1 = (14 - yv) / (p1[1] - yv);
    if (!small) label(ctx, 'leading Mach line, μ₁ = ' + (S.mu1 / D).toFixed(1) + '°', xv + (p1[0] - xv) * f1 - 6, 30, acc, 'right', true, stg);
    if (S.th > 2 * D) { const ph = S.mu2 - S.th, p2 = ray(ph), f2 = (yv * 0.35 - yv) / (p2[1] - yv);
      if (ph > 4 * D) label(ctx, small ? 'trailing line' : 'trailing Mach line, μ₂ − θ = ' + ((S.mu2 - S.th) / D).toFixed(1) + '°', xv + (p2[0] - xv) * f2 + 8, yv * 0.35 + 4, acc, 'left', true, stg); }
    label(ctx, 'M₂ = ' + S.M2.toFixed(2), W - 12, 20, ink, 'right', true, stg);
  }

  // ---------- flat plate ----------
  function drawPlate(ctx) {
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), red = cssVar('--danger'), stg = cssVar('--stage');
    const small = W < 520, a = st.a, c = W * (small ? 0.42 : 0.34), cx = W * 0.47, cy = H * 0.5, R = 3 * W, g = st.g;
    const LE = [cx - c / 2 * Math.cos(a), cy - c / 2 * Math.sin(a)], TE = [cx + c / 2 * Math.cos(a), cy + c / 2 * Math.sin(a)];
    const from = (P, ph) => [P[0] + R * Math.cos(ph), P[1] - R * Math.sin(ph)];
    const poly = (pts, col) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    const lineTo = (P, ph, col, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...P); ctx.lineTo(...from(P, ph)); ctx.stroke(); ctx.setLineDash([]); };
    if (S.det) {
      label(ctx, 'M∞ = ' + st.M.toFixed(2), 12, 20, ink, 'left', true, stg);
      ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...LE); ctx.lineTo(...TE); ctx.stroke();
      label(ctx, 'α above θ_max: the lower-surface shock detaches,', W / 2, H * 0.2, red, 'center', true, stg);
      label(ctx, 'so shock-expansion theory no longer applies', W / 2, H * 0.2 + 18, red, 'center', true, stg);
      return;
    }
    const fanU = d => mu(Mof(S.v1u + d, g)) - d;                    // upper LE fan ray, flow turned by −d
    S.v1u = nu(st.M, g);
    const lowerTE = d => -(a + mu(Mof(nu(S.Ml, g) + d, g)) - d);     // lower TE fan, flow turned back by d
    // regions
    poly([LE, from(LE, fanU(a)), from(TE, S.bu - a), TE], pcol(S.pu));
    poly([LE, from(LE, -S.bl), from(TE, lowerTE(0)), TE], pcol(S.pl));
    for (let i = 0; i < 12; i++) { const d0 = a * i / 12, d1 = a * (i + 1) / 12, Mm = Mof(S.v1u + (d0 + d1) / 2, g);
      poly([LE, from(LE, fanU(d0)), from(LE, fanU(d1))], pcol(Pr(st.M, Mm, g))); }
    // waves
    ctx.globalAlpha = 0.55; for (let i = 1; i < 4; i++) { lineTo(LE, fanU(a * i / 4), acc, 1); lineTo(TE, lowerTE(a * i / 4), acc, 1); } ctx.globalAlpha = 1;
    lineTo(LE, fanU(0), acc, 2); lineTo(LE, fanU(a), acc, 2);
    lineTo(TE, lowerTE(0), acc, 2); lineTo(TE, lowerTE(a), acc, 2);
    lineTo(LE, -S.bl, red, 3); lineTo(TE, S.bu - a, red, 3);
    // free-stream and wake direction (slip line)
    ctx.setLineDash([5, 5]); ctx.strokeStyle = faint; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...TE); ctx.lineTo(W, TE[1]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = ctx.fillStyle = soft; ctx.lineWidth = 1.6; arrow(ctx, 16, cy, 16 + (small ? 34 : 50), cy, 7);
    label(ctx, 'M∞ = ' + st.M.toFixed(2), 12, 20, ink, 'left', true, stg);
    // pressure arrows normal to the plate: suction above, push below
    const nx = Math.sin(a), ny = -Math.cos(a), k = small ? 40 : 60;            // unit normal pointing up from the plate
    const su = Math.min(1, 1 - S.pu), pl = Math.min(2.5, S.pl - 1);
    for (let i = 1; i <= 7; i++) {
      const f = i / 8, px = LE[0] + (TE[0] - LE[0]) * f, py = LE[1] + (TE[1] - LE[1]) * f;
      ctx.strokeStyle = ctx.fillStyle = acc; ctx.lineWidth = 1.5; if (su * k > 4) arrow(ctx, px + nx * 3, py + ny * 3, px + nx * (3 + su * k), py + ny * (3 + su * k), 5);
      ctx.strokeStyle = ctx.fillStyle = cssVar('--accent-2'); if (pl * k / 2.5 > 4) arrow(ctx, px - nx * (3 + pl * k / 2.5), py - ny * (3 + pl * k / 2.5), px - nx * 3, py - ny * 3, 5);
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...LE); ctx.lineTo(...TE); ctx.stroke(); ctx.lineCap = 'butt';
    // labels
    const at = (P, ph, r) => [P[0] + r * Math.cos(ph), P[1] - r * Math.sin(ph)];
    const lab = (P, ph, r, txt, col, al) => { const q = at(P, ph, r); label(ctx, txt, q[0], q[1], col, al, true, stg); };
    lab(LE, fanU(a / 2), small ? 120 : 200, small ? 'expansion' : 'expansion fan', acc, 'left');
    lab(LE, -S.bl, small ? 60 : 95, 'shock', red, 'right');
    lab(TE, S.bu - a, small ? 60 : 90, 'shock', red, 'left');
    lab(TE, lowerTE(a / 2), small ? 62 : 100, small ? 'expansion' : 'expansion fan', acc, 'left');
    label(ctx, 'pᵤ/p∞ = ' + S.pu.toFixed(2) + (small ? '' : ', M = ' + S.Mu.toFixed(2)), cx, cy - (small ? 48 : 70), acc, 'center', true, stg);
    label(ctx, 'pₗ/p∞ = ' + S.pl.toFixed(2) + (small ? '' : ', M = ' + S.Ml.toFixed(2)), cx, cy + (small ? 58 : 82), cssVar('--accent-2'), 'center', true, stg);
    if (!small) label(ctx, 'slip line', W - 12, TE[1] - 6, soft, 'right');
  }

  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    st.mode === 'corner' ? drawCorner(ctx, time) : drawPlate(ctx);
  }

  // ---------- plot ----------
  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.42 : 0.8), PW = gg.w, PH = gg.h;
    const ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), red = cssVar('--danger'), g = st.g;
    const Lm = 46, Rm = 14, T = 26, B = 34;
    let xmax, ymax, xl, yl, xs, ys;
    if (st.mode === 'corner') { xmax = 6; ymax = 100; xl = 'Mach number M'; yl = 'ν(M)'; xs = 1; ys = 20; }
    else { xmax = 25; ymax = Math.max(0.6, Math.ceil(4 * 25 * D / Math.sqrt(st.M * st.M - 1) * 5) / 5); xl = 'angle of attack α'; yl = 'lift coefficient cₗ'; xs = 5; ys = ymax > 1.5 ? 0.5 : 0.2; }
    const x0 = st.mode === 'corner' ? 1 : 0;
    const px = x => Lm + (x - x0) / (xmax - x0) * (PW - Lm - Rm), py = y => PH - B - y / ymax * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let x = x0; x <= xmax + 1e-9; x += xs) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText(st.mode === 'corner' ? x : x + '°', px(x), PH - B + 15); }
    for (let y = 0; y <= ymax + 1e-9; y += ys) { ctx.beginPath(); ctx.moveTo(Lm, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right';
      ctx.fillText(st.mode === 'corner' ? y + '°' : y.toFixed(1), Lm - 6, py(y) + 4); }
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText(yl, 6, 15); ctx.textAlign = 'right'; ctx.fillText(xl, PW - Rm, PH - 4); ctx.textAlign = 'left';
    if (st.mode === 'corner') {
      ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const M = 1 + (xmax - 1) * i / 200; i ? ctx.lineTo(px(M), py(nu(M, g) / D)) : ctx.moveTo(px(M), py(0)); } ctx.stroke();
      const P1 = [px(st.M), py(S.v1 / D)], P2 = [px(Math.min(S.M2, xmax)), py(S.v2 / D)];
      ctx.setLineDash([3, 3]); ctx.strokeStyle = faint; ctx.lineWidth = 1;
      [P1, P2].forEach(P => { ctx.beginPath(); ctx.moveTo(P[0], PH - B); ctx.lineTo(...P); ctx.lineTo(Lm, P[1]); ctx.stroke(); }); ctx.setLineDash([]);
      ctx.strokeStyle = ctx.fillStyle = red; ctx.lineWidth = 1.8; if (P1[1] - P2[1] > 10) arrow(ctx, Lm + 14, P1[1], Lm + 14, P2[1], 6);
      ctx.font = '600 11.5px Inter, system-ui, sans-serif'; ctx.fillText('+θ', Lm + 20, (P1[1] + P2[1]) / 2 + 4);
      [[P1, 'M₁'], [P2, 'M₂']].forEach(([P, t]) => { ctx.fillStyle = red; ctx.beginPath(); ctx.arc(P[0], P[1], 5, 0, 2 * Math.PI); ctx.fill(); ctx.fillText(t, P[0] + 7, P[1] + 14); });
      ctx.fillStyle = soft; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText('ν → ν_max = ' + (S.nm / D).toFixed(1) + '° as M → ∞', PW - Rm - 4, T + 12); ctx.textAlign = 'left';
    } else {
      const am = betaMax(st.M, g).th / D;
      ctx.strokeStyle = soft; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(xmax), py(4 * xmax * D / Math.sqrt(st.M * st.M - 1))); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.beginPath(); let first = true;
      for (let i = 0; i <= 200; i++) { const al = xmax * i / 200; if (al > am - 0.01) break; const r = plate(st.M, al * D, g); if (r.det) break;
        first ? ctx.moveTo(px(al), py(r.cl)) : ctx.lineTo(px(al), py(r.cl)); first = false; } ctx.stroke();
      if (am < xmax) { ctx.strokeStyle = red; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px(am), T); ctx.lineTo(px(am), PH - B); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = red; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('shock detaches', px(am) - 4, T + 12); ctx.textAlign = 'left'; }
      if (!S.det) { ctx.fillStyle = red; ctx.beginPath(); ctx.arc(px(st.a / D), py(S.cl), 5, 0, 2 * Math.PI); ctx.fill(); }
      const lx = Lm + 12; ctx.font = '11.5px Inter, system-ui, sans-serif';
      ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(lx, T + 8); ctx.lineTo(lx + 18, T + 8); ctx.stroke(); ctx.fillStyle = soft; ctx.fillText('shock-expansion (exact)', lx + 24, T + 12);
      ctx.strokeStyle = soft; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(lx, T + 26); ctx.lineTo(lx + 18, T + 26); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillText('linear theory 4α/√(M²−1)', lx + 24, T + 30);
    }
  }

  // ---------- readouts ----------
  const deg = r => (r / D).toFixed(1) + '°';
  const CH0 = {
    corner: [['Downstream Mach <span>M<sub>2</sub></span>', () => S.M2.toFixed(3)], ['Pressure <span>p<sub>2</sub>/p<sub>1</sub></span>', () => S.pr.toFixed(4)],
      ['Temperature <span>T<sub>2</sub>/T<sub>1</sub></span>', () => S.Tr.toFixed(4)], ['<span>ν(M<sub>1</sub>)</span>', () => deg(S.v1)], ['<span>ν(M<sub>2</sub>)</span>', () => deg(S.v2)],
      ['Fan width <span>μ<sub>1</sub> − (μ<sub>2</sub> − θ)</span>', () => deg(S.mu1 - S.mu2 + S.th)], ['Max. turning <span>ν<sub>max</sub> − ν<sub>1</sub></span>', () => deg(S.nm - S.v1)]],
    plate: [['Upper surface <span>M<sub>u</sub></span>', () => S.Mu.toFixed(3)], ['Lower surface <span>M<sub>l</sub></span>', () => S.det ? '—' : S.Ml.toFixed(3)],
      ['Upper <span>p<sub>u</sub>/p<sub>∞</sub></span>', () => S.pu.toFixed(3)], ['Lower <span>p<sub>l</sub>/p<sub>∞</sub></span>', () => S.det ? '—' : S.pl.toFixed(3)],
      ['Lift <span>c<sub>l</sub></span>', () => S.det ? '—' : S.cl.toFixed(4)], ['Wave drag <span>c<sub>d</sub></span>', () => S.det ? '—' : S.cd.toFixed(4)],
      ['Linear theory <span>c<sub>l</sub> / c<sub>d</sub></span>', () => S.det ? '—' : S.cll.toFixed(3) + ' / ' + S.cdl.toFixed(4)]]
  };
  const sp = t => t.replace(/<span>/g, '<span style="text-transform:none">');
  const CH = Object.fromEntries(Object.entries(CH0).map(([k, a]) => [k, a.map(([l, v]) => [sp(l), v])]));
  function readouts() {
    CH[st.mode].forEach(([l, v], i) => { $('pe-l' + i).innerHTML = l; $('pe-v' + i).textContent = v(); });
    $('pe-lim').hidden = !(st.mode === 'corner' && S.lim);
  }

  function update() { solve(); if (st.mode === 'corner') buildCorner(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('pe-m', v => st.M = v, v => v.toFixed(2));
  bind('pe-th', v => st.th = v * D, v => v.toFixed(1) + '°');
  bind('pe-a', v => st.a = v * D, v => v.toFixed(1) + '°');
  function setMode(m) {
    st.mode = m; document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    $('pe-th-box').hidden = m !== 'corner'; $('pe-a-box').hidden = m === 'corner'; $('pe-particles').hidden = m !== 'corner';
    $('pe-cap').innerHTML = m === 'corner'
      ? 'The Prandtl–Meyer function ν(M). Turning the flow by θ moves it up the curve by exactly θ: ν(M<sub>2</sub>) = ν(M<sub>1</sub>) + θ.'
      : 'Lift coefficient of a flat plate. Solid: shock-expansion theory, exact for an inviscid flow while the shock stays attached; dashed: linear (Ackeret) theory. The dot is the current angle of attack.';
    $('pe-legend-c').style.display = m === 'corner' ? '' : 'none'; $('pe-legend-p').style.display = m === 'corner' ? 'none' : '';
    schedule();
  }
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('[data-gamma]').forEach(b => b.addEventListener('click', () => {
    st.g = +b.dataset.gamma; document.querySelectorAll('[data-gamma]').forEach(x => x.classList.toggle('on', x === b)); schedule(); }));
  $('pe-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.5 : 0.85); W = gg.w; H = gg.h; dpr = gg.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize(); setMode('corner');
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) { if (visible && W && S && S.mode === st.mode) draw(t); requestAnimationFrame(loop); })(performance.now());
  window.__pe = { st, get S() { return S; }, nu, Mof, Pr, plate, setMode };
})();
