/* =========================================================
   Lesson 13: The boundary layer idea
   Flow over a flat plate (zero pressure gradient), dimensional.

   Laminar part: Blasius solution, computed here once:
       f''' + (1/2) f f'' = 0,  f(0) = f'(0) = 0,  f'(inf) = 1
       eta = y sqrt(U / (nu x)),   u/U = f'(eta)
       v = (1/2) sqrt(nu U / x) (eta f' - f)
       delta_99 / x = eta_99 / sqrt(Re_x)   (eta_99 ~ 4.91)
       delta*   / x = 1.7208 / sqrt(Re_x)
   Turbulent part (White, 1/7 power law, turbulent from the leading edge):
       delta / x = 0.16 / Re_x^(1/7),   u/U = (y/delta)^(1/7),   delta* = delta/8
   Transition: blended between Re_x = 5e5 and 1e6 (indicative only).
   ========================================================= */

(function () {
  const cv = document.getElementById('bl-flow'), pc = document.getElementById('bl-prof');
  if (!cv) return;

  // ---------- Blasius solution (RK4, shooting value f''(0) = 0.332057) ----------
  const DETA = 0.01, NETA = 1200;                  // eta from 0 to 12
  const F = new Float64Array(NETA + 1), FP = new Float64Array(NETA + 1);
  (function blasius() {
    let y = [0, 0, 0.332057];
    const rhs = s => [s[1], s[2], -0.5 * s[0] * s[2]];
    F[0] = 0; FP[0] = 0;
    for (let i = 1; i <= NETA; i++) {
      const k1 = rhs(y), k2 = rhs(y.map((v, j) => v + DETA / 2 * k1[j]));
      const k3 = rhs(y.map((v, j) => v + DETA / 2 * k2[j])), k4 = rhs(y.map((v, j) => v + DETA * k3[j]));
      y = y.map((v, j) => v + DETA / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      F[i] = y[0]; FP[i] = y[1];
    }
  })();
  let ETA99 = 0;
  for (let i = 1; i <= NETA; i++) if (FP[i] >= 0.99) { ETA99 = (i - 1 + (0.99 - FP[i - 1]) / (FP[i] - FP[i - 1])) * DETA; break; }
  let DSTAR = 0;                                    // integral of (1 - f') d eta
  for (let i = 0; i < NETA; i++) DSTAR += DETA * (2 - FP[i] - FP[i + 1]) / 2;
  function blas(eta) {                              // returns [f, f']
    if (eta >= 12) return [F[NETA] + (eta - 12), 1];
    const i = Math.floor(eta / DETA), t = eta / DETA - i;
    return [F[i] + t * (F[i + 1] - F[i]), FP[i] + t * (FP[i + 1] - FP[i])];
  }

  // ---------- fluids at 20 °C, 1 atm (kinematic viscosity nu = mu / rho) ----------
  const FLUIDS = {
    air:      { name: 'Air',          nu: 1.50e-5 },
    water:    { name: 'Water',        nu: 1.00e-6 },
    oil:      { name: 'SAE 30 oil',   nu: 3.25e-4 },
    glycerin: { name: 'Glycerin',     nu: 1.18e-3 },
  };
  const ReT1 = 5e5, ReT2 = 1e6;                     // transition blend range

  // ---------- state ----------
  const st = { fluid: 'air', U: 10, L: 1, probe: 0.6, magnify: true, particles: true };
  const nu = () => FLUIDS[st.fluid].nu;

  // boundary-layer quantities at a distance x from the leading edge
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function wTurb(x) { const Re = st.U * x / nu(); return smooth(Math.log(Re / ReT1) / Math.log(ReT2 / ReT1)); }
  function deltaLam(x) { return x > 0 ? ETA99 * x / Math.sqrt(st.U * x / nu()) : 0; }
  function deltaTurb(x) { return x > 0 ? 0.16 * x / Math.pow(st.U * x / nu(), 1 / 7) : 0; }
  function delta(x) { const w = wTurb(x); return (1 - w) * deltaLam(x) + w * deltaTurb(x); }
  function deltaStar(x) {
    if (x <= 0) return 0;
    const w = wTurb(x);
    return (1 - w) * DSTAR * x / Math.sqrt(st.U * x / nu()) + w * deltaTurb(x) / 8;
  }
  // velocity (u, v) in m/s at (x, y)
  function vel(x, y) {
    if (x <= 0 || y < 0) return [st.U, 0];
    const w = wTurb(x);
    // laminar (Blasius)
    const e = y * Math.sqrt(st.U / (nu() * x));     // similarity variable eta
    const [f, fp] = blas(e);
    const uL = st.U * fp, vL = 0.5 * Math.sqrt(nu() * st.U / x) * (e * fp - f);
    if (w === 0) return [uL, vL];
    // turbulent (1/7 power law), v from continuity
    const dT = deltaTurb(x), r = Math.min(y / dT, 1);
    const dprime = (6 / 7) * dT / x;                // d(delta)/dx for delta ~ x^(6/7)
    const uT = st.U * Math.pow(r, 1 / 7), vT = st.U * dprime * Math.pow(r, 8 / 7) / 8;
    return [(1 - w) * uL + w * uT, (1 - w) * vL + w * vT];
  }

  // ---------- canvas geometry ----------
  let W, H, dpr, sx, sy, N, x0px, y0px;
  function fit(c, aspect) {
    const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px';
    return { w, h, d };
  }
  const niceNum = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  function scales() {
    // x from -0.12 L to 1.12 L ; plate surface 30 px above the bottom
    sx = W / (1.24 * st.L); x0px = 0.12 * st.L * sx; y0px = H - 30;
    let dmax = 0; for (let i = 1; i <= 50; i++) dmax = Math.max(dmax, delta(st.L * i / 50));
    const sTrue = sx;                                // pixels per metre, true scale
    const sMag = 0.62 * (H - 50) / Math.max(dmax, 1e-12);
    N = st.magnify ? Math.max(1, niceNum(sMag / sTrue)) : 1;
    if (st.magnify && sMag / sTrue < 1.5) N = 1;
    sy = sTrue * N;
  }
  const X = x => x0px + x * sx, Y = y => y0px - y * sy;
  const xw = px => (px - x0px) / sx, yw = py => (y0px - py) / sy;

  const layer = document.createElement('canvas');
  const fmtLen = m => m >= 1 ? m.toPrecision(3) + ' m' : m >= 1e-3 ? (m * 1e3).toPrecision(3) + ' mm' : (m * 1e6).toPrecision(3) + ' µm';
  const fmtSci = v => { if (v >= 1e4 || v < 1) { const e = Math.floor(Math.log10(v)); return (v / Math.pow(10, e)).toFixed(2) + ' × 10' + sup(e); } return v.toPrecision(3); };
  const sup = n => String(n).split('').map(c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]).join('');

  function drawLayer() {
    layer.width = cv.width; layer.height = cv.height;
    const ctx = layer.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const xs = []; for (let i = 0; i <= 300; i++) xs.push(st.L * i / 300);

    // boundary-layer region (where viscosity matters)
    ctx.beginPath(); ctx.moveTo(X(0), Y(0));
    xs.forEach(x => ctx.lineTo(X(x), Math.max(Y(delta(x)), 4)));
    ctx.lineTo(X(st.L), Y(0)); ctx.closePath();
    ctx.fillStyle = cssVar('--accent-2'); ctx.globalAlpha = 0.13; ctx.fill(); ctx.globalAlpha = 1;

    // transition band
    const xT1 = ReT1 * nu() / st.U, xT2 = ReT2 * nu() / st.U;
    if (xT1 < st.L) {
      ctx.fillStyle = cssVar('--ink-faint'); ctx.globalAlpha = 0.12;
      ctx.fillRect(X(xT1), 6, X(Math.min(xT2, st.L)) - X(xT1), Y(0) - 6); ctx.globalAlpha = 1;
      ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.fillText('transition', X(xT1) + 4, 20);
      ctx.fillText('laminar', Math.max(X(0) + 4, X(xT1 / 2) - 22), 20);
      if (xT2 < st.L) ctx.fillText('turbulent', X((xT2 + st.L) / 2) - 26, 20);
    } else {
      ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.fillText('laminar along the whole plate', X(st.L * 0.02), 20);
    }

    // edge delta(x) and displacement thickness delta*(x)
    const line = (fn, col, dash, lw) => { ctx.beginPath(); xs.forEach((x, i) => { const p = [X(x), Y(fn(x))]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); });
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); };
    line(delta, cssVar('--accent-2'), [], 2);
    line(deltaStar, cssVar('--accent'), [6, 4], 1.6);

    // velocity profiles at three stations
    [0.2, 0.5, 0.85].forEach(fr => {
      const x = st.L * fr, d = delta(x), ytop = Math.min(1.6 * d, yw(34));
      const sc = 0.12 * st.L * sx / st.U;            // px per (m/s)
      ctx.strokeStyle = cssVar('--ink-soft'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(ytop)); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const y = ytop * i / 60, u = vel(x, y)[0]; i ? ctx.lineTo(X(x) + u * sc, Y(y)) : ctx.moveTo(X(x) + u * sc, Y(y)); }
      ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = cssVar('--ink-faint');
      for (let i = 1; i <= 8; i++) {
        const y = ytop * i / 8.5, u = vel(x, y)[0], xe = X(x) + u * sc;
        ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(xe, Y(y)); ctx.stroke();
        if (u * sc > 6) { ctx.beginPath(); ctx.moveTo(xe, Y(y)); ctx.lineTo(xe - 4, Y(y) - 2.5); ctx.lineTo(xe - 4, Y(y) + 2.5); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); }
      }
    });

    // probe line
    const xp = st.L * st.probe;
    ctx.strokeStyle = cssVar('--accent-3'); ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(X(xp), Y(0)); ctx.lineTo(X(xp), 30); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = cssVar('--accent-3'); ctx.font = '600 12px Inter, system-ui, sans-serif';
    ctx.fillText('probe', X(xp) + 4, 40);

    // plate
    ctx.fillStyle = cssVar('--ink'); ctx.fillRect(X(0), Y(0), X(st.L) - X(0), 5);
    ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.fillText('leading edge', X(0) - 30, H - 8);
    ctx.fillText('L = ' + fmtLen(st.L), X(st.L) - 50, H - 8);
    // free stream label
    ctx.fillText('U∞ = ' + st.U.toPrecision(3) + ' m/s', 8, 40);
    // vertical scale label
    ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.fillStyle = N > 1 ? cssVar('--accent-2') : cssVar('--ink-soft');
    const lab = N > 1 ? `Vertical scale stretched × ${N.toLocaleString('en')}` : 'True scale (no stretching)';
    ctx.fillText(lab, 8, 58);
  }

  // ---------- particles ----------
  const NP = 260, P = [];
  function spawn(p, any) {
    const ymax = yw(30);
    p.x = any ? -0.12 * st.L + Math.random() * 1.24 * st.L : -0.12 * st.L;
    p.y = Math.pow(Math.random(), 1.6) * ymax;       // denser near the wall
    p.age = 0;
  }
  for (let i = 0; i < NP; i++) { const p = {}; P.push(p); }
  function resetParticles() { P.forEach(p => spawn(p, true)); }
  function step(dt) {
    const tScale = st.L / st.U / 4;                  // the free stream crosses the plate in ~4 s
    for (const p of P) {
      const [u, v] = vel(p.x, p.y), h = dt * tScale;
      p.x += u * h; p.y += v * h; p.age++;
      if (p.x > 1.12 * st.L || p.y > yw(26) || p.age > 2000) spawn(p, false);
    }
  }
  function frame() {
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
    if (!st.particles) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = cssVar('--accent');
    for (const p of P) { if (p.y < 0) continue; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 1.7, 0, 6.2832); ctx.fill(); }
  }
  let visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) {
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (visible) { if (st.particles) step(dt || 0.016); frame(); }
    requestAnimationFrame(loop);
  })(performance.now());

  // ---------- velocity profile at the probe ----------
  function drawProfile() {
    const g = fit(pc, pc.clientWidth > 700 ? 0.27 : 0.5), ctx = pc.getContext('2d');
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);
    const x = st.L * st.probe, d = delta(x), ds = deltaStar(x), ymax = 1.5 * d;
    const L = 64, R = 16, T = 22, B = 36;
    const px = u => L + u / 1.1 * (g.w - L - R), py = y => g.h - B - y / ymax * (g.h - T - B);
    // unit for the y axis
    const unit = ymax >= 1 ? ['m', 1] : ymax >= 1e-3 ? ['mm', 1e3] : ['µm', 1e6];
    ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint'); ctx.font = '11.5px Inter, system-ui, sans-serif';
    for (let u = 0; u <= 1.0001; u += 0.25) { ctx.beginPath(); ctx.moveTo(px(u), T); ctx.lineTo(px(u), g.h - B); ctx.stroke(); ctx.fillText(u.toFixed(2), px(u) - 12, g.h - B + 16); }
    const stepY = niceNum(ymax * unit[1] / 4) / unit[1];
    for (let y = 0; y <= ymax * 1.0001; y += stepY) {
      ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(g.w - R, py(y)); ctx.stroke();
      const lab = +(y * unit[1]).toPrecision(3) + ''; ctx.fillText(lab, L - 8 - ctx.measureText(lab).width, py(y) + 4);
    }
    ctx.fillStyle = cssVar('--ink-soft');
    ctx.fillText('u / U∞', g.w - R - 40, g.h - 4);
    ctx.fillText('y  (' + unit[0] + ')', 8, 14);
    // delta and delta* lines
    const hline = (y, col, txt, dash) => { ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(g.w - R, py(y)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.fillText(txt, px(0.03), py(y) - 4); };
    hline(d, cssVar('--accent-2'), 'δ (99 %)', []);
    hline(ds, cssVar('--accent'), 'δ* (displacement)', [6, 4]);
    // profile
    ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 200; i++) { const y = ymax * i / 200, u = vel(x, y)[0] / st.U; i ? ctx.lineTo(px(u), py(y)) : ctx.moveTo(px(u), py(y)); }
    ctx.stroke();
  }

  // ---------- readouts ----------
  const $ = id => document.getElementById(id);
  function readouts() {
    const ReL = st.U * st.L / nu(), x = st.L * st.probe, Rex = st.U * x / nu(), w = wTurb(x);
    $('bl-rel').textContent = fmtSci(ReL);
    $('bl-rex').textContent = fmtSci(Rex);
    $('bl-reg').textContent = w === 0 ? 'laminar' : w === 1 ? 'turbulent' : 'transitional';
    $('bl-d').textContent = fmtLen(delta(x));
    $('bl-ds').textContent = fmtLen(deltaStar(x));
    const r = delta(x) / x * 100; $('bl-dx').textContent = (r >= 100 ? r.toFixed(0) : r.toPrecision(2)) + ' %';
    $('bl-warn').hidden = ReL >= 1000;
    $('bl-nu').textContent = FLUIDS[st.fluid].nu.toExponential(2).replace('e-', ' × 10⁻').replace(/⁻(\d)/, (m, a) => '⁻' + sup(a)) + ' m²/s';
  }

  // ---------- update ----------
  let needReset = false;
  function update() { scales(); if (needReset) { needReset = false; resetParticles(); } drawLayer(); frame(); drawProfile(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };

  // ---------- controls ----------
  const logSlider = (id, set, fmt) => { const el = $(id); el.addEventListener('input', () => {
    const v = Math.pow(10, parseFloat(el.value)); set(v); $(id + '-out').value = fmt(v); needReset = true; schedule(); }); };
  logSlider('bl-u', v => st.U = v, v => v.toPrecision(2) + ' m/s');
  logSlider('bl-l', v => st.L = v, v => fmtLen(v));
  $('bl-probe').addEventListener('input', e => { st.probe = parseFloat(e.target.value); $('bl-probe-out').value = st.probe.toFixed(2); schedule(); });
  document.querySelectorAll('[data-fluid]').forEach(b => b.addEventListener('click', () => {
    st.fluid = b.dataset.fluid;
    document.querySelectorAll('[data-fluid]').forEach(o => o.classList.toggle('on', o === b));
    needReset = true; schedule();
  }));
  $('bl-mag').addEventListener('click', e => { st.magnify = !st.magnify; e.target.classList.toggle('on', st.magnify);
    e.target.textContent = st.magnify ? 'Stretch vertical scale: ON' : 'Stretch vertical scale: OFF'; needReset = true; schedule(); });
  $('bl-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const g = fit(cv, 0.46); W = g.w; H = g.h; dpr = g.d; scales(); resetParticles(); update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();

  // exposed for testing
  window.__bl = { ETA99: () => ETA99, DSTAR: () => DSTAR, delta, deltaStar, st };
})();
