/* =========================================================
   Lesson 09: Oblique shocks and the θ–β–M relation
   Supersonic flow M1 meets a wedge (compression corner) of angle θ.
   θ–β–M:  tan θ = 2 cot β (M1² sin²β − 1) / (M1² (γ + cos 2β) + 2)
   Normal-shock relations with Mn1 = M1 sin β,  M2 = Mn2 / sin(β − θ)
   ========================================================= */

(function () {
  const cv = document.getElementById('os-flow'), pc = document.getElementById('os-plot');
  if (!cv) return;
  const $ = id => document.getElementById(id), D = Math.PI / 180;
  const st = { M: 2.5, th: 15 * D, g: 1.4, strong: false, particles: true };

  // ---------- gas dynamics ----------
  const thetaOf = (M, b, g) => { const s = Math.sin(b); return Math.atan(2 / Math.tan(b) * (M * M * s * s - 1) / (M * M * (g + Math.cos(2 * b)) + 2)); };
  function betaMax(M, g) {                                   // golden-section search for the maximum deflection
    let a = Math.asin(1 / M), c = Math.PI / 2; const r = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 80; i++) { const x1 = c - r * (c - a), x2 = a + r * (c - a); thetaOf(M, x1, g) < thetaOf(M, x2, g) ? a = x1 : c = x2; }
    const b = (a + c) / 2; return { b, th: thetaOf(M, b, g) };
  }
  function betaOf(M, th, g, strong) {                        // null when the shock detaches
    const mu = Math.asin(1 / M), bm = betaMax(M, g);
    if (th > bm.th) return null;
    if (th <= 0) return strong ? Math.PI / 2 : mu;
    let lo = strong ? bm.b : mu, hi = strong ? Math.PI / 2 : bm.b;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, t = thetaOf(M, m, g); ((t < th) !== strong) ? lo = m : hi = m; }
    return (lo + hi) / 2;
  }
  function jump(M, b, th, g) {
    const Mn1 = M * Math.sin(b), m2 = Mn1 * Mn1;
    const pr = 1 + 2 * g / (g + 1) * (m2 - 1), rr = (g + 1) * m2 / (2 + (g - 1) * m2), Tr = pr / rr;
    const Mn2 = Math.sqrt((1 + (g - 1) / 2 * m2) / (g * m2 - (g - 1) / 2)), M2 = Mn2 / Math.sin(b - th);
    const p0 = Math.pow(rr, g / (g - 1)) * Math.pow(pr, -1 / (g - 1));
    return { Mn1, Mn2, M2, pr, rr, Tr, p0, V: M2 / M * Math.sqrt(Tr) };
  }
  // M2 = 1 on the weak branch (sonic line): β where M2 = 1
  function sonicBeta(M, g) {
    const bm = betaMax(M, g); let lo = Math.asin(1 / M) + 1e-6, hi = bm.b;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; jump(M, m, thetaOf(M, m, g), g).M2 > 1 ? lo = m : hi = m; }
    return (lo + hi) / 2;
  }

  let S;
  function solve() {
    const bm = betaMax(st.M, st.g), b = betaOf(st.M, st.th, st.g, st.strong);
    S = { bm, mu: Math.asin(1 / st.M), b, det: b === null };
    S.j = S.det ? jump(st.M, Math.PI / 2, 0, st.g) : jump(st.M, b, st.th, st.g);  // detached: normal part on the centreline
    S.other = S.det ? null : betaOf(st.M, st.th, st.g, !st.strong);
  }

  // ---------- canvas helpers ----------
  let W, H, dpr, PW, PH;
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

  // ---------- flow picture ----------
  function draw(time) {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const stage = hex(cssVar('--stage')), hot = hex(cssVar('--accent-2'));
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), red = cssVar('--danger');
    const small = W < 520;
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const yW = H * 0.84, xv = W * (small ? 0.36 : 0.38), Htop = yW - 6;          // wall height and wedge vertex
    const tT = Math.tan(st.th);
    const ramp = x => x <= xv ? 0 : (x - xv) * tT;                               // height of the wedge surface
    const tint = mix(stage, hot, Math.min(0.65, 0.08 + 0.55 * Math.log(S.j.pr) / Math.log(30)));
    const P = (x, h) => [x, yW - h];                                              // physical height h → screen

    // shock geometry: attached straight line, or detached bow shock (hyperbola towards the Mach angle)
    let xs;                                                                       // x of the shock at height h
    if (!S.det) { const cb = 1 / Math.tan(S.b); xs = h => xv + h * cb; }
    else {
      // far from the nose the bow shock weakens towards a Mach wave; it must stay ahead of the ramp, so its slope is capped
      const over = Math.min(1, (st.th - S.bm.th) / (15 * D)), d0 = 18 + 40 * over + 20 / (st.M - 0.9), R = 30 + 30 * over;
      const cm = 1 / Math.tan(Math.max(S.mu + 5 * D, Math.min(80 * D, st.th + 18 * D)));
      xs = h => xv - d0 + Math.sqrt(R * R + h * h * cm * cm) - R;
    }
    // region behind the shock, coloured by the pressure rise
    ctx.beginPath(); ctx.moveTo(...P(xs(0), 0));
    for (let h = 0; h <= Htop; h += 4) ctx.lineTo(...P(xs(h), h));
    ctx.lineTo(W, 0); ctx.lineTo(W, yW); ctx.closePath(); ctx.fillStyle = tint; ctx.fill();

    // streamlines and particles
    const n = small ? 8 : 11, dh = Htop / (n + 0.4);
    const softRamp = x => { const L = 14; return tT * L * Math.log(1 + Math.exp((x - xv) / L)); };
    const yDet = (x, h) => { const r = softRamp(x); return r + h * (Htop - r) / Htop; };      // detached: lines squeezed between wall and top
    const path = h => {                                                                 // polyline for one streamline
      const pts = [P(0, h)], x1 = xs(h);
      if (!S.det) { pts.push(P(x1, h)); pts.push(P(W, h + (W - x1) * tT)); }
      else { for (let x = x1; x <= W; x += 6) pts.push(P(x, yDet(x, h))); }
      return pts;
    };
    ctx.strokeStyle = soft; ctx.globalAlpha = 0.45; ctx.lineWidth = 1;
    for (let k = 1; k <= n; k++) { const pts = path(k * dh); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (st.particles) {
      const u1 = W / 7, V2 = u1 * (S.det ? 0.45 : S.j.V), gap = 0.11, T = time / 1000;
      ctx.fillStyle = acc;
      for (let k = 1; k <= n; k++) {
        const h = k * dh, x1 = xs(h), ts = x1 / u1;
        for (let tau = (T % gap) - gap; tau < 30; tau += gap) {
          let x, y;
          if (tau < ts) { x = u1 * tau; y = h; }
          else if (!S.det) { const s = V2 * (tau - ts); x = x1 + s * Math.cos(st.th); y = h + s * Math.sin(st.th); }
          else { x = x1 + V2 * (tau - ts); y = yDet(x, h); }
          if (x > W) break; if (x < 0) continue;
          ctx.beginPath(); ctx.arc(x, yW - y, 2.1, 0, 2 * Math.PI); ctx.fill();
        }
      }
    }
    // Mach wave from the vertex, for reference
    const Lm = Htop / Math.sin(S.mu), mEnd = [xv + Lm * Math.cos(S.mu), yW - Lm * Math.sin(S.mu)];
    if (!S.det) { ctx.setLineDash([5, 5]); ctx.strokeStyle = faint; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(xv, yW); ctx.lineTo(...mEnd); ctx.stroke(); ctx.setLineDash([]); }
    // the shock
    ctx.strokeStyle = red; ctx.lineWidth = 3.5; ctx.beginPath();
    for (let h = 0; h <= Htop; h += 3) { const p = P(xs(h), h); h ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
    // wall and wedge
    ctx.beginPath(); ctx.moveTo(0, yW); ctx.lineTo(xv, yW); ctx.lineTo(W, yW - ramp(W)); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle = cssVar('--surface'); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = faint; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
    for (let x = -H; x < W; x += 12) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + H, 0); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, yW); ctx.lineTo(xv, yW); ctx.lineTo(W, yW - ramp(W)); ctx.stroke();

    // angle marks at the vertex
    const surf = cssVar('--surface'), stg = cssVar('--stage');
    ctx.setLineDash([3, 3]); ctx.strokeStyle = faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xv, yW); ctx.lineTo(xv + (small ? 90 : 130), yW); ctx.stroke(); ctx.setLineDash([]);
    const arc = (r, a, col, txt) => { ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(xv, yW, r, -a, 0); ctx.stroke();
      const m = a / 2; label(ctx, txt, xv + (r + 12) * Math.cos(m), yW - (r + 12) * Math.sin(m) + 4, col, 'left', true); };
    if (st.th > 0.5 * D) arc(small ? 46 : 60, st.th, ink, 'θ');
    if (!S.det) arc(small ? 70 : 96, S.b, red, 'β');

    // labels
    label(ctx, small ? 'M₁ = ' + st.M.toFixed(2) : 'Upstream M₁ = ' + st.M.toFixed(2), 12, 20, ink, 'left', true, stg);
    const m2txt = S.det ? (small ? 'M < 1 near the nose' : 'subsonic pocket behind the nose') : 'M₂ = ' + S.j.M2.toFixed(2) + (S.j.M2 < 1 ? ' (subsonic)' : '');
    const rx = W - 12, ry = yW - Math.min(ramp(rx), Htop - 30) - 10;
    label(ctx, m2txt, rx, ry, ink, 'right', true, stg);
    const mf = 0.62, mx = xv + (mEnd[0] - xv) * mf, my = yW + (mEnd[1] - yW) * mf;
    if (!S.det && !small) label(ctx, 'Mach wave μ = ' + (S.mu / D).toFixed(1) + '°', mx + 8, my + 4, soft, 'left', false, stg);
    label(ctx, S.det ? 'detached bow shock' : (st.strong ? 'strong oblique shock' : 'oblique shock'), xs(Htop * 0.55) - 8, yW - Htop * 0.55, red, 'right', true, stg);
  }

  // ---------- θ–β–M diagram ----------
  const MS = [1.2, 1.5, 2, 3, 5, 10];
  function drawPlot() {
    const g = fit(pc, pc.clientWidth > 600 ? 0.48 : 0.85); PW = g.w; PH = g.h;
    const ctx = pc.getContext('2d'); ctx.setTransform(g.d, 0, 0, g.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, PW, PH);
    const Lm = 46, Rm = 14, T = 26, B = 34, TH = 50;
    const px = t => Lm + t / TH * (PW - Lm - Rm), py = b => PH - B - b / 90 * (PH - T - B);
    const ink = cssVar('--ink'), soft = cssVar('--ink-soft'), faint = cssVar('--ink-faint'), acc = cssVar('--accent'), red = cssVar('--danger');
    ctx.font = '11.5px Inter, system-ui, sans-serif'; ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
    for (let t = 0; t <= TH; t += 10) { ctx.beginPath(); ctx.moveTo(px(t), T); ctx.lineTo(px(t), PH - B); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.fillText(t + '°', px(t), PH - B + 15); }
    for (let b = 0; b <= 90; b += 15) { ctx.beginPath(); ctx.moveTo(Lm, py(b)); ctx.lineTo(PW - Rm, py(b)); ctx.stroke(); ctx.fillStyle = faint; ctx.textAlign = 'right'; ctx.fillText(b + '°', Lm - 6, py(b) + 4); }
    ctx.textAlign = 'left'; ctx.fillStyle = soft;
    ctx.fillText('shock angle β', 6, 15); ctx.textAlign = 'right'; ctx.fillText('deflection θ', PW - Rm, PH - 4); ctx.textAlign = 'left';
    const curve = (M, col, w) => {
      const mu = Math.asin(1 / M); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const b = mu + (Math.PI / 2 - mu) * i / 200, t = Math.max(0, thetaOf(M, b, st.g)); i ? ctx.lineTo(px(t / D), py(b / D)) : ctx.moveTo(px(t / D), py(b / D)); }
      ctx.stroke();
    };
    MS.forEach(M => { curve(M, faint, 1); const bm = betaMax(M, st.g); ctx.fillStyle = faint; ctx.font = '11px Inter, system-ui, sans-serif';
      if (bm.th / D < TH - 2) ctx.fillText(String(M), px(bm.th / D) + 4, py(bm.b / D) + 4); });
    // loci: maximum deflection and sonic line
    const loc = (fn, dash, col, txt) => { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.beginPath(); let last;
      for (let i = 0; i <= 80; i++) { const M = 1.02 * Math.pow(30 / 1.02, i / 80), [t, b] = fn(M); last = [px(t / D), py(b / D)]; i ? ctx.lineTo(...last) : ctx.moveTo(...last); }
      ctx.stroke(); ctx.setLineDash([]); return last; };
    const e1 = loc(M => { const bm = betaMax(M, st.g); return [bm.th, bm.b]; }, [6, 4], soft);
    const e2 = loc(M => { const b = sonicBeta(M, st.g); return [thetaOf(M, b, st.g), b]; }, [2, 3], cssVar('--accent-3'));
    ctx.font = '11px Inter, system-ui, sans-serif';
    const at = (fn, M) => { const [t, b] = fn(M); return [px(t / D), py(b / D)]; };
    const q1 = at(M => { const bm = betaMax(M, st.g); return [bm.th, bm.b]; }, 2.5), q2 = at(M => { const b = sonicBeta(M, st.g); return [thetaOf(M, b, st.g), b]; }, 2.5);
    ctx.fillStyle = soft; ctx.textAlign = 'center'; ctx.fillText('θ_max', q1[0] + 14, q1[1] - 7);
    ctx.fillStyle = cssVar('--accent-3'); ctx.fillText('M₂ = 1', q2[0] + 14, q2[1] + 15); ctx.textAlign = 'left';
    ctx.fillStyle = soft; if (!S.det) ctx.fillText('strong (M₂ < 1)', px(29), py(87)); ctx.fillText('weak', px(31), py(20));
    // current Mach number and state
    curve(st.M, acc, 2.4);
    const tx = px(st.th / D);
    if (S.det) {
      ctx.strokeStyle = red; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(tx, T); ctx.lineTo(tx, PH - B); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = red; ctx.font = '600 11.5px Inter, system-ui, sans-serif'; ctx.textAlign = tx > PW / 2 ? 'right' : 'left';
      ctx.fillText('θ > θ_max = ' + (S.bm.th / D).toFixed(1) + '°: detached', tx + (tx > PW / 2 ? -6 : 6), T + 12); ctx.textAlign = 'left';
    } else {
      ctx.strokeStyle = red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(tx, py(S.other / D), 4.5, 0, 2 * Math.PI); ctx.stroke();
      ctx.fillStyle = red; ctx.beginPath(); ctx.arc(tx, py(S.b / D), 5.5, 0, 2 * Math.PI); ctx.fill();
    }
  }

  // ---------- readouts ----------
  const deg = r => (r / D).toFixed(1) + '°';
  function readouts() {
    const j = S.j;
    $('os-beta').textContent = S.det ? 'detached' : deg(S.b);
    $('os-m2').textContent = j.M2.toFixed(3);
    $('os-mn1').textContent = j.Mn1.toFixed(3);
    $('os-pr').textContent = j.pr.toFixed(3);
    $('os-tr').textContent = j.Tr.toFixed(3);
    $('os-p0').textContent = j.p0.toFixed(4);
    $('os-thmax').textContent = deg(S.bm.th);
    $('os-warn').hidden = !S.det;
    $('os-strong').hidden = S.det || !st.strong;
    $('os-det-note').hidden = !S.det;
  }

  function update() { solve(); drawPlot(); readouts(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
  const bind = (id, fn, out) => $(id).addEventListener('input', e => { fn(parseFloat(e.target.value)); $(id + '-out').value = out(+e.target.value); schedule(); });
  bind('os-m', v => st.M = v, v => v.toFixed(2));
  bind('os-th', v => st.th = v * D, v => v.toFixed(1) + '°');
  document.querySelectorAll('[data-sol]').forEach(b => b.addEventListener('click', () => {
    st.strong = b.dataset.sol === 'strong'; document.querySelectorAll('[data-sol]').forEach(x => x.classList.toggle('on', x === b)); schedule(); }));
  document.querySelectorAll('[data-gamma]').forEach(b => b.addEventListener('click', () => {
    st.g = +b.dataset.gamma; document.querySelectorAll('[data-gamma]').forEach(x => x.classList.toggle('on', x === b)); schedule(); }));
  $('os-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const g = fit(cv, cv.clientWidth > 600 ? 0.5 : 0.8); W = g.w; H = g.h; dpr = g.d; update(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) { if (visible && W && S) draw(t); requestAnimationFrame(loop); })(performance.now());
  window.__os = { st, get S() { return S; }, solve, thetaOf, betaOf, betaMax, jump };
})();
