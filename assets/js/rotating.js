/* =========================================================
   Lesson 21: Flow in rotating passages
   Rotating channel: absolute flow irrotational → relative vorticity −2Ω
     ∇²ψ = 2Ω (u = ∂ψ/∂y, v = −∂ψ/∂x), solved by SOR; pressure from uniform rothalpy
     p/ρ = I − W²/2 + Ω²r²/2
   Velocity triangles (axial rotor): c = w + U, Euler Δh0 = U (cθ2 − cθ1),
     rothalpy h + w²/2 − U²/2 constant through the rotor
   ========================================================= */

(function () {
  const cv = document.getElementById('rp-flow'), pc = document.getElementById('rp-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id), D = Math.PI / 180, TAU = 2 * Math.PI;
  const st = { mode: 'channel', Ro: 0.6, b: 0.3, frame: 'rel', particles: true,
    U: 300, phi: 0.55, a1: 10 * D, b2: -45 * D };
  const NX = 90, R1 = 0.6;                                         // grid along the channel, hub radius (channel length = 1)

  // ---------- rotating channel ----------
  let S;
  function solveChannel() {
    const b = st.b, NY = Math.max(14, Math.round(NX * b)), dx = 1 / NX, dy = b / NY, Om = st.Ro / b, Q = b;   // W̄ = 1
    const psi = []; for (let i = 0; i <= NX; i++) { psi.push(new Float64Array(NY + 1)); for (let j = 0; j <= NY; j++) psi[i][j] = Q * j / NY; }
    const cx = 1 / (dx * dx), cy = 1 / (dy * dy), cc = 2 * (cx + cy), w = 1.85;
    for (let it = 0; it < 700; it++)
      for (let i = 1; i < NX; i++) for (let j = 1; j < NY; j++) {
        const g = (cx * (psi[i + 1][j] + psi[i - 1][j]) + cy * (psi[i][j + 1] + psi[i][j - 1]) - 2 * Om) / cc;
        psi[i][j] += w * (g - psi[i][j]);
      }
    // velocities at nodes
    const U = [], V = []; let Wmax = 0;
    for (let i = 0; i <= NX; i++) { U.push(new Float64Array(NY + 1)); V.push(new Float64Array(NY + 1));
      for (let j = 0; j <= NY; j++) {
        const jm = Math.max(0, j - 1), jp = Math.min(NY, j + 1), im = Math.max(0, i - 1), ip = Math.min(NX, i + 1);
        U[i][j] = (psi[i][jp] - psi[i][jm]) / ((jp - jm) * dy); V[i][j] = -(psi[ip][j] - psi[im][j]) / ((ip - im) * dx);
        Wmax = Math.max(Wmax, Math.hypot(U[i][j], V[i][j])); } }
    // pressure from rothalpy (reference: zero at inlet centre)
    const P = []; let pmin = Infinity, pmax = -Infinity;
    for (let i = 0; i <= NX; i++) { P.push(new Float64Array(NY + 1)); const r = R1 + i * dx;
      for (let j = 0; j <= NY; j++) { const W2 = U[i][j] ** 2 + V[i][j] ** 2; P[i][j] = -W2 / 2 + Om * Om * r * r / 2; } }
    const p0 = P[0][NY >> 1]; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) { P[i][j] -= p0; pmin = Math.min(pmin, P[i][j]); pmax = Math.max(pmax, P[i][j]); }
    const im = NX >> 1, uPS = U[im][0] !== undefined ? U[im][1] : 0, uSS = U[im][NY - 1];
    let rev = false; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) if (U[i][j] < -1e-3) rev = true;
    S = { NY, dx, dy, Om, psi, U, V, P, pmin, pmax, Wmax, uPS: U[im][0] === 0 ? U[im][1] : U[im][0], uSS: U[im][NY], dpx: P[im][0] - P[im][NY], rev, mid: im };
    // wall velocities: one-sided values at the walls (the walls have zero normal velocity)
    S.uPS = (psi[im][1] - psi[im][0]) / dy; S.uSS = (psi[im][NY] - psi[im][NY - 1]) / dy;
  }
  function vel(x, y) {                                            // bilinear, x ∈ [0,1], y ∈ [0,b]
    const fi = Math.max(0, Math.min(NX - 1e-6, x / S.dx)), fj = Math.max(0, Math.min(S.NY - 1e-6, y / S.dy)), i = fi | 0, j = fj | 0, a = fi - i, c = fj - j;
    const L = (A) => A[i][j] * (1 - a) * (1 - c) + A[i + 1][j] * a * (1 - c) + A[i][j + 1] * (1 - a) * c + A[i + 1][j + 1] * a * c;
    return [L(S.U), L(S.V)];
  }

  // ---------- velocity triangles ----------
  function solveTri() {
    const U = st.U, cx = st.phi * U, ct1 = cx * Math.tan(st.a1), wt1 = ct1 - U, b1 = Math.atan2(wt1, cx), wt2 = cx * Math.tan(st.b2), ct2 = U + wt2, a2 = Math.atan2(ct2, cx);
    const w1 = Math.hypot(wt1, cx), w2 = Math.hypot(wt2, cx), c1 = Math.hypot(ct1, cx), c2 = Math.hypot(ct2, cx), dh0 = U * (ct2 - ct1), dh = (w1 * w1 - w2 * w2) / 2;
    S = { cx, ct1, wt1, b1, wt2, ct2, a2, w1, w2, c1, c2, dh0, dT0: dh0 / 1005, dh, R: dh0 !== 0 ? dh / dh0 : 0, psiL: dh0 / (U * U), dH: w2 / w1, turn: st.b2 - b1 };
  }
  function solve() { st.mode === 'channel' ? solveChannel() : solveTri(); S.mode = st.mode; if (st.mode === 'channel') seed(); }

  // ---------- drawing helpers ----------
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
    const an = Math.atan2(y2 - y1, x2 - x1); if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(an - 0.45), y2 - hs * Math.sin(an - 0.45)); ctx.lineTo(x2 - hs * Math.cos(an + 0.45), y2 - hs * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill();
  }

  // particles in the rotating frame
  let P = [], tSim = 0;
  function seed() { P = []; for (let k = 0; k < 140; k++) P.push([Math.random(), (0.04 + 0.92 * Math.random()) * st.b, Math.random() * 2]); }
  function stepP(dt) {
    P.forEach((p, k) => { const [u, v] = vel(p[0], p[1]), [u2, v2] = vel(p[0] + u * dt / 2, p[1] + v * dt / 2); p[0] += u2 * dt; p[1] += v2 * dt; p[2] += dt;
      if (p[0] > 1 || p[0] < 0 || p[1] < 0 || p[1] > st.b || p[2] > 6) P[k] = [0.001, (0.04 + 0.92 * Math.random()) * st.b, 0]; });
  }

  // marching squares on ψ
  function contours(levels) {
    const segs = [], ps = S.psi, NY = S.NY;
    levels.forEach(lv => { for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const a = ps[i][j], b = ps[i + 1][j], c = ps[i + 1][j + 1], d = ps[i][j + 1], pts = [];
      const e = (v1, v2, x1, y1, x2, y2) => { if ((v1 - lv) * (v2 - lv) < 0) { const t = (lv - v1) / (v2 - v1); pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); } };
      e(a, b, i, j, i + 1, j); e(b, c, i + 1, j, i + 1, j + 1); e(c, d, i + 1, j + 1, i, j + 1); e(d, a, i, j + 1, i, j);
      if (pts.length >= 2) segs.push([pts[0], pts[1]]); if (pts.length === 4) segs.push([pts[2], pts[3]]); } });
    return segs;
  }
  let segCache = null;

  function drawChannel(time) {
    const ctx = cv.getContext('2d');
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), red = cssVar('--danger'), stg = cssVar('--stage');
    const small = W < 520, abs = st.frame === 'abs';
    let Lp, x0, y0, T;
    if (!abs) { Lp = W * (small ? 0.84 : 0.74); const bp = st.b * Lp; x0 = (W - Lp) / 2 + (small ? 0 : W * 0.02); y0 = H / 2 + bp / 2;
      T = (x, y) => [x0 + x * Lp, y0 - y * Lp]; }
    else { const Rtip = Math.min(W * 0.46, H * 0.46), sc = Rtip / (R1 + 1), cxp = W / 2, cyp = H / 2, ph = S.Om * tSim;
      Lp = sc; T = (x, y) => { const r = R1 + x, yy = y - st.b / 2, X = r * Math.cos(ph) - yy * Math.sin(ph), Y = r * Math.sin(ph) + yy * Math.cos(ph); return [cxp + X * sc, cyp - Y * sc]; };
      // rotor disc and ghost passages
      ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cxp, cyp, (R1 + 1) * sc, 0, TAU); ctx.stroke();
      ctx.fillStyle = cssVar('--surface'); ctx.beginPath(); ctx.arc(cxp, cyp, R1 * sc, 0, TAU); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
      const nb = Math.max(4, Math.round(TAU * (R1 + 0.5) / (st.b * 1.6)));
      ctx.strokeStyle = faint; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.6;
      for (let k = 1; k < nb; k++) { const a = ph + k * TAU / nb; [-1, 1].forEach(s => { const off = s * st.b / 2; ctx.beginPath();
        ctx.moveTo(cxp + (R1 * Math.cos(a) - off * Math.sin(a)) * sc, cyp - (R1 * Math.sin(a) + off * Math.cos(a)) * sc);
        ctx.lineTo(cxp + ((R1 + 1) * Math.cos(a) - off * Math.sin(a)) * sc, cyp - ((R1 + 1) * Math.sin(a) + off * Math.cos(a)) * sc); ctx.stroke(); }); }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = ctx.fillStyle = a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cxp, cyp, R1 * sc * 0.6, -0.3, -1.3, true); ctx.stroke();
      const ea = -1.3; arrow(ctx, cxp + R1 * sc * 0.6 * Math.cos(ea + 0.15), cyp + R1 * sc * 0.6 * Math.sin(ea + 0.15), cxp + R1 * sc * 0.6 * Math.cos(ea), cyp + R1 * sc * 0.6 * Math.sin(ea), 7);
      label(ctx, 'Ω', cxp, cyp + 4, a2, 'center', true);
    }
    // pressure colouring in the passage
    const stage = hex(cssVar('--stage')), hi = hex(cssVar('--accent-2')), lo = hex(cssVar('--accent')), NY = S.NY, span = Math.max(1e-9, S.pmax - S.pmin);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const p = (S.P[i][j] + S.P[i + 1][j + 1]) / 2, t = (p - S.pmin) / span, c = t > 0.5 ? hi : lo, f = Math.abs(t - 0.5) * 2 * 0.55;
      ctx.fillStyle = 'rgb(' + stage.map((v, k) => Math.round(v + (c[k] - v) * f)).join(',') + ')';
      const q = [T(i * S.dx, j * S.dy), T((i + 1) * S.dx, j * S.dy), T((i + 1) * S.dx, (j + 1) * S.dy), T(i * S.dx, (j + 1) * S.dy)];
      ctx.beginPath(); q.forEach((pt, k) => k ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])); ctx.closePath(); ctx.fill();
    }
    // relative streamlines
    if (!segCache) { const lv = []; for (let k = 1; k < 10; k++) lv.push(st.b * k / 10); if (S.rev) for (let k = 1; k <= 3; k++) lv.push(-st.b * 0.03 * k); segCache = contours(lv); }
    ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.globalAlpha = abs ? 0.5 : 0.75; ctx.beginPath();
    segCache.forEach(([a, b]) => { const p = T(a[0] * S.dx, a[1] * S.dy), q = T(b[0] * S.dx, b[1] * S.dy); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }); ctx.stroke(); ctx.globalAlpha = 1;
    // particles
    if (st.particles) { ctx.fillStyle = ink; P.forEach(p => { const q = T(p[0], p[1]); ctx.beginPath(); ctx.arc(q[0], q[1], 2, 0, TAU); ctx.fill(); }); }
    // blades (walls)
    ctx.strokeStyle = ink; ctx.lineWidth = 3; [0, st.b].forEach(y => { const a = T(0, y), b = T(1, y); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); });
    if (!abs) {
      label(ctx, 'pressure side (blade behind)', T(0.5, 0)[0], T(0.5, 0)[1] + 18, ink, 'center', true, stg);
      label(ctx, 'suction side (blade ahead)', T(0.5, st.b)[0], T(0.5, st.b)[1] - 8, ink, 'center', true, stg);
      // rotation direction and Coriolis
      const rx = W - (small ? 12 : 22), ry = H / 2; ctx.strokeStyle = ctx.fillStyle = a2; ctx.lineWidth = 2; arrow(ctx, rx, ry + 26, rx, ry - 26, 8);
      label(ctx, 'rotation', rx - 6, ry - 34, a2, 'right', true, stg);
      ctx.strokeStyle = ctx.fillStyle = red; ctx.lineWidth = 1.6;
      if (st.Ro > 0.02) [0.25, 0.5, 0.75].forEach(x => { const [u] = vel(x, st.b / 2), p = T(x, st.b / 2), L = Math.min(st.b * Lp * 0.4, 30 * st.Ro * Math.max(0, u)); arrow(ctx, p[0], p[1], p[0], p[1] + L, 6); });
      if (st.Ro > 0.02) label(ctx, 'Coriolis −2Ω×W', T(0.25, st.b / 2)[0] + 8, T(0.25, st.b / 2)[1] + 22, red, 'left', true, stg);
      label(ctx, 'hub (r₁)', T(0, 0)[0], T(0, 0)[1] + 34, soft, 'center', false); label(ctx, 'tip (r₂)', T(1, 0)[0], T(1, 0)[1] + 34, soft, 'center', false);
      label(ctx, 'relative flow, seen rotating with the rotor', 12, 18, ink, 'left', true, stg);
    } else label(ctx, 'absolute frame: the rotor spins', 12, 18, ink, 'left', true, stg);
    if (S.rev) label(ctx, 'reverse flow on the pressure side', W - 12, H - 10, red, 'right', true, stg);
  }

  function drawTri() {
    const ctx = cv.getContext('2d'), small = W < 520;
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), a2 = cssVar('--accent-2'), g3 = cssVar('--accent-3'), stg = cssVar('--stage');
    const vmax = Math.max(st.U, Math.abs(S.ct1), Math.abs(S.wt1), Math.abs(S.ct2), Math.abs(S.wt2)) + 1, sc = Math.min(W * 0.36 / (2 * vmax) * 2, H * 0.34 / S.cx);
    // blade row sketch in the middle (axial flow downwards, rotation to the right)
    const yb1 = H * 0.42, yb2 = H * 0.58, nb = 7, pitch = W / nb;
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = -1; k <= nb; k++) { const xs = k * pitch + pitch * 0.5, dx1 = Math.tan(S.b1) * (yb2 - yb1) * 0.5, dx2 = Math.tan(st.b2) * (yb2 - yb1) * 0.5;
      ctx.beginPath(); ctx.moveTo(xs, yb1); ctx.quadraticCurveTo(xs + dx1, (yb1 + yb2) / 2, xs + dx1 + dx2, yb2); ctx.stroke(); }
    ctx.lineCap = 'butt';
    ctx.strokeStyle = ctx.fillStyle = a2; ctx.lineWidth = 2; arrow(ctx, W - 120, (yb1 + yb2) / 2, W - 40, (yb1 + yb2) / 2, 8);
    label(ctx, 'U (rotor moves)', W - 80, (yb1 + yb2) / 2 - 10, a2, 'center', true, stg);
    label(ctx, 'rotor blade row', 12, (yb1 + yb2) / 2 + 4, soft, 'left', true, stg);
    // triangles: origin above (inlet) and below (outlet); axial = down
    const tri = (ox, oy, ct, wt, tag) => {
      const C = [ox + ct * sc, oy + S.cx * sc], Wt = [ox + wt * sc, oy + S.cx * sc];
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = ctx.fillStyle = acc; arrow(ctx, ox, oy, C[0], C[1], 8);
      ctx.strokeStyle = ctx.fillStyle = g3; arrow(ctx, ox, oy, Wt[0], Wt[1], 8);
      ctx.strokeStyle = ctx.fillStyle = a2; arrow(ctx, Wt[0], Wt[1], C[0], C[1], 8);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + S.cx * sc); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'c' + tag, (ox + C[0]) / 2 + 6, (oy + C[1]) / 2, acc, 'left', true, stg);
      label(ctx, 'w' + tag, (ox + Wt[0]) / 2 - 6, (oy + Wt[1]) / 2, g3, 'right', true, stg);
      label(ctx, 'U', (Wt[0] + C[0]) / 2, C[1] + 16, a2, 'center', true, stg);
    };
    const cxA = W * 0.5 - (S.ct1 + S.wt1) / 2 * sc, cxB = W * 0.5 - (S.ct2 + S.wt2) / 2 * sc;
    const hT = S.cx * sc, oy1 = Math.max(16, yb1 - 14 - hT - 16), oy2 = yb2 + 14;
    tri(cxA, oy1, S.ct1, S.wt1, '₁'); tri(cxB, oy2, S.ct2, S.wt2, '₂');
    label(ctx, 'inlet', 12, oy1 + 14, ink, 'left', true, stg); label(ctx, 'outlet', 12, oy2 + 14, ink, 'left', true, stg);
    if (S.turn < 0) label(ctx, 'the blade turns the relative flow away from axial: the rotor extracts work (turbine)', W / 2, H - 8, cssVar('--danger'), 'center', true, stg);
  }

  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    st.mode === 'channel' ? drawChannel(time) : drawTri();
  }

  // ---------- plot ----------
  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.4 : 0.75), PW = gg.w, PH = gg.h, ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), red = cssVar('--danger'), L = 48, Rm = 14, T = 24, B = 32;
    let xr, yr, xl, yl, xt, yt;
    if (st.mode === 'channel') { const m = Math.max(2.2, Math.ceil(S.uSS * 2) / 2 + 0.2), mn = Math.min(0, Math.floor(S.uPS * 2) / 2); xr = [0, 1]; yr = [mn, m]; xl = 'y / b  (0 = pressure side, 1 = suction side)'; yl = 'W / W̄ at mid-length'; xt = 0.2; yt = 0.5; }
    else { xr = [0.2, 1.2]; yr = [-0.4, 1]; xl = 'flow coefficient φ = cₓ/U'; yl = 'work coefficient ψ = Δh₀/U²'; xt = 0.2; yt = 0.2; }
    const px = x => L + (x - xr[0]) / (xr[1] - xr[0]) * (PW - L - Rm), py = y => PH - B - (y - yr[0]) / (yr[1] - yr[0]) * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let x = Math.ceil(xr[0] / xt - 1e-9) * xt; x <= xr[1] + 1e-9; x += xt) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText(+x.toFixed(2), px(x), PH - B + 15); }
    for (let y = Math.ceil(yr[0] / yt - 1e-9) * yt; y <= yr[1] + 1e-9; y += yt) { ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(+y.toFixed(2), L - 6, py(y) + 4); }
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText(yl, 6, 14); ctx.textAlign = 'right'; ctx.fillText(xl, PW - Rm, PH - 4); ctx.textAlign = 'left';
    ctx.strokeStyle = faint; ctx.beginPath(); ctx.moveTo(px(xr[0]), py(0)); ctx.lineTo(px(xr[1]), py(0)); ctx.stroke();
    if (st.mode === 'channel') {
      // 1D (long channel) estimate and the computed profile
      ctx.setLineDash([5, 4]); ctx.strokeStyle = soft; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(px(0), py(1 - st.Ro)); ctx.lineTo(px(1), py(1 + st.Ro)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = acc; ctx.lineWidth = 2.6; ctx.beginPath(); for (let j = 0; j <= S.NY; j++) { const y = j / S.NY, u = j === 0 ? S.uPS : j === S.NY ? S.uSS : S.U[S.mid][j]; j ? ctx.lineTo(px(y), py(u)) : ctx.moveTo(px(y), py(u)); } ctx.stroke();
      ctx.fillStyle = soft; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillText('solid: computed; dashed: long-channel estimate 1 + Ro(2y/b − 1)', px(0.02), T + 12);
    } else {
      // ψ = 1 − φ (tan α1 − tan β2) for fixed angles, as φ varies
      ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const f = xr[0] + (xr[1] - xr[0]) * i / 100, y = 1 - f * (Math.tan(st.a1) - Math.tan(st.b2)); i ? ctx.lineTo(px(f), py(y)) : ctx.moveTo(px(f), py(y)); } ctx.stroke();
      ctx.fillStyle = red; ctx.beginPath(); ctx.arc(px(st.phi), py(S.psiL), 5, 0, TAU); ctx.fill();
      ctx.fillStyle = soft; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillText('ψ = 1 − φ (tan α₁ − tan β₂) for these blade angles', px(0.25), T + 12);
    }
  }

  // ---------- readouts ----------
  function readouts() {
    const rows = st.mode === 'channel'
      ? [['Rotation number <span>Ro = Ωb/W̄</span>', st.Ro.toFixed(2)], ['Suction side <span>W/W̄</span>', S.uSS.toFixed(2)], ['Pressure side <span>W/W̄</span>', S.uPS.toFixed(2)],
         ['Blade loading <span>(p<sub>PS</sub> − p<sub>SS</sub>)/ρW̄²</span>', S.dpx.toFixed(2)], ['Reverse flow', S.rev ? 'yes' : 'no'], ['Relative vorticity <span>ω<sub>rel</sub></span>', '−2Ω']]
      : [['Inlet relative angle <span>β<sub>1</sub></span>', (S.b1 / D).toFixed(1) + '°'], ['Exit absolute angle <span>α<sub>2</sub></span>', (S.a2 / D).toFixed(1) + '°'], ['Work <span>Δh<sub>0</sub> = U Δc<sub>θ</sub></span>', (S.dh0 / 1000).toFixed(1) + ' kJ/kg'],
         ['Temperature rise <span>ΔT<sub>0</sub></span>', S.dT0.toFixed(1) + ' K'], ['Reaction <span>R = Δh<sub>rotor</sub>/Δh<sub>0</sub></span>', S.R.toFixed(3)], ['De Haller <span>w<sub>2</sub>/w<sub>1</sub></span>', S.dH.toFixed(3)]];
    for (let i = 0; i < 6; i++) { $('rp-l' + i).innerHTML = rows[i][0].replace(/<span>/g, '<span style="text-transform:none">'); $('rp-v' + i).textContent = rows[i][1]; }
    $('rp-dh').hidden = !(st.mode === 'tri' && S.dH < 0.72);
  }

  function update() { solve(); segCache = null; drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('rp-ro', v => st.Ro = v, v => v.toFixed(2));
  bind('rp-b', v => st.b = v, v => v.toFixed(2));
  bind('rp-u', v => st.U = v, v => v.toFixed(0) + ' m/s');
  bind('rp-phi', v => st.phi = v, v => v.toFixed(2));
  bind('rp-a1', v => st.a1 = v * D, v => v.toFixed(0) + '°');
  bind('rp-b2', v => st.b2 = v * D, v => v.toFixed(0) + '°');
  document.querySelectorAll('[data-frame]').forEach(b => b.addEventListener('click', () => { st.frame = b.dataset.frame; document.querySelectorAll('[data-frame]').forEach(x => x.classList.toggle('on', x === b)); }));
  function setMode(m) { st.mode = m; document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    $('rp-ch-ctl').style.display = m === 'channel' ? '' : 'none'; $('rp-tr-ctl').style.display = m === 'channel' ? 'none' : '';
    $('rp-cap').innerHTML = m === 'channel' ? 'Relative velocity across the passage at mid-length. Rotation adds a relative eddy (vorticity −2Ω) on top of the through-flow: faster on the suction side, slower on the pressure side.'
      : 'Work coefficient against flow coefficient for the chosen blade angles (Euler). The dot is the current operating point: less axial velocity means more work per unit mass.';
    $('rp-legend-c').style.display = m === 'channel' ? '' : 'none'; $('rp-legend-t').style.display = m === 'channel' ? 'none' : ''; schedule(); }
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('rp-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.5 : 0.95); W = gg.w; H = gg.h; dpr = gg.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize(); setMode('channel');
  let visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (visible && W && S && S.mode === st.mode) { if (st.mode === 'channel') { stepP(dt * 0.3); tSim += dt * 0.3; } draw(t); }
    requestAnimationFrame(loop);
  })(performance.now());
  window.__rp = { st, get S() { return S; }, solve, setMode, vel };
})();
