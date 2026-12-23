/* =========================================================
   Lesson 07: Speed of sound and Mach number
   A point source moving at Mach M through still air emits a sound pulse at regular
   intervals. Each pulse is a circle growing at the speed of sound a, centred where the
   source was when it was emitted. Drawn in the frame of the source (air moves left).
       a = sqrt(gamma R T),  M = V / a,  Mach angle mu = asin(1/M)
       T0/T = 1 + (gamma-1)/2 M^2,  p0/p = (T0/T)^(gamma/(gamma-1)),  rho0/rho = (T0/T)^(1/(gamma-1))
   ========================================================= */

(function () {
  const cv = document.getElementById('sm-flow'), pc = document.getElementById('sm-plot');
  if (!cv) return;
  const G = 1.4, R = 287;
  const st = { M: 0.6, T: 288.15, play: true };

  const iso = M => { const t = 1 + (G - 1) / 2 * M * M; return { T0: t, p0: Math.pow(t, G / (G - 1)), r0: Math.pow(t, 1 / (G - 1)) }; };

  // ---------- canvas ----------
  let W, H, dpr;
  function fit(c, aspect) {
    const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px';
    return { w, h, d };
  }

  // pulses: age in seconds of display time; the speed of sound is A px/s on screen
  const PERIOD = 0.35, MAXAGE = 6;
  let pulses = [], clock = 0, sinceEmit = 0;
  const A = () => W / 9;                            // px per second for the speed of sound
  function prefill() {                               // start from the steady pattern
    pulses = []; for (let t = 0; t < MAXAGE; t += PERIOD) pulses.push(t);
    sinceEmit = 0;
  }

  function draw() {
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const sx = W * 0.68, sy = H / 2, a = A(), u = st.M * a;   // source position, speeds in px/s

    // grid of faint dots moving with the air (shows the flow relative to the source)
    ctx.fillStyle = cssVar('--line');
    const gs = 28, off = (clock * u) % gs;
    for (let x = -off; x < W; x += gs) for (let y = gs / 2; y < H; y += gs) { ctx.beginPath(); ctx.arc(x, y, 1.2, 0, 6.2832); ctx.fill(); }

    // wavefronts
    ctx.lineWidth = 1.4;
    for (const age of pulses) {
      const r = a * age, cx = sx - u * age;
      if (cx + r < 0 && cx - r > W) continue;
      const fade = 1 - age / MAXAGE;
      ctx.strokeStyle = cssVar('--accent'); ctx.globalAlpha = 0.25 + 0.7 * fade;
      ctx.beginPath(); ctx.arc(cx, sy, Math.max(0, r), 0, 6.2832); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Mach cone
    if (st.M > 1) {
      const mu = Math.asin(1 / st.M), L = W * 1.2;
      ctx.strokeStyle = cssVar('--danger'); ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(sx - L * Math.cos(mu), sy - L * Math.sin(mu));
      ctx.moveTo(sx, sy); ctx.lineTo(sx - L * Math.cos(mu), sy + L * Math.sin(mu));
      ctx.stroke();
      // angle arc
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(sx, sy, 60, Math.PI, Math.PI + mu); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = cssVar('--ink-faint');
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 90, sy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = cssVar('--danger'); ctx.font = '600 13px Inter, system-ui, sans-serif';
      ctx.fillText('μ = ' + (mu * 180 / Math.PI).toFixed(1) + '°', sx - 120, sy - 66 * Math.sin(mu / 2) - 6);
      ctx.fillText('Mach wave', sx - L * Math.cos(mu) * 0.35 - 30, sy - L * Math.sin(mu) * 0.35 - 8);
    } else if (Math.abs(st.M - 1) < 1e-9) {
      ctx.strokeStyle = cssVar('--danger'); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke();
    }

    // source
    ctx.fillStyle = cssVar('--accent-2'); ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1.5; ctx.stroke();

    // labels
    ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.fillText('frame of the source: the air moves to the left at V', 10, 18);
    ctx.fillText(st.M < 1 ? 'pulses reach the air ahead of the source' : st.M === 1 ? 'pulses pile up at the source' : 'zone of silence ahead of the Mach cone', 10, H - 10);
  }

  let visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) {
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (visible && W) {
      if (st.play) {
        clock += dt; sinceEmit += dt;
        pulses = pulses.map(p => p + dt).filter(p => p < MAXAGE);
        if (sinceEmit >= PERIOD) { sinceEmit -= PERIOD; pulses.unshift(sinceEmit); }
      }
      draw();
    }
    requestAnimationFrame(loop);
  })(performance.now());

  // ---------- plot: isentropic ratios against M ----------
  function drawPlot() {
    const g = fit(pc, pc.clientWidth > 700 ? 0.27 : 0.5), ctx = pc.getContext('2d');
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);
    const L = 44, Rm = 16, T = 22, B = 36, MMAX = 3;
    const px = M => L + M / MMAX * (g.w - L - Rm), py = v => g.h - B - v * (g.h - T - B);
    ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint'); ctx.font = '11.5px Inter, system-ui, sans-serif';
    for (let M = 0; M <= MMAX; M += 0.5) { ctx.beginPath(); ctx.moveTo(px(M), T); ctx.lineTo(px(M), g.h - B); ctx.stroke(); ctx.fillText(M.toFixed(1), px(M) - 8, g.h - B + 16); }
    for (let v = 0; v <= 1.0001; v += 0.25) { ctx.beginPath(); ctx.moveTo(L, py(v)); ctx.lineTo(g.w - Rm, py(v)); ctx.stroke(); const lab = v.toFixed(2); ctx.fillText(lab, L - 8 - ctx.measureText(lab).width, py(v) + 4); }
    // M < 0.3 band
    ctx.fillStyle = cssVar('--accent-3'); ctx.globalAlpha = 0.1; ctx.fillRect(px(0), T, px(0.3) - px(0), g.h - T - B); ctx.globalAlpha = 1;
    ctx.fillStyle = cssVar('--accent-3'); ctx.fillText('M < 0.3', px(0) + 4, g.h - B - 6);
    const curves = [['T / T₀', M => 1 / iso(M).T0, cssVar('--accent-2'), []], ['p / p₀', M => 1 / iso(M).p0, cssVar('--accent'), []], ['ρ / ρ₀', M => 1 / iso(M).r0, cssVar('--ink'), [6, 4]]];
    curves.forEach(([lab, f, col, dash], k) => {
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash(dash); ctx.beginPath();
      for (let i = 0; i <= 300; i++) { const M = MMAX * i / 300; i ? ctx.lineTo(px(M), py(f(M))) : ctx.moveTo(px(M), py(f(M))); }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.fillText(lab, g.w - Rm - 60, T + 14 + 16 * k);
      ctx.beginPath(); ctx.arc(px(st.M), py(f(st.M)), 4.5, 0, 6.2832); ctx.fill();
    });
    ctx.strokeStyle = cssVar('--danger'); ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(px(st.M), T); ctx.lineTo(px(st.M), g.h - B); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '11.5px Inter, system-ui, sans-serif';
    ctx.fillText('M', g.w - Rm - 10, g.h - 4); ctx.fillText('static / total (isentropic, γ = 1.4)', L, 14);
  }

  // ---------- readouts ----------
  const $ = id => document.getElementById(id);
  function regime(M) {
    if (M < 0.3) return 'subsonic, ~incompressible';
    if (M < 0.8) return 'subsonic';
    if (M <= 1.2) return 'transonic';
    if (M <= 5) return 'supersonic';
    return 'hypersonic';
  }
  function readouts() {
    const a = Math.sqrt(G * R * st.T), V = st.M * a, s = iso(st.M);
    $('sm-a').textContent = a.toFixed(1) + ' m/s';
    $('sm-v').textContent = V.toFixed(0) + ' m/s · ' + (V * 3.6).toFixed(0) + ' km/h';
    $('sm-reg').textContent = regime(st.M);
    $('sm-mu').textContent = st.M > 1 ? (Math.asin(1 / st.M) * 180 / Math.PI).toFixed(1) + '°' : '— (M ≤ 1)';
    $('sm-t0').textContent = s.T0.toFixed(4);
    $('sm-p0').textContent = s.p0.toFixed(4);
    $('sm-r0').textContent = s.r0.toFixed(4);
    $('sm-dr').textContent = ((s.r0 - 1) * 100).toFixed(1) + ' %';            // (rho0 - rho)/rho
  }

  function update() { drawPlot(); readouts(); if (!st.play) draw(); }
  let pending = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };

  $('sm-m').addEventListener('input', e => { st.M = parseFloat(e.target.value); $('sm-m-out').value = st.M.toFixed(2); prefill(); schedule(); });
  $('sm-t').addEventListener('input', e => { st.T = parseFloat(e.target.value); $('sm-t-out').value = st.T.toFixed(0) + ' K (' + (st.T - 273.15).toFixed(0) + ' °C)'; schedule(); });
  document.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
    st.M = parseFloat(b.dataset.m); $('sm-m').value = st.M; $('sm-m-out').value = st.M.toFixed(2); prefill(); schedule();
  }));
  $('sm-play').addEventListener('click', e => { st.play = !st.play; e.target.classList.toggle('on', st.play); e.target.textContent = st.play ? 'Pause' : 'Play'; });

  function resize() { const g = fit(cv, cv.clientWidth > 600 ? 0.42 : 0.7); W = g.w; H = g.h; dpr = g.d; prefill(); update(); draw(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', () => { schedule(); draw(); });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();
  window.__sm = { iso };
})();
