/* =========================================================
   Lesson 06: Finite wings and Prandtl's lifting-line theory
   Span b, V∞ = 1. Spanwise coordinate y = -(b/2) cos θ, θ in (0, π).
   Γ(θ) = 2 b V∞ Σ A_n sin nθ   (odd n only: symmetric loading)
   Monoplane equation at each collocation point θ_j:
     α(θ) - α_L0 = Σ A_n sin nθ [ 4b / (a0 c(θ)) + n / sin θ ]
   Results: C_L = π AR A1,  C_Di = π AR Σ n A_n²,  δ = Σ_{n≥3} n (A_n/A1)²,  e = 1/(1+δ)
   ========================================================= */

(function () {
  const cv = document.getElementById('fw-flow'), pc = document.getElementById('fw-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id);
  const A0 = 2 * Math.PI;                                    // section lift slope (thin airfoil)
  const st = { AR: 8, taper: 0.4, twist: 0, alpha: 5 * Math.PI / 180, shape: 'taper', anim: true };
  const K = 25;                                              // number of odd Fourier terms

  // chord distribution c(y)/b for a planform of aspect ratio AR (area S = b²/AR)
  function chord(eta) {                                      // eta = 2y/b in [-1, 1]
    const e = Math.abs(eta);
    if (st.shape === 'ellipse') { const c0 = 4 / (Math.PI * st.AR); return c0 * Math.sqrt(Math.max(1 - e * e, 0)); }
    const lam = st.shape === 'rect' ? 1 : st.taper, cr = 2 / (st.AR * (1 + lam));                 // root chord so that S = b²/AR
    return cr * (1 - (1 - lam) * e);
  }
  const twistAt = eta => st.twist * Math.abs(eta);           // linear twist, root 0, tip = st.twist (rad)

  function gauss(A, b) {
    const n = b.length;
    for (let k = 0; k < n; k++) {
      let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
      [A[k], A[p]] = [A[p], A[k]]; [b[k], b[p]] = [b[p], b[k]];
      for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; for (let j = k; j < n; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x;
  }

  let S;                                                     // solution
  function solve() {
    const M = [], r = [];
    for (let j = 0; j < K; j++) {
      const th = (j + 1) / K * Math.PI / 2, eta = -Math.cos(th), c = chord(eta), row = [];   // collocation on one half span, up to the root
      for (let k = 0; k < K; k++) { const n = 2 * k + 1; row.push(Math.sin(n * th) * (4 / (A0 * c) + n / Math.sin(th))); }
      M.push(row); r.push(st.alpha + twistAt(eta));
    }
    const A = gauss(M, r);
    const A1 = A[0];
    let sum = 0; for (let k = 0; k < K; k++) sum += (2 * k + 1) * A[k] * A[k];
    const CL = Math.PI * st.AR * A1, CDi = Math.PI * st.AR * sum, delta = Math.abs(A1) > 1e-9 ? sum / (A1 * A1) - 1 : 0;
    // spanwise distributions
    const G = th => { let s = 0; for (let k = 0; k < K; k++) s += A[k] * Math.sin((2 * k + 1) * th); return 2 * s; };      // Γ/(b V∞)
    const ai = th => { let s = 0; for (let k = 0; k < K; k++) s += (2 * k + 1) * A[k] * Math.sin((2 * k + 1) * th); return s / Math.sin(th); };
    S = { A, CL, CDi, delta, e: 1 / (1 + delta), G, ai, slope: CL / (st.alpha + (st.twist ? 0 : 0)) };
    // lift slope from a second solution without twist effects: a = C_L / α for an untwisted wing at α
    S.a = st.twist === 0 && Math.abs(st.alpha) > 1e-6 ? CL / st.alpha : liftSlope();
  }
  function liftSlope() {                                     // untwisted wing at 1 rad equivalent (linear problem)
    const M = [], r = [];
    for (let j = 0; j < K; j++) { const th = (j + 1) / K * Math.PI / 2, c = chord(-Math.cos(th)), row = [];
      for (let k = 0; k < K; k++) { const n = 2 * k + 1; row.push(Math.sin(n * th) * (4 / (A0 * c) + n / Math.sin(th))); } M.push(row); r.push(1); }
    return Math.PI * st.AR * gauss(M, r)[0];
  }

  // ---------- canvas: planform from above, flow downwards on screen ----------
  let W, H, dpr, t0 = 0;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  function arrow(ctx, x1, y1, x2, y2, hs) {
    const an = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(an - 0.45), y2 - hs * Math.sin(an - 0.45));
    ctx.lineTo(x2 - hs * Math.cos(an + 0.45), y2 - hs * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill();
  }
  function label(ctx, txt, x, y, col, align, bold, box) {
    ctx.font = (bold ? '600 ' : '') + (W < 520 ? 11 : 12) + 'px Inter, system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    if (box) {                                                   // backing so the text stays readable over the wake
      const w = ctx.measureText(txt).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.fillStyle = box; ctx.globalAlpha = 0.9; ctx.fillRect(x0 - 4, y - 12, w + 8, 17); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), acc2 = cssVar('--accent-2');
    const small = W < 520;
    // zones (top to bottom): Γ(y) plot | wing seen from above + wake | downwash seen from behind
    const gTop = 34, gBot = H * 0.29, pTop = H * 0.38, wBot = H * 0.70, dY = H * 0.80;
    const N = 120, thAt = i => Math.max(1e-4, Math.min(Math.PI - 1e-4, i / N * Math.PI));
    // span in pixels: as wide as possible, but a stubby wing must still fit its zone
    const span = Math.min(W * (small ? 0.80 : 0.74), (wBot - pTop) * 0.62 / chord(0));
    const cx = W / 2, X = eta => cx + eta * span / 2, cr = chord(0) * span;
    const le = eta => pTop + (cr - chord(eta) * span) * 0.25;      // quarter-chord line straight (unswept)
    const te = eta => le(eta) + chord(eta) * span;
    const qc = eta => le(eta) + chord(eta) * span * 0.25;

    // ---------- zone 1: Γ(y) ----------
    label(ctx, small ? 'Lift along the span, Γ(y)' : 'Lift along the span: circulation Γ(y)', 12, 18, ink, 'left', true);
    const Gel = 2 * S.CL / (Math.PI * st.AR);                       // elliptic Γ0/(bV∞) with the same C_L
    let Gm = Math.abs(Gel); for (let i = 0; i <= N; i++) Gm = Math.max(Gm, Math.abs(S.G(thAt(i))));
    const neg = S.CL < 0, base = neg ? gTop : gBot, gs = (gBot - gTop) / Math.max(Gm, 1e-6);
    ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-1) - 6, base); ctx.lineTo(X(1) + 6, base); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(-1), base);
    for (let i = 0; i <= N; i++) { const th = thAt(i); ctx.lineTo(X(-Math.cos(th)), base - S.G(th) * gs); }
    ctx.lineTo(X(1), base); ctx.closePath();
    ctx.globalAlpha = 0.16; ctx.fillStyle = acc; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = acc; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = soft; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const eta = -1 + 2 * i / N, g = Gel * Math.sqrt(Math.max(0, 1 - eta * eta)); i ? ctx.lineTo(X(eta), base - g * gs) : ctx.moveTo(X(eta), base - g * gs); }
    ctx.stroke(); ctx.setLineDash([]);
    // legend for zone 1, top right
    const lx = W - (small ? 118 : 190), ly = 14;
    ctx.strokeStyle = acc; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 18, ly); ctx.stroke();
    label(ctx, 'this wing', lx + 24, ly + 4, soft);
    ctx.setLineDash([5, 4]); ctx.strokeStyle = soft; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(lx, ly + 16); ctx.lineTo(lx + 18, ly + 16); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, small ? 'elliptic' : 'elliptic, same lift', lx + 24, ly + 20, soft);

    // ---------- zone 2: wing from above and its wake ----------
    label(ctx, small ? 'Top view' : 'Top view: wing and trailing vortices', 12, pTop - 14, ink, 'left', true);
    // trailing vortex lines: one where Γ changes, thicker where dΓ/dy is larger
    const nL = small ? 18 : 26, shift = st.anim ? (time / 40) % 14 : 0;
    let dmax = 1e-9; const dG = [];
    for (let i = 0; i < nL; i++) { const th = (i + 0.5) / nL * Math.PI, d = Math.abs(S.G(th + 0.02) - S.G(th - 0.02)); dG.push(d); if (i > 0 && i < nL - 1) dmax = Math.max(dmax, d); }
    ctx.strokeStyle = ctx.fillStyle = acc2;
    for (let i = 0; i < nL; i++) {
      const eta = -Math.cos((i + 0.5) / nL * Math.PI), wgt = Math.min(1, dG[i] / dmax);
      if (wgt < 0.06) continue;
      ctx.globalAlpha = 0.3 + 0.6 * wgt; ctx.lineWidth = 0.8 + 1.8 * wgt;
      ctx.setLineDash([8, 6]); ctx.lineDashOffset = -shift;
      ctx.beginPath(); ctx.moveTo(X(eta), te(eta) + 2); ctx.lineTo(X(eta), wBot); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    // tip vortices: rolled-up helix from each tip
    [-1, 1].forEach(sg => {
      const y0 = te(sg * 0.999) + 2, x0 = X(sg) - sg * 3;
      ctx.strokeStyle = acc2; ctx.lineWidth = 2; ctx.beginPath();
      for (let k = 0; k <= 90; k++) { const t = k / 90, y = y0 + t * (wBot - y0), r = 2 + 6 * Math.sqrt(t), ph = t * 20 - (st.anim ? time / 300 : 0);
        const x = x0 + r * Math.cos(ph); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    });
    // planform
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const eta = -1 + 2 * i / N; i ? ctx.lineTo(X(eta), le(eta)) : ctx.moveTo(X(eta), le(eta)); }
    for (let i = N; i >= 0; i--) { const eta = -1 + 2 * i / N; ctx.lineTo(X(eta), te(eta)); }
    ctx.closePath(); ctx.fillStyle = cssVar('--surface'); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
    // lifting line at the quarter chord
    ctx.strokeStyle = acc; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(X(-1), qc(-1)); ctx.lineTo(X(1), qc(1)); ctx.stroke();
    // thin guide lines linking Γ(y) to the wing
    ctx.strokeStyle = faint; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
    [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(X(sg), base + 3); ctx.lineTo(X(sg), le(sg) - 3); ctx.stroke(); });
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    // labels in zone 2
    const surf = cssVar('--surface'), stg = cssVar('--stage');
    label(ctx, small ? 'lifting line' : 'lifting line (bound vortex Γ)', cx, qc(0) + 16, acc, 'center', true, surf);
    const tipOut = X(-1) > 95;                                   // room to put the tip label beside the wing
    label(ctx, 'tip vortex', tipOut ? X(-1) - 14 : X(-1) + 14, wBot - 6, acc2, tipOut ? 'right' : 'left', true, stg);
    label(ctx, small ? 'trailing vortices' : 'trailing vortices, strength dΓ/dy', tipOut ? cx : cx + 24, wBot - 6, acc2, 'center', false, stg);
    // free stream
    ctx.strokeStyle = ctx.fillStyle = soft; ctx.lineWidth = 1.5;
    if (small) label(ctx, '(flow V∞ ↓)', 76, pTop - 14, soft);
    else { arrow(ctx, 22, pTop, 22, pTop + 40, 7); label(ctx, 'V∞', 30, pTop + 30, soft); }

    // ---------- zone 3: downwash seen from behind ----------
    label(ctx, small ? 'Downwash w(y), from behind' : 'Downwash w(y) = V∞ αᵢ(y), seen from behind', 12, dY - 14, ink, 'left', true);
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(-1), dY); ctx.lineTo(X(1), dY); ctx.stroke();
    const nA = small ? 11 : 17, etas = Array.from({ length: nA }, (_, i) => -0.94 + 1.88 * i / (nA - 1));
    const ais = etas.map(e => S.ai(Math.acos(-e))); let amax = 1e-9; ais.forEach(v => amax = Math.max(amax, Math.abs(v)));
    const Lmax = H - dY - 12;
    ctx.strokeStyle = ctx.fillStyle = acc;
    ctx.lineWidth = 1.8;
    // positive αᵢ: downwash, arrows point down from the wing; negative lift gives upwash, arrows point up at the wing
    etas.forEach((e, i) => { const L = Lmax * Math.abs(ais[i]) / amax; if (L > 3) ais[i] > 0 ? arrow(ctx, X(e), dY + 4, X(e), dY + 4 + L, 6) : arrow(ctx, X(e), dY + 4 + L, X(e), dY + 5, 6); });
    const aiR = S.ai(Math.PI / 2) * 180 / Math.PI;
    label(ctx, 'αᵢ at root ' + (Math.abs(aiR) < 0.005 ? '0' : aiR.toFixed(2).replace('-', '−')) + '°' + (aiR < -0.005 ? ' (upwash)' : ''), W - 12, dY - 14, soft, 'right');
  }
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) { if (visible && W && S) draw(t); requestAnimationFrame(loop); })(performance.now());

  // ---------- spanwise plots: c_l(y)/C_L and induced angle α_i(y) ----------
  function drawPlot() {
    const g = fit(pc, pc.clientWidth > 700 ? 0.27 : 0.62), ctx = pc.getContext('2d');
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0); ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);
    const wide = g.w > 700, w1 = wide ? g.w / 2 : g.w, h1 = wide ? g.h : g.h / 2;
    ctx.font = '11.5px Inter, system-ui, sans-serif';
    const panel = (ox, oy, w, h, title, fn, ymin, ymax, step, ref, lab) => {
      const Lm = ox + 46, Rm = ox + w - 14, T = oy + 22, B = oy + h - 30;
      const px = eta => Lm + (eta + 1) / 2 * (Rm - Lm), py = v => B - (Math.max(ymin, Math.min(ymax, v)) - ymin) / (ymax - ymin) * (B - T);
      ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint'); ctx.lineWidth = 1;
      for (let v = ymin; v <= ymax + 1e-9; v += step) { ctx.beginPath(); ctx.moveTo(Lm, py(v)); ctx.lineTo(Rm, py(v)); ctx.stroke(); const s = (+v.toFixed(2)).toString().replace('-', '−'); ctx.fillText(s, Lm - 8 - ctx.measureText(s).width, py(v) + 4); }
      for (const eta of [-1, -0.5, 0, 0.5, 1]) { ctx.beginPath(); ctx.moveTo(px(eta), T); ctx.lineTo(px(eta), B); ctx.stroke(); const s = eta.toFixed(1).replace('-', '−'); ctx.fillText(s, px(eta) - 10, B + 15); }
      ctx.fillStyle = cssVar('--ink-soft'); ctx.fillText(title, Lm, oy + 14); ctx.fillText('2y/b', Rm - 26, B + 28);
      if (ref !== null) { ctx.setLineDash([5, 4]); ctx.strokeStyle = cssVar('--ink-faint'); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px(-1), py(ref)); ctx.lineTo(px(1), py(ref)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = cssVar('--ink-faint'); ctx.fillText(lab, Rm - ctx.measureText(lab).width, py(ref) - 5); }
      ctx.strokeStyle = cssVar('--accent'); ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 1; i < 160; i++) { const th = i / 160 * Math.PI, eta = -Math.cos(th), v = fn(th, eta); i > 1 ? ctx.lineTo(px(eta), py(v)) : ctx.moveTo(px(eta), py(v)); }
      ctx.stroke();
    };
    const cl = (th, eta) => 2 * S.G(th) / chord(eta) / (Math.abs(S.CL) > 1e-6 ? S.CL : 1);   // local c_l = 2Γ/(V c), normalised by C_L
    panel(0, 0, w1, h1, 'Local lift coefficient cₗ(y) / C_L'.replace('C_L', 'CL'), cl, 0, 1.6, 0.4, 1, 'elliptic wing');
    const aiDeg = (th) => S.ai(th) * 180 / Math.PI, aiE = S.CL / (Math.PI * st.AR) * 180 / Math.PI;
    const top = Math.max(1, Math.ceil(Math.max(...Array.from({ length: 50 }, (_, i) => aiDeg((i + 1) / 51 * Math.PI))) + 0.5));
    panel(wide ? w1 : 0, wide ? 0 : h1, wide ? g.w - w1 : g.w, wide ? g.h : g.h - h1, 'Induced angle αᵢ(y) in degrees (downwash w = V∞ αᵢ)', aiDeg, Math.min(0, Math.floor(aiE) - 1), top, Math.max(1, Math.round(top / 4)), aiE, 'elliptic, same CL');
  }

  // ---------- readouts ----------
  const fmt = (v, d = 3) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
  function readouts() {
    $('fw-cl').textContent = fmt(S.CL);
    $('fw-cdi').textContent = fmt(S.CDi, 4);
    $('fw-e').textContent = fmt(S.e, 3);
    $('fw-delta').textContent = fmt(S.delta, 4);
    $('fw-a').textContent = fmt(S.a, 3) + ' /rad';
    $('fw-ai').textContent = fmt(S.ai(Math.PI / 2) * 180 / Math.PI, 2) + '°';
  }

  function update() { solve(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('fw-ar', v => st.AR = v, v => v.toFixed(1));
  bind('fw-taper', v => st.taper = v, v => v.toFixed(2));
  bind('fw-twist', v => st.twist = v * Math.PI / 180, v => v.toFixed(1).replace('-', '−') + '°');
  bind('fw-alpha', v => st.alpha = v * Math.PI / 180, v => v.toFixed(1).replace('-', '−') + '°');
  function setShape(s) {
    st.shape = s;
    document.querySelectorAll('[data-shape]').forEach(b => b.classList.toggle('on', b.dataset.shape === s));
    schedule();
  }
  function setTaper(v) { st.taper = v; $('fw-taper').value = v; $('fw-taper-out').value = v.toFixed(2); }
  // moving the taper slider always gives a straight-tapered wing (λ = 1 is the rectangular one)
  $('fw-taper').addEventListener('input', () => setShape(st.taper === 1 ? 'rect' : 'taper'));
  document.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => {
    const m = b.dataset.shape;
    if (m === 'rect') setTaper(1);
    if (m === 'taper' && st.taper === 1) setTaper(0.4);
    setShape(m);
  }));
  $('fw-anim').addEventListener('click', e => { st.anim = !st.anim; e.target.classList.toggle('on', st.anim); });

  function resize() { const g = fit(cv, cv.clientWidth > 600 ? 0.62 : 1.15); W = g.w; H = g.h; dpr = g.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  window.__fw = { st, get S() { return S; }, solve, setShape };
})();
