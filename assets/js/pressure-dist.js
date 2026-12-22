/* =========================================================
   Lesson 24: Airfoil pressure distributions
   Geometry: NACA modified 4-digit thickness (leading-edge radius index I, position of
   maximum thickness x_t) + NACA 4-digit camber line; pressures from the linear-vortex
   panel method of lesson 05.
   ========================================================= */

(function () {
  const cv = document.getElementById('pd-flow'), pc = document.getElementById('pd-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id), D = Math.PI / 180, TAU = 2 * Math.PI;
  const st = { t: 0.12, xt: 0.3, I: 6, m: 0.02, p: 0.4, alpha: 3 * D, load: false };
  let ref = null;

  // ---------- geometry ----------
  // modified 4-digit thickness for t = 0.2, scaled by t/0.2; closed trailing edge
  const D1 = [[0.2, 0.200], [0.3, 0.234], [0.4, 0.315], [0.5, 0.465], [0.6, 0.700]];
  function thickness(t, xm, I) {
    let d1 = D1[0][1]; for (let k = 0; k < D1.length - 1; k++) if (xm >= D1[k][0] && xm <= D1[k + 1][0]) { const f = (xm - D1[k][0]) / (D1[k + 1][0] - D1[k][0]); d1 = D1[k][1] + f * (D1[k + 1][1] - D1[k][1]); }
    const s = 1 - xm, d0 = 0;
    // aft: y = d0 + d1 σ + d2 σ² + d3 σ³ (σ = 1 − x) with y(x_m) = 0.1, y'(x_m) = 0
    const A = [[s * s, s * s * s], [2 * s, 3 * s * s]], b = [0.1 - d0 - d1 * s, -d1], det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const d2 = (b[0] * A[1][1] - A[0][1] * b[1]) / det, d3 = (A[0][0] * b[1] - b[0] * A[1][0]) / det;
    const ypp = 2 * d2 + 6 * d3 * s;                               // d²y/dσ² = d²y/dx² at x_m
    // forward: y = a0 √x + a1 x + a2 x² + a3 x³ with y(x_m) = 0.1, y'(x_m) = 0, y''(x_m) = ypp
    const a0 = 0.296904 * I / 6, m = xm, r = Math.sqrt(m);
    const M = [[m, m * m, m * m * m], [1, 2 * m, 3 * m * m], [0, 2, 6 * m]];
    const rhs = [0.1 - a0 * r, -a0 / (2 * r), ypp + a0 / (4 * m * r)];
    const sol = solve3(M, rhs), [a1, a2, a3] = sol, k = t / 0.2;
    return x => k * (x <= xm ? a0 * Math.sqrt(x) + a1 * x + a2 * x * x + a3 * x * x * x
      : d0 + d1 * (1 - x) + d2 * (1 - x) ** 2 + d3 * (1 - x) ** 3);
  }
  function solve3(A, b) { const M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } }
    return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]]; }
  function camber(m, p, x) {
    if (m === 0) return [0, 0];
    return x < p ? [m / (p * p) * (2 * p * x - x * x), 2 * m / (p * p) * (p - x)] : [m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x), 2 * m / ((1 - p) ** 2) * (p - x)];
  }
  function geometry(n) {
    const yt = thickness(st.t, st.xt, st.I), up = [], lo = [];
    for (let i = 0; i <= n; i++) { const x = 0.5 * (1 - Math.cos(Math.PI * i / n)), [z, s] = camber(st.m, st.p, x), y = yt(x), th = Math.atan(s);
      up.push([x - y * Math.sin(th), z + y * Math.cos(th)]); lo.push([x + y * Math.sin(th), z - y * Math.cos(th)]); }
    const nodes = []; for (let i = n; i >= 0; i--) nodes.push(lo[i]); for (let i = 1; i <= n; i++) nodes.push(up[i]);
    nodes[0] = [1, 0]; nodes[nodes.length - 1] = [1, 0];
    return nodes;
  }

  // ---------- panel method (lesson 05) ----------
  function solvePanels(nodes, alpha) {
    const N = nodes.length - 1, X = nodes.map(n => n[0]), Y = nodes.map(n => n[1]);
    const xc = [], yc = [], S = [], th = [];
    for (let i = 0; i < N; i++) { xc.push(0.5 * (X[i] + X[i + 1])); yc.push(0.5 * (Y[i] + Y[i + 1])); S.push(Math.hypot(X[i + 1] - X[i], Y[i + 1] - Y[i])); th.push(Math.atan2(Y[i + 1] - Y[i], X[i + 1] - X[i])); }
    const AN = [], AT = []; for (let i = 0; i < N + 1; i++) { AN.push(new Float64Array(N + 1)); AT.push(new Float64Array(N + 1)); }
    for (let i = 0; i < N; i++) {
      const CN1 = new Float64Array(N), CN2 = new Float64Array(N), CT1 = new Float64Array(N), CT2 = new Float64Array(N);
      for (let j = 0; j < N; j++) {
        if (i === j) { CN1[j] = -1; CN2[j] = 1; CT1[j] = Math.PI / 2; CT2[j] = Math.PI / 2; continue; }
        const dx = xc[i] - X[j], dy = yc[i] - Y[j], A = -dx * Math.cos(th[j]) - dy * Math.sin(th[j]), B = dx * dx + dy * dy;
        const C = Math.sin(th[i] - th[j]), Dd = Math.cos(th[i] - th[j]), E = dx * Math.sin(th[j]) - dy * Math.cos(th[j]);
        const F = Math.log(1 + S[j] * (S[j] + 2 * A) / B), G = Math.atan2(E * S[j], B + A * S[j]);
        const P = dx * Math.sin(th[i] - 2 * th[j]) + dy * Math.cos(th[i] - 2 * th[j]), Q = dx * Math.cos(th[i] - 2 * th[j]) - dy * Math.sin(th[i] - 2 * th[j]);
        CN2[j] = Dd + 0.5 * Q * F / S[j] - (A * C + Dd * E) * G / S[j]; CN1[j] = 0.5 * Dd * F + C * G - CN2[j];
        CT2[j] = C + 0.5 * P * F / S[j] + (A * Dd - C * E) * G / S[j]; CT1[j] = 0.5 * C * F - Dd * G - CT2[j];
      }
      AN[i][0] = CN1[0]; AN[i][N] = CN2[N - 1]; AT[i][0] = CT1[0]; AT[i][N] = CT2[N - 1];
      for (let j = 1; j < N; j++) { AN[i][j] = CN1[j] + CN2[j - 1]; AT[i][j] = CT1[j] + CT2[j - 1]; }
    }
    AN[N][0] = 1; AN[N][N] = 1;
    const rhs = new Float64Array(N + 1); for (let i = 0; i < N; i++) rhs[i] = Math.sin(th[i] - alpha);
    const g = gauss(AN.map(r => Float64Array.from(r)), rhs), Cp = [];
    for (let i = 0; i < N; i++) { let v = Math.cos(th[i] - alpha); for (let j = 0; j <= N; j++) v += AT[i][j] * g[j]; Cp.push(1 - v * v); }
    // forces: lift and moment about the quarter chord (nose-up positive)
    let cx = 0, cy = 0, cm = 0;
    for (let i = 0; i < N; i++) { const nx = -Math.sin(th[i]), ny = Math.cos(th[i]), fx = -Cp[i] * S[i] * nx, fy = -Cp[i] * S[i] * ny; cx += fx; cy += fy; cm += -((xc[i] - 0.25) * fy - yc[i] * fx); }
    return { N, X, Y, xc, yc, S, th, Cp, cl: cy * Math.cos(alpha) - cx * Math.sin(alpha), cm };
  }
  function gauss(A, b) {
    const n = b.length;
    for (let k = 0; k < n; k++) { let piv = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[piv][k])) piv = i;
      [A[k], A[piv]] = [A[piv], A[k]]; [b[k], b[piv]] = [b[piv], b[k]];
      for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; if (!f) continue; for (let j = k; j < n; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; } }
    const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x;
  }

  let S;
  function solve() {
    const R = solvePanels(geometry(80), st.alpha), half = R.N / 2;
    // upper surface: second half of the panels (LE → TE); lower: first half (TE → LE)
    let iu = half; for (let i = half; i < R.N; i++) if (R.Cp[i] < R.Cp[iu]) iu = i;
    let is = 0; for (let i = 0; i < R.N; i++) if (R.Cp[i] > R.Cp[is]) is = i;
    const cpTE = (R.Cp[R.N - 1] + R.Cp[0]) / 2;
    S = Object.assign(R, { iu, is, cpmin: R.Cp[iu], xmin: R.xc[iu], xstag: R.xc[is], stagUp: is >= half, rec: cpTE - R.Cp[iu], xcp: 0.25 - R.cm / Math.max(1e-9, R.cl) });
  }

  // ---------- drawing ----------
  let W, H, dpr;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  function label(ctx, txt, x, y, col, align, bold, box) {
    ctx.font = (bold ? '600 ' : '') + (W < 520 ? 11 : 12) + 'px Inter, system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    if (box) { const w = ctx.measureText(txt).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.fillStyle = box; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 4, y - 12, w + 8, 17); ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  function arrow(ctx, x1, y1, x2, y2, hs) {
    const an = Math.atan2(y2 - y1, x2 - x1); if (Math.hypot(x2 - x1, y2 - y1) < 3) return;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(an - 0.45), y2 - hs * Math.sin(an - 0.45)); ctx.lineTo(x2 - hs * Math.cos(an + 0.45), y2 - hs * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill();
  }

  function draw() {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), red = cssVar('--danger'), stg = cssVar('--stage');
    const small = W < 520, c = W * (small ? 0.72 : 0.6), x0 = (W - c) / 2, y0 = H * 0.55, a = st.alpha;
    const P = (x, y) => { const xr = (x - 0.25) * Math.cos(a) + y * Math.sin(a) + 0.25, yr = -(x - 0.25) * Math.sin(a) + y * Math.cos(a); return [x0 + xr * c, y0 - yr * c]; };
    const rot = (nx, ny) => [nx * Math.cos(a) + ny * Math.sin(a), -nx * Math.sin(a) + ny * Math.cos(a)];
    const cpMax = Math.max(1, ...S.Cp.map(Math.abs)), k = H * 0.3 / cpMax;
    // pressure arrows: suction pointing away from the surface, pressure pointing into it
    ctx.lineWidth = 1.4;
    for (let i = 0; i < S.N; i += 2) {
      if (S.xc[i] > 0.97) continue;                                  // skip the cusp at the trailing edge
      const [nx, ny] = rot(-Math.sin(S.th[i]), Math.cos(S.th[i])), p = P(S.xc[i], S.yc[i]), L = S.Cp[i] * k;
      if (S.Cp[i] < 0) { ctx.strokeStyle = ctx.fillStyle = acc; arrow(ctx, p[0], p[1], p[0] - nx * L, p[1] + ny * L, 5); }
      else { ctx.strokeStyle = ctx.fillStyle = a2; arrow(ctx, p[0] + nx * L, p[1] - ny * L, p[0], p[1], 5); }
    }
    // envelope of the arrow tips
    ctx.globalAlpha = 0.55; ctx.lineWidth = 1.2; [[S.N / 2 + 2, S.N, acc]].forEach(([i0, i1, col]) => { ctx.beginPath(); let f = true;
      for (let i = i0; i < i1; i++) { if (S.xc[i] > 0.97) { f = true; continue; } const [nx, ny] = rot(-Math.sin(S.th[i]), Math.cos(S.th[i])), p = P(S.xc[i], S.yc[i]), L = S.Cp[i] * k, q = [p[0] - nx * L, p[1] + ny * L];
        f ? ctx.moveTo(...q) : ctx.lineTo(...q); f = false; } ctx.strokeStyle = col; ctx.stroke(); }); ctx.globalAlpha = 1;
    // airfoil
    ctx.beginPath(); for (let i = 0; i <= S.N; i++) { const p = P(S.X[i], S.Y[i]); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.closePath();
    ctx.fillStyle = cssVar('--surface'); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    // stagnation point and suction peak
    const ps = P(S.xc[S.is], S.yc[S.is]), pm = P(S.xc[S.iu], S.yc[S.iu]);
    ctx.fillStyle = red; ctx.beginPath(); ctx.arc(ps[0], ps[1], 4.5, 0, TAU); ctx.fill();
    label(ctx, small ? 'stagnation' : 'stagnation point', ps[0] + 6, ps[1] + 30, red, 'left', true, stg);
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(pm[0], pm[1], 4.5, 0, TAU); ctx.fill();
    label(ctx, 'suction peak', pm[0] + 8, Math.max(16, pm[1] - S.cpmin * -k - 10), acc, 'left', true, stg);
    // free stream
    ctx.strokeStyle = ctx.fillStyle = soft; ctx.lineWidth = 1.6; arrow(ctx, 12, H * 0.2, 12 + (small ? 40 : 60), H * 0.2, 7);
    label(ctx, 'V∞', 14, H * 0.2 - 8, soft, 'left', true);
    label(ctx, 'α = ' + (st.alpha / D).toFixed(1) + '°', W - 12, 18, ink, 'right', true, stg);
  }

  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.48 : 0.85), PW = gg.w, PH = gg.h, ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), red = cssVar('--danger'), green = cssVar('--accent-3');
    const L = 46, Rm = 14, T = 24, B = 32;
    const lo = Math.min(S.cpmin, ref ? Math.min(...ref.Cp) : 0, -1), ymin = Math.floor(lo * 2) / 2 - 0.25, ymax = 1.1;
    const px = x => L + x * (PW - L - Rm), py = y => T + (y - ymin) / (ymax - ymin) * (PH - T - B);       // Cp negative up
    // favourable / adverse shading on the upper surface
    ctx.fillStyle = green; ctx.globalAlpha = 0.09; ctx.fillRect(px(0), T, px(S.xmin) - px(0), PH - T - B);
    ctx.fillStyle = red; ctx.globalAlpha = 0.07; ctx.fillRect(px(S.xmin), T, px(1) - px(S.xmin), PH - T - B); ctx.globalAlpha = 1;
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let x = 0; x <= 1.0001; x += 0.2) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText(x.toFixed(1), px(x), PH - B + 15); }
    const yt = (ymax - ymin) > 4 ? 1 : 0.5; for (let y = Math.ceil(ymin / yt) * yt; y <= ymax + 1e-9; y += yt) { ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(y.toFixed(1), L - 6, py(y) + 4); }
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText('Cₚ (negative up)', 6, 14); ctx.textAlign = 'right'; ctx.fillText('x / c', PW - Rm, PH - 4); ctx.textAlign = 'left';
    const curve = (R, upper, col, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let f = true;
      for (let i = 0; i < R.N; i++) { if ((i >= R.N / 2) !== upper) continue; const p = [px(R.xc[i]), py(R.Cp[i])]; f ? ctx.moveTo(...p) : ctx.lineTo(...p); f = false; } ctx.stroke(); ctx.setLineDash([]); };
    if (ref) { curve(ref, true, faint, 1.6, [5, 4]); curve(ref, false, faint, 1.6, [5, 4]); }
    if (st.load) { ctx.fillStyle = acc; ctx.globalAlpha = 0.12; ctx.beginPath(); const h = S.N / 2;
      for (let k = 0; k < h; k++) { const iu = h + k; ctx.lineTo(px(S.xc[iu]), py(S.Cp[iu])); }
      for (let k = h - 1; k >= 0; k--) { const il = h - 1 - k; ctx.lineTo(px(S.xc[il]), py(S.Cp[il])); } ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    curve(S, true, acc, 2.6); curve(S, false, a2, 2.6);
    ctx.strokeStyle = faint; ctx.beginPath(); ctx.moveTo(L, py(0)); ctx.lineTo(PW - Rm, py(0)); ctx.stroke();
    // annotations
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.fillStyle = green; ctx.fillText('favourable', px(0.01), PH - B - 6);
    ctx.fillStyle = red; ctx.textAlign = 'right'; ctx.fillText('adverse (pressure recovery)', px(0.99), PH - B - 6); ctx.textAlign = 'left';
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(px(S.xmin), py(S.cpmin), 4.5, 0, TAU); ctx.fill();
    const lx = PW - Rm - 160, ly = T + 10; ctx.font = '11px Inter, system-ui, sans-serif';
    [[acc, 'upper surface', []], [a2, 'lower surface', []], ...(ref ? [[faint, 'reference', [5, 4]]] : [])].forEach(([c, t, d], k) => { ctx.setLineDash(d); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly + k * 15); ctx.lineTo(lx + 18, ly + k * 15); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = soft; ctx.fillText(t, lx + 24, ly + k * 15 + 4); });
  }

  function readouts() {
    $('pd-cl').textContent = S.cl.toFixed(3);
    $('pd-cm').textContent = S.cm.toFixed(4);
    $('pd-cpmin').textContent = S.cpmin.toFixed(3);
    $('pd-xmin').textContent = S.xmin.toFixed(3);
    $('pd-rec').textContent = S.rec.toFixed(3);
    $('pd-stag').textContent = S.xstag.toFixed(4) + (S.stagUp ? ' (upper)' : ' (lower)');
  }

  function update() { solve(); draw(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('pd-t', v => st.t = v / 100, v => v.toFixed(0) + '%');
  bind('pd-xt', v => st.xt = v / 100, v => v.toFixed(0) + '%');
  bind('pd-i', v => st.I = v, v => v.toFixed(0));
  bind('pd-m', v => st.m = v / 100, v => v.toFixed(1) + '%');
  bind('pd-p', v => st.p = v / 100, v => v.toFixed(0) + '%');
  bind('pd-a', v => st.alpha = v * D, v => v.toFixed(1) + '°');
  const setv = (id, v, out) => { $(id).value = v; $(id + '-out').value = out; };
  document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
    const [t, xt, I, m, p] = b.dataset.preset.split(',').map(Number); Object.assign(st, { t: t / 100, xt: xt / 100, I, m: m / 100, p: p / 100 });
    setv('pd-t', t, t + '%'); setv('pd-xt', xt, xt + '%'); setv('pd-i', I, String(I)); setv('pd-m', m, m.toFixed(1) + '%'); setv('pd-p', p, p + '%'); schedule(); }));
  $('pd-hold').addEventListener('click', () => { ref = JSON.parse(JSON.stringify({ N: S.N, xc: S.xc, Cp: S.Cp })); schedule(); });
  $('pd-clear').addEventListener('click', () => { ref = null; schedule(); });
  $('pd-load').addEventListener('click', e => { st.load = !st.load; e.target.classList.toggle('on', st.load); schedule(); });

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.42 : 0.7); W = gg.w; H = gg.h; dpr = gg.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  window.__pd = { st, get S() { return S; }, thickness, solve, geometry };
})();
