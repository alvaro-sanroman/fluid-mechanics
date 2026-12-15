/* =========================================================
   Lesson 03: Joukowski airfoil and the Kutta condition
   Non-dimensional: V_inf = 1, mapping constant c = 1.

   Circle plane (zeta):  centre  zeta0 = (-ex, ey),  through zeta = 1
                         radius  a = sqrt((1+ex)^2 + ey^2)
                         TE point zeta = 1 sits at angle -beta,
                         beta = atan2(ey, 1+ex)
   Flow past the circle (free stream at angle alpha, Gamma > 0 clockwise):
       W(zeta) = V[(s) e^{-i alpha} + a^2 e^{i alpha}/s] + i Gamma/(2 pi) ln s,   s = zeta - zeta0
       psi     = V (r - a^2/r) sin(theta - alpha) + Gamma/(2 pi) ln(r/a)
   Airfoil plane: Joukowski transformation  z = zeta + 1/zeta
   Kutta condition (stagnation point at zeta = 1):
       Gamma = 4 pi a V sin(alpha + beta)
   ========================================================= */

(function () {
  const cv = document.getElementById('ku-flow'), cpCv = document.getElementById('ku-cp');
  if (!cv) return;
  const TWO_PI = 2 * Math.PI;
  const XMIN = -3, XMAX = 3, YMIN = -1.7, YMAX = 1.7;

  // ---------- state ----------
  const st = { ex: 0.10, ey: 0.06, alpha: 8 * Math.PI / 180, k: 0, kutta: false, particles: true };

  // ---------- complex helpers: [re, im] ----------
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const csub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cexp = t => [Math.cos(t), Math.sin(t)];
  const cabs2 = a => a[0] * a[0] + a[1] * a[1];

  // ---------- geometry ----------
  let z0, a, beta;
  function geometry() {
    z0 = [-st.ex, st.ey];
    a = Math.hypot(1 + st.ex, st.ey);
    beta = Math.atan2(st.ey, 1 + st.ex);
  }
  const map = zeta => cadd(zeta, cdiv([1, 0], zeta));            // z = zeta + 1/zeta
  const dmap = zeta => csub([1, 0], cdiv([1, 0], cmul(zeta, zeta))); // dz/dzeta = 1 - 1/zeta^2
  const kuttaK = () => Math.sin(st.alpha + beta);                 // Gamma/(4 pi a V) for Kutta
  const gamma = () => 4 * Math.PI * a * st.k;                     // Gamma / V

  // dW/dzeta
  function dW(zeta) {
    const s = csub(zeta, z0);
    const t1 = cexp(-st.alpha);
    const t2 = cdiv(cmul([a * a, 0], cexp(st.alpha)), cmul(s, s));
    const t3 = cdiv([0, gamma() / TWO_PI], s);
    return cadd(csub(t1, t2), t3);
  }

  // surface points of the airfoil, from the trailing edge going round counter-clockwise
  function surface(n = 400) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const th = -beta + i / n * TWO_PI;
      const zeta = cadd(z0, [a * Math.cos(th), a * Math.sin(th)]);
      pts.push({ th, zeta, z: map(zeta) });
    }
    return pts;
  }

  // chord, max thickness and max camber (numerical, from the mapped surface)
  let geo = {};
  function airfoilData(pts) {
    let iLE = 0;
    pts.forEach((p, i) => { if (p.z[0] < pts[iLE].z[0]) iLE = i; });
    const xTE = pts[0].z[0], xLE = pts[iLE].z[0], chord = xTE - xLE;
    const upper = pts.slice(0, iLE + 1).map(p => p.z).reverse();     // LE -> TE
    const lower = pts.slice(iLE).map(p => p.z);                      // LE -> TE
    const interp = (arr, x) => {
      for (let i = 0; i < arr.length - 1; i++) {
        const [x1, y1] = arr[i], [x2, y2] = arr[i + 1];
        if ((x - x1) * (x - x2) <= 0 && x1 !== x2) return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
      }
      return null;
    };
    let tmax = 0, cmax = 0;
    for (let j = 1; j < 200; j++) {
      const x = xLE + chord * j / 200, yu = interp(upper, x), yl = interp(lower, x);
      if (yu === null || yl === null) continue;
      tmax = Math.max(tmax, yu - yl); cmax = Math.max(cmax, (yu + yl) / 2);
    }
    geo = { chord, xLE, xTE, t: tmax / chord, camber: cmax / chord, iLE };
  }

  // ---------- canvas ----------
  let W, H, dpr;
  const X = x => (x - XMIN) / (XMAX - XMIN) * W;
  const Y = y => (YMAX - y) / (YMAX - YMIN) * H;
  function fit(c, aspect) {
    const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px';
    return { w, h, d };
  }
  const layer = document.createElement('canvas');

  // ---------- streamlines: contours of psi on a polar grid around the circle, mapped to z ----------
  const NR = 110, NT = 300, RMAX = 9;
  function psi(r, th) { return (r - a * a / r) * Math.sin(th - st.alpha) + gamma() / TWO_PI * Math.log(r / a); }

  function drawStreamlines(ctx) {
    // grid: r = a * RMAX^(i/(NR-1)), theta = j/NT * 2pi
    const R = new Float64Array(NR), T = new Float64Array(NT + 1);
    for (let i = 0; i < NR; i++) R[i] = a * Math.pow(RMAX, i / (NR - 1));
    for (let j = 0; j <= NT; j++) T[j] = j / NT * TWO_PI;
    const P = new Float64Array(NR * (NT + 1)), ZX = new Float64Array(NR * (NT + 1)), ZY = new Float64Array(NR * (NT + 1));
    for (let i = 0; i < NR; i++) for (let j = 0; j <= NT; j++) {
      const k = i * (NT + 1) + j;
      P[k] = psi(R[i], T[j]);
      const z = map([z0[0] + R[i] * Math.cos(T[j]), z0[1] + R[i] * Math.sin(T[j])]);
      ZX[k] = X(z[0]); ZY[k] = Y(z[1]);
    }
    const edge = (k1, k2, lv) => { const f = (lv - P[k1]) / (P[k2] - P[k1]); return [ZX[k1] + f * (ZX[k2] - ZX[k1]), ZY[k1] + f * (ZY[k2] - ZY[k1])]; };
    const levels = [];
    for (let lv = -3.2; lv <= 3.2001; lv += 0.16) levels.push(lv + 1e-9);
    ctx.strokeStyle = cssVar('--ink-faint'); ctx.lineWidth = 1; ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (const lv of levels) {
      for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NT; j++) {
        const A = i * (NT + 1) + j, B = A + 1, C = A + NT + 2, D = A + NT + 1;   // (i,j) (i,j+1) (i+1,j+1) (i+1,j)
        const pts = [];
        if ((P[A] - lv) * (P[B] - lv) < 0) pts.push(edge(A, B, lv));
        if ((P[B] - lv) * (P[C] - lv) < 0) pts.push(edge(B, C, lv));
        if ((P[C] - lv) * (P[D] - lv) < 0) pts.push(edge(C, D, lv));
        if ((P[D] - lv) * (P[A] - lv) < 0) pts.push(edge(D, A, lv));
        if (pts.length >= 2) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); }
        if (pts.length === 4) { ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); }
      }
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  }

  // stagnation points on the circle: sin(theta - alpha) = -k
  function stagnationThetas() {
    if (Math.abs(st.k) > 1) return [];
    const s = Math.asin(-st.k);
    return [st.alpha + s, st.alpha + Math.PI - s];
  }
  const norm = t => Math.atan2(Math.sin(t), Math.cos(t));

  function rearStatus() {
    const th = stagnationThetas()[0];
    const d = norm(th - (-beta)) * 180 / Math.PI;      // angle from the TE point on the circle
    if (Math.abs(d) < 0.6) return { txt: 'on the trailing edge', ok: true };
    return { txt: d > 0 ? 'on the upper surface' : 'on the lower surface', ok: false };
  }

  let surf = [];
  function drawLayer() {
    layer.width = cv.width; layer.height = cv.height;
    const ctx = layer.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    drawStreamlines(ctx);

    // airfoil
    ctx.beginPath(); surf.forEach((p, i) => i ? ctx.lineTo(X(p.z[0]), Y(p.z[1])) : ctx.moveTo(X(p.z[0]), Y(p.z[1])));
    ctx.closePath(); ctx.fillStyle = cssVar('--surface'); ctx.fill();
    ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1.6; ctx.stroke();

    // stagnation points
    const ths = stagnationThetas();
    ths.forEach((th, i) => {
      const z = map(cadd(z0, [a * Math.cos(th), a * Math.sin(th)]));
      ctx.beginPath(); ctx.arc(X(z[0]), Y(z[1]), i === 0 ? 6 : 5, 0, TWO_PI);
      ctx.fillStyle = cssVar('--danger'); ctx.fill();
    });
    // trailing edge marker
    const te = surf[0].z;
    ctx.strokeStyle = rearStatus().ok ? cssVar('--accent-3') : cssVar('--accent-2'); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(X(te[0]), Y(te[1]), 10, 0, TWO_PI); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle; ctx.font = '600 12px Inter, system-ui, sans-serif';
    ctx.fillText('TE', X(te[0]) + 13, Y(te[1]) + 4);

    // free stream arrow at alpha
    ctx.save(); ctx.translate(18, 30); ctx.rotate(-st.alpha);
    ctx.strokeStyle = ctx.fillStyle = cssVar('--ink-soft'); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(42, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(47, 0); ctx.lineTo(39, -4); ctx.lineTo(39, 4); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '13px Inter, system-ui, sans-serif';
    ctx.fillText(`V∞, α = ${(st.alpha * 180 / Math.PI).toFixed(1).replace('-', '−')}°`, 14, 58);

    drawInset(ctx);
  }

  // small inset: the circle plane
  function drawInset(ctx) {
    if (W < 560) return;                                  // too small on phones
    const s = Math.min(150, W * 0.24), x0 = W - s - 12, y0 = 12;
    ctx.fillStyle = cssVar('--surface'); ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, s, s, 10) : ctx.rect(x0, y0, s, s); ctx.fill(); ctx.stroke();
    const sc = s / 3.4, cx = x0 + s / 2, cy = y0 + s / 2 + 6;
    const P = (zx, zy) => [cx + zx * sc, cy - zy * sc];
    // axes
    ctx.strokeStyle = cssVar('--line'); ctx.beginPath();
    ctx.moveTo(x0 + 8, cy); ctx.lineTo(x0 + s - 8, cy); ctx.moveTo(cx, y0 + 22); ctx.lineTo(cx, y0 + s - 8); ctx.stroke();
    // circle
    const [ccx, ccy] = P(z0[0], z0[1]);
    ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(ccx, ccy, a * sc, 0, TWO_PI); ctx.stroke();
    ctx.fillStyle = cssVar('--ink-soft'); ctx.beginPath(); ctx.arc(ccx, ccy, 2, 0, TWO_PI); ctx.fill();
    // points zeta = +-1 (mapping singularities)
    const [p1x, p1y] = P(1, 0), [m1x, m1y] = P(-1, 0);
    ctx.fillStyle = cssVar('--accent-2');
    ctx.beginPath(); ctx.arc(p1x, p1y, 3, 0, TWO_PI); ctx.fill();
    ctx.beginPath(); ctx.arc(m1x, m1y, 2.2, 0, TWO_PI); ctx.fill();
    // stagnation points on the circle
    ctx.fillStyle = cssVar('--danger');
    stagnationThetas().forEach(th => { const [sx, sy] = P(z0[0] + a * Math.cos(th), z0[1] + a * Math.sin(th));
      ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, TWO_PI); ctx.fill(); });
    ctx.fillStyle = cssVar('--ink-faint'); ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.fillText('Circle plane ζ', x0 + 10, y0 + 16);
    ctx.font = '10.5px Inter, system-ui, sans-serif';
    ctx.fillText('orange: ζ = 1 → TE', x0 + 10, y0 + s - 8);
  }

  // ---------- particles (moved in the circle plane, drawn in the airfoil plane) ----------
  geometry();
  const NP = 230, Pt = [];
  function spawn(p, any) {
    for (let t = 0; t < 30; t++) {
      p.zeta = [any ? XMIN + Math.random() * (XMAX - XMIN) : XMIN - 0.2, YMIN + Math.random() * (YMAX - YMIN)];
      if (cabs2(csub(p.zeta, z0)) > (a * 1.03) ** 2) break;
    }
    p.life = 300 + Math.random() * 300;
  }
  for (let i = 0; i < NP; i++) { const p = {}; spawn(p, true); Pt.push(p); }
  function step() {
    const dt = 0.016;
    for (const p of Pt) {
      const w = dW(p.zeta), dz = dmap(p.zeta), m = cabs2(dz);
      let vx = w[0] / m, vy = -w[1] / m;                  // zeta_dot = conj(W') / |z'|^2
      const sp = Math.hypot(vx, vy), cap = 3 / Math.sqrt(Math.max(m, 1e-6));
      if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
      p.zeta = [p.zeta[0] + vx * dt, p.zeta[1] + vy * dt]; p.life--;
      const z = map(p.zeta);
      if (z[0] > XMAX + 0.2 || z[1] > YMAX || z[1] < YMIN || cabs2(csub(p.zeta, z0)) < a * a || p.life < 0) spawn(p, p.life < 0);
    }
  }
  function frame() {
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
    if (!st.particles) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = cssVar('--accent');
    for (const p of Pt) { const z = map(p.zeta); ctx.beginPath(); ctx.arc(X(z[0]), Y(z[1]), 1.8, 0, TWO_PI); ctx.fill(); }
  }
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop() { if (visible) { if (st.particles) step(); frame(); } requestAnimationFrame(loop); })();

  // ---------- Cp plot on the surface ----------
  function drawCp() {
    const g = fit(cpCv, cpCv.clientWidth > 700 ? 0.27 : 0.45), ctx = cpCv.getContext('2d');
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);
    // Cp = 1 - |w|^2, w = W'/z'  (skip the points next to the trailing edge, where 0/0)
    const data = surf.map((p, i) => {
      if (i < 3 || i > surf.length - 4) return null;
      const w = cdiv(dW(p.zeta), dmap(p.zeta));
      return { x: (p.z[0] - geo.xLE) / geo.chord, cp: 1 - cabs2(w) };
    });
    const vals = data.filter(Boolean).map(d => d.cp);
    const top = Math.max(-6, Math.floor(Math.min(...vals, -1))), bot = 1.2;
    const L = 52, R = 16, T = 22, B = 36;
    const px = x => L + x * (g.w - L - R), py = c => T + (Math.max(c, top) - top) / (bot - top) * (g.h - T - B);
    ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint'); ctx.font = '11.5px Inter, system-ui, sans-serif';
    for (let c = top; c <= 1; c += (bot - top) > 5 ? 2 : 1) {
      ctx.beginPath(); ctx.moveTo(L, py(c)); ctx.lineTo(g.w - R, py(c)); ctx.stroke();
      const lab = c.toFixed(0).replace('-', '−'); ctx.fillText(lab, L - 8 - ctx.measureText(lab).width, py(c) + 4);
    }
    for (let x = 0; x <= 1.0001; x += 0.25) {
      ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), g.h - B); ctx.stroke();
      ctx.fillText(x.toFixed(2), px(x) - 12, g.h - B + 16);
    }
    ctx.fillStyle = cssVar('--ink-soft');
    ctx.fillText('x / c   (curve clipped where Cp < ' + top + ')', L, g.h - 4);
    ctx.fillText('Cp  (negative up)', L, 14);
    const curve = (from, to, col, dash) => {
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash(dash); ctx.beginPath(); let started = false;
      for (let i = from; i <= to; i++) { const d = data[i]; if (!d) continue;
        const X1 = px(d.x), Y1 = py(d.cp); started ? ctx.lineTo(X1, Y1) : (ctx.moveTo(X1, Y1), started = true); }
      ctx.stroke(); ctx.setLineDash([]);
    };
    curve(0, geo.iLE, cssVar('--accent'), []);                       // upper surface
    curve(geo.iLE, data.length - 1, cssVar('--accent-2'), [6, 4]);    // lower surface
  }

  // ---------- readouts ----------
  const $ = id => document.getElementById(id);
  function readouts() {
    const G = gamma(), cl = 2 * G / geo.chord, clK = 2 * 4 * Math.PI * a * kuttaK() / geo.chord;
    $('ku-k-out').value = st.k.toFixed(3);
    $('ku-cl').textContent = cl.toFixed(3);
    $('ku-clk').textContent = clK.toFixed(3);
    $('ku-a0').textContent = (-beta * 180 / Math.PI).toFixed(2).replace('-', '−') + '°';
    $('ku-tc').textContent = (100 * geo.t).toFixed(1) + '%';
    $('ku-cc').textContent = (100 * geo.camber).toFixed(1) + '%';
    const rs = rearStatus(), el = $('ku-rear');
    el.textContent = rs.txt; el.style.color = rs.ok ? 'var(--accent-3)' : 'var(--accent-2)';
  }

  // ---------- update ----------
  function update() {
    geometry();
    if (st.kutta) { st.k = kuttaK(); $('ku-k').value = st.k; }
    surf = surface(); airfoilData(surf);
    drawLayer(); frame(); drawCp(); readouts();
  }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };

  // ---------- controls ----------
  const bind = (id, fn, fmt) => { const el = $(id); el.addEventListener('input', () => { fn(parseFloat(el.value)); $(id + '-out').value = fmt(el.value); schedule(); }); };
  bind('ku-ex', v => st.ex = v, v => (+v).toFixed(2));
  bind('ku-ey', v => st.ey = v, v => (+v).toFixed(2));
  bind('ku-alpha', v => st.alpha = v * Math.PI / 180, v => (+v).toFixed(1) + '°');
  $('ku-k').addEventListener('input', () => { st.k = parseFloat($('ku-k').value); setKutta(false); schedule(); });
  const kb = $('ku-kutta');
  function setKutta(on) { st.kutta = on; kb.classList.toggle('on', on); kb.textContent = on ? 'Kutta condition: ON' : 'Apply Kutta condition'; }
  kb.addEventListener('click', () => { setKutta(!st.kutta); schedule(); });
  $('ku-zero').addEventListener('click', () => { setKutta(false); st.k = 0; $('ku-k').value = 0; schedule(); });
  $('ku-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  document.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => {
    const [ex, ey] = b.dataset.shape.split(',').map(Number);
    st.ex = ex; st.ey = ey; $('ku-ex').value = ex; $('ku-ey').value = ey;
    $('ku-ex-out').value = ex.toFixed(2); $('ku-ey-out').value = ey.toFixed(2); schedule();
  }));

  function resize() { const g = fit(cv, (YMAX - YMIN) / (XMAX - XMIN)); W = g.w; H = g.h; dpr = g.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
})();
