/* =========================================================
   Lesson 08: Normal shock waves (calorically perfect gas)
       M2^2      = [1 + (g-1)/2 M1^2] / [g M1^2 - (g-1)/2]
       rho2/rho1 = u1/u2 = (g+1) M1^2 / [2 + (g-1) M1^2]
       p2/p1     = 1 + 2g/(g+1) (M1^2 - 1)
       T2/T1     = (p2/p1) / (rho2/rho1)
       (s2-s1)/R = g/(g-1) ln(T2/T1) - ln(p2/p1)
       p02/p01   = exp(-(s2-s1)/R),   T02 = T01
   Rayleigh Pitot formula (supersonic Pitot tube, p02 behind the bow shock):
       p02/p1 = [ (g+1)^2 M1^2 / (4 g M1^2 - 2(g-1)) ]^(g/(g-1)) * [1 - g + 2 g M1^2] / (g+1)
   ========================================================= */

(function () {
  const cv = document.getElementById('ns-flow'), pc = document.getElementById('ns-plot');
  if (!cv) return;
  const R = 287;                                   // J/(kg K), air
  const P1 = 101325, T1 = 288.15;                  // upstream static state (sea level, standard)

  const st = { M1: 2, g: 1.4, q: 'p', particles: true };

  // ---------- normal shock relations ----------
  function shock(M1, g) {
    const m2 = M1 * M1;
    const M2 = Math.sqrt((1 + (g - 1) / 2 * m2) / (g * m2 - (g - 1) / 2));
    const rr = (g + 1) * m2 / (2 + (g - 1) * m2);
    const pr = 1 + 2 * g / (g + 1) * (m2 - 1);
    const Tr = pr / rr;
    const ds = g / (g - 1) * Math.log(Tr) - Math.log(pr);       // (s2 - s1)/R
    const p0r = Math.exp(-ds);
    return { M2, rr, pr, Tr, ds, p0r };
  }
  const p0p = (M, g) => Math.pow(1 + (g - 1) / 2 * M * M, g / (g - 1));   // isentropic p0/p
  function pitot(M1, g) {                                         // p02/p1 read by a Pitot tube
    if (M1 <= 1) return p0p(M1, g);
    const m2 = M1 * M1;
    return Math.pow((g + 1) ** 2 * m2 / (4 * g * m2 - 2 * (g - 1)), g / (g - 1)) * (1 - g + 2 * g * m2) / (g + 1);
  }

  // ---------- canvas ----------
  let W, H, dpr, xs;
  function fit(c, aspect) {
    const d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = Math.round(w * aspect);
    c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px';
    return { w, h, d };
  }
  const layer = document.createElement('canvas');
  let S = shock(st.M1, st.g);                        // current shock solution

  function mix(c1, c2, t) {                         // mix two #rrggbb colours
    const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    const ch = (v, s) => (v >> s) & 255, m = s => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * t);
    return `rgb(${m(16)},${m(8)},${m(0)})`;
  }
  const hex = v => { v = v.trim(); if (v.length === 4) v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3]; return v; };

  function drawLayer() {
    layer.width = cv.width; layer.height = cv.height;
    const ctx = layer.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const stage = hex(cssVar('--stage')), hot = hex(cssVar('--accent-2'));
    const ok = st.M1 >= 1;
    // regions coloured by static pressure (log scale, p2/p1 up to ~30)
    const t2 = Math.min(Math.log(S.pr) / Math.log(30), 1);
    ctx.fillStyle = stage; ctx.fillRect(0, 0, W, H);
    const top = 46, bot = H - 54;
    ctx.fillStyle = mix(stage, hot, 0.05); ctx.fillRect(0, top, xs, bot - top);
    ctx.fillStyle = mix(stage, hot, ok ? 0.05 + 0.55 * t2 : 0.02); ctx.fillRect(xs, top, W - xs, bot - top);
    // duct walls
    ctx.fillStyle = cssVar('--ink'); ctx.fillRect(0, top - 4, W, 4); ctx.fillRect(0, bot, W, 4);
    // shock
    ctx.strokeStyle = ok ? cssVar('--danger') : cssVar('--ink-faint'); ctx.lineWidth = ok ? 4 : 2;
    ctx.setLineDash(ok ? [] : [8, 6]);
    ctx.beginPath(); ctx.moveTo(xs, top); ctx.lineTo(xs, bot); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ok ? cssVar('--danger') : cssVar('--ink-faint'); ctx.font = '600 12px Inter, system-ui, sans-serif';
    ctx.fillText(ok ? 'normal shock' : 'impossible “expansion shock”', xs - (ok ? 38 : 80), top - 12);

    // state labels
    const f = v => v.toPrecision(3);
    const T2 = T1 * S.Tr, p2 = P1 * S.pr, u1 = st.M1 * Math.sqrt(st.g * R * T1), u2 = u1 / S.rr;
    const box = (x, l1, l2, title) => {
      ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.fillStyle = cssVar('--ink');
      ctx.fillText(title, x, H - 36);
      ctx.font = '12px Inter, system-ui, sans-serif'; ctx.fillStyle = cssVar('--ink-soft');
      ctx.fillText(l1, x, H - 21); ctx.fillText(l2, x, H - 6);
    };
    box(12, `M₁ = ${f(st.M1)} · u₁ = ${u1.toFixed(0)} m/s`, `p₁ = ${(P1 / 1e3).toFixed(1)} kPa · T₁ = ${T1.toFixed(0)} K`, 'Upstream (1)');
    if (ok) box(xs + 12, `M₂ = ${f(S.M2)} · u₂ = ${u2.toFixed(0)} m/s`, `p₂ = ${(p2 / 1e3).toFixed(1)} kPa · T₂ = ${T2.toFixed(0)} K`, 'Downstream (2)');
    else box(xs + 12, 'no physical state', '', 'Downstream (2)');
    ctx.font = '12px Inter, system-ui, sans-serif'; ctx.fillStyle = cssVar('--ink-soft');
    ctx.fillText(st.M1 >= 1 ? 'supersonic →' : 'subsonic →', 12, top + 18);
    if (ok) ctx.fillText('subsonic →', xs + 12, top + 18);
  }

  // ---------- particles: mass flux rho*u is the same on both sides, so spacing shrinks by rho2/rho1 ----------
  const P = []; let acc = 0;
  const pxSpeed = u => u / Math.sqrt(st.g * R * T1) * W / 7;   // M = 1 crosses the canvas in ~7 s
  function step(dt) {
    const top = 50, bot = H - 58, u1 = st.M1 * Math.sqrt(st.g * R * T1);
    const v1 = pxSpeed(u1), v2 = st.M1 >= 1 ? pxSpeed(u1 / S.rr) : v1;
    acc += dt * v1 * 0.55;                           // particles injected per px of travel: uniform density upstream
    while (acc > 1) { acc--; P.push({ x: -2, y: top + Math.random() * (bot - top) }); }
    for (const p of P) p.x += (p.x < xs ? v1 : v2) * dt;
    for (let i = P.length - 1; i >= 0; i--) if (P[i].x > W + 2) P.splice(i, 1);
  }
  function prefill() {                               // start with the steady pattern already on screen
    P.length = 0; const top = 50, bot = H - 58;
    const u1 = st.M1 * Math.sqrt(st.g * R * T1), v1 = pxSpeed(u1), v2 = st.M1 >= 1 ? pxSpeed(u1 / S.rr) : v1;
    const n1 = xs * 0.55, n2 = (W - xs) * 0.55 * v1 / v2;
    for (let i = 0; i < n1; i++) P.push({ x: Math.random() * xs, y: top + Math.random() * (bot - top) });
    for (let i = 0; i < n2; i++) P.push({ x: xs + Math.random() * (W - xs), y: top + Math.random() * (bot - top) });
  }
  function frame() {
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
    if (!st.particles) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = cssVar('--accent');
    for (const p of P) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 6.2832); ctx.fill(); }
  }
  let visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop(t) {
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (visible && W) { if (st.particles) step(dt || 0.016); frame(); }
    requestAnimationFrame(loop);
  })(performance.now());

  // ---------- plot: chosen ratio against M1 ----------
  const Q = {
    M2:  { lab: 'M₂',              f: s => s.M2,  min: 0, max: 1.6 },
    p:   { lab: 'p₂ / p₁',         f: s => s.pr,  min: 0, max: 30 },
    rho: { lab: 'ρ₂ / ρ₁ = u₁ / u₂', f: s => s.rr, min: 0, max: 6.5 },
    T:   { lab: 'T₂ / T₁',         f: s => s.Tr,  min: 0, max: 6 },
    p0:  { lab: 'p₀₂ / p₀₁',       f: s => s.p0r, min: 0, max: 1.3 },
    ds:  { lab: '(s₂ − s₁) / R',   f: s => s.ds,  min: -0.2, max: 2.2 },
  };
  function drawPlot() {
    const g = fit(pc, pc.clientWidth > 700 ? 0.27 : 0.5), ctx = pc.getContext('2d');
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0);
    ctx.fillStyle = cssVar('--surface'); ctx.fillRect(0, 0, g.w, g.h);
    const q = Q[st.q], L = 52, Rm = 16, T = 22, B = 36, MMIN = 0.5, MMAX = 5;
    const px = M => L + (M - MMIN) / (MMAX - MMIN) * (g.w - L - Rm);
    const py = v => g.h - B - (Math.min(Math.max(v, q.min), q.max) - q.min) / (q.max - q.min) * (g.h - T - B);
    // impossible region
    ctx.fillStyle = cssVar('--ink-faint'); ctx.globalAlpha = 0.12; ctx.fillRect(px(MMIN), T, px(1) - px(MMIN), g.h - T - B); ctx.globalAlpha = 1;
    ctx.strokeStyle = cssVar('--line'); ctx.fillStyle = cssVar('--ink-faint'); ctx.font = '11.5px Inter, system-ui, sans-serif';
    for (let M = 1; M <= MMAX; M++) { ctx.beginPath(); ctx.moveTo(px(M), T); ctx.lineTo(px(M), g.h - B); ctx.stroke(); ctx.fillText(M.toFixed(0), px(M) - 3, g.h - B + 16); }
    const span = q.max - q.min, stp = span > 10 ? 5 : span > 3 ? 1 : 0.2;
    for (let v = Math.ceil(q.min / stp) * stp; v <= q.max + 1e-9; v += stp) {
      ctx.beginPath(); ctx.moveTo(L, py(v)); ctx.lineTo(g.w - Rm, py(v)); ctx.stroke();
      const lab = (+v.toFixed(2)).toString().replace('-', '−'); ctx.fillText(lab, L - 8 - ctx.measureText(lab).width, py(v) + 4);
    }
    ctx.fillStyle = cssVar('--ink-soft');
    ctx.fillText('M₁', g.w - Rm - 16, g.h - 4); ctx.fillText(q.lab, L, 14);
    ctx.fillText('M₁ < 1: not physical', px(MMIN) + 4, g.h - B - 6);
    // curve
    ctx.lineWidth = 2;
    const curve = (from, to, col, dash) => { ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.beginPath();
      for (let i = 0; i <= 300; i++) { const M = from + (to - from) * i / 300, v = q.f(shock(M, st.g)); i ? ctx.lineTo(px(M), py(v)) : ctx.moveTo(px(M), py(v)); }
      ctx.stroke(); ctx.setLineDash([]); };
    curve(MMIN, 1, cssVar('--ink-faint'), [5, 4]);
    curve(1, MMAX, cssVar('--accent'), []);
    // limit for M1 -> infinity
    const lim = { M2: Math.sqrt((st.g - 1) / (2 * st.g)), rho: (st.g + 1) / (st.g - 1) }[st.q];
    if (lim !== undefined) {
      ctx.strokeStyle = cssVar('--accent-3'); ctx.setLineDash([3, 4]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(L, py(lim)); ctx.lineTo(g.w - Rm, py(lim)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = cssVar('--accent-3'); ctx.fillText('limit for M₁ → ∞: ' + lim.toFixed(3), g.w - Rm - 150, py(lim) - 5);
    }
    // current point
    const v = q.f(S);
    ctx.fillStyle = st.M1 >= 1 ? cssVar('--danger') : cssVar('--ink-faint');
    ctx.beginPath(); ctx.arc(px(st.M1), py(v), 5, 0, 6.2832); ctx.fill();
  }

  // ---------- readouts ----------
  const $ = id => document.getElementById(id);
  function readouts() {
    const ok = st.M1 >= 1, f = v => v.toPrecision(4);
    $('ns-m2').textContent = ok ? f(S.M2) : '—';
    $('ns-pr').textContent = ok ? f(S.pr) : '—';
    $('ns-rr').textContent = ok ? f(S.rr) : '—';
    $('ns-tr').textContent = ok ? f(S.Tr) : '—';
    $('ns-p0').textContent = ok ? f(S.p0r) : '—';
    const ds = $('ns-ds'); ds.textContent = f(S.ds).replace('-', '−');
    ds.style.color = S.ds < -1e-9 ? 'var(--danger)' : '';
    $('ns-pitot').textContent = (pitot(st.M1, st.g) * P1 / 1e3).toFixed(1) + ' kPa';
    $('ns-pitot-lab').textContent = st.M1 > 1 ? 'Pitot reading (Rayleigh)' : 'Pitot reading (isentropic)';
    $('ns-warn').hidden = ok;
  }

  // ---------- update ----------
  function update() { S = shock(st.M1, st.g); drawLayer(); frame(); drawPlot(); readouts(); }
  let pending = false, refill = false;
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); if (refill) { refill = false; prefill(); } }); } };

  $('ns-m').addEventListener('input', e => { st.M1 = parseFloat(e.target.value); $('ns-m-out').value = st.M1.toFixed(2); refill = true; schedule(); });
  document.querySelectorAll('[data-gamma]').forEach(b => b.addEventListener('click', () => {
    st.g = parseFloat(b.dataset.gamma);
    document.querySelectorAll('[data-gamma]').forEach(o => o.classList.toggle('on', o === b)); refill = true; schedule();
  }));
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
    st.q = b.dataset.q;
    document.querySelectorAll('[data-q]').forEach(o => o.classList.toggle('on', o === b)); schedule();
  }));
  $('ns-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });

  function resize() { const g = fit(cv, cv.clientWidth > 600 ? 0.36 : 0.62); W = g.w; H = g.h; dpr = g.d; xs = Math.round(W * 0.45); update(); prefill(); }
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
  resize();

  window.__ns = { shock, pitot };                    // for testing
})();
