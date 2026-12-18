/* =========================================================
   Lesson 05: Vortex panel method (linear-strength vortex panels)
   Chord c = 1, V∞ = 1. Nodes go clockwise: trailing edge -> lower surface -> leading edge
   -> upper surface -> trailing edge. The vortex strength varies linearly on each panel;
   the unknowns are the N+1 node values γ_j (stored as γ/(2πV∞)).
   Equations: no flow through the panel at each of the N control points (panel midpoints),
   plus the Kutta condition γ_1 + γ_(N+1) = 0.
   Influence coefficients CN1, CN2, CT1, CT2 for a linear vortex panel (classic formulation).
   ========================================================= */

(function () {
  const cv = document.getElementById('pm-flow'), pc = document.getElementById('pm-cp');
  if (!cv) return;
  const XMIN = -0.3, XMAX = 1.3;
  let YMIN = -0.42, YMAX = 0.42;
  const st = { m: 0.02, p: 0.4, t: 0.12, alpha: 4 * Math.PI / 180, N: 40, panels: true, particles: true };
  const $ = id => document.getElementById(id);

  // ---------- solver ----------
  function solvePanels(nodes, alpha) {
    const N = nodes.length - 1, X = nodes.map(n => n[0]), Y = nodes.map(n => n[1]);
    const xc = [], yc = [], S = [], th = [];
    for (let i = 0; i < N; i++) {
      xc.push(0.5 * (X[i] + X[i + 1])); yc.push(0.5 * (Y[i] + Y[i + 1]));
      S.push(Math.hypot(X[i + 1] - X[i], Y[i + 1] - Y[i])); th.push(Math.atan2(Y[i + 1] - Y[i], X[i + 1] - X[i]));
    }
    const AN = [], AT = [];
    for (let i = 0; i < N + 1; i++) { AN.push(new Float64Array(N + 1)); AT.push(new Float64Array(N + 1)); }
    for (let i = 0; i < N; i++) {
      const CN1 = new Float64Array(N), CN2 = new Float64Array(N), CT1 = new Float64Array(N), CT2 = new Float64Array(N);
      for (let j = 0; j < N; j++) {
        if (i === j) { CN1[j] = -1; CN2[j] = 1; CT1[j] = Math.PI / 2; CT2[j] = Math.PI / 2; continue; }
        const dx = xc[i] - X[j], dy = yc[i] - Y[j];
        const A = -dx * Math.cos(th[j]) - dy * Math.sin(th[j]), B = dx * dx + dy * dy;
        const C = Math.sin(th[i] - th[j]), D = Math.cos(th[i] - th[j]);
        const E = dx * Math.sin(th[j]) - dy * Math.cos(th[j]);
        const F = Math.log(1 + S[j] * (S[j] + 2 * A) / B), G = Math.atan2(E * S[j], B + A * S[j]);
        const P = dx * Math.sin(th[i] - 2 * th[j]) + dy * Math.cos(th[i] - 2 * th[j]);
        const Q = dx * Math.cos(th[i] - 2 * th[j]) - dy * Math.sin(th[i] - 2 * th[j]);
        CN2[j] = D + 0.5 * Q * F / S[j] - (A * C + D * E) * G / S[j];
        CN1[j] = 0.5 * D * F + C * G - CN2[j];
        CT2[j] = C + 0.5 * P * F / S[j] + (A * D - C * E) * G / S[j];
        CT1[j] = 0.5 * C * F - D * G - CT2[j];
      }
      AN[i][0] = CN1[0]; AN[i][N] = CN2[N - 1]; AT[i][0] = CT1[0]; AT[i][N] = CT2[N - 1];
      for (let j = 1; j < N; j++) { AN[i][j] = CN1[j] + CN2[j - 1]; AT[i][j] = CT1[j] + CT2[j - 1]; }
    }
    AN[N][0] = 1; AN[N][N] = 1;                                   // Kutta condition
    const rhs = new Float64Array(N + 1);
    for (let i = 0; i < N; i++) rhs[i] = Math.sin(th[i] - alpha);
    const g = gauss(AN.map(r => Float64Array.from(r)), rhs);
    // surface speed and pressure
    const V = [], Cp = [];
    for (let i = 0; i < N; i++) {
      let v = Math.cos(th[i] - alpha);
      for (let j = 0; j <= N; j++) v += AT[i][j] * g[j];
      V.push(v); Cp.push(1 - v * v);
    }
    // forces from the pressure: outward normal of a clockwise contour is (-sin θ, cos θ)
    let cx = 0, cy = 0, cm = 0;
    for (let i = 0; i < N; i++) {
      const nx = -Math.sin(th[i]), ny = Math.cos(th[i]), dF = -Cp[i] * S[i];
      cx += dF * nx; cy += dF * ny;
      cm += Cp[i] * S[i] * ((xc[i] - 0.25) * ny - yc[i] * nx);       // nose-up positive about c/4
    }
    const cl = cy * Math.cos(alpha) - cx * Math.sin(alpha);
    // circulation from the vortex strengths; its sign is fixed so that Γ (clockwise) matches c_l = 2Γ
    let G0 = 0; for (let j = 0; j < N; j++) G0 += Math.PI * (g[j] + g[j + 1]) * S[j];
    const sgn = Math.sign(G0) === Math.sign(cl) || Math.abs(cl) < 1e-9 ? 1 : -1;
    return { N, X, Y, xc, yc, S, th, g, V, Cp, cl, cm, Gamma: sgn * G0, sgn };
  }
  function gauss(A, b) {
    const n = b.length;
    for (let k = 0; k < n; k++) {
      let piv = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[piv][k])) piv = i;
      [A[k], A[piv]] = [A[piv], A[k]]; [b[k], b[piv]] = [b[piv], b[k]];
      for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; if (!f) continue; for (let j = k; j < n; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; }
    }
    const x = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x;
  }

  // ---------- flow field: each panel's linear vortex split into point vortices ----------
  let R, nodes, PX = [], PY = [], PG = [];
  function field() {
    PX = []; PY = []; PG = [];
    const q = 4;
    for (let j = 0; j < R.N; j++) for (let k = 0; k < q; k++) {
      const s = (k + 0.5) / q, gam = (1 - s) * R.g[j] + s * R.g[j + 1];
      PX.push(R.X[j] + s * (R.X[j + 1] - R.X[j])); PY.push(R.Y[j] + s * (R.Y[j + 1] - R.Y[j]));
      PG.push(R.sgn * 2 * Math.PI * gam * R.S[j] / q);            // clockwise circulation of this piece
    }
  }
  function vel(x, y) {
    let u = Math.cos(st.alpha), v = Math.sin(st.alpha);
    for (let k = 0; k < PX.length; k++) { const dx = x - PX[k], dy = y - PY[k], r2 = Math.max(dx * dx + dy * dy, 2e-4), g = PG[k] / (2 * Math.PI); u += g * dy / r2; v -= g * dx / r2; }
    return [u, v];
  }
  const psi = (x, y) => { let s = y * Math.cos(st.alpha) - x * Math.sin(st.alpha);
    for (let k = 0; k < PX.length; k++) s += PG[k] / (4 * Math.PI) * Math.log((x - PX[k]) ** 2 + (y - PY[k]) ** 2 + 1e-7); return s; };

  // ---------- canvas ----------
  let W, H, dpr;
  const Xp = x => (x - XMIN) / (XMAX - XMIN) * W, Yp = y => (YMAX - y) / (YMAX - YMIN) * H;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  const layer = document.createElement('canvas');
  function drawLayer() {
    layer.width = cv.width; layer.height = cv.height;
    const ctx = layer.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const nx = 190, ny = 110, GX = [], GY = [], F = new Float64Array(nx * ny), M = new Uint8Array(nx * ny);
    for (let i = 0; i < nx; i++) GX.push(XMIN + (XMAX - XMIN) * i / (nx - 1));
    for (let j = 0; j < ny; j++) GY.push(YMIN + (YMAX - YMIN) * j / (ny - 1));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const k = i * ny + j; M[k] = GX[i] > -0.02 && GX[i] < 1.02 && Math.abs(GY[j]) < 0.2 && AF.inside(nodes, GX[i], GY[j]) ? 1 : 0;
      F[k] = M[k] ? 0 : psi(GX[i], GY[j]);
    }
    const levels = []; for (let l = -0.6; l <= 0.6001; l += 0.04) levels.push(l + 1e-7);
    ctx.strokeStyle = cssVar('--ink-faint'); ctx.lineWidth = 1; ctx.globalAlpha = 0.65;
    AF.contours(ctx, F, nx, ny, GX, GY, levels, Xp, Yp, M); ctx.globalAlpha = 1;
    // airfoil
    ctx.beginPath(); nodes.forEach(([x, y], i) => i ? ctx.lineTo(Xp(x), Yp(y)) : ctx.moveTo(Xp(x), Yp(y))); ctx.closePath();
    ctx.fillStyle = cssVar('--surface'); ctx.fill(); ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1.6; ctx.stroke();
    if (st.panels) {
      ctx.fillStyle = cssVar('--accent-2');
      nodes.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(Xp(x), Yp(y), 2.6, 0, 6.2832); ctx.fill(); });
      ctx.fillStyle = cssVar('--accent');
      for (let i = 0; i < R.N; i++) { ctx.beginPath(); ctx.rect(Xp(R.xc[i]) - 1.6, Yp(R.yc[i]) - 1.6, 3.2, 3.2); ctx.fill(); }
    }
    ctx.save(); ctx.translate(20, H - 26); ctx.rotate(-st.alpha);
    ctx.strokeStyle = ctx.fillStyle = cssVar('--ink-soft'); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(45, 0); ctx.lineTo(37, -4); ctx.lineTo(37, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '13px Inter, system-ui, sans-serif';
    ctx.fillText(`V∞, α = ${(st.alpha * 180 / Math.PI).toFixed(1).replace('-', '−')}°`, 72, H - 22);
  }

  // ---------- particles ----------
  const NP = 220, P = [];
  const spawn = (p, any) => { p.x = any ? XMIN + Math.random() * (XMAX - XMIN) : XMIN; p.y = YMIN + Math.random() * (YMAX - YMIN); p.age = 0; };
  for (let i = 0; i < NP; i++) { const p = {}; spawn(p, true); P.push(p); }
  function step(dt) {
    const h = dt * 0.22;
    for (const p of P) {
      let [u, v] = vel(p.x, p.y); const s = Math.hypot(u, v); if (s > 3) { u *= 3 / s; v *= 3 / s; }
      p.x += u * h; p.y += v * h; p.age++;
      const hit = p.x > -0.01 && p.x < 1.01 && Math.abs(p.y) < 0.2 && AF.inside(nodes, p.x, p.y);
      if (hit || p.x > XMAX || p.y < YMIN || p.y > YMAX || p.age > 1500) spawn(p, false);
    }
  }
  function frame() {
    const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
    if (!st.particles) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = cssVar('--accent');
    for (const p of P) { ctx.beginPath(); ctx.arc(Xp(p.x), Yp(p.y), 1.7, 0, 6.2832); ctx.fill(); }
  }
  let visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) { const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (visible && W) { if (st.particles) step(dt || 0.016); frame(); } requestAnimationFrame(loop); })(performance.now());

  // ---------- Cp plot ----------
  function drawCp() {
    const g = fit(pc, pc.clientWidth > 700 ? 0.3 : 0.55), ctx = pc.getContext('2d');
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0); ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);
    const mn = Math.min(...R.Cp), top = Math.max(-8, Math.floor(Math.min(mn, -1))), bot = 1.2;
    const L = 46, Rm = 14, T = 22, B = 30;
    const px = x => L + x * (g.w - L - Rm), py = c => T + (Math.max(c, top) - top) / (bot - top) * (g.h - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint');
    for (let c = top; c <= 1; c += (bot - top) > 5 ? 2 : 1) { ctx.beginPath(); ctx.moveTo(L, py(c)); ctx.lineTo(g.w - Rm, py(c)); ctx.stroke(); const s = String(c).replace('-', '−'); ctx.fillText(s, L - 8 - ctx.measureText(s).width, py(c) + 4); }
    for (let x = 0; x <= 1.0001; x += 0.25) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), g.h - B); ctx.stroke(); ctx.fillText(x.toFixed(2), px(x) - 12, g.h - B + 15); }
    ctx.fillStyle = cssVar('--ink-soft'); ctx.fillText('Cp (negative up)  vs  x/c', L, 14);
    const half = R.N / 2;
    const curve = (from, to, col, dash, dots) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2; ctx.setLineDash(dash); ctx.beginPath();
      for (let i = from; i < to; i++) { i > from ? ctx.lineTo(px(R.xc[i]), py(R.Cp[i])) : ctx.moveTo(px(R.xc[i]), py(R.Cp[i])); } ctx.stroke(); ctx.setLineDash([]);
      if (dots) for (let i = from; i < to; i++) { ctx.beginPath(); ctx.arc(px(R.xc[i]), py(R.Cp[i]), 2.2, 0, 6.2832); ctx.fill(); } };
    const dots = R.N <= 80;
    curve(half, R.N, cssVar('--accent'), [], dots);       // upper surface
    curve(0, half, cssVar('--accent-2'), [6, 4], dots);   // lower surface
  }

  // ---------- readouts ----------
  const fmt = (v, d = 3) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
  function readouts() {
    const T = AF.thin(st.m, st.p, st.alpha);
    $('pm-cl').textContent = fmt(R.cl);
    $('pm-clt').textContent = fmt(T.cl);
    $('pm-cm').textContent = fmt(R.cm, 4);
    $('pm-cmt').textContent = fmt(T.cmc4, 4);
    $('pm-cpmin').textContent = fmt(Math.min(...R.Cp), 2);
    $('pm-size').textContent = R.N + ' panels · ' + (R.N + 1) + ' unknowns';
    const md = Math.round(st.m * 100), pd = Math.round(st.p * 10), td = Math.round(st.t * 100);
    $('pm-name').textContent = 'NACA ' + md + (md ? pd : 0) + String(td).padStart(2, '0');
  }

  function update() {
    nodes = AF.naca4(st.m, st.p, st.t, st.N / 2);
    R = solvePanels(nodes, st.alpha); field(); drawLayer(); frame(); drawCp(); readouts();
  }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('pm-m', v => st.m = v / 100, v => v + ' %');
  bind('pm-p', v => st.p = v / 10, v => (v * 10) + ' %');
  bind('pm-t', v => st.t = v / 100, v => v + ' %');
  bind('pm-alpha', v => st.alpha = v * Math.PI / 180, v => v.toFixed(1) + '°');
  bind('pm-n', v => st.N = v, v => v + '');
  document.querySelectorAll('[data-naca4]').forEach(b => b.addEventListener('click', () => {
    const [m, p, t] = b.dataset.naca4.split(',').map(Number); st.m = m / 100; st.p = p / 10; st.t = t / 100;
    [['pm-m', m, m + ' %'], ['pm-p', p, (p * 10) + ' %'], ['pm-t', t, t + ' %']].forEach(([id, v, o]) => { $(id).value = v; $(id + '-out').value = o; });
    schedule();
  }));
  $('pm-panels').addEventListener('click', e => { st.panels = !st.panels; e.target.classList.toggle('on', st.panels); schedule(); });
  $('pm-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const asp = cv.clientWidth > 600 ? 0.525 : 0.75; const g = fit(cv, asp); W = g.w; H = g.h; dpr = g.d;
    YMAX = (XMAX - XMIN) * asp / 2; YMIN = -YMAX; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  window.__pm = { solvePanels };
})();
