/* =========================================================
   Lesson 04: Thin airfoil theory
   A vortex sheet γ(x) on the camber line of a NACA 4-digit section (chord c = 1, V∞ = 1).
   Fourier solution (AF.thin): c_l = π(2A0 + A1) = 2π(α − α_L0), c_m,c/4 = π/4 (A2 − A1).
   The flow field is drawn from the sheet split into discrete vortices on the camber line:
       ψ = y cos α − x sin α + Σ Γ_k/(2π) ln r_k      (Γ positive clockwise)
   ========================================================= */

(function () {
  const cv = document.getElementById('ta-flow'), pc = document.getElementById('ta-plot');
  if (!cv) return;
  const XMIN = -0.3, XMAX = 1.3, NV = 90;
  let YMIN = -0.42, YMAX = 0.42;
  const st = { m: 0.02, p: 0.4, alpha: 4 * Math.PI / 180, particles: true, sheet: true };
  const $ = id => document.getElementById(id);

  let R, VX = [], VY = [], VG = [];          // thin-airfoil result and discrete vortices
  function solve() {
    R = AF.thin(st.m, st.p, st.alpha);
    VX = []; VY = []; VG = [];
    for (let k = 0; k < NV; k++) {
      const t1 = k / NV * Math.PI, t2 = (k + 1) / NV * Math.PI, tm = (t1 + t2) / 2, x = 0.5 * (1 - Math.cos(tm));
      VX.push(x); VY.push(AF.camber(st.m, st.p, x).z); VG.push(R.strip(t1, t2));
    }
  }
  function vel(x, y) {
    let u = Math.cos(st.alpha), v = Math.sin(st.alpha);
    for (let k = 0; k < NV; k++) {
      const dx = x - VX[k], dy = y - VY[k], r2 = Math.max(dx * dx + dy * dy, 4e-4), g = VG[k] / (2 * Math.PI);
      u += g * dy / r2; v -= g * dx / r2;
    }
    return [u, v];
  }
  const psi = (x, y) => { let s = y * Math.cos(st.alpha) - x * Math.sin(st.alpha);
    for (let k = 0; k < NV; k++) s += VG[k] / (2 * Math.PI) * 0.5 * Math.log((x - VX[k]) ** 2 + (y - VY[k]) ** 2 + 1e-6); return s; };

  // ---------- canvas ----------
  let W, H, dpr;
  const X = x => (x - XMIN) / (XMAX - XMIN) * W, Y = y => (YMAX - y) / (YMAX - YMIN) * H;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  const layer = document.createElement('canvas');

  function drawLayer() {
    layer.width = cv.width; layer.height = cv.height;
    const ctx = layer.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    // streamlines: contours of ψ
    const nx = 200, ny = 110, GX = [], GY = [], F = new Float64Array(nx * ny);
    for (let i = 0; i < nx; i++) GX.push(XMIN + (XMAX - XMIN) * i / (nx - 1));
    for (let j = 0; j < ny; j++) GY.push(YMIN + (YMAX - YMIN) * j / (ny - 1));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) F[i * ny + j] = psi(GX[i], GY[j]);
    const levels = []; for (let l = -0.6; l <= 0.6001; l += 0.04) levels.push(l + 1e-7);
    ctx.strokeStyle = cssVar('--ink-faint'); ctx.lineWidth = 1; ctx.globalAlpha = 0.65;
    AF.contours(ctx, F, nx, ny, GX, GY, levels, X, Y); ctx.globalAlpha = 1;

    // loading ΔCp = 2γ/V∞ drawn as bars normal to the chord
    if (st.sheet) {
      ctx.strokeStyle = cssVar('--accent-2'); ctx.lineWidth = 1.6;
      const sc = 0.045;
      for (let k = 1; k < 40; k++) {
        const th = k / 40 * Math.PI, x = 0.5 * (1 - Math.cos(th)), z = AF.camber(st.m, st.p, x).z, dcp = Math.max(-6, Math.min(6, 2 * R.gamma(th)));
        ctx.beginPath(); ctx.moveTo(X(x), Y(z)); ctx.lineTo(X(x), Y(z + sc * dcp)); ctx.stroke();
      }
    }
    // camber line and chord
    ctx.setLineDash([4, 4]); ctx.strokeStyle = cssVar('--ink-faint'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(0)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const x = i / 100; const z = AF.camber(st.m, st.p, x).z; i ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z)); }
    ctx.stroke();
    // quarter chord and centre of pressure markers
    const mark = (x, col, txt, up) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(x), Y(AF.camber(st.m, st.p, x).z), 4.5, 0, 6.2832); ctx.fill();
      ctx.font = '600 11.5px Inter, system-ui, sans-serif'; ctx.fillText(txt, X(x) - 10, Y(AF.camber(st.m, st.p, x).z) + (up ? -10 : 20)); };
    mark(0.25, cssVar('--accent'), 'c/4', false);
    if (isFinite(R.xcp) && R.xcp > -0.2 && R.xcp < 1.2) mark(Math.min(Math.max(R.xcp, 0), 1), cssVar('--danger'), 'cp', true);
    // free stream arrow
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
      const [u2, v2] = vel(p.x + u * h / 2, p.y + v * h / 2);
      p.x += u2 * h; p.y += v2 * h; p.age++;
      if (p.x > XMAX || p.y < YMIN || p.y > YMAX || p.age > 1500) spawn(p, false);
    }
  }
  function frame() {
    const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
    if (!st.particles) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = cssVar('--accent');
    for (const p of P) { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 1.7, 0, 6.2832); ctx.fill(); }
  }
  let visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) { const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (visible && W) { if (st.particles) step(dt || 0.016); frame(); } requestAnimationFrame(loop); })(performance.now());

  // ---------- plots: loading ΔCp(x/c) and the lift curve ----------
  function drawPlot() {
    const g = fit(pc, pc.clientWidth > 700 ? 0.27 : 0.62), ctx = pc.getContext('2d');
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0); ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);
    const wide = g.w > 700, w1 = wide ? g.w * 0.58 : g.w, h1 = wide ? g.h : g.h * 0.5;
    ctx.font = '11.5px Inter, system-ui, sans-serif';
    // panel 1: ΔCp
    { const L = 46, Rm = 14, T = 22, B = 30, ymax = 4;
      const px = x => L + x * (w1 - L - Rm), py = v => T + (ymax - Math.max(-1, Math.min(ymax, v))) / (ymax + 1) * (h1 - T - B);
      ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint');
      for (let v = -1; v <= ymax; v++) { ctx.beginPath(); ctx.moveTo(L, py(v)); ctx.lineTo(w1 - Rm, py(v)); ctx.stroke(); const s = String(v).replace('-', '−'); ctx.fillText(s, L - 8 - ctx.measureText(s).width, py(v) + 4); }
      for (let x = 0; x <= 1.0001; x += 0.25) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), h1 - B); ctx.stroke(); ctx.fillText(x.toFixed(2), px(x) - 12, h1 - B + 15); }
      ctx.fillStyle = cssVar('--ink-soft'); ctx.fillText('ΔCp = Cp,lower − Cp,upper  vs  x/c', L, 14);
      ctx.strokeStyle = cssVar('--accent-2'); ctx.lineWidth = 2; ctx.beginPath();
      for (let k = 1; k < 200; k++) { const th = k / 200 * Math.PI, x = 0.5 * (1 - Math.cos(th)), v = 2 * R.gamma(th); k > 1 ? ctx.lineTo(px(x), py(v)) : ctx.moveTo(px(x), py(v)); }
      ctx.stroke(); }
    // panel 2: c_l vs α
    { const ox = wide ? w1 : 0, oy = wide ? 0 : h1, w2 = wide ? g.w - w1 : g.w, h2 = wide ? g.h : g.h - h1;
      const L = ox + 44, Rm = 14, T = oy + 22, B = 30, amin = -8, amax = 14, cmin = -0.8, cmax = 2.2;
      const px = a => L + (a - amin) / (amax - amin) * (ox + w2 - Rm - L), py = c => T + (cmax - c) / (cmax - cmin) * (oy + h2 - B - T);
      ctx.lineWidth = 1; ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint');
      for (let a = -5; a <= 10; a += 5) { ctx.beginPath(); ctx.moveTo(px(a), T); ctx.lineTo(px(a), oy + h2 - B); ctx.stroke(); const s = String(a).replace('-', '−'); ctx.fillText(s + '°', px(a) - 8, oy + h2 - B + 15); }
      for (let c = -0.5; c <= 2.01; c += 0.5) { ctx.beginPath(); ctx.moveTo(L, py(c)); ctx.lineTo(ox + w2 - Rm, py(c)); ctx.stroke(); const s = c.toFixed(1).replace('-', '−'); ctx.fillText(s, L - 6 - ctx.measureText(s).width, py(c) + 4); }
      ctx.fillStyle = cssVar('--ink-soft'); ctx.fillText('Lift curve: cₗ vs α', L, oy + 14);
      const a0 = R.aL0 * 180 / Math.PI, clA = a => 2 * Math.PI * (a - a0) * Math.PI / 180;
      ctx.strokeStyle = cssVar('--accent'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(amin), py(clA(amin))); ctx.lineTo(px(amax), py(clA(amax))); ctx.stroke();
      ctx.fillStyle = cssVar('--accent-3'); ctx.beginPath(); ctx.arc(px(a0), py(0), 4, 0, 6.2832); ctx.fill();
      ctx.fillText('zero lift', px(a0) - 20, py(0) + 16);
      ctx.fillStyle = cssVar('--danger'); ctx.beginPath(); ctx.arc(px(st.alpha * 180 / Math.PI), py(R.cl), 5, 0, 6.2832); ctx.fill(); }
  }

  // ---------- readouts ----------
  const fmt = (v, d = 3) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
  function readouts() {
    $('ta-cl').textContent = fmt(R.cl);
    $('ta-al0').textContent = fmt(R.aL0 * 180 / Math.PI, 2) + '°';
    $('ta-cm').textContent = fmt(R.cmc4, 4);
    $('ta-xcp').textContent = isFinite(R.xcp) && Math.abs(R.cl) > 0.02 ? fmt(R.xcp, 3) : '—';
    $('ta-a').textContent = `${fmt(R.A[0], 4)} · ${fmt(R.A[1], 4)} · ${fmt(R.A[2], 4)}`;
    const mp = +(st.m * 100).toFixed(1);
    $('ta-name').textContent = st.m === 0 ? 'Flat plate' : Number.isInteger(mp) ? 'NACA ' + mp + Math.round(st.p * 10) + 'xx' : mp + ' % at ' + Math.round(st.p * 100) + ' %';
  }

  function update() { solve(); drawLayer(); frame(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, fmtOut) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = fmtOut(+e.target.value); schedule(); });
  bind('ta-m', v => st.m = v / 100, v => v.toFixed(1) + ' %');
  bind('ta-p', v => st.p = v / 10, v => (v * 10).toFixed(0) + ' %');
  bind('ta-alpha', v => st.alpha = v * Math.PI / 180, v => v.toFixed(1) + '°');
  document.querySelectorAll('[data-naca]').forEach(b => b.addEventListener('click', () => {
    const [m, p] = b.dataset.naca.split(',').map(Number); st.m = m / 100; st.p = p / 10;
    $('ta-m').value = m; $('ta-p').value = p; $('ta-m-out').value = m.toFixed(1) + ' %'; $('ta-p-out').value = (p * 10) + ' %'; schedule();
  }));
  $('ta-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });
  $('ta-sheet').addEventListener('click', e => { st.sheet = !st.sheet; e.target.classList.toggle('on', st.sheet); schedule(); });

  function resize() { const asp = cv.clientWidth > 600 ? 0.525 : 0.75; const g = fit(cv, asp); W = g.w; H = g.h; dpr = g.d;
    YMAX = (XMAX - XMIN) * asp / 2; YMIN = -YMAX; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
})();
