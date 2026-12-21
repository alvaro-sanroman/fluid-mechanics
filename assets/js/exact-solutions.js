/* =========================================================
   Lesson 14: Exact solutions of the Navier–Stokes equations
   Couette–Poiseuille channel   u = U η + G η(1 − η),  G = −(h²/2μ) dp/dx
   Hagen–Poiseuille pipe        u = u_max (1 − r²/R²), u_max = −(dp/dx) R²/(4μ)
   Stokes' first problem        u/U = erfc( y / (2√(νt)) )
   Hiemenz stagnation flow      f''' + f f'' + 1 − f'² = 0,  u = a x f'(η), η = y √(a/ν)
   ========================================================= */

(function () {
  const cv = document.getElementById('xs-flow'), pc = document.getElementById('xs-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id);
  const FL = { water: { name: 'Water', rho: 998, mu: 1.0e-3 }, air: { name: 'Air', rho: 1.204, mu: 1.81e-5 }, oil: { name: 'Engine oil', rho: 880, mu: 0.29 } };
  const st = { mode: 'couette', U: 1, Gp: 0, fluid: 'water', D: 10, dpdx: 20, a: 10, t: 0, playing: true, particles: true };

  // ---------- special functions ----------
  function erfc(x) {                                     // Abramowitz & Stegun 7.1.26, |error| < 1.5e-7
    const s = x < 0 ? -1 : 1, z = Math.abs(x), t = 1 / (1 + 0.3275911 * z);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
    return 1 - s * y;
  }
  // Hiemenz: shoot on f''(0) so that f'(∞) = 1
  const HZ = (() => {
    const run = (s, store) => { let f = 0, g = 0, h = s; const dt = 0.01, out = store ? [[0, 0, 0, s]] : null;
      const F = (f, g, h) => [g, h, -f * h - 1 + g * g];
      for (let i = 1; i <= 1000; i++) {
        const k1 = F(f, g, h), k2 = F(f + dt / 2 * k1[0], g + dt / 2 * k1[1], h + dt / 2 * k1[2]), k3 = F(f + dt / 2 * k2[0], g + dt / 2 * k2[1], h + dt / 2 * k2[2]), k4 = F(f + dt * k3[0], g + dt * k3[1], h + dt * k3[2]);
        f += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); g += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); h += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
        if (store) out.push([i * dt, f, g, h]);
        if (!store) { if (g > 1.0000001) return 1; if (h < 0 && g < 1) return -1; } }   // overshoot: s too big; turns back below 1: s too small
      return store ? out : 0; };
    let lo = 1, hi = 1.5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; run(m) > 0 ? hi = m : lo = m; }
    const s = (lo + hi) / 2, tab0 = run(s, true); let cut = tab0.length; for (let i = 0; i < tab0.length; i++) if (tab0[i][0] > 3 && Math.abs(tab0[i][2] - 1) < 1e-5) { cut = i + 1; break; }
    const tab = tab0.slice(0, cut);
    let e99 = 0; for (let i = 1; i < tab.length; i++) if (tab[i - 1][2] < 0.99 && tab[i][2] >= 0.99) { const a = tab[i - 1], b = tab[i]; e99 = a[0] + (0.99 - a[2]) / (b[2] - a[2]) * (b[0] - a[0]); break; }
    const last = tab[tab.length - 1], dstar = last[0] - last[1];                      // f → η − δ*/√(ν/a)
    const at = eta => { const i = Math.min(tab.length - 2, Math.max(0, Math.floor(eta / 0.01))), r = tab[i], q = tab[i + 1], w = (eta - r[0]) / 0.01;
      if (eta > last[0]) return [eta - dstar, 1, 0]; return [r[1] + (q[1] - r[1]) * w, r[2] + (q[2] - r[2]) * w, r[3] + (q[3] - r[3]) * w]; };
    const etaOfF = fv => { if (fv <= 0) return 0; let lo = 0, hi = 60; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; at(m)[0] < fv ? lo = m : hi = m; } return (lo + hi) / 2; };
    return { s, e99, dstar, at, etaOfF };
  })();

  // ---------- state per mode ----------
  let S;
  function solve() {
    const fl = FL[st.fluid], nu = fl.mu / fl.rho;
    if (st.mode === 'couette') {
      const U = st.U, G = st.Gp, u = e => U * e + G * e * (1 - e);
      let umin = Math.min(u(0), u(1)), umax = Math.max(u(0), u(1)); const ec = G !== 0 ? (U + G) / (2 * G) : -1;
      if (ec > 0 && ec < 1) { umin = Math.min(umin, u(ec)); umax = Math.max(umax, u(ec)); }
      S = { u, Q: U / 2 + G / 6, tb: U + G, tt: U - G, P: U !== 0 ? G / U : null, back: umin < -1e-9 && (umax > 1e-9), umin, umax, ec };
    } else if (st.mode === 'pipe') {
      const R = st.D / 2000, um = st.dpdx * R * R / (4 * fl.mu), ub = um / 2, Re = fl.rho * ub * st.D / 1000 / fl.mu;
      S = { R, um, ub, Q: Math.PI * R * R * ub, tw: st.dpdx * R / 2, Re, f: 64 / Re, nu };
    } else if (st.mode === 'stokes') {
      const T = 10, dmax = 3.64 * Math.sqrt(nu * T), t = Math.max(st.t, 1e-6);
      S = { nu, T, Hd: 1.25 * dmax, t, d99: 3.64 * Math.sqrt(nu * t), tw: fl.mu * 1 / Math.sqrt(Math.PI * nu * t) };
    } else {
      const dn = Math.sqrt(nu / st.a);
      S = { nu, dn, d99: HZ.e99 * dn, ds: HZ.dstar * dn, twx: fl.mu * st.a * HZ.s / dn };       // τ_w = μ a x f''(0) √(a/ν)
    }
    S.mode = st.mode;
  }

  // ---------- drawing helpers ----------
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
  function arrow(ctx, x1, y1, x2, y2, hs) {
    const an = Math.atan2(y2 - y1, x2 - x1); if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(an - 0.45), y2 - hs * Math.sin(an - 0.45)); ctx.lineTo(x2 - hs * Math.cos(an + 0.45), y2 - hs * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill();
  }
  function wall(ctx, x1, x2, y, up) {                    // hatched solid wall; up = solid lies above y
    const ink = cssVar('--ink'), faint = cssVar('--ink-faint'), d = 12;
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(x1, up ? y - d : y, x2 - x1, d);
    ctx.save(); ctx.beginPath(); ctx.rect(x1, up ? y - d : y, x2 - x1, d); ctx.clip(); ctx.strokeStyle = faint; ctx.globalAlpha = 0.5; ctx.lineWidth = 1;
    for (let x = x1 - d; x < x2 + d; x += 8) { ctx.beginPath(); ctx.moveTo(x, up ? y - d : y + d); ctx.lineTo(x + d, up ? y : y); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
  }
  // particles that move with u(y) in a straight-flow mode: positions from time, no state
  function rowParticles(ctx, time, y0, y1, uFn, scale, rows) {
    ctx.fillStyle = cssVar('--accent'); ctx.globalAlpha = 0.85; const T = time / 1000, gap = 34;
    for (let r = 0; r < rows; r++) { const e = (r + 0.5) / rows, y = y0 + (y1 - y0) * e, u = uFn(e) * scale, off = ((T * u) % gap + gap) % gap + (r % 2) * gap / 2;
      for (let x = off - gap; x < W + gap; x += gap) { ctx.beginPath(); ctx.arc(x, y, 1.9, 0, 2 * Math.PI); ctx.fill(); } }
    ctx.globalAlpha = 1;
  }

  function drawCouette(ctx, time) {
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), soft = cssVar('--ink-soft'), red = cssVar('--danger'), stg = cssVar('--stage');
    const yT = H * 0.16, yB = H * 0.86, hp = yB - yT, x0 = W * 0.18, umaxAbs = Math.max(1, Math.abs(S.umin), Math.abs(S.umax)), k = W * 0.28 / umaxAbs;
    if (st.particles) rowParticles(ctx, time, yB, yT, S.u, k * 0.9, 12);
    wall(ctx, 0, W, yT, true); wall(ctx, 0, W, yB, false);
    // moving top wall
    if (Math.abs(st.U) > 0.01) { ctx.strokeStyle = ctx.fillStyle = a2; ctx.lineWidth = 2; for (let x = W * 0.55; x < W - 20; x += W * 0.15) arrow(ctx, x, yT - 18, x + st.U * 40, yT - 18, 7);
      label(ctx, 'moving wall, U', W - 12, yT - 26, a2, 'right', true); }
    else label(ctx, 'fixed wall', W - 12, yT - 18, soft, 'right', true);
    label(ctx, 'fixed wall', W - 12, yB + 26, soft, 'right', true);
    // profile
    ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, yT); ctx.lineTo(x0, yB); ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = acc; ctx.lineWidth = 1.6;
    for (let i = 1; i < 12; i++) { const e = i / 12, y = yB - e * hp; arrow(ctx, x0, y, x0 + S.u(e) * k, y, 6); }
    ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const e = i / 60; const p = [x0 + S.u(e) * k, yB - e * hp]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
    // pressure gradient indicator
    if (Math.abs(st.Gp) > 0.01) { const fav = st.Gp > 0; label(ctx, fav ? 'p₁ > p₂  (dp/dx < 0)' : 'p₁ < p₂  (dp/dx > 0)', 12, (yT + yB) / 2 + 4, soft, 'left', true, stg); }
    if (S.back) label(ctx, 'reverse flow', x0 + 8, yB - (S.ec > 0 && S.ec < 1 ? S.ec : 0.3) * hp + 4, red, 'left', true, stg);
  }

  function drawPipe(ctx, time) {
    const acc = cssVar('--accent'), soft = cssVar('--ink-soft'), stg = cssVar('--stage');
    const yT = H * 0.16, yB = H * 0.86, x0 = W * 0.18, k = W * 0.3;
    const u = e => 1 - Math.pow(2 * e - 1, 2);                      // u/u_max, e from bottom wall to top wall
    if (st.particles) rowParticles(ctx, time, yB, yT, u, 110, 12);
    wall(ctx, 0, W, yT, true); wall(ctx, 0, W, yB, false);
    ctx.setLineDash([6, 5]); ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, (yT + yB) / 2); ctx.lineTo(W, (yT + yB) / 2); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, 'pipe axis', W - 12, (yT + yB) / 2 - 6, soft, 'right');
    ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, yT); ctx.lineTo(x0, yB); ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = acc; ctx.lineWidth = 1.6;
    for (let i = 1; i < 12; i++) { const e = i / 12, y = yB - e * (yB - yT); arrow(ctx, x0, y, x0 + u(e) * k, y, 6); }
    ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const e = i / 60; const p = [x0 + u(e) * k, yB - e * (yB - yT)]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
    label(ctx, 'u_max = ' + fmt(S.um) + ' m/s', x0 + k + 8, (yT + yB) / 2 + 18, acc, 'left', true, stg);
    label(ctx, 'p₁ > p₂', 12, yT + 22, soft, 'left', true, stg);
    if (S.Re > 2300) label(ctx, 'Re > 2300: a real pipe flow would likely be turbulent', W / 2, yB - 10, cssVar('--danger'), 'center', true, stg);
  }

  function drawStokes(ctx, time) {
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), soft = cssVar('--ink-soft'), stg = cssVar('--stage'), ink = cssVar('--ink');
    const yB = H * 0.86, yT = H * 0.08, sc = (yB - yT) / S.Hd, x0 = W * 0.18, k = W * 0.3;
    const u = y => erfc(y / (2 * Math.sqrt(S.nu * S.t)));
    // shading of the moving fluid
    for (let py = yT; py < yB; py += 2) { const y = (yB - py) / sc, v = u(y); if (v < 0.005) continue; ctx.fillStyle = acc; ctx.globalAlpha = 0.28 * v; ctx.fillRect(0, py, W, 2); }
    ctx.globalAlpha = 1;
    if (st.particles) rowParticles(ctx, time, yB, yT, e => u(e * S.Hd), 90, 14);
    wall(ctx, 0, W, yB, false);
    ctx.strokeStyle = ctx.fillStyle = a2; ctx.lineWidth = 2; for (let x = W * 0.45; x < W - 30; x += W * 0.15) arrow(ctx, x, yB + 22, x + 40, yB + 22, 7);
    label(ctx, 'plate moving at U since t = 0', W - 12, yB + 40 > H ? H - 4 : yB + 40, a2, 'right', true);
    // profile and δ99
    ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, yT); ctx.lineTo(x0, yB); ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = acc; ctx.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) { const y = (i + 0.5) / 14 * S.Hd; arrow(ctx, x0, yB - y * sc, x0 + u(y) * k, yB - y * sc, 6); }
    ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 80; i++) { const y = i / 80 * S.Hd; const p = [x0 + u(y) * k, yB - y * sc]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
    const yd = yB - S.d99 * sc; ctx.setLineDash([5, 4]); ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, yd); ctx.lineTo(W, yd); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, 'δ₉₉ = ' + fmt(S.d99 * 1000) + ' mm', W - 12, yd - 6, ink, 'right', true, stg);
    label(ctx, 't = ' + S.t.toFixed(2) + ' s', 12, 20, ink, 'left', true, stg);
  }

  function drawStag(ctx, time) {
    const acc = cssVar('--accent'), soft = cssVar('--ink-soft'), stg = cssVar('--stage'), ink = cssVar('--ink'), red = cssVar('--danger');
    // non-dimensional: x̂ = x / √(ν/a), η = y / √(ν/a); window η ∈ [0, 7], x̂ ∈ [−X, X]
    const yB = H * 0.9, E = 7, sc = (yB - H * 0.06) / E, X = W / 2 / sc, cx = W / 2;
    const P = (xh, eta) => [cx + xh * sc, yB - eta * sc];
    // streamlines ψ̂ = x̂ f(η) = const
    ctx.strokeStyle = soft; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.7;
    for (const sg of [-1, 1]) for (let k = 1; k <= 9; k++) {
      const psi = k * k * 0.35; ctx.beginPath(); let first = true;
      for (let i = 0; i <= 120; i++) { const eta = 0.02 + (E - 0.02) * i / 120, fv = HZ.at(eta)[0]; if (fv <= 0) continue; const xh = sg * psi / fv; if (Math.abs(xh) > X + 2) { first = true; continue; }
        const p = P(xh, eta); first ? ctx.moveTo(...p) : ctx.lineTo(...p); first = false; }
      ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = soft; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(cx, yB); ctx.lineTo(cx, H * 0.06); ctx.stroke(); ctx.setLineDash([]);
    // particles: integrate dx̂/dt = x̂ f'(η), dη/dt = −f(η); positions from a fixed set of seeds and the time since seeding
    if (st.particles) {
      ctx.fillStyle = acc; const T = (time / 1000) * 0.9, cycle = 4.5;
      for (let s = 0; s < 40; s++) {
        const x0 = (((s * 0.6180339) % 1) * 2 - 1) * X * 0.9, ph = (s * 0.37) % 1, tt = ((T / cycle + ph) % 1) * cycle;
        let xh = x0 * 0.12, eta = E; const dt = 0.03;
        for (let t = 0; t < tt; t += dt) { const r = HZ.at(eta); xh += xh * r[1] * dt; eta -= r[0] * dt; if (eta < 0.02) eta = 0.02; }
        if (Math.abs(xh) > X) continue; const p = P(xh, eta); ctx.beginPath(); ctx.arc(p[0], p[1], 2.1, 0, 2 * Math.PI); ctx.fill();
      }
    }
    wall(ctx, 0, W, yB, false);
    // boundary-layer edge and displacement thickness: constant along the wall
    const ln = (eta, col, txt, dash) => { const y = yB - eta * sc; ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, txt, 12, y - 5, col, 'left', true, stg); };
    ln(HZ.e99, ink, 'δ₉₉ = ' + fmt(S.d99 * 1000) + ' mm (same everywhere)', [6, 4]);
    ln(HZ.dstar, red, 'δ* = ' + fmt(S.ds * 1000) + ' mm', [2, 3]);
    // local profiles at two stations
    [-0.55, 0.55].forEach(fx => { const xh = fx * X, xs = P(xh, 0)[0], k = 0.35 * sc; ctx.strokeStyle = ctx.fillStyle = acc; ctx.lineWidth = 1.4;
      for (let i = 1; i <= 10; i++) { const eta = i * 0.35, u = xh * HZ.at(eta)[1]; arrow(ctx, xs, yB - eta * sc, xs + u * k * 0.4, yB - eta * sc, 5); } });
    label(ctx, 'stagnation point', cx, yB - 6, ink, 'center', true, stg);
  }

  const fmt = v => { const a = Math.abs(v); return a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : a >= 1 ? v.toFixed(2) : a >= 0.01 ? v.toFixed(3) : v.toExponential(2); };

  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    ({ couette: drawCouette, pipe: drawPipe, stokes: drawStokes, stag: drawStag })[st.mode](ctx, time);
  }

  // ---------- plot ----------
  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.42 : 0.8), PW = gg.w, PH = gg.h, ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), red = cssVar('--danger');
    const L = 52, Rm = 14, T = 24, B = 32;
    let xr, yr, xl, yl, xt, yt;
    if (st.mode === 'couette') { const m = Math.max(1, Math.abs(S.umin), Math.abs(S.umax)); xr = [-Math.ceil(m * 2) / 2 * (S.umin < 0 ? 1 : 0.2), Math.ceil(m * 2) / 2]; yr = [0, 1]; xl = 'u / U_ref'; yl = 'y / h'; xt = 0.5; yt = 0.2; }
    else if (st.mode === 'pipe') { xr = [0, 1]; yr = [-1, 1]; xl = 'u / u_max'; yl = 'r / R'; xt = 0.2; yt = 0.5; }
    else if (st.mode === 'stokes') { xr = [0, 1]; yr = [0, S.Hd * 1000]; xl = 'u / U'; yl = 'y (mm)'; xt = 0.2; yt = niceStep(S.Hd * 1000 / 5); }
    else { xr = [0, 1.6]; yr = [0, 5]; xl = "f'(η) = u/(a x),   f(η)"; yl = 'η = y √(a/ν)'; xt = 0.2; yt = 1; }
    const px = x => L + (x - xr[0]) / (xr[1] - xr[0]) * (PW - L - Rm), py = y => PH - B - (y - yr[0]) / (yr[1] - yr[0]) * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let x = Math.ceil(xr[0] / xt - 1e-9) * xt; x <= xr[1] + 1e-9; x += xt) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText(+x.toFixed(2), px(x), PH - B + 15); }
    for (let y = Math.ceil(yr[0] / yt - 1e-9) * yt; y <= yr[1] + 1e-9; y += yt) { ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(+y.toFixed(2), L - 6, py(y) + 4); }
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText(yl, 6, 14); ctx.textAlign = 'right'; ctx.fillText(xl, PW - Rm, PH - 4); ctx.textAlign = 'left';
    const curve = (fn, n, col, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = fn(i / n); i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)); } ctx.stroke(); ctx.setLineDash([]); };
    if (st.mode === 'couette') {
      ctx.strokeStyle = faint; ctx.beginPath(); ctx.moveTo(px(0), T); ctx.lineTo(px(0), PH - B); ctx.stroke();
      curve(e => [st.U * e, e], 2, faint, 1.2, [5, 4]);
      curve(e => [S.u(e), e], 80, acc, 2.6);
    } else if (st.mode === 'pipe') curve(e => { const r = 2 * e - 1; return [1 - r * r, r]; }, 80, acc, 2.6);
    else if (st.mode === 'stokes') {
      [1, 2.5, 5, 10].forEach(t => curve(e => { const y = e * S.Hd; return [erfc(y / (2 * Math.sqrt(S.nu * t))), y * 1000]; }, 80, faint, 1.1, [5, 4]));
      curve(e => { const y = e * S.Hd; return [erfc(y / (2 * Math.sqrt(S.nu * S.t))), y * 1000]; }, 80, acc, 2.6);
      ctx.fillStyle = soft; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillText('dashed: t = 1, 2.5, 5, 10 s', px(0.45), T + 12);
    } else {
      curve(e => { const eta = e * 5; return [HZ.at(eta)[1], eta]; }, 100, acc, 2.6);
      curve(e => { const eta = e * 5; return [Math.min(1.6, HZ.at(eta)[0]), eta]; }, 100, a2, 1.6, [5, 4]);
      ctx.setLineDash([2, 3]); ctx.strokeStyle = red; ctx.beginPath(); ctx.moveTo(px(0), py(HZ.e99)); ctx.lineTo(px(1.6), py(HZ.e99)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = soft; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillText("solid: f'(η)   dashed: f(η)   dotted: η₉₉ = " + HZ.e99.toFixed(2), px(0.05), T + 12);
    }
  }
  const niceStep = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };

  // ---------- readouts ----------
  const CH = {
    couette: () => [['Pressure parameter <span>P = G/U</span>', S.P === null ? '—' : S.P.toFixed(2)], ['Flow rate <span>Q/(U<sub>ref</sub>h)</span>', S.Q.toFixed(3)],
      ['Shear at bottom wall <span>(h/μU<sub>ref</sub>) μ du/dy</span>', S.tb.toFixed(2)], ['Shear at top wall <span>(h/μU<sub>ref</sub>) μ du/dy</span>', S.tt.toFixed(2)],
      ['Reverse flow', S.back ? 'yes' : 'no'], ['Max. speed <span>u<sub>max</sub>/U<sub>ref</sub></span>', S.umax.toFixed(3)]],
    pipe: () => [['Max. velocity <span>u<sub>max</sub></span>', fmt(S.um) + ' m/s'], ['Mean velocity <span>ū</span>', fmt(S.ub) + ' m/s'], ['Flow rate <span>Q</span>', fmt(S.Q * 6e4) + ' L/min'],
      ['Wall shear <span>τ<sub>w</sub></span>', fmt(S.tw) + ' Pa'], ['Reynolds <span>Re<sub>D</sub></span>', fmt(S.Re)], ['Friction factor <span>f = 64/Re</span>', fmt(S.f)]],
    stokes: () => [['Time <span>t</span>', S.t.toFixed(2) + ' s'], ['Thickness <span>δ<sub>99</sub> = 3.64√(νt)</span>', fmt(S.d99 * 1000) + ' mm'], ['Wall shear <span>τ<sub>w</sub></span>', fmt(S.tw) + ' Pa'],
      ['Kinematic viscosity <span>ν</span>', S.nu.toExponential(2) + ' m²/s'], ['Plate speed <span>U</span>', '1 m/s']],
    stag: () => [['Strain rate <span>a</span>', st.a + ' s⁻¹'], ['Thickness <span>δ<sub>99</sub></span>', fmt(S.d99 * 1000) + ' mm'], ['Displacement <span>δ*</span>', fmt(S.ds * 1000) + ' mm'],
      ["Wall curvature <span>f''(0)</span>", HZ.s.toFixed(4)], ['Wall shear <span>τ<sub>w</sub>/x</span>', fmt(S.twx) + ' Pa/m']]
  };
  function readouts() {
    const rows = CH[st.mode]();
    for (let i = 0; i < 6; i++) { const box = $('xs-c' + i); if (i < rows.length) { box.style.display = ''; $('xs-l' + i).innerHTML = rows[i][0].replace(/<span>/g, '<span style="text-transform:none">'); $('xs-v' + i).textContent = rows[i][1]; } else box.style.display = 'none'; }
  }

  function update() { solve(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('xs-u', v => st.U = v, v => v.toFixed(2));
  bind('xs-g', v => st.Gp = v, v => v.toFixed(2));
  bind('xs-d', v => st.D = v, v => v.toFixed(0) + ' mm');
  bind('xs-dp', v => st.dpdx = Math.pow(10, v), v => fmt(Math.pow(10, v)) + ' Pa/m');
  bind('xs-a', v => st.a = Math.round(Math.pow(10, v)), v => Math.round(Math.pow(10, v)) + ' s⁻¹');
  const BOX = { couette: ['xs-u-box', 'xs-g-box'], pipe: ['xs-d-box', 'xs-dp-box', 'xs-fl-box'], stokes: ['xs-fl-box', 'xs-play-box'], stag: ['xs-a-box', 'xs-fl-box'] };
  const CAP = {
    couette: 'Velocity profile across the gap. Dashed: pure Couette flow (no pressure gradient). The pressure gradient adds a parabola; for P = G/U below −1 the flow reverses near the fixed wall.',
    pipe: 'Hagen–Poiseuille profile: a paraboloid in the pipe, shown here as u/u<sub>max</sub> against r/R. The shape is always the same; only u<sub>max</sub> changes with the pressure drop, the diameter and the viscosity.',
    stokes: 'Velocity against height at the current time (solid) and at t = 1, 2.5, 5 and 10 s (dashed). All of them collapse onto one curve, u/U = erfc(η), when plotted against η = y / (2√(νt)).',
    stag: "The Hiemenz similarity solution. f′(η) is the velocity u divided by the outer velocity a x; it reaches 0.99 at η ≈ " + HZ.e99.toFixed(2) + ', so the boundary layer has the same thickness everywhere along the wall.'
  };
  function setMode(m) {
    st.mode = m; document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    ['xs-u-box', 'xs-g-box', 'xs-d-box', 'xs-dp-box', 'xs-a-box', 'xs-fl-box', 'xs-play-box'].forEach(id => $(id).style.display = BOX[m].includes(id) ? '' : 'none');
    $('xs-cap').innerHTML = CAP[m]; if (m === 'stokes') { st.t = 0; st.playing = true; $('xs-play').textContent = 'Pause'; } schedule();
  }
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('[data-fluid]').forEach(b => b.addEventListener('click', () => {
    st.fluid = b.dataset.fluid; document.querySelectorAll('[data-fluid]').forEach(x => x.classList.toggle('on', x === b)); if (st.mode === 'stokes') st.t = 0; schedule(); }));
  $('xs-play').addEventListener('click', () => { st.playing = !st.playing; $('xs-play').textContent = st.playing ? 'Pause' : 'Play'; });
  $('xs-restart').addEventListener('click', () => { st.t = 0; st.playing = true; $('xs-play').textContent = 'Pause'; schedule(); });
  $('xs-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.45 : 0.85); W = gg.w; H = gg.h; dpr = gg.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize(); setMode('couette');
  let visible = true, last = performance.now(), acc = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) {
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (st.mode === 'stokes' && st.playing && visible) { st.t = Math.min(10, st.t + dt * 1.5); if (st.t >= 10) { st.playing = false; $('xs-play').textContent = 'Play'; }
      acc += dt; if (acc > 0.1) { acc = 0; schedule(); } }
    if (visible && W && S && S.mode === st.mode) { if (st.mode === 'stokes') { solve(); readouts(); } draw(t); }
    requestAnimationFrame(loop);
  })(performance.now());
  window.__xs = { st, get S() { return S; }, HZ, erfc, setMode };
})();
