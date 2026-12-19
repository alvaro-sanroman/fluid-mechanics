/* =========================================================
   Lesson 11: Quasi-one-dimensional flow in a converging-diverging nozzle
   A/A* = (1/M) [ (2/(γ+1)) (1 + (γ−1)/2 M²) ]^((γ+1)/(2(γ−1)))
   Back pressure pb/p0 decides the regime: subsonic, choked with a shock
   inside, over-expanded, design or under-expanded.
   ========================================================= */

(function () {
  const cv = document.getElementById('nz-flow'), pc = document.getElementById('nz-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id);
  const st = { AR: 2.5, pb: 0.6, g: 1.4, plot: 'p', particles: true };
  const AIN = 3, XT = 0.36;                                       // inlet area / throat area, throat position

  // ---------- gas dynamics ----------
  const ex = g => (g + 1) / (2 * (g - 1));
  const AAs = (M, g) => (1 / M) * Math.pow(2 / (g + 1) * (1 + (g - 1) / 2 * M * M), ex(g));
  const pp0 = (M, g) => Math.pow(1 + (g - 1) / 2 * M * M, -g / (g - 1));
  function Mfrom(ar, sup, g) {                                     // invert A/A* on the subsonic or supersonic branch
    if (ar <= 1) return 1;
    let lo = sup ? 1 : 1e-6, hi = sup ? 50 : 1;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, f = AAs(m, g) - ar; (sup ? f < 0 : f > 0) ? lo = m : hi = m; }
    return (lo + hi) / 2;
  }
  function nshock(M, g) {                                          // normal shock: M2 and p02/p01
    const m2 = M * M, pr = 1 + 2 * g / (g + 1) * (m2 - 1), rr = (g + 1) * m2 / (2 + (g - 1) * m2);
    return { M2: Math.sqrt((1 + (g - 1) / 2 * m2) / (g * m2 - (g - 1) / 2)), p0: Math.pow(rr, g / (g - 1)) * Math.pow(pr, -1 / (g - 1)), pr };
  }
  // geometry: area A(x)/A_t, x from 0 (inlet) to 1 (exit)
  const smooth = s => s * s * (3 - 2 * s);
  const area = (x, AR) => x <= XT ? 1 + (AIN - 1) * smooth((XT - x) / XT) : 1 + (AR - 1) * smooth((x - XT) / (1 - XT));

  let S;
  function solve() {
    const g = st.g, AR = st.AR, pb = st.pb;
    const p1 = pp0(Mfrom(AR, false, g), g);                        // choked, subsonic everywhere else
    const Me3 = Mfrom(AR, true, g), p3 = pp0(Me3, g);              // design (fully supersonic)
    const ns3 = nshock(Me3, g), p2 = p3 * ns3.pr;                  // normal shock standing at the exit
    S = { p1, p2, p3, Me3, xs: null, p0e: 1, AR };
    const N = 240; S.x = []; S.M = [];
    if (pb >= p1) {                                                // not choked: subsonic isentropic, exit pressure = pb
      const Me = Math.sqrt(Math.max(0, (Math.pow(pb, -(g - 1) / g) - 1) * 2 / (g - 1))), Astar = AR / AAs(Math.max(Me, 1e-6), g);   // A*/A_t < 1
      S.regime = pb >= 0.9999 ? 'No flow' : pb - p1 < 1e-6 ? 'Just choked' : 'Subsonic, not choked'; S.mdot = AAs(1, g) * Astar; S.Me = Me; S.pe = pb;
      for (let i = 0; i <= N; i++) { const x = i / N; S.x.push(x); S.M.push(pb >= 0.9999 ? 0 : Mfrom(area(x, AR) / Astar, false, g)); }
      S.Mt = pb >= 0.9999 ? 0 : Mfrom(1 / Astar, false, g);
    } else if (pb > p2) {                                          // normal shock inside the diverging part
      let lo = 1, hi = AR;
      const pexit = As => { const M1 = Mfrom(As, true, g), n = nshock(M1, g), Ae2 = AR * n.p0; return n.p0 * pp0(Mfrom(Ae2, false, g), g); };
      for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; pexit(m) > pb ? lo = m : hi = m; }
      const As = (lo + hi) / 2, M1 = Mfrom(As, true, g), n = nshock(M1, g);
      let a = XT, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; area(m, AR) < As ? a = m : b = m; }
      S.xs = (a + b) / 2; S.As = As; S.Ms = M1; S.p0e = n.p0; S.regime = 'Normal shock in the nozzle'; S.mdot = 1; S.Mt = 1;
      for (let i = 0; i <= N; i++) { const x = i / N, A = area(x, AR); S.x.push(x);
        S.M.push(x < XT ? Mfrom(A, false, g) : x < S.xs ? Mfrom(A, true, g) : Mfrom(A * n.p0, false, g)); }
      S.Me = S.M[N]; S.pe = n.p0 * pp0(S.Me, g);
    } else {                                                       // isentropic supersonic inside; adjustment outside
      S.mdot = 1; S.Mt = 1; S.Me = Me3; S.pe = p3;
      S.regime = Math.abs(pb - p3) < 0.004 ? 'Design condition' : pb > p3 ? 'Over-expanded' : 'Under-expanded';
      for (let i = 0; i <= N; i++) { const x = i / N, A = area(x, AR); S.x.push(x); S.M.push(x < XT ? Mfrom(A, false, g) : Mfrom(A, true, g)); }
    }
    // static pressure along the nozzle (p0 drops across the shock)
    S.p = S.M.map((M, i) => (S.xs !== null && S.x[i] >= S.xs ? S.p0e : 1) * pp0(M, g));
    // reference curves: choked subsonic and fully supersonic
    S.refSub = S.x.map(x => pp0(x < XT ? Mfrom(area(x, AR), false, g) : Mfrom(area(x, AR), false, g), g));
    S.refSup = S.x.map(x => pp0(x < XT ? Mfrom(area(x, AR), false, g) : Mfrom(area(x, AR), true, g), g));
    S.mSub = S.x.map(x => Mfrom(area(x, AR), false, g)); S.mSup = S.x.map(x => x < XT ? Mfrom(area(x, AR), false, g) : Mfrom(area(x, AR), true, g));
    // travel time along the axis for the particles: u/a0 = M / sqrt(1 + (γ−1)/2 M²)
    S.u = S.M.map(M => M / Math.sqrt(1 + (g - 1) / 2 * M * M));
  }

  // ---------- canvas helpers ----------
  let W, H, dpr;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  const hex = c => { c = c.trim(); if (c[0] === '#' && c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
  function label(ctx, txt, x, y, col, align, bold, box) {
    ctx.font = (bold ? '600 ' : '') + (W < 520 ? 11 : 12) + 'px Inter, system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    if (box) { const w = ctx.measureText(txt).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.fillStyle = box; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 4, y - 12, w + 8, 17); ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  // Mach colour: blue (slow) → light → orange (M = 1) → red (fast)
  function mcol(M) {
    const a = hex(cssVar('--accent')), s = hex(cssVar('--stage')), o = hex(cssVar('--accent-2')), r = hex(cssVar('--danger'));
    const lerp = (u, v, t) => u.map((x, i) => x + (v[i] - x) * t);
    if (M < 1) return mix(lerp(a, s, 0.55), o, Math.pow(M, 1.5) * 0.8);
    return mix(o, r, Math.min(1, (M - 1) / 2));
  }

  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), red = cssVar('--danger'), stg = cssVar('--stage');
    const small = W < 520, x0 = small ? 10 : 24, Ln = W * (small ? 0.66 : 0.68), cy = H * 0.52, hmax = H * 0.36;
    const h0 = hmax / Math.sqrt(Math.max(AIN, st.AR)), N = S.x.length - 1;
    const X = x => x0 + x * Ln, hh = x => h0 * Math.sqrt(area(x, st.AR)), xe = X(1), he = hh(1);
    // flow inside, coloured by Mach number
    for (let i = 0; i < N; i++) { const xa = X(S.x[i]), xb = X(S.x[i + 1]) + 0.6, h = Math.max(hh(S.x[i]), hh(S.x[i + 1]));
      ctx.fillStyle = mcol((S.M[i] + S.M[i + 1]) / 2); ctx.fillRect(xa, cy - h, xb - xa, 2 * h); }
    // jet after the exit
    const jetEnd = W - 8, jm = S.Me, reg = S.regime;
    ctx.save();
    ctx.beginPath();
    let spread = 0;
    if (reg === 'Over-expanded') spread = -Math.min(0.5, (st.pb - S.p3) / S.p3 * 0.25);
    if (reg === 'Under-expanded') spread = Math.min(0.9, (S.p3 - st.pb) / Math.max(st.pb, 0.01) * 0.12);
    const jl = jetEnd - xe, jh = s => he * (1 + spread * Math.sin(Math.min(1, s / (jl * 0.5)) * Math.PI / 2));
    ctx.moveTo(xe, cy - he); for (let s = 0; s <= jl; s += 4) ctx.lineTo(xe + s, cy - jh(s));
    for (let s = jl; s >= 0; s -= 4) ctx.lineTo(xe + s, cy + jh(s)); ctx.closePath();
    ctx.globalAlpha = 0.55; ctx.fillStyle = mcol(jm); ctx.fill(); ctx.globalAlpha = 1;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    if (reg === 'Over-expanded') {                                // oblique shocks from the lips
      ctx.strokeStyle = red; ctx.lineWidth = 2.2; const L = he * 1.35;
      ctx.beginPath(); ctx.moveTo(xe, cy - he); ctx.lineTo(xe + L, cy); ctx.lineTo(xe, cy + he); ctx.stroke();
      ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(xe + L, cy); ctx.lineTo(xe + 2 * L, cy - jh(2 * L) * 0.9); ctx.moveTo(xe + L, cy); ctx.lineTo(xe + 2 * L, cy + jh(2 * L) * 0.9); ctx.stroke(); ctx.globalAlpha = 1;
      label(ctx, 'oblique shocks', xe + 6, cy - he - 10, red, 'left', true, stg);
    } else if (reg === 'Under-expanded') {                        // expansion fans from the lips
      ctx.strokeStyle = acc; ctx.lineWidth = 1.2;
      for (let k = 0; k < 5; k++) { const a = 0.5 + k * 0.17, L = he * 1.3;
        ctx.beginPath(); ctx.moveTo(xe, cy - he); ctx.lineTo(xe + L * Math.cos(a), cy - he + L * Math.sin(a)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xe, cy + he); ctx.lineTo(xe + L * Math.cos(a), cy + he - L * Math.sin(a)); ctx.stroke(); }
      label(ctx, 'expansion fans', xe + 6, cy - he * (1 + spread) - 10, acc, 'left', true, stg);
    } else if (reg === 'Design condition') label(ctx, 'jet leaves parallel, p_e = p_b', xe + 6, cy - he - 10, soft, 'left', true, stg);
    // particles
    if (st.particles && S.mdot > 0) {
      const umax = Math.max(...S.u, 0.05), speed = Ln * 0.55 / umax;          // px per second per unit u
      const tx = [0]; for (let i = 1; i <= N; i++) { const du = (S.u[i] + S.u[i - 1]) / 2; tx.push(tx[i - 1] + (S.x[i] - S.x[i - 1]) * Ln / Math.max(du * speed, 2)); }
      const gap = 0.09, T = time / 1000, rows = small ? 7 : 9, ue = S.u[N] * speed;
      ctx.fillStyle = cssVar('--ink'); ctx.globalAlpha = 0.7;
      for (let r = 0; r < rows; r++) {
        const eta = -0.85 + 1.7 * r / (rows - 1), off = (r % 2) * gap / 2;
        let i = 0;
        for (let tau = ((T + off) % gap) - gap; tau < 60; tau += gap) {
          if (tau < 0) continue; let x, y;
          if (tau < tx[N]) { while (i < N - 1 && tx[i + 1] < tau) i++; const f = (tau - tx[i]) / (tx[i + 1] - tx[i]); const xx = S.x[i] + (S.x[i + 1] - S.x[i]) * f; x = X(xx); y = cy + eta * hh(xx); }
          else { const s = (tau - tx[N]) * Math.max(ue, 20); if (s > jl) break; x = xe + s; y = cy + eta * jh(s); }
          ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 2 * Math.PI); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    // walls
    ctx.fillStyle = cssVar('--surface'); ctx.strokeStyle = ink; ctx.lineWidth = 2;
    [-1, 1].forEach(sg => {
      ctx.beginPath(); for (let i = 0; i <= N; i++) { const x = S.x[i]; const p = [X(x), cy + sg * hh(x)]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); }
      ctx.lineTo(xe, cy + sg * (hmax + 18)); ctx.lineTo(X(0), cy + sg * (hmax + 18)); ctx.closePath(); ctx.fill();
      ctx.beginPath(); for (let i = 0; i <= N; i++) { const x = S.x[i]; const p = [X(x), cy + sg * hh(x)]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
    });
    // throat, shock, labels
    ctx.setLineDash([3, 4]); ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(XT), cy - hh(XT) - 14); ctx.lineTo(X(XT), cy + hh(XT) + 14); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, 'throat', X(XT), cy - hmax - 24 > 14 ? cy - hh(XT) - 18 : 14, soft, 'center', false);
    if (S.xs !== null) { ctx.strokeStyle = red; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(X(S.xs), cy - hh(S.xs)); ctx.lineTo(X(S.xs), cy + hh(S.xs)); ctx.stroke();
      label(ctx, 'normal shock', X(S.xs), cy + hh(S.xs) + 18, red, 'center', true, stg); }
    label(ctx, 'p₀, T₀', X(0) + 6, 18, ink, 'left', true, stg);
    label(ctx, 'p_b/p₀ = ' + st.pb.toFixed(3), W - 10, 18, ink, 'right', true, stg);
    label(ctx, S.regime, W - 10, H - 10, red, 'right', true, stg);
    // Mach colour bar
    if (!small) { const bx = X(0) + 4, by = H - 18, bw = 120; for (let i = 0; i < bw; i++) { ctx.fillStyle = mcol(3 * i / bw); ctx.fillRect(bx + i, by, 1.2, 8); }
      ctx.font = '10.5px Inter, system-ui, sans-serif'; ctx.fillStyle = soft; ctx.fillText('M = 0', bx, by - 3); ctx.textAlign = 'right'; ctx.fillText('3', bx + bw, by - 3);
      ctx.textAlign = 'center'; ctx.fillText('1', bx + bw / 3, by - 3); ctx.textAlign = 'left'; }
  }

  // ---------- plot ----------
  function drawPlot() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.42 : 0.8), PW = gg.w, PH = gg.h;
    const ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), red = cssVar('--danger');
    const isP = st.plot === 'p', ymax = isP ? 1 : Math.ceil(Math.max(...S.mSup) * 2) / 2;
    const Lm = 46, Rm = 66, T = 24, B = 30;
    const px = x => Lm + x * (PW - Lm - Rm), py = y => PH - B - y / ymax * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    const ys = isP ? 0.2 : (ymax > 3 ? 1 : 0.5);
    for (let y = 0; y <= ymax + 1e-9; y += ys) { ctx.beginPath(); ctx.moveTo(Lm, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(isP ? y.toFixed(1) : y.toFixed(1), Lm - 6, py(y) + 4); }
    ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(px(XT), T); ctx.lineTo(px(XT), PH - B); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText('throat', px(XT), PH - B + 15); ctx.fillText('inlet', px(0) + 12, PH - B + 15); ctx.fillText('exit', px(1), PH - B + 15);
    ctx.fillStyle = soft; ctx.textAlign = 'left'; ctx.fillText(isP ? 'p / p₀' : 'Mach number M', 6, 14);
    const curve = (arr, col, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); arr.forEach((v, i) => { const p = [px(S.x[i]), py(v)]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.stroke(); ctx.setLineDash([]); };
    curve(isP ? S.refSub : S.mSub, faint, 1.2, [5, 4]); curve(isP ? S.refSup : S.mSup, faint, 1.2, [5, 4]);
    if (!isP) { ctx.setLineDash([2, 3]); ctx.strokeStyle = faint; ctx.beginPath(); ctx.moveTo(Lm, py(1)); ctx.lineTo(PW - Rm, py(1)); ctx.stroke(); ctx.setLineDash([]); }
    // current solution (draw the shock as a vertical jump)
    ctx.strokeStyle = acc; ctx.lineWidth = 2.6; ctx.beginPath();
    const arr = isP ? S.p : S.M; arr.forEach((v, i) => { const p = [px(S.x[i]), py(v)]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.stroke();
    if (isP) {
      // back pressure and the three critical pressures at the exit
      const xr = PW - Rm; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.textAlign = 'left';
      [[S.p1, 'p₁'], [S.p2, 'p₂'], [S.p3, 'p₃']].forEach(([v, t]) => { ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xr - 4, py(v)); ctx.lineTo(xr + 4, py(v)); ctx.stroke();
        ctx.fillStyle = soft; ctx.fillText(t + ' ' + v.toFixed(3), xr + 7, py(v) + 4); });
      ctx.fillStyle = red; ctx.beginPath(); ctx.arc(xr, py(st.pb), 5, 0, 2 * Math.PI); ctx.fill();
      ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.fillText('p_b', xr - 26, py(st.pb) - 7);
    }
  }

  // ---------- readouts ----------
  function readouts() {
    $('nz-reg').textContent = S.regime;
    $('nz-mdot').textContent = S.mdot.toFixed(3);
    $('nz-mt').textContent = S.Mt.toFixed(3);
    $('nz-me').textContent = S.Me.toFixed(3);
    $('nz-pe').textContent = S.pe.toFixed(4);
    $('nz-xs').textContent = S.xs === null ? '—' : S.As.toFixed(3) + ' (M = ' + S.Ms.toFixed(2) + ')';
    $('nz-p0').textContent = S.p0e.toFixed(4);
    $('nz-crit').innerHTML = `p<sub>1</sub>/p<sub>0</sub> = ${S.p1.toFixed(4)} (choking) · p<sub>2</sub>/p<sub>0</sub> = ${S.p2.toFixed(4)} (normal shock at the exit) · p<sub>3</sub>/p<sub>0</sub> = ${S.p3.toFixed(4)} (design)`;
  }

  function update() { solve(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('nz-ar', v => st.AR = v, v => v.toFixed(2));
  bind('nz-pb', v => st.pb = v, v => v.toFixed(3));
  document.querySelectorAll('[data-plot]').forEach(b => b.addEventListener('click', () => {
    st.plot = b.dataset.plot; document.querySelectorAll('[data-plot]').forEach(x => x.classList.toggle('on', x === b)); schedule(); }));
  document.querySelectorAll('[data-gamma]').forEach(b => b.addEventListener('click', () => {
    st.g = +b.dataset.gamma; document.querySelectorAll('[data-gamma]').forEach(x => x.classList.toggle('on', x === b)); schedule(); }));
  document.querySelectorAll('[data-pb]').forEach(b => b.addEventListener('click', () => {
    solve(); const k = b.dataset.pb, v = k === 'p1' ? S.p1 : k === 'p2' ? S.p2 : k === 'p3' ? S.p3 : k === 'mid' ? (S.p1 + S.p2) / 2 : k === 'over' ? (S.p2 + S.p3) / 2 : S.p3 * 0.5;
    st.pb = v; $('nz-pb').value = st.pb; $('nz-pb-out').value = st.pb.toFixed(3); schedule(); }));
  $('nz-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.42 : 0.75); W = gg.w; H = gg.h; dpr = gg.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) { if (visible && W && S) draw(t); requestAnimationFrame(loop); })(performance.now());
  window.__nz = { st, get S() { return S; }, solve, AAs, Mfrom, pp0, nshock };
})();
