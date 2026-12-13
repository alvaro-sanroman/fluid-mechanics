/* =========================================================
   Lifting cylinder explorer
   Non-dimensional: V_inf = 1, R = 1.
   Parameter k = Gamma / (4 pi V_inf R)   (Gamma > 0 clockwise)

   Complex potential  W(z) = V(z + R^2/z) + i Gamma/(2 pi) ln z
   Stream function    psi  = y (1 - 1/r^2) + (Gamma/2pi) ln r
   Complex velocity   u - i v = 1 - 1/z^2 + i Gamma/(2 pi z)
   ========================================================= */

(function () {
  const flow = document.getElementById('cyl-flow');
  const cpCv = document.getElementById('cyl-cp');
  if (!flow || !cpCv) return;

  // ---------- state ----------
  const st = { k: 0.0, particles: true, running: true };

  // physical window shown in the flow canvas (aspect 16:10)
  const XMIN = -3.6, XMAX = 3.6, YMIN = -2.25, YMAX = 2.25;

  // ---------- controls ----------
  const slider = document.getElementById('cyl-k');
  const out    = document.getElementById('cyl-k-out');
  const ro = {
    gam:  document.getElementById('ro-gamma'),
    cl:   document.getElementById('ro-cl'),
    th:   document.getElementById('ro-theta'),
    cpm:  document.getElementById('ro-cpmin'),
  };
  slider.addEventListener('input', () => { st.k = parseFloat(slider.value); update(); });
  document.querySelectorAll('[data-k]').forEach(b =>
    b.addEventListener('click', () => { st.k = parseFloat(b.dataset.k); slider.value = st.k; update(); }));
  const pBtn = document.getElementById('cyl-particles');
  pBtn.addEventListener('click', () => {
    st.particles = !st.particles; pBtn.classList.toggle('on', st.particles);
    if (!st.particles) drawFrame();
  });

  // ---------- physics ----------
  const gammaOf = k => 4 * Math.PI * k;                 // Gamma / (V R)

  function psi(x, y, G) {
    const r2 = x * x + y * y;
    return y * (1 - 1 / r2) + G / (2 * Math.PI) * 0.5 * Math.log(r2);
  }

  function vel(x, y, G) {                               // returns [u, v]
    const r2 = x * x + y * y;
    // 1/z^2 = (x - i y)^2 / r^4
    const inv2re = (x * x - y * y) / (r2 * r2);
    const inv2im = (-2 * x * y) / (r2 * r2);
    // i G/(2 pi z) = i G/(2pi) * (x - i y)/r^2 = G/(2pi r^2) * (y + i x)
    const c = G / (2 * Math.PI * r2);
    const re = 1 - inv2re + c * y;                      // = u
    const im = -inv2im + c * x;                         // = -v
    return [re, -im];
  }

  function stagnationPoints(k) {
    if (k <= 1) {
      const a = Math.asin(-k);                          // sin(theta) = -k
      return [[Math.cos(a), Math.sin(a)], [Math.cos(Math.PI - a), Math.sin(Math.PI - a)]];
    }
    const rs = k + Math.sqrt(k * k - 1);                // off the body, below it
    return [[0, -rs]];
  }

  // ---------- canvas helpers ----------
  function fit(cv, aspect) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || cv.parentElement.clientWidth;
    const h = Math.round(w * aspect);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + 'px';
    return { w, h, dpr };
  }

  let F = null;            // flow canvas geometry
  const layer = document.createElement('canvas');   // static streamline layer

  const X = (x) => (x - XMIN) / (XMAX - XMIN) * F.w;
  const Y = (y) => (YMAX - y) / (YMAX - YMIN) * F.h;

  // ---------- streamlines (marching squares) ----------
  const NX = 260, NY = 163;
  let grid = new Float64Array(NX * NY);

  function computeGrid(G) {
    for (let j = 0; j < NY; j++) {
      const y = YMIN + (YMAX - YMIN) * j / (NY - 1);
      for (let i = 0; i < NX; i++) {
        const x = XMIN + (XMAX - XMIN) * i / (NX - 1);
        grid[j * NX + i] = (x * x + y * y < 1) ? NaN : psi(x, y, G);
      }
    }
  }

  function contour(ctx, level) {
    const dx = (XMAX - XMIN) / (NX - 1), dy = (YMAX - YMIN) / (NY - 1);
    ctx.beginPath();
    for (let j = 0; j < NY - 1; j++) {
      for (let i = 0; i < NX - 1; i++) {
        const a = grid[j * NX + i], b = grid[j * NX + i + 1];
        const c = grid[(j + 1) * NX + i + 1], d = grid[(j + 1) * NX + i];
        if (a !== a || b !== b || c !== c || d !== d) continue;   // NaN: inside body
        const x0 = XMIN + i * dx, y0 = YMIN + j * dy;
        const pts = [];
        // edges: a-b (bottom), b-c (right), c-d (top), d-a (left)
        if ((a - level) * (b - level) < 0) pts.push([x0 + dx * (level - a) / (b - a), y0]);
        if ((b - level) * (c - level) < 0) pts.push([x0 + dx, y0 + dy * (level - b) / (c - b)]);
        if ((c - level) * (d - level) < 0) pts.push([x0 + dx * (level - d) / (c - d), y0 + dy]);
        if ((d - level) * (a - level) < 0) pts.push([x0, y0 + dy * (level - a) / (d - a)]);
        if (pts.length >= 2) {
          ctx.moveTo(X(pts[0][0]), Y(pts[0][1])); ctx.lineTo(X(pts[1][0]), Y(pts[1][1]));
          if (pts.length === 4) { ctx.moveTo(X(pts[2][0]), Y(pts[2][1])); ctx.lineTo(X(pts[3][0]), Y(pts[3][1])); }
        }
      }
    }
    ctx.stroke();
  }

  function drawLayer() {
    const G = gammaOf(st.k);
    computeGrid(G);
    layer.width = flow.width; layer.height = flow.height;
    const ctx = layer.getContext('2d');
    ctx.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
    ctx.fillStyle = cssVar('--bg'); ctx.fillRect(0, 0, F.w, F.h);

    // ordinary streamlines
    ctx.strokeStyle = cssVar('--ink-faint'); ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
    for (let lv = -3.0; lv <= 3.0001; lv += 0.2) contour(ctx, lv + 1e-9);
    ctx.globalAlpha = 1;

    // dividing streamline (the one through the stagnation points)
    const sp = stagnationPoints(st.k);
    const psiS = st.k <= 1 ? 0 : psi(sp[0][0] + 1e-9, sp[0][1], G);
    ctx.strokeStyle = cssVar('--accent-2'); ctx.lineWidth = 2;
    contour(ctx, psiS + 1e-9);

    // cylinder
    ctx.beginPath(); ctx.arc(X(0), Y(0), X(1) - X(0), 0, 2 * Math.PI);
    ctx.fillStyle = cssVar('--surface'); ctx.fill();
    ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1.6; ctx.stroke();

    // circulation arrow (clockwise) when Gamma > 0
    if (st.k > 0.005) {
      const r = (X(1) - X(0)) * 0.55;
      ctx.strokeStyle = cssVar('--accent'); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(X(0), Y(0), r, -2.4, 0.6); ctx.stroke();
      const ax = X(0) + r * Math.cos(0.6), ay = Y(0) + r * Math.sin(0.6);
      ctx.beginPath(); ctx.moveTo(ax, ay);
      ctx.lineTo(ax - 9, ay - 3); ctx.lineTo(ax - 2, ay - 9); ctx.closePath();
      ctx.fillStyle = cssVar('--accent'); ctx.fill();
      ctx.font = '600 14px Inter, system-ui, sans-serif'; ctx.fillText('Γ', X(0) - 5, Y(0) + 5);
    }

    // stagnation points
    ctx.fillStyle = cssVar('--danger');
    sp.forEach(p => { ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 5, 0, 2 * Math.PI); ctx.fill(); });

    // free-stream arrow
    ctx.strokeStyle = cssVar('--ink-soft'); ctx.fillStyle = cssVar('--ink-soft'); ctx.lineWidth = 1.5;
    const y0 = 22;
    ctx.beginPath(); ctx.moveTo(14, y0); ctx.lineTo(60, y0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(64, y0); ctx.lineTo(56, y0 - 4); ctx.lineTo(56, y0 + 4); ctx.closePath(); ctx.fill();
    ctx.font = '13px Inter, system-ui, sans-serif'; ctx.fillText('V∞', 70, y0 + 4);
  }

  // ---------- particles ----------
  const NP = 260;
  let P = [];
  function spawn(p, anywhere) {
    p.x = anywhere ? XMIN + Math.random() * (XMAX - XMIN) : XMIN + Math.random() * 0.2;
    p.y = YMIN + Math.random() * (YMAX - YMIN);
    if (p.x * p.x + p.y * p.y < 1.02) spawn(p, anywhere);
    p.life = 250 + Math.random() * 400;
  }
  for (let n = 0; n < NP; n++) { const p = {}; spawn(p, true); P.push(p); }

  function step() {
    const G = gammaOf(st.k), dt = 0.018;
    for (const p of P) {
      const [u1, v1] = vel(p.x, p.y, G);
      const xm = p.x + 0.5 * dt * u1, ym = p.y + 0.5 * dt * v1;
      const [u2, v2] = vel(xm, ym, G);
      p.x += dt * u2; p.y += dt * v2; p.life--;
      if (p.x > XMAX || p.x < XMIN - 0.3 || p.y > YMAX || p.y < YMIN ||
          p.x * p.x + p.y * p.y < 1.0 || p.life <= 0) spawn(p, p.life <= 0);
    }
  }

  function drawFrame() {
    const ctx = flow.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer, 0, 0);
    if (!st.particles) return;
    ctx.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
    ctx.fillStyle = cssVar('--accent');
    for (const p of P) {
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 1.9, 0, 2 * Math.PI); ctx.fill();
    }
  }

  function loop() {
    if (st.particles && isVisible) { step(); drawFrame(); }
    requestAnimationFrame(loop);
  }

  // pause the animation while the widget is off screen
  let isVisible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(e => { isVisible = e[0].isIntersecting; }).observe(flow);
  }

  // ---------- Cp plot ----------
  function drawCp() {
    const g = fit(cpCv, (cpCv.clientWidth || 600) > 700 ? 0.27 : 0.45);
    const ctx = cpCv.getContext('2d');
    ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);

    const k = st.k;
    const cp = (th, kk) => 1 - Math.pow(2 * Math.sin(th) + 2 * kk, 2);   // surface Cp
    const cpMin = Math.min(cp(Math.PI / 2, k), -3.2);
    const top = Math.floor(cpMin) - 0.2, bot = 1.3;                     // -Cp upward

    const L = 52, Rr = 16, T = 22, B = 36;
    const px = th => L + (th / (2 * Math.PI)) * (g.w - L - Rr);
    const py = c => T + (c - top) / (bot - top) * (g.h - T - B);         // negative Cp at the top

    // grid & axes
    ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    ctx.fillStyle = cssVar('--ink-faint'); ctx.font = '11.5px Inter, system-ui, sans-serif';
    const stepC = (bot - top) > 12 ? 4 : (bot - top) > 6 ? 2 : 1;
    for (let c = Math.ceil(top / stepC) * stepC; c <= 1; c += stepC) {
      ctx.beginPath(); ctx.moveTo(L, py(c)); ctx.lineTo(g.w - Rr, py(c)); ctx.stroke();
      const lab = c.toFixed(0).replace('-', '−');
      ctx.fillText(lab, L - 8 - ctx.measureText(lab).width, py(c) + 4);
    }
    for (let d = 0; d <= 360; d += 90) {
      const x = px(d * Math.PI / 180);
      ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, g.h - B); ctx.stroke();
      ctx.fillText(d + '°', x - 10, g.h - B + 16);
    }
    ctx.fillStyle = cssVar('--ink-soft');
    ctx.fillText('θ  (upper surface 0–180°, lower 180–360°)', L, g.h - 4);
    ctx.fillText('Cp  (negative up)', L, 14);

    // reference: non-lifting cylinder
    ctx.setLineDash([5, 4]); ctx.strokeStyle = cssVar('--ink-faint'); ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let n = 0; n <= 360; n++) { const t = n * Math.PI / 180; const c = cp(t, 0);
      n ? ctx.lineTo(px(t), py(c)) : ctx.moveTo(px(t), py(c)); }
    ctx.stroke(); ctx.setLineDash([]);

    // current case
    ctx.strokeStyle = cssVar('--accent'); ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let n = 0; n <= 360; n++) { const t = n * Math.PI / 180; const c = cp(t, k);
      n ? ctx.lineTo(px(t), py(c)) : ctx.moveTo(px(t), py(c)); }
    ctx.stroke();
  }

  // ---------- readouts ----------
  function readouts() {
    const k = st.k, G = gammaOf(k);
    out.value = k.toFixed(2);
    ro.gam.textContent = G.toFixed(2);
    ro.cl.textContent  = G.toFixed(2);                      // c_l = Gamma/(V R) (chord = 2R)
    if (k <= 1) {
      const a = Math.asin(-k) * 180 / Math.PI;
      ro.th.textContent = `${a.toFixed(1)}°, ${(180 - a).toFixed(1)}°`;
    } else {
      ro.th.textContent = `off body, r = ${(k + Math.sqrt(k * k - 1)).toFixed(2)} R`;
    }
    ro.cpm.textContent = (1 - Math.pow(2 + 2 * k, 2)).toFixed(2);
  }

  // ---------- update / resize ----------
  function update() { readouts(); drawLayer(); drawFrame(); drawCp(); }
  function resize() { F = fit(flow, 0.625); update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', update);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', update);

  resize();
  requestAnimationFrame(loop);
})();
