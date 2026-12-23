/* =========================================================
   Lesson 25: Reynolds number effects (scale effects)
   Flight vs wind-tunnel model of the same section.
   ISA atmosphere, Sutherland viscosity; skin friction:
     laminar  C_f = 1.328/√Re,  turbulent C_f = 0.455/(log10 Re)^2.58
     mixed    C_f = C_f,t(Re) − (Re_t/Re) [C_f,t(Re_t) − C_f,l(Re_t)]
   Profile drag c_d ≈ 2 C_f (1 + 2 t/c + 60 (t/c)^4)
   Boundary-layer thickness: laminar 5x/√Re_x, turbulent 0.37x/Re_x^0.2
   ========================================================= */

(function () {
  const cv = document.getElementById('re-flow'), pc = document.getElementById('re-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id);
  const st = { c: 3, V: 200, h: 10000, scale: 10, Vt: 70, pt: 1, t: 0.12, mode: 'free', Ret: 5e5, trip: 0.05 };

  // ---------- physics ----------
  function isa(h) {
    let T, p; if (h <= 11000) { T = 288.15 - 0.0065 * h; p = 101325 * Math.pow(T / 288.15, 5.2559); }
    else { T = 216.65; p = 22632 * Math.exp(-9.80665 * (h - 11000) / (287.05 * T)); }
    return { T, p, rho: p / (287.05 * T), mu: 1.716e-5 * Math.pow(T / 273.15, 1.5) * (273.15 + 110.4) / (T + 110.4), a: Math.sqrt(1.4 * 287.05 * T) };
  }
  const cfl = R => 1.328 / Math.sqrt(R), cft = R => 0.455 / Math.pow(Math.log10(R), 2.58);
  function xtr(Re) {                                              // transition position x/c
    if (st.mode === 'turb') return 0;
    if (st.mode === 'trip') return Math.min(st.trip, Math.min(1, st.Ret / Re));
    return Math.min(1, st.Ret / Re);
  }
  function cf(Re, xt) { if (xt >= 1) return cfl(Re); if (xt <= 0) return cft(Re); const Rt = xt * Re; return cft(Re) - xt * (cft(Rt) - cfl(Rt)); }
  const FF = () => 1 + 2 * st.t + 60 * Math.pow(st.t, 4);
  const cd = (Re, xt) => 2 * cf(Re, xt) * FF();
  function dTE(Re, xt) {                                          // δ/c at the trailing edge (turbulent part from an equivalent origin)
    if (xt >= 1) return 5 / Math.sqrt(Re);
    if (xt <= 0) return 0.37 / Math.pow(Re, 0.2);
    // virtual origin: turbulent layer that has, at transition, the momentum thickness of the laminar one
    const Rt = xt * Re, thL = 0.664 * xt / Math.sqrt(Rt), k = 0.036;      // θ_turb = 0.036 x Re_x^-0.2
    let x0 = Math.pow(thL / k * Math.pow(Re, 0.2), 1 / 0.8);             // equivalent turbulent length giving θ_L
    const L = 1 - xt + x0; return 0.37 * L / Math.pow(L * Re, 0.2);
  }
  let S;
  function solve() {
    const A = isa(st.h), Ref = A.rho * st.V * st.c / A.mu, M = st.V / A.a;
    const T0 = isa(0), rhoT = T0.rho * st.pt, cm = st.c / st.scale, Rem = rhoT * st.Vt * cm / T0.mu, Mm = st.Vt / T0.a;
    const xf = xtr(Ref), xm = xtr(Rem);
    S = { A, Ref, M, cm, Rem, Mm, xf, xm, cdf: cd(Ref, xf), cdm: cd(Rem, xm), df: dTE(Ref, xf), dm: dTE(Rem, xm), Vmatch: st.V * st.scale * (A.rho / rhoT) * (T0.mu / A.mu) };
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
  const yt = x => 5 * st.t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  // boundary-layer thickness along the chord (δ/c), same model as dTE but at each x
  function delta(x, Re, xt) {
    if (x <= 0) return 0;
    if (x <= xt) return 5 * x / Math.sqrt(x * Re);
    if (xt <= 0) return 0.37 * x / Math.pow(x * Re, 0.2);
    const Rt = xt * Re, thL = 0.664 * xt / Math.sqrt(Rt), x0 = Math.pow(thL / 0.036 * Math.pow(Re, 0.2), 1 / 0.8), L = x - xt + x0;
    return 0.37 * L / Math.pow(L * Re, 0.2);
  }

  function panel(ctx, y0, h, Re, xt, title, sub) {
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), red = cssVar('--danger'), stg = cssVar('--stage');
    const small = W < 520, c = W * (small ? 0.74 : 0.62), x0 = (W - c) / 2, yc = y0 + h * 0.58, EX = st.exag;
    const P = (x, y) => [x0 + x * c, yc - y * c];
    // boundary layer (exaggerated ×EX) on both surfaces
    [1, -1].forEach(s => {
      for (const part of ['lam', 'turb']) {
        ctx.beginPath(); let f = true; const xs = [];
        for (let i = 0; i <= 120; i++) { const x = i / 120; if (part === 'lam' ? x > xt : x < xt) continue; xs.push(x); }
        if (xs.length < 2) continue;
        xs.forEach(x => { const p = P(x, s * yt(x)); f ? ctx.moveTo(...p) : ctx.lineTo(...p); f = false; });
        for (let k = xs.length - 1; k >= 0; k--) { const x = xs[k]; ctx.lineTo(...P(x, s * (yt(x) + EX * delta(x, Re, xt)))); }
        ctx.closePath(); ctx.fillStyle = part === 'lam' ? acc : a2; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
      }
    });
    // airfoil
    ctx.beginPath(); for (let i = 0; i <= 80; i++) { const x = 0.5 * (1 - Math.cos(Math.PI * i / 80)); const p = P(x, yt(x)); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }
    for (let i = 80; i >= 0; i--) { const x = 0.5 * (1 - Math.cos(Math.PI * i / 80)); ctx.lineTo(...P(x, -yt(x))); } ctx.closePath();
    ctx.fillStyle = cssVar('--surface'); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
    // transition marker
    if (xt > 0 && xt < 1) { const p = P(xt, yt(xt)), q = P(xt, yt(xt) + EX * delta(xt, Re, xt) + 0.06); ctx.strokeStyle = red; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'transition x/c = ' + xt.toFixed(2), q[0], q[1] - 4, red, xt > 0.6 ? 'right' : 'left', true, stg); }
    else label(ctx, xt >= 1 ? 'laminar to the trailing edge' : 'turbulent from the leading edge', P(0.5, 0)[0], y0 + 20, red, 'center', true, stg);
    label(ctx, title, 12, y0 + 18, ink, 'left', true, stg);
    label(ctx, sub, 12, y0 + 34, soft, 'left', false, stg);
  }

  function draw() {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const fmtRe = r => (r / 1e6 >= 1 ? (r / 1e6).toFixed(r / 1e6 >= 10 ? 0 : 1) + ' million' : Math.round(r / 1e3) + ' thousand');
    panel(ctx, 0, H / 2, S.Rem, S.xm, 'Wind-tunnel model (1:' + st.scale + ')', 'Re = ' + fmtRe(S.Rem) + ',  chord ' + (S.cm * 100).toFixed(1) + ' cm');
    ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, H / 2); ctx.lineTo(W - 10, H / 2); ctx.stroke();
    panel(ctx, H / 2, H / 2, S.Ref, S.xf, 'Aircraft in flight', 'Re = ' + fmtRe(S.Ref) + ',  chord ' + st.c.toFixed(1) + ' m');
    label(ctx, 'boundary layer ×' + st.exag + ' (blue laminar, orange turbulent)', W - 12, H - 8, cssVar('--ink-soft'), 'right', false, cssVar('--stage'));
  }

  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.45 : 0.8), PW = gg.w, PH = gg.h, ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), red = cssVar('--danger'), ink = cssVar('--ink');
    const L = 52, Rm = 14, T = 24, B = 34, lx0 = 4, lx1 = 9, ly0 = Math.log10(0.002), ly1 = Math.log10(0.05);
    const px = r => L + (Math.log10(r) - lx0) / (lx1 - lx0) * (PW - L - Rm), py = c => PH - B - (Math.log10(c) - ly0) / (ly1 - ly0) * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let e = lx0; e <= lx1; e++) { ctx.beginPath(); ctx.moveTo(px(10 ** e), T); ctx.lineTo(px(10 ** e), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText('10' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[e], px(10 ** e), PH - B + 15); }
    [0.002, 0.005, 0.01, 0.02, 0.05].forEach(c => { ctx.beginPath(); ctx.moveTo(L, py(c)); ctx.lineTo(PW - Rm, py(c)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(c.toString(), L - 6, py(c) + 4); });
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText('profile drag c_d (log)', 6, 14); ctx.textAlign = 'right'; ctx.fillText('chord Reynolds number Re (log)', PW - Rm, PH - 4); ctx.textAlign = 'left';
    const curve = (fn, col, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let f = true;
      for (let i = 0; i <= 200; i++) { const r = 10 ** (lx0 + (lx1 - lx0) * i / 200), y = fn(r); if (y < 0.0015 || y > 0.06) { f = true; continue; } f ? ctx.moveTo(px(r), py(y)) : ctx.lineTo(px(r), py(y)); f = false; } ctx.stroke(); ctx.setLineDash([]); };
    curve(r => cd(r, 1), acc, 1.3, [5, 4]); curve(r => cd(r, 0), a2, 1.3, [5, 4]);
    curve(r => cd(r, xtr(r)), ink, 2.6);
    [[S.Rem, S.cdm, 'model'], [S.Ref, S.cdf, 'flight']].forEach(([r, c, t]) => { if (r < 10 ** lx0 || r > 10 ** lx1) return; ctx.fillStyle = red; ctx.beginPath(); ctx.arc(px(r), py(c), 5.5, 0, 2 * Math.PI); ctx.fill();
      ctx.font = '600 11.5px Inter, system-ui, sans-serif'; ctx.fillText(t, px(r) + 8, py(c) - 8); });
    const lx = PW - Rm - 190, ly = T + 8; ctx.font = '11px Inter, system-ui, sans-serif';
    [[acc, 'all laminar', [5, 4]], [a2, 'all turbulent', [5, 4]], [ink, 'with transition (current setting)', []]].forEach(([c, t, d], k) => { ctx.setLineDash(d); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly + k * 15); ctx.lineTo(lx + 18, ly + k * 15); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = soft; ctx.fillText(t, lx + 24, ly + k * 15 + 4); });
  }

  function readouts() {
    const e = v => { const p = Math.floor(Math.log10(v)); return (v / 10 ** p).toFixed(2) + ' × 10' + String(p).split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]).join(''); };
    $('re-ref').textContent = e(S.Ref); $('re-rem').textContent = e(S.Rem);
    $('re-xt').textContent = S.xm.toFixed(2) + ' / ' + S.xf.toFixed(2);
    $('re-cd').textContent = (S.cdm * 1e4).toFixed(0) + ' / ' + (S.cdf * 1e4).toFixed(0);
    $('re-mach').textContent = S.Mm.toFixed(2) + ' / ' + S.M.toFixed(2);
    $('re-vm').textContent = S.Vmatch > 2000 ? '> 2000 m/s' : S.Vmatch.toFixed(0) + ' m/s';
    $('re-atm').textContent = `At ${(st.h / 1000).toFixed(1)} km: T = ${S.A.T.toFixed(1)} K, ρ = ${S.A.rho.toFixed(3)} kg/m³, μ = ${(S.A.mu * 1e5).toFixed(3)} × 10⁻⁵ Pa s. Tunnel at sea-level temperature, ${st.pt} atm.`;
  }

  function update() { solve(); draw(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('re-c', v => st.c = v, v => v.toFixed(1) + ' m');
  bind('re-v', v => st.V = v, v => v.toFixed(0) + ' m/s');
  bind('re-h', v => st.h = v, v => (v / 1000).toFixed(1) + ' km');
  bind('re-s', v => st.scale = v, v => '1 : ' + v);
  bind('re-vt', v => st.Vt = v, v => v.toFixed(0) + ' m/s');
  bind('re-pt', v => st.pt = v, v => v.toFixed(1) + ' atm');
  bind('re-t', v => st.t = v / 100, v => v.toFixed(0) + '%');
  bind('re-rt', v => st.Ret = Math.pow(10, v), v => (Math.pow(10, v) / 1e6).toFixed(2) + ' million');
  bind('re-trip', v => st.trip = v / 100, v => v.toFixed(0) + '%');
  document.querySelectorAll('[data-tr]').forEach(b => b.addEventListener('click', () => { st.mode = b.dataset.tr; document.querySelectorAll('[data-tr]').forEach(x => x.classList.toggle('on', x === b));
    $('re-rt-box').style.display = st.mode === 'turb' ? 'none' : ''; $('re-trip-box').style.display = st.mode === 'trip' ? '' : 'none'; schedule(); }));
  st.exag = 5;
  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.5 : 0.95); W = gg.w; H = gg.h; dpr = gg.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  window.__re = { st, get S() { return S; }, isa, cf, cd, xtr, dTE };
})();
