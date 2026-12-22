/* =========================================================
   Lesson 20: Secondary flows in a bend
   Inlet shear u(z) (endwall boundary layers) turned through ε:
     streamwise vorticity ω_s = −2 ε du/dz   (Squire–Winter, small turning)
   Cross-section: ∇²ψ = −ω_s, ψ = 0 on the walls; v_r = ∂ψ/∂z, v_z = −∂ψ/∂r
   ========================================================= */

(function () {
  const cv = document.getElementById('sf-flow'), pc = document.getElementById('sf-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id), D = Math.PI / 180, TAU = 2 * Math.PI;
  const st = { eps: 30 * D, d: 0.25, AR: 1.5, view: 'cross', particles: true };

  // ---------- inlet profile (sine boundary layers on both endwalls, z ∈ [0, 1]) ----------
  const uz = z => { const d = Math.min(z, 1 - z); return d >= st.d ? 1 : Math.sin(Math.PI / 2 * d / st.d); };
  const dudz = z => { const d = Math.min(z, 1 - z); if (d >= st.d) return 0; const g = Math.PI / (2 * st.d) * Math.cos(Math.PI / 2 * d / st.d); return z < 0.5 ? g : -g; };

  let S;
  function solve() {
    const NZ = 48, NR = Math.round(NZ * st.AR), dz = 1 / NZ, dr = st.AR / NR;
    const psi = []; for (let i = 0; i <= NR; i++) psi.push(new Float64Array(NZ + 1));
    const src = []; for (let j = 0; j <= NZ; j++) src.push(2 * st.eps * dudz(j * dz));   // −ω_s
    const cr = 1 / (dr * dr), cz = 1 / (dz * dz), cc = 2 * (cr + cz), w = 1.88;
    for (let it = 0; it < 900; it++) for (let i = 1; i < NR; i++) for (let j = 1; j < NZ; j++) {
      const g = (cr * (psi[i + 1][j] + psi[i - 1][j]) + cz * (psi[i][j + 1] + psi[i][j - 1]) + src[j]) / cc; psi[i][j] += w * (g - psi[i][j]); }
    const VR = [], VZ = []; let vmax = 1e-9;
    for (let i = 0; i <= NR; i++) { VR.push(new Float64Array(NZ + 1)); VZ.push(new Float64Array(NZ + 1));
      for (let j = 0; j <= NZ; j++) { const jm = Math.max(0, j - 1), jp = Math.min(NZ, j + 1), im = Math.max(0, i - 1), ip = Math.min(NR, i + 1);
        VR[i][j] = (psi[i][jp] - psi[i][jm]) / ((jp - jm) * dz); VZ[i][j] = -(psi[ip][j] - psi[im][j]) / ((ip - im) * dr); vmax = Math.max(vmax, Math.hypot(VR[i][j], VZ[i][j])); } }
    // orientation: near the endwalls the secondary flow must go towards the inner (convex) wall, r = 0
    const im = NR >> 1, jw = 2, sgn = VR[im][jw] > 0 ? -1 : 1;
    if (sgn < 0) for (let i = 0; i <= NR; i++) for (let j = 0; j <= NZ; j++) { VR[i][j] *= -1; VZ[i][j] *= -1; psi[i][j] *= -1; }
    // passage-vortex centre (lower half): extreme of ψ
    let pe = 0, ic = im, jc = NZ >> 2; for (let i = 1; i < NR; i++) for (let j = 1; j < NZ / 2; j++) if (Math.abs(psi[i][j]) > Math.abs(pe)) { pe = psi[i][j]; ic = i; jc = j; }
    const jn = Math.max(1, Math.round(0.05 * NZ)), jcore = Math.round(Math.min(0.45, st.d + 0.08) * NZ);
    S = { NR, NZ, dr, dz, psi, VR, VZ, vmax, zc: jc * dz, rc: ic * dr, mid: im,
      over: -VR[im][jn], under: VR[im][jcore], wsMax: 2 * st.eps * Math.PI / (2 * st.d), G: 2 * st.eps * st.AR };
  }
  function vsec(r, z) {
    const fi = Math.max(0, Math.min(S.NR - 1e-6, r / S.dr)), fj = Math.max(0, Math.min(S.NZ - 1e-6, z / S.dz)), i = fi | 0, j = fj | 0, a = fi - i, c = fj - j;
    const B = A => A[i][j] * (1 - a) * (1 - c) + A[i + 1][j] * a * (1 - c) + A[i][j + 1] * (1 - a) * c + A[i + 1][j + 1] * a * c;
    return [B(S.VR), B(S.VZ)];
  }

  // ---------- drawing ----------
  let W, H, dpr;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  const hex = c => { c = c.trim(); if (c[0] === '#' && c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };
  function label(ctx, txt, x, y, col, align, bold, box) {
    ctx.font = (bold ? '600 ' : '') + (W < 520 ? 11 : 12) + 'px Inter, system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    if (box) { const w = ctx.measureText(txt).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.fillStyle = box; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 4, y - 12, w + 8, 17); ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  function arrow(ctx, x1, y1, x2, y2, hs) {
    const an = Math.atan2(y2 - y1, x2 - x1); if (Math.hypot(x2 - x1, y2 - y1) < 2.5) return;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(an - 0.45), y2 - hs * Math.sin(an - 0.45)); ctx.lineTo(x2 - hs * Math.cos(an + 0.45), y2 - hs * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill();
  }

  let P = [];
  function seed() { P = []; for (let k = 0; k < 220; k++) P.push([Math.random() * st.AR, Math.random()]); }
  function stepP(dt) { const k = 0.35 / S.vmax; P.forEach(p => { const [u, v] = vsec(p[0], p[1]); p[0] = Math.max(0.005, Math.min(st.AR - 0.005, p[0] + u * k * dt)); p[1] = Math.max(0.005, Math.min(0.995, p[1] + v * k * dt)); }); }

  function drawCross() {
    const ctx = cv.getContext('2d'), small = W < 520;
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), red = cssVar('--danger'), stg = cssVar('--stage');
    const sc = Math.min((W - (small ? 100 : 200)) / st.AR, H - 70), bw = st.AR * sc, bh = sc, x0 = (W - bw) / 2, y0 = (H - bh) / 2 + 6;
    const T = (r, z) => [x0 + r * sc, y0 + bh - z * sc];
    // streamwise velocity deficit in the boundary layers
    const stage = hex(cssVar('--stage')), cB = hex(cssVar('--accent'));
    for (let j = 0; j < 60; j++) { const z = (j + 0.5) / 60, t = 0.45 * (1 - uz(z)); ctx.fillStyle = 'rgb(' + stage.map((v, k) => Math.round(v + (cB[k] - v) * t)).join(',') + ')'; const [a, b] = T(0, (j + 1) / 60); ctx.fillRect(a, b, bw, bh / 60 + 0.6); }
    // ψ contours (the two passage vortices)
    ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.globalAlpha = 0.7;
    const pm = Math.max(...S.psi.map(r => Math.max(...r.map(Math.abs))));
    for (let k = 1; k <= 6; k++) [-1, 1].forEach(s => { const lv = s * pm * k / 7; ctx.beginPath();
      for (let i = 0; i < S.NR; i++) for (let j = 0; j < S.NZ; j++) { const a = S.psi[i][j], b = S.psi[i + 1][j], c = S.psi[i + 1][j + 1], d = S.psi[i][j + 1], pts = [];
        const e = (v1, v2, r1, z1, r2, z2) => { if ((v1 - lv) * (v2 - lv) < 0) { const t = (lv - v1) / (v2 - v1); pts.push(T((r1 + (r2 - r1) * t) * S.dr, (z1 + (z2 - z1) * t) * S.dz)); } };
        e(a, b, i, j, i + 1, j); e(b, c, i + 1, j, i + 1, j + 1); e(c, d, i + 1, j + 1, i, j + 1); e(d, a, i, j + 1, i, j);
        if (pts.length >= 2) { ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); } }
      ctx.stroke(); });
    ctx.globalAlpha = 1;
    // secondary velocity arrows
    ctx.strokeStyle = ctx.fillStyle = red; ctx.lineWidth = 1.4; const n = small ? 8 : 11, L = sc * 0.09 / S.vmax;
    for (let a = 0; a < Math.round(n * st.AR); a++) for (let b = 0; b < n; b++) { const r = (a + 0.5) / Math.round(n * st.AR) * st.AR, z = (b + 0.5) / n, [vr, vzz] = vsec(r, z), p = T(r, z);
      arrow(ctx, p[0], p[1], p[0] + vr * L, p[1] - vzz * L, 4.5); }
    if (st.particles) { ctx.fillStyle = ink; ctx.globalAlpha = 0.7; P.forEach(p => { const q = T(p[0], p[1]); ctx.beginPath(); ctx.arc(q[0], q[1], 1.6, 0, TAU); ctx.fill(); }); ctx.globalAlpha = 1; }
    // walls
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, bw, bh);
    label(ctx, small ? 'inner' : 'inner (convex) wall', x0 - 8, y0 + bh / 2, ink, 'right', true);
    label(ctx, small ? 'outer' : 'outer (concave) wall', x0 + bw + 8, y0 + bh / 2, ink, 'left', true);
    label(ctx, 'endwall', x0 + bw / 2, y0 + bh + 16, soft, 'center'); label(ctx, 'endwall', x0 + bw / 2, y0 - 6, soft, 'center');
    label(ctx, 'cross-section at the bend exit, looking downstream', 12, 16, ink, 'left', true, stg);
    if (S.vmax > 0) { const pv = T(S.rc, S.zc); label(ctx, 'passage vortex', pv[0], pv[1] + 4, ink, 'center', true, stg); }
  }

  function drawTop(time) {
    const ctx = cv.getContext('2d'), small = W < 520;
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), stg = cssVar('--stage');
    // bend: inner radius Ri, width (in span units) AR; turning ε anticlockwise about the bend centre
    const eps = Math.max(st.eps, 2 * D), Ri = 1.4, Ro = Ri + st.AR, Lin = 1.2, Lout = 1.2;
    // extent → scale
    const pts = []; for (let k = 0; k <= 40; k++) { const a = -Math.PI / 2 + eps * k / 40; pts.push([Ro * Math.cos(a), Ro * Math.sin(a)], [Ri * Math.cos(a), Ri * Math.sin(a)]); }
    const ea = -Math.PI / 2 + eps, tx = -Math.sin(ea), ty = Math.cos(ea);
    pts.push([-Lin, -Ro], [-Lin, -Ri], [Ro * Math.cos(ea) + Lout * tx, Ro * Math.sin(ea) + Lout * ty], [Ri * Math.cos(ea) + Lout * tx, Ri * Math.sin(ea) + Lout * ty]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys);
    const sc = Math.min((W - 40) / (mxx - mnx), (H - 50) / (mxy - mny)), ox = (W - (mxx - mnx) * sc) / 2 - mnx * sc, oy = (H + (mxy - mny) * sc) / 2 + mny * sc + 10;
    const T = (x, y) => [ox + x * sc, oy - y * sc];
    // path for a fluid line at radius r (from the inner wall: r0 ∈ [0, AR]) and height z: straight, arc, straight; near walls it drifts inwards
    const path = (r0, z) => { const out = [], vr = vsec(st.AR / 2, z)[0], u = Math.max(uz(z), 0.3);
      let r = r0; out.push(T(-Lin, -(Ri + r))); out.push(T(0, -(Ri + r)));
      const N = 60; for (let k = 1; k <= N; k++) { const f = k / N, a = -Math.PI / 2 + eps * f, R = Ri + r; r = Math.max(0.02, Math.min(st.AR - 0.02, r + (vr * f / u) * (R * eps / N))); out.push(T((Ri + r) * Math.cos(a), (Ri + r) * Math.sin(a))); }
      const e = [(Ri + r) * Math.cos(ea), (Ri + r) * Math.sin(ea)];
      out.push(T(e[0] + Lout * tx, e[1] + Lout * ty));                 // straight exit duct: the line keeps its position
      return out; };
    // walls
    ctx.fillStyle = cssVar('--surface'); ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
    const wall = R => { ctx.beginPath(); ctx.moveTo(...T(-Lin, -R)); ctx.lineTo(...T(0, -R)); for (let k = 0; k <= 60; k++) { const a = -Math.PI / 2 + eps * k / 60; ctx.lineTo(...T(R * Math.cos(a), R * Math.sin(a))); }
      ctx.lineTo(...T(R * Math.cos(ea) + Lout * tx, R * Math.sin(ea) + Lout * ty)); ctx.stroke(); };
    wall(Ri); wall(Ro);
    // midspan lines (blue) and near-endwall lines (orange)
    const lines = [[acc, 0.5, 2], [a2, 0.04, 2.2]];
    const draws = [];
    lines.forEach(([col, z, w]) => { for (let k = 1; k <= 5; k++) { const p = path(st.AR * k / 6, z); draws.push([p, col, w, z]); } });
    draws.forEach(([p, col, w]) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke(); });
    // moving dots along the lines
    if (st.particles) { const t = (time / 1000) * 0.25 % 1; draws.forEach(([p, col, w, z]) => { ctx.fillStyle = col; const sp = z < 0.3 ? uz(z) : 1;
      for (let m = 0; m < 3; m++) { const f = ((t * sp + m / 3) % 1) * (p.length - 1), i = Math.floor(f), g = f - i, a = p[i], b = p[Math.min(p.length - 1, i + 1)]; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, 3, 0, TAU); ctx.fill(); } }); }
    label(ctx, 'top view of the bend', 12, 16, ink, 'left', true, stg);
    const pi = T(-Lin * 0.5, -Ri), po = T(-Lin * 0.5, -Ro);
    label(ctx, 'inner wall', pi[0], pi[1] - 6, soft, 'center', false, stg); label(ctx, 'outer wall', po[0], po[1] + 16, soft, 'center', false, stg);
    label(ctx, '— midspan (core)', W - 12, H - 28, acc, 'right', true, stg); label(ctx, '— next to the endwall', W - 12, H - 10, a2, 'right', true, stg);
  }

  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    st.view === 'cross' ? drawCross() : drawTop(time);
  }

  // ---------- plot: u(z) and v_r(z) at mid-width ----------
  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.4 : 0.75), PW = gg.w, PH = gg.h, ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const acc = cssVar('--accent'), red = cssVar('--danger'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), L = 46, Rm = 14, T = 24, B = 32;
    const vm = Math.max(0.05, ...S.VR[S.mid].map(Math.abs)), k = 0.9 / vm;
    const xr = [-1, 1.1], yr = [0, 1], px = x => L + (x - xr[0]) / (xr[1] - xr[0]) * (PW - L - Rm), py = y => PH - B - y * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let x = -1; x <= 1.0001; x += 0.5) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText(x.toFixed(1), px(x), PH - B + 15); }
    for (let y = 0; y <= 1.0001; y += 0.25) { ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(y.toFixed(2), L - 6, py(y) + 4); }
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText('z / H (endwall to endwall)', 6, 14); ctx.textAlign = 'right'; ctx.fillText('u/U (blue),  v_r scaled (red, + = outwards)', PW - Rm, PH - 4); ctx.textAlign = 'left';
    ctx.strokeStyle = faint; ctx.beginPath(); ctx.moveTo(px(0), T); ctx.lineTo(px(0), PH - B); ctx.stroke();
    ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.beginPath(); for (let j = 0; j <= 100; j++) { const z = j / 100; j ? ctx.lineTo(px(uz(z)), py(z)) : ctx.moveTo(px(uz(z)), py(z)); } ctx.stroke();
    ctx.strokeStyle = red; ctx.lineWidth = 2.4; ctx.beginPath(); for (let j = 0; j <= S.NZ; j++) { const z = j * S.dz, v = S.VR[S.mid][j] * k; j ? ctx.lineTo(px(v), py(z)) : ctx.moveTo(px(v), py(z)); } ctx.stroke();
    ctx.fillStyle = soft; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillText('largest |v_r| = ' + (vm).toFixed(3) + ' U', px(-0.95), T + 12);
  }

  function readouts() {
    $('sf-ws').textContent = S.wsMax.toFixed(2);
    $('sf-g').textContent = S.G.toFixed(2);
    $('sf-v').textContent = S.vmax.toFixed(3);
    $('sf-over').textContent = S.over.toFixed(3);
    $('sf-under').textContent = S.under.toFixed(3);
    $('sf-zc').textContent = S.zc.toFixed(2);
    $('sf-big').hidden = st.eps <= 30 * D;
  }

  function update() { solve(); seed(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('sf-eps', v => st.eps = v * D, v => v.toFixed(0) + '°');
  bind('sf-d', v => st.d = v, v => v.toFixed(2));
  bind('sf-ar', v => st.AR = v, v => v.toFixed(2));
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { st.view = b.dataset.view; document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b)); }));
  $('sf-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.52 : 0.9); W = gg.w; H = gg.h; dpr = gg.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  let visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (visible && W && S) { if (st.view === 'cross') stepP(dt); draw(t); } requestAnimationFrame(loop); })(performance.now());
  window.__sf = { st, get S() { return S; }, solve, uz, dudz };
})();
