/* =========================================================
   Lesson 19: Vorticity and circulation
   Circulation Γ = ∮ V·ds = ∬ ω dA (Stokes), ω = ∂v/∂x − ∂u/∂y (counter-clockwise positive)
   Vortex stretching: Kelvin's theorem keeps Γ = ω A constant on a material tube;
   with viscosity the core under axial strain a tends to r_c² = 4ν/a (Burgers).
   ========================================================= */

(function () {
  const cv = document.getElementById('vo-flow'), pc = document.getElementById('vo-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id);
  const st = { mode: 'loop', flow: 'rankine', G: 1, rc: 0.35, cx: 1.05, cy: 0.25, R: 0.45, shape: 'circle', particles: true,
    a: 1, nu: 0, t: 0, playing: true };
  const TAU = 2 * Math.PI;

  // ---------- velocity fields (domain x ∈ [−2, 2], y ∈ [−1.1, 1.1], Γ in arbitrary units) ----------
  const FLOWS = {
    solid: { name: 'Solid-body rotation', vel: (x, y) => { const O = st.G / (TAU * 0.5); return [-O * y, O * x]; }, om: () => 2 * st.G / (TAU * 0.5) },
    free: { name: 'Free (potential) vortex', vel: (x, y) => { const r2 = Math.max(x * x + y * y, 1e-4), k = st.G / TAU; return [-k * y / r2, k * x / r2]; }, om: () => 0, point: true },
    rankine: { name: 'Rankine vortex', vel: (x, y) => { const r2 = Math.max(x * x + y * y, 1e-6), rc2 = st.rc * st.rc, k = st.G / TAU;
      return r2 < rc2 ? [-k * y / rc2, k * x / rc2] : [-k * y / r2, k * x / r2]; }, om: (x, y) => (x * x + y * y < st.rc * st.rc ? st.G / (Math.PI * st.rc * st.rc) : 0) },
    oseen: { name: 'Lamb–Oseen vortex', vel: (x, y) => { const r2 = Math.max(x * x + y * y, 1e-6), k = st.G / TAU * (1 - Math.exp(-r2 / (st.rc * st.rc))) / r2; return [-k * y, k * x]; },
      om: (x, y) => st.G / (Math.PI * st.rc * st.rc) * Math.exp(-(x * x + y * y) / (st.rc * st.rc)) },
    shear: { name: 'Simple shear u = k y', vel: (x, y) => [st.G * 0.6 * y, 0], om: () => -st.G * 0.6 }
  };

  // circulation by line integral and by area integral of ω
  function contour(n) {
    const pts = [];
    if (st.shape === 'circle') for (let i = 0; i <= n; i++) { const t = TAU * i / n; pts.push([st.cx + st.R * Math.cos(t), st.cy + st.R * Math.sin(t)]); }
    else { const s = st.R, c = [[st.cx - s, st.cy - s], [st.cx + s, st.cy - s], [st.cx + s, st.cy + s], [st.cx - s, st.cy + s], [st.cx - s, st.cy - s]];
      const m = n / 4; for (let k = 0; k < 4; k++) for (let i = 0; i < m; i++) { const f = i / m; pts.push([c[k][0] + (c[k + 1][0] - c[k][0]) * f, c[k][1] + (c[k + 1][1] - c[k][1]) * f]); } pts.push(c[4]); }
    return pts;
  }
  const inside = (x, y) => st.shape === 'circle' ? (x - st.cx) ** 2 + (y - st.cy) ** 2 < st.R * st.R : Math.abs(x - st.cx) < st.R && Math.abs(y - st.cy) < st.R;
  let S;
  function solveLoop() {
    const F = FLOWS[st.flow], pts = contour(800);
    let G1 = 0; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], [u, v] = F.vel((x0 + x1) / 2, (y0 + y1) / 2); G1 += u * (x1 - x0) + v * (y1 - y0); }
    let G2 = 0; const n = 220, x0 = st.cx - st.R, y0 = st.cy - st.R, h = 2 * st.R / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = x0 + (i + 0.5) * h, y = y0 + (j + 0.5) * h; if (inside(x, y)) G2 += F.om(x, y) * h * h; }
    if (F.point && inside(0, 0)) G2 += st.G;
    const area = st.shape === 'circle' ? Math.PI * st.R * st.R : 4 * st.R * st.R;
    S = { G1, G2, area, mean: G2 / area, enc: inside(0, 0) };
  }
  // stretching: Gaussian core, axial strain a, d(rc²)/dt = −a rc² + 4ν
  function solveStretch() {
    const r0 = 1, a = st.a, t = st.t, eq = 4 * st.nu / a, r2 = eq + (r0 * r0 - eq) * Math.exp(-a * t);
    S = { L: Math.exp(a * t), r: Math.sqrt(r2), om: r0 * r0 / r2, req: Math.sqrt(eq), t };
  }
  function solve() { st.mode === 'loop' ? solveLoop() : solveStretch(); S.mode = st.mode; }

  // ---------- drawing ----------
  let W, H, dpr, sc, ox, oy;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  const toS = (x, y) => [ox + x * sc, oy - y * sc], toW = (px, py) => [(px - ox) / sc, (oy - py) / sc];
  function label(ctx, txt, x, y, col, align, bold, box) {
    ctx.font = (bold ? '600 ' : '') + (W < 520 ? 11 : 12) + 'px Inter, system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    if (box) { const w = ctx.measureText(txt).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.fillStyle = box; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 4, y - 12, w + 8, 17); ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  const hex = c => { c = c.trim(); if (c[0] === '#' && c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };

  // tracer particles advected by the field
  let P = [];
  function seed() { P = []; for (let i = 0; i < (W < 520 ? 160 : 320); i++) P.push(rnd()); }
  const rnd = () => [-2.1 + Math.random() * 4.2, -1.15 + Math.random() * 2.3, Math.random() * 3];
  function stepParticles(dt) {
    const F = FLOWS[st.flow];
    P.forEach((p, i) => {
      const [u1, v1] = F.vel(p[0], p[1]), [u2, v2] = F.vel(p[0] + u1 * dt / 2, p[1] + v1 * dt / 2);
      p[0] += u2 * dt; p[1] += v2 * dt; p[2] += dt;
      if (Math.abs(p[0]) > 2.2 || Math.abs(p[1]) > 1.25 || p[0] * p[0] + p[1] * p[1] < 0.0025 || p[2] > 8) {
        P[i] = rnd(); if (st.flow === 'shear') { P[i][0] = (st.G * P[i][1] > 0 ? -2.15 : 2.15); } }
    });
  }

  let wheelAng = 0; const shade = { key: '', cv: document.createElement('canvas') };
  function buildShade(key, F) {
    const c = shade.cv, w = Math.round(W / 2), h = Math.round(H / 2); c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h);
    const stage = hex(cssVar('--stage')), cpos = hex(cssVar('--accent-2')), cneg = hex(cssVar('--accent')), om0 = Math.max(1e-9, Math.abs(F.om(0, 0)));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [x, y] = toW(i * 2 + 1, j * 2 + 1), q = F.om(x, y) / om0, t = Math.min(1, Math.abs(q)) * 0.45, col = q > 0 ? cpos : cneg, k = 4 * (j * w + i);
      img.data[k] = stage[0] + (col[0] - stage[0]) * t; img.data[k + 1] = stage[1] + (col[1] - stage[1]) * t; img.data[k + 2] = stage[2] + (col[2] - stage[2]) * t; img.data[k + 3] = 255; }
    g.putImageData(img, 0, 0); shade.key = key;
  }
  function drawLoop(time) {
    const ctx = cv.getContext('2d'), F = FLOWS[st.flow];
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), red = cssVar('--danger'), stg = cssVar('--stage');
    // vorticity shading, rendered once per parameter set into an off-screen canvas
    if (st.flow !== 'free') { const key = [st.flow, st.G, st.rc, W, H, cssVar('--stage'), cssVar('--accent')].join('|');
      if (shade.key !== key) buildShade(key, F); ctx.drawImage(shade.cv, 0, 0, W, H); }
    if (st.flow === 'free') { const [x, y] = toS(0, 0); ctx.fillStyle = a2; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); label(ctx, 'all the vorticity is at the centre', x + 8, y - 8, a2, 'left', true, stg); }
    // particles
    if (st.particles) { ctx.fillStyle = soft; ctx.globalAlpha = 0.75; P.forEach(p => { const [x, y] = toS(p[0], p[1]); ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.fill(); }); ctx.globalAlpha = 1; }
    // paddle wheels: fixed vorticity meters, spinning at ω/2
    const wheels = [[-1.5, 0.6], [-1.5, -0.6], [0, 0], [1.5, 0.6], [1.5, -0.6], [-0.75, 0], [0.75, 0]];
    wheels.forEach(([x, y]) => { const [px, py] = toS(x, y), ang = wheelAng * F.om(x, y) / 2 + (F.point && x === 0 && y === 0 ? 0 : 0), r = W < 520 ? 9 : 12;
      if (F.point && x === 0 && y === 0) return;
      ctx.strokeStyle = ink; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + r * Math.cos(a), py - r * Math.sin(a)); ctx.stroke(); }
      ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(px, py, 2.5, 0, TAU); ctx.fill(); });
    // the contour, with arrows showing the direction of integration (counter-clockwise)
    const pts = contour(160);
    ctx.strokeStyle = red; ctx.lineWidth = 2.6; ctx.setLineDash([8, 5]); ctx.lineDashOffset = -time / 60; ctx.beginPath(); pts.forEach((p, i) => { const q = toS(...p); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = red; [0, 40, 80, 120].forEach(i => { const a = toS(...pts[i]), b = toS(...pts[i + 3]), an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      ctx.beginPath(); ctx.moveTo(b[0] + 7 * Math.cos(an), b[1] + 7 * Math.sin(an)); ctx.lineTo(b[0] + 7 * Math.cos(an + 2.5), b[1] + 7 * Math.sin(an + 2.5)); ctx.lineTo(b[0] + 7 * Math.cos(an - 2.5), b[1] + 7 * Math.sin(an - 2.5)); ctx.closePath(); ctx.fill(); });
    const [lx, ly] = toS(st.cx, st.cy + (st.shape === 'circle' ? st.R : st.R));
    label(ctx, 'Γ = ' + S.G1.toFixed(3), lx, ly - 8, red, 'center', true, stg);
    label(ctx, F.name, 12, 20, ink, 'left', true, stg);
    label(ctx, W < 520 ? 'drag the loop' : 'drag the red loop anywhere', W - 12, 20, soft, 'right', false, stg);
  }

  function drawStretch(time) {
    const ctx = cv.getContext('2d');
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), stg = cssVar('--stage');
    const small = W < 520, cxT = W * (small ? 0.3 : 0.3), cy = H / 2, L0 = H * 0.3, L = Math.min(H * 0.88, L0 * S.L), r0 = small ? 34 : 46, r = r0 * S.r;
    // strain flow arrows: in radially, out along the axis
    ctx.strokeStyle = ctx.fillStyle = soft; ctx.lineWidth = 1.4;
    const arr = (x1, y1, x2, y2) => { const an = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 7 * Math.cos(an - 0.45), y2 - 7 * Math.sin(an - 0.45)); ctx.lineTo(x2 - 7 * Math.cos(an + 0.45), y2 - 7 * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill(); };
    arr(cxT, cy - L / 2 - 4, cxT, cy - L / 2 - 30); arr(cxT, cy + L / 2 + 4, cxT, cy + L / 2 + 30);
    [-1, 1].forEach(s => { arr(cxT + s * (r + 60), cy - 30, cxT + s * (r + 20), cy - 30); arr(cxT + s * (r + 60), cy + 30, cxT + s * (r + 20), cy + 30); });
    // the tube, shaded by vorticity
    const t = Math.min(1, 0.15 + 0.12 * S.om);
    ctx.fillStyle = a2; ctx.globalAlpha = t; ctx.fillRect(cxT - r, cy - L / 2, 2 * r, L); ctx.globalAlpha = 1;
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.strokeRect(cxT - r, cy - L / 2, 2 * r, L);
    ctx.beginPath(); ctx.ellipse(cxT, cy - L / 2, r, r * 0.3, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cxT, cy + L / 2, r, r * 0.3, 0, 0, Math.PI); ctx.stroke();
    // swirl arrows around the tube
    ctx.strokeStyle = ctx.fillStyle = acc; ctx.lineWidth = 1.6;
    for (let k = -1; k <= 1; k++) { const yy = cy + k * L * 0.3; ctx.beginPath(); ctx.ellipse(cxT, yy, r + 8, (r + 8) * 0.3, 0, 0.2, Math.PI - 0.2); ctx.stroke(); }
    label(ctx, 'vortex tube', cxT, cy + L / 2 + 50 > H ? H - 6 : cy + L / 2 + 48, ink, 'center', true, stg);
    // cross-section with particles in solid-body rotation at ω/2 (fixed reference size so the shrink is visible)
    const cx2 = W * (small ? 0.74 : 0.72), R0 = small ? 70 : 110, Rn = R0 * S.r;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx2, cy, R0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = a2; ctx.globalAlpha = t; ctx.beginPath(); ctx.arc(cx2, cy, Rn, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx2, cy, Rn, 0, TAU); ctx.stroke();
    ctx.fillStyle = ink; spinAng += 0;
    for (let i = 0; i < 24; i++) { const rr = Rn * (0.25 + 0.7 * ((i * 0.618) % 1)), an = i * 2.4 + spin; ctx.beginPath(); ctx.arc(cx2 + rr * Math.cos(an), cy - rr * Math.sin(an), 2.2, 0, TAU); ctx.fill(); }
    label(ctx, 'cross-section: dashed = initial core', cx2, cy + R0 + 20 > H - 4 ? H - 6 : cy + R0 + 20, soft, 'center', false, stg);
    if (st.nu > 0) { ctx.setLineDash([2, 3]); ctx.strokeStyle = acc; ctx.beginPath(); ctx.arc(cx2, cy, R0 * S.req, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'Burgers core', cx2 + R0 * S.req + 6, cy - 4, acc, 'left', true, stg); }
    label(ctx, 't = ' + S.t.toFixed(2) + ' (units of 1/a)', 12, 20, ink, 'left', true, stg);
  }
  let spin = 0, spinAng = 0;

  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    st.mode === 'loop' ? drawLoop(time) : drawStretch(time);
  }

  // ---------- plot ----------
  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.4 : 0.75), PW = gg.w, PH = gg.h, ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), L = 46, Rm = 14, T = 24, B = 32;
    let xr, yr, xl, yl, xt, yt;
    if (st.mode === 'loop') { if (st.flow === 'shear') { xr = [-1, 1]; yr = [-1, 1]; xl = 'y'; yl = 'u (blue), ω (orange), normalised'; } else { xr = [0, 2]; yr = [0, 1.05]; xl = 'radius r'; yl = 'v_θ / max (blue), ω / max (orange)'; } xt = st.flow === 'shear' ? 0.5 : 0.25; yt = st.flow === 'shear' ? 0.5 : 0.2; }
    else { xr = [0, 4]; yr = [0, Math.max(5, Math.ceil(Math.exp(4 * st.a * 0 + 0) ))]; const om4 = 1 / (4 * st.nu / st.a + Math.exp(-4)); yr = [0, Math.min(60, Math.ceil(Math.max(2, om4) / 5) * 5)]; xl = 'time a t'; yl = 'ω_max / ω₀ (orange),  r_c / r₀ × 10 (blue)'; xt = 1; yt = yr[1] > 20 ? 10 : 5; }
    const px = x => L + (x - xr[0]) / (xr[1] - xr[0]) * (PW - L - Rm), py = y => PH - B - (y - yr[0]) / (yr[1] - yr[0]) * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let x = Math.ceil(xr[0] / xt - 1e-9) * xt; x <= xr[1] + 1e-9; x += xt) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText(+x.toFixed(2), px(x), PH - B + 15); }
    for (let y = Math.ceil(yr[0] / yt - 1e-9) * yt; y <= yr[1] + 1e-9; y += yt) { ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(+y.toFixed(2), L - 6, py(y) + 4); }
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText(yl, 6, 14); ctx.textAlign = 'right'; ctx.fillText(xl, PW - Rm, PH - 4); ctx.textAlign = 'left';
    const curve = (fn, col, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / 200, y = fn(x); i ? ctx.lineTo(px(x), py(Math.max(yr[0], Math.min(yr[1], y)))) : ctx.moveTo(px(x), py(Math.max(yr[0], Math.min(yr[1], y)))); } ctx.stroke(); ctx.setLineDash([]); };
    if (st.mode === 'loop') {
      const F = FLOWS[st.flow];
      if (st.flow === 'shear') { curve(y => y, acc, 2.4); curve(() => -Math.sign(st.G) * 1, a2, 2.4); }
      else { let vm = 1e-9, om = 1e-9; for (let i = 1; i <= 200; i++) { const r = 2 * i / 200, v = F.vel(r, 0)[1]; vm = Math.max(vm, Math.abs(v)); om = Math.max(om, Math.abs(F.om(r, 0))); } om = Math.max(om, Math.abs(F.om(0, 0)));
        curve(r => Math.abs(F.vel(Math.max(r, st.flow === 'free' ? 0.02 : 1e-4), 0)[1]) / vm, acc, 2.4);
        if (st.flow === 'free') { ctx.fillStyle = a2; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillText('ω = 0 everywhere except r = 0', px(0.7), py(0.12)); }
        else curve(r => F.om(r, 0) / om, a2, 2.4);
        if (st.flow === 'rankine' || st.flow === 'oseen') { ctx.setLineDash([3, 3]); ctx.strokeStyle = faint; ctx.beginPath(); ctx.moveTo(px(st.rc), T); ctx.lineTo(px(st.rc), PH - B); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = faint; ctx.fillText('r_c', px(st.rc) + 4, T + 12); } }
    } else {
      const eq = 4 * st.nu / st.a, r2 = tt => eq + (1 - eq) * Math.exp(-tt);
      curve(tt => 1 / r2(tt), a2, 2.4); curve(tt => 10 * Math.sqrt(r2(tt)), acc, 2.4);
      curve(tt => Math.exp(tt), a2, 1.1, [5, 4]);
      ctx.strokeStyle = cssVar('--danger'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px(S.t * st.a), T); ctx.lineTo(px(S.t * st.a), PH - B); ctx.stroke();
      ctx.fillStyle = soft; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillText('dashed: inviscid, ω ∝ e^{at}', px(0.15), T + 12);
    }
  }

  // ---------- readouts ----------
  function readouts() {
    const rows = st.mode === 'loop'
      ? [['Line integral <span>∮ V·ds</span>', S.G1.toFixed(4)], ['Area integral <span>∬ ω dA</span>', S.G2.toFixed(4)], ['Enclosed area <span>A</span>', S.area.toFixed(3)],
         ['Mean vorticity <span>Γ/A</span>', S.mean.toFixed(3)], ['Centre inside the loop', S.enc ? 'yes' : 'no']]
      : [['Tube length <span>L/L<sub>0</sub></span>', S.L.toFixed(2)], ['Core radius <span>r<sub>c</sub>/r<sub>0</sub></span>', S.r.toFixed(3)], ['Peak vorticity <span>ω/ω<sub>0</sub></span>', S.om.toFixed(2)],
         ['Circulation <span>Γ/Γ<sub>0</sub></span>', '1.000'], ['Burgers core <span>√(4ν/a)/r<sub>0</sub></span>', st.nu > 0 ? S.req.toFixed(3) : '— (inviscid)']];
    for (let i = 0; i < 5; i++) { $('vo-l' + i).innerHTML = rows[i][0].replace(/<span>/g, '<span style="text-transform:none">'); $('vo-v' + i).textContent = rows[i][1]; }
  }

  function update() { solve(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('vo-g', v => st.G = v, v => v.toFixed(2));
  bind('vo-rc', v => st.rc = v, v => v.toFixed(2));
  bind('vo-r', v => st.R = v, v => v.toFixed(2));
  bind('vo-a', v => { st.a = v; st.t = 0; }, v => v.toFixed(1));
  bind('vo-nu', v => { st.nu = v; st.t = 0; }, v => v.toFixed(3));
  document.querySelectorAll('[data-flow]').forEach(b => b.addEventListener('click', () => { st.flow = b.dataset.flow; document.querySelectorAll('[data-flow]').forEach(x => x.classList.toggle('on', x === b)); seed();
    $('vo-rc-box').style.display = (st.flow === 'rankine' || st.flow === 'oseen') ? '' : 'none'; schedule(); }));
  document.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => { st.shape = b.dataset.shape; document.querySelectorAll('[data-shape]').forEach(x => x.classList.toggle('on', x === b)); schedule(); }));
  document.querySelectorAll('[data-place]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.place; if (k === 'centre') { st.cx = 0; st.cy = 0; } else if (k === 'off') { st.cx = 1.05; st.cy = 0.25; } else { st.cx = 1.05; st.cy = 0.25; } schedule(); }));
  function setMode(m) { st.mode = m; document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    $('vo-loop-ctl').style.display = m === 'loop' ? '' : 'none'; $('vo-str-ctl').style.display = m === 'loop' ? 'none' : '';
    $('vo-cap').innerHTML = m === 'loop' ? 'Radial profiles of the swirl velocity v<sub>θ</sub> and of the vorticity ω (each divided by its maximum). For the shear flow: u and ω across the channel.'
      : 'How the peak vorticity and the core radius change while the tube is stretched. Without viscosity ω grows like e<sup>at</sup> forever (dashed); with viscosity the core settles at the Burgers radius √(4ν/a).';
    st.t = 0; schedule(); }
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('vo-play').addEventListener('click', () => { st.t = 0; st.playing = true; });
  $('vo-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });
  // drag the loop
  let drag = null;
  cv.addEventListener('pointerdown', e => { if (st.mode !== 'loop') return; const r = cv.getBoundingClientRect(), [x, y] = toW(e.clientX - r.left, e.clientY - r.top);
    if (Math.hypot(x - st.cx, y - st.cy) < st.R * 1.5) { drag = [x - st.cx, y - st.cy]; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => { if (!drag) return; const r = cv.getBoundingClientRect(), [x, y] = toW(e.clientX - r.left, e.clientY - r.top);
    st.cx = Math.max(-1.8, Math.min(1.8, x - drag[0])); st.cy = Math.max(-0.9, Math.min(0.9, y - drag[1])); schedule(); });
  cv.addEventListener('pointerup', () => drag = null); cv.addEventListener('pointercancel', () => drag = null);
  cv.style.touchAction = 'none';

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.52 : 0.8); W = gg.w; H = gg.h; dpr = gg.d; sc = Math.min(W / 4.3, H / 2.4); ox = W / 2; oy = H / 2; seed(); update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize(); setMode('loop');
  let visible = true, last = performance.now(), acc = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (visible && W && S && S.mode === st.mode) {
      if (st.mode === 'loop') { stepParticles(dt * 0.6); wheelAng += dt * 0.6; }
      else { if (st.playing) { st.t += dt * 0.5 / st.a; if (st.t * st.a > 4) { st.t = 4 / st.a; st.playing = false; } } spin += dt * 0.6 * S.om; solveStretch(); S.mode = 'stretch';
        acc += dt; if (acc > 0.15) { acc = 0; drawPlot(); readouts(); } }
      draw(t);
    }
    requestAnimationFrame(loop);
  })(performance.now());
  window.__vo = { st, get S() { return S; }, FLOWS, solve, setMode };
})();
