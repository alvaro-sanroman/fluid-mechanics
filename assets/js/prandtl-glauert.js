/* =========================================================
   Lesson 12: Compressibility corrections and the critical Mach number
   Incompressible Cp0 from a linear-vortex panel method (lesson 05), then
   Prandtl–Glauert   Cp = Cp0 / β
   Kármán–Tsien      Cp = Cp0 / (β + M²/(1+β) · Cp0/2)
   Laitone           Cp = Cp0 / (β + M²(1 + (γ−1)/2 M²)/(2β) · Cp0)
   Critical pressure coefficient Cp* = 2/(γM²) [ ((2 + (γ−1)M²)/(γ+1))^(γ/(γ−1)) − 1 ]
   ========================================================= */

(function () {
  const cv = document.getElementById('pg-flow'), pc = document.getElementById('pg-cp'), mc = document.getElementById('pg-mcrit');
  if (!cv) return;
  const $ = id => document.getElementById(id), D = Math.PI / 180, G = 1.4;
  const st = { m: 0.02, p: 0.4, t: 0.12, alpha: 2 * D, M: 0.6, rule: 'kt' };

  // ---------- panel method (same scheme as lesson 05) ----------
  function solvePanels(nodes, alpha) {
    const N = nodes.length - 1, X = nodes.map(n => n[0]), Y = nodes.map(n => n[1]);
    const xc = [], yc = [], S = [], th = [];
    for (let i = 0; i < N; i++) { xc.push(0.5 * (X[i] + X[i + 1])); yc.push(0.5 * (Y[i] + Y[i + 1]));
      S.push(Math.hypot(X[i + 1] - X[i], Y[i + 1] - Y[i])); th.push(Math.atan2(Y[i + 1] - Y[i], X[i + 1] - X[i])); }
    const AN = [], AT = [];
    for (let i = 0; i < N + 1; i++) { AN.push(new Float64Array(N + 1)); AT.push(new Float64Array(N + 1)); }
    for (let i = 0; i < N; i++) {
      const CN1 = new Float64Array(N), CN2 = new Float64Array(N), CT1 = new Float64Array(N), CT2 = new Float64Array(N);
      for (let j = 0; j < N; j++) {
        if (i === j) { CN1[j] = -1; CN2[j] = 1; CT1[j] = Math.PI / 2; CT2[j] = Math.PI / 2; continue; }
        const dx = xc[i] - X[j], dy = yc[i] - Y[j];
        const A = -dx * Math.cos(th[j]) - dy * Math.sin(th[j]), B = dx * dx + dy * dy;
        const C = Math.sin(th[i] - th[j]), Dd = Math.cos(th[i] - th[j]), E = dx * Math.sin(th[j]) - dy * Math.cos(th[j]);
        const F = Math.log(1 + S[j] * (S[j] + 2 * A) / B), Gg = Math.atan2(E * S[j], B + A * S[j]);
        const P = dx * Math.sin(th[i] - 2 * th[j]) + dy * Math.cos(th[i] - 2 * th[j]), Q = dx * Math.cos(th[i] - 2 * th[j]) - dy * Math.sin(th[i] - 2 * th[j]);
        CN2[j] = Dd + 0.5 * Q * F / S[j] - (A * C + Dd * E) * Gg / S[j]; CN1[j] = 0.5 * Dd * F + C * Gg - CN2[j];
        CT2[j] = C + 0.5 * P * F / S[j] + (A * Dd - C * E) * Gg / S[j]; CT1[j] = 0.5 * C * F - Dd * Gg - CT2[j];
      }
      AN[i][0] = CN1[0]; AN[i][N] = CN2[N - 1]; AT[i][0] = CT1[0]; AT[i][N] = CT2[N - 1];
      for (let j = 1; j < N; j++) { AN[i][j] = CN1[j] + CN2[j - 1]; AT[i][j] = CT1[j] + CT2[j - 1]; }
    }
    AN[N][0] = 1; AN[N][N] = 1;
    const rhs = new Float64Array(N + 1); for (let i = 0; i < N; i++) rhs[i] = Math.sin(th[i] - alpha);
    const g = gauss(AN.map(r => Float64Array.from(r)), rhs), Cp = [];
    for (let i = 0; i < N; i++) { let v = Math.cos(th[i] - alpha); for (let j = 0; j <= N; j++) v += AT[i][j] * g[j]; Cp.push(1 - v * v); }
    return { N, X, Y, xc, yc, S, th, Cp };
  }
  function gauss(A, b) {
    const n = b.length;
    for (let k = 0; k < n; k++) { let piv = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[piv][k])) piv = i;
      [A[k], A[piv]] = [A[piv], A[k]]; [b[k], b[piv]] = [b[piv], b[k]];
      for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; if (!f) continue; for (let j = k; j < n; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; } }
    const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x;
  }
  function liftOf(R, Cp, alpha) {
    let cx = 0, cy = 0;
    for (let i = 0; i < R.N; i++) { const nx = -Math.sin(R.th[i]), ny = Math.cos(R.th[i]), dF = -Cp[i] * R.S[i]; cx += dF * nx; cy += dF * ny; }
    return cy * Math.cos(alpha) - cx * Math.sin(alpha);
  }

  // ---------- compressibility ----------
  const beta = M => Math.sqrt(1 - M * M);
  const RULES = {
    pg: (c, M) => c / beta(M),
    kt: (c, M) => { const b = beta(M); return c / (b + M * M / (1 + b) * c / 2); },
    la: (c, M) => { const b = beta(M); return c / (b + M * M * (1 + (G - 1) / 2 * M * M) / (2 * b) * c); }
  };
  const NAMES = { pg: 'Prandtl–Glauert', kt: 'Kármán–Tsien', la: 'Laitone' };
  const cpStar = M => 2 / (G * M * M) * (Math.pow((2 + (G - 1) * M * M) / (G + 1), G / (G - 1)) - 1);
  function mcrit(cp0, rule) {                              // M where the corrected Cp_min reaches Cp*
    if (cp0 >= 0) return 1;
    let lo = 0.02, hi = 0.999;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; RULES[rule](cp0, m) > cpStar(m) ? lo = m : hi = m; }
    return (lo + hi) / 2;
  }
  function localMach(cp, M) {                              // isentropic from the free stream
    const pr = (1 + G / 2 * M * M * cp) * Math.pow(1 + (G - 1) / 2 * M * M, -G / (G - 1));    // p/p0
    if (pr <= 0) return 5;
    return Math.sqrt(Math.max(0, (Math.pow(pr, -(G - 1) / G) - 1) * 2 / (G - 1)));
  }

  let R, S;
  function solveGeometry() { R = solvePanels(AF.naca4(st.m, st.p, st.t, 100), st.alpha); R.cl0 = liftOf(R, R.Cp, st.alpha); R.cpmin0 = Math.min(...R.Cp); }
  function solveMach() {
    const f = RULES[st.rule], M = st.M;
    // far above M_crit the corrections can overshoot past vacuum (p = 0); clip there, the warning box covers this range
    const cpVac = M > 0.05 ? -0.98 / (G / 2 * M * M) : -Infinity;
    const Cp = R.Cp.map(c => { if (M <= 0) return c; const v = f(c, M); return (!isFinite(v) || v < cpVac) ? cpVac : v; });
    S = { Cp, cpmin: Math.min(...Cp), cps: M > 0.01 ? cpStar(M) : -Infinity, cl: liftOf(R, Cp, st.alpha), Ml: Cp.map(c => localMach(c, M)),
      mc: { pg: mcrit(R.cpmin0, 'pg'), kt: mcrit(R.cpmin0, 'kt'), la: mcrit(R.cpmin0, 'la') } };
    S.Ml = S.Ml.map(x => Math.min(x, 1.6)); S.Mmax = Math.max(...S.Ml);
  }

  // ---------- drawing ----------
  let W, H, dpr;
  function fit(c, aspect) { const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; return { w, h, d }; }
  const hex = c => { c = c.trim(); if (c[0] === '#' && c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = a => 'rgb(' + a.map(Math.round).join(',') + ')';
  function mcol(M) {
    const a = hex(cssVar('--accent')), o = hex(cssVar('--accent-2')), r = hex(cssVar('--danger'));
    return rgb(M < 1 ? mixA(a, o, Math.pow(Math.max(0, M), 2)) : mixA(o, r, Math.min(1, (M - 1) / 0.4)));
  }
  function label(ctx, txt, x, y, col, align, bold, box, size) {
    ctx.font = (bold ? '600 ' : '') + (size || (W < 520 ? 11 : 12)) + 'px Inter, system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    if (box) { const w = ctx.measureText(txt).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.fillStyle = box; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 4, y - 12, w + 8, 17); ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }

  function draw() {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), red = cssVar('--danger'), stg = cssVar('--stage');
    const small = W < 520, c = W * (small ? 0.78 : 0.64), x0 = (W - c) / 2, y0 = H * 0.6, a = st.alpha;
    // airfoil rotated nose-up by α about the quarter chord
    const P = (x, y) => { const xr = (x - 0.25) * Math.cos(a) + y * Math.sin(a) + 0.25, yr = -(x - 0.25) * Math.sin(a) + y * Math.cos(a); return [x0 + xr * c, y0 - yr * c]; };
    // supersonic pocket over the parts of the surface with M > 1
    const sup = []; for (let i = 0; i < R.N; i++) if (S.Ml[i] > 1) sup.push(i);
    if (sup.length) {
      const groups = []; let gcur = [sup[0]]; for (let k = 1; k < sup.length; k++) { if (sup[k] === sup[k - 1] + 1) gcur.push(sup[k]); else { groups.push(gcur); gcur = [sup[k]]; } } groups.push(gcur);
      groups.forEach(gr => {
        const top = gr.map(i => { const nx = -Math.sin(R.th[i]), ny = Math.cos(R.th[i]), h = 0.28 * Math.sqrt(S.Ml[i] - 1) * (0.3 + 0.7 * Math.sqrt(Math.max(0, R.xc[i])));
          return P(R.xc[i] + nx * h, R.yc[i] + ny * h); });
        const base = gr.map(i => P(R.xc[i], R.yc[i]));
        ctx.beginPath(); base.forEach((p, k) => k ? ctx.lineTo(...p) : ctx.moveTo(...p)); for (let k = top.length - 1; k >= 0; k--) ctx.lineTo(...top[k]); ctx.closePath();
        ctx.fillStyle = mcol(1.25); ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1;
        ctx.setLineDash([4, 3]); ctx.strokeStyle = red; ctx.lineWidth = 1.2; ctx.beginPath(); top.forEach((p, k) => k ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]);
        // terminating shock at the downstream end of the pocket (upper surface: lower index side is the TE)
        const iEnd = gr[0] >= R.N / 2 ? gr[gr.length - 1] : gr[0], kEnd = gr.indexOf(iEnd);
        ctx.strokeStyle = red; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...base[kEnd]); ctx.lineTo(...top[kEnd]); ctx.stroke();
        const mid = top[Math.floor(top.length / 2)];
        label(ctx, small ? 'M > 1' : 'supersonic pocket', mid[0], Math.max(16, mid[1] - 10), red, 'center', true, stg);
        label(ctx, 'shock', top[kEnd][0] + 6, top[kEnd][1] + 4, red, 'left', true, stg);
      });
    }
    // airfoil body and surface coloured by local Mach number
    ctx.beginPath(); for (let i = 0; i <= R.N; i++) { const p = P(R.X[i], R.Y[i]); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.closePath();
    ctx.fillStyle = cssVar('--surface'); ctx.fill();
    ctx.lineWidth = small ? 4 : 6; ctx.lineCap = 'round';
    for (let i = 0; i < R.N; i++) { ctx.strokeStyle = mcol(S.Ml[i]); ctx.beginPath(); ctx.moveTo(...P(R.X[i], R.Y[i])); ctx.lineTo(...P(R.X[i + 1], R.Y[i + 1])); ctx.stroke(); }
    ctx.lineCap = 'butt';
    // free stream and labels
    ctx.strokeStyle = ctx.fillStyle = soft; ctx.lineWidth = 1.6; const ay = H * 0.22;
    ctx.beginPath(); ctx.moveTo(14, ay); ctx.lineTo(14 + (small ? 40 : 60), ay); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18 + (small ? 40 : 60), ay); ctx.lineTo(10 + (small ? 40 : 60), ay - 4); ctx.lineTo(10 + (small ? 40 : 60), ay + 4); ctx.closePath(); ctx.fill();
    label(ctx, 'M∞ = ' + st.M.toFixed(2), 12, ay - 10, ink, 'left', true, stg);
    label(ctx, 'max local M ' + (S.Mmax >= 1.6 ? '> 1.6' : '= ' + S.Mmax.toFixed(2)), W - 12, 18, S.Mmax > 1 ? red : ink, 'right', true, stg);
    label(ctx, NAMES[st.rule], W - 12, 36, soft, 'right', false, stg);
    // colour bar
    const bx = 12, by = H - 16, bw = small ? 90 : 130;
    for (let i = 0; i < bw; i++) { ctx.fillStyle = mcol(1.4 * i / bw); ctx.fillRect(bx + i, by, 1.2, 7); }
    ctx.font = '10.5px Inter, system-ui, sans-serif'; ctx.fillStyle = soft; ctx.fillText('local M = 0', bx, by - 3);
    ctx.textAlign = 'center'; ctx.fillText('1', bx + bw / 1.4, by - 3); ctx.textAlign = 'left';
  }

  function axes(ctx, PW, PH, L, Rm, T, B, xr, yr, xt, yt, xl, yl, fx, fy, inv) {
    const px = x => L + (x - xr[0]) / (xr[1] - xr[0]) * (PW - L - Rm);
    const py = y => inv ? T + (y - yr[0]) / (yr[1] - yr[0]) * (PH - T - B) : PH - B - (y - yr[0]) / (yr[1] - yr[0]) * (PH - T - B);
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    const fa = cssVar('--ink-faint');
    for (let x = Math.ceil(xr[0] / xt - 1e-9) * xt; x <= xr[1] + 1e-9; x += xt) { ctx.beginPath(); ctx.moveTo(px(x), T); ctx.lineTo(px(x), PH - B); ctx.stroke(); ctx.fillStyle = fa; ctx.textAlign = 'center'; ctx.fillText(fx(x), px(x), PH - B + 15); }
    for (let y = Math.ceil(yr[0] / yt - 1e-9) * yt; y <= yr[1] + 1e-9; y += yt) { ctx.beginPath(); ctx.moveTo(L, py(y)); ctx.lineTo(PW - Rm, py(y)); ctx.stroke(); ctx.fillStyle = fa; ctx.textAlign = 'right'; ctx.fillText(fy(y), L - 6, py(y) + 4); }
    ctx.fillStyle = cssVar('--ink-soft'); ctx.textAlign = 'left'; ctx.fillText(yl, 6, 14); ctx.textAlign = 'right'; ctx.fillText(xl, PW - Rm, PH - 3); ctx.textAlign = 'left';
    return { px, py };
  }

  function drawCp() {
    const gg = fit(pc, pc.clientWidth > 600 ? 0.4 : 0.75), PW = gg.w, PH = gg.h, ctx = pc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const lo = Math.min(S.cpmin, isFinite(S.cps) ? S.cps : 0, -1) , ymin = Math.floor(lo * 2) / 2 - 0.25, ymax = 1.05;
    const { px, py } = axes(ctx, PW, PH, 46, 14, 24, 30, [0, 1], [ymin, ymax], 0.2, 0.5, 'x / c', 'pressure coefficient Cₚ (negative up)', x => x.toFixed(1), y => y.toFixed(1), true);
    const acc = cssVar('--accent'), a2 = cssVar('--accent-2'), red = cssVar('--danger'), faint = cssVar('--ink-faint');
    const line = (arr, upper, col, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let f = true;
      const idx = []; for (let i = 0; i < R.N; i++) { const isUp = i >= R.N / 2; if (isUp === upper) idx.push(i); }
      idx.forEach(i => { const p = [px(R.xc[i]), py(arr[i])]; f ? ctx.moveTo(...p) : ctx.lineTo(...p); f = false; }); ctx.stroke(); ctx.setLineDash([]); };
    line(R.Cp, true, faint, 1.4, [5, 4]); line(R.Cp, false, faint, 1.4, [5, 4]);
    line(S.Cp, true, acc, 2.4); line(S.Cp, false, a2, 2.4);
    if (isFinite(S.cps) && S.cps > ymin) { ctx.strokeStyle = red; ctx.setLineDash([2, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px(0), py(S.cps)); ctx.lineTo(px(1), py(S.cps)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = red; ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('Cₚ* = ' + S.cps.toFixed(3) + ' (sonic)', px(1) - 4, py(S.cps) - 5); ctx.textAlign = 'left'; }
    const lx = 56, ly = PH - 48; ctx.font = '11px Inter, system-ui, sans-serif';
    [[acc, 'upper, M∞', []], [a2, 'lower, M∞', []], [faint, 'M = 0', [5, 4]]].forEach(([c, t, d], k) => { ctx.setLineDash(d); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx + k * 100, ly); ctx.lineTo(lx + k * 100 + 16, ly); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = cssVar('--ink-soft'); ctx.fillText(t, lx + k * 100 + 20, ly + 4); });
  }

  function drawMcrit() {
    const gg = fit(mc, mc.clientWidth > 600 ? 0.4 : 0.75), PW = gg.w, PH = gg.h, ctx = mc.getContext('2d'); ctx.setTransform(gg.d, 0, 0, gg.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const c0 = R.cpmin0, ymin = Math.min(-3, Math.floor(c0 * 3 * 2) / 2), Mmax = 0.95;
    const { px, py } = axes(ctx, PW, PH, 46, 14, 24, 30, [0, 1], [ymin, 0.2], 0.1, ymin < -4 ? 1 : 0.5, 'free-stream Mach number M∞', 'Cₚ', x => x.toFixed(1), y => y.toFixed(1), true);
    const red = cssVar('--danger'), soft = cssVar('--ink-soft'), cols = { pg: cssVar('--accent'), kt: cssVar('--accent-2'), la: cssVar('--accent-3') };
    const plotF = (fn, col, w, dash, from) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let f = true;
      for (let i = 0; i <= 200; i++) { const M = (from || 0.001) + (Mmax - (from || 0.001)) * i / 200, y = fn(M); if (!isFinite(y) || y < ymin - 0.5) { f = true; continue; }
        const p = [px(M), py(Math.max(ymin, y))]; f ? ctx.moveTo(...p) : ctx.lineTo(...p); f = false; } ctx.stroke(); ctx.setLineDash([]); };
    plotF(cpStar, red, 2.2, [], 0.3);
    ['pg', 'kt', 'la'].forEach(k => plotF(M => RULES[k](c0, M), cols[k], k === st.rule ? 2.6 : 1.3, k === st.rule ? [] : [5, 4]));
    ['pg', 'kt', 'la'].forEach(k => { const m = S.mc[k]; if (m < Mmax) { ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(px(m), py(cpStar(m)), k === st.rule ? 5.5 : 3.5, 0, 2 * Math.PI); ctx.fill(); } });
    const m = S.mc[st.rule]; ctx.strokeStyle = cols[st.rule]; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px(m), py(cpStar(m))); ctx.lineTo(px(m), PH - 30); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = cols[st.rule]; ctx.font = '600 11.5px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('M_crit = ' + m.toFixed(3), px(m), PH - 36); ctx.textAlign = 'left';
    // current M∞
    ctx.strokeStyle = soft; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px(st.M), 24); ctx.lineTo(px(st.M), PH - 30); ctx.stroke();
    // legend
    const lx = 56, ly = 32; ctx.font = '11px Inter, system-ui, sans-serif';
    [[red, 'Cₚ* (sonic)'], [cols.pg, 'P–G'], [cols.kt, 'K–T'], [cols.la, 'Laitone']].forEach(([c, t], k) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly + k * 15); ctx.lineTo(lx + 16, ly + k * 15); ctx.stroke(); ctx.fillStyle = soft; ctx.fillText(t, lx + 20, ly + k * 15 + 4); });
  }

  // ---------- readouts ----------
  function readouts() {
    $('pg-name').textContent = 'NACA ' + Math.round(st.m * 100) + Math.round(st.p * 10) + String(Math.round(st.t * 100)).padStart(2, '0');
    $('pg-cl0').textContent = R.cl0.toFixed(3);
    $('pg-cl').textContent = S.cl.toFixed(3);
    $('pg-cp0').textContent = R.cpmin0.toFixed(3);
    $('pg-cpmin').textContent = S.cpmin.toFixed(3);
    $('pg-cps').textContent = isFinite(S.cps) ? S.cps.toFixed(3) : '—';
    $('pg-mc').textContent = S.mc[st.rule].toFixed(3);
    $('pg-beta').textContent = beta(st.M).toFixed(3);
    $('pg-warn').hidden = !(st.M > S.mc[st.rule]);
  }

  function update(geo) { if (geo || !R) solveGeometry(); solveMach(); draw(); drawCp(); drawMcrit(); readouts(); }
  let pending = 0;
  const schedule = geo => { pending |= geo ? 2 : 1; requestAnimationFrame(() => { if (!pending) return; const g = pending & 2; pending = 0; update(g); }); };
  const bind = (id, fn, out, geo) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(geo); });
  bind('pg-m', v => st.m = v / 100, v => v.toFixed(1) + '%', true);
  bind('pg-p', v => st.p = v / 10, v => (v * 10).toFixed(0) + '%', true);
  bind('pg-t', v => st.t = v / 100, v => v.toFixed(0) + '%', true);
  bind('pg-alpha', v => st.alpha = v * D, v => v.toFixed(1) + '°', true);
  bind('pg-mach', v => st.M = v, v => v.toFixed(2), false);
  document.querySelectorAll('[data-naca]').forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.naca; st.m = +s[0] / 100; st.p = +s[1] / 10; st.t = +s.slice(2) / 100;
    $('pg-m').value = st.m * 100; $('pg-m-out').value = (st.m * 100).toFixed(1) + '%';
    $('pg-p').value = st.p * 10; $('pg-p-out').value = (st.p * 100).toFixed(0) + '%';
    $('pg-t').value = st.t * 100; $('pg-t-out').value = (st.t * 100).toFixed(0) + '%'; schedule(true); }));
  document.querySelectorAll('[data-rule]').forEach(b => b.addEventListener('click', () => {
    st.rule = b.dataset.rule; document.querySelectorAll('[data-rule]').forEach(x => x.classList.toggle('on', x === b)); schedule(false); }));

  function resize() { const gg = fit(cv, cv.clientWidth > 600 ? 0.36 : 0.62); W = gg.w; H = gg.h; dpr = gg.d; update(!R); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', () => schedule(false));
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => schedule(false));
  resize();
  window.__pg = { st, get S() { return S; }, get R() { return R; }, RULES, cpStar, mcrit, localMach, solvePanels };
})();
