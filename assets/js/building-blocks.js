/* =========================================================
   Lesson 01: potential flow building blocks (superposition)
   Non-dimensional units. Velocity field = uniform flow + sum of
   singularities placed by the user. Conventions (Anderson, ch. 3):
     source  (strength L, L<0 = sink):  u = L/(2pi) dx/r^2,  v = L/(2pi) dy/r^2
     vortex  (Gamma > 0 clockwise):     u = G/(2pi) dy/r^2,  v = -G/(2pi) dx/r^2
     doublet (kappa):  phi = kappa cos(theta)/(2pi r)
                       u = kappa/(2pi) (dy^2 - dx^2)/r^4,  v = -kappa/(2pi) 2 dx dy / r^4
   Streamlines are traced by integrating the velocity field (evenly
   spaced seeding), so any combination of elements can be drawn.
   ========================================================= */

(function () {
  const cv = document.getElementById('pf-flow');
  if (!cv) return;

  const XMIN = -4, XMAX = 4, YMIN = -2.5, YMAX = 2.5;
  const TWO_PI = 2 * Math.PI;

  // ---------- state ----------
  const st = {
    Vinf: 1, alpha: 0,
    els: [],                // {type:'source'|'vortex'|'doublet', x, y, s}
    sel: -1, mode: null,    // mode: element type waiting to be placed
    particles: true, speed: true,
    probe: null,
  };

  const DEFAULTS = { source: TWO_PI, sink: -TWO_PI, vortex: 2 * Math.PI, doublet: TWO_PI };
  const RANGE = { source: [-12, 12], vortex: [-12, 12], doublet: [0, 12] };

  // ---------- velocity field ----------
  function vel(x, y) {
    let u = st.Vinf * Math.cos(st.alpha), v = st.Vinf * Math.sin(st.alpha);
    for (const e of st.els) {
      const dx = x - e.x, dy = y - e.y, r2 = dx * dx + dy * dy;
      if (r2 < 1e-10) continue;
      const k = e.s / TWO_PI;
      if (e.type === 'source') { u += k * dx / r2; v += k * dy / r2; }
      else if (e.type === 'vortex') { u += k * dy / r2; v -= k * dx / r2; }
      else { const r4 = r2 * r2; u += k * (dy * dy - dx * dx) / r4; v -= k * 2 * dx * dy / r4; }
    }
    return [u, v];
  }
  const nearSingular = (x, y, rad) => st.els.some(e => (x - e.x) ** 2 + (y - e.y) ** 2 < rad * rad);

  // ---------- canvas geometry ----------
  let W, H, dpr;
  const X = x => (x - XMIN) / (XMAX - XMIN) * W;
  const Y = y => (YMAX - y) / (YMAX - YMIN) * H;
  const invX = px => XMIN + px / W * (XMAX - XMIN);
  const invY = py => YMAX - py / H * (YMAX - YMIN);
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = Math.round(W * (YMAX - YMIN) / (XMAX - XMIN));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
    rebuild();
  }

  // ---------- colours ----------
  function hex(c) {
    c = c.replace('#', '');
    if (c.length === 3) c = c.split('').map(ch => ch + ch).join('');
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
  }

  // ---------- static layer: speed colour + streamlines + elements ----------
  const layer = document.createElement('canvas');
  let lines = [];

  function speedImage(ctx) {
    const nx = 160, ny = 100;
    const img = ctx.createImageData(nx, ny);
    const a = hex(cssVar('--stage')), b = hex(cssVar('--accent')), c = hex(cssVar('--accent-2'));
    const ref = st.Vinf > 0.05 ? st.Vinf : 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = XMIN + (i + .5) / nx * (XMAX - XMIN), y = YMAX - (j + .5) / ny * (YMAX - YMIN);
      const [u, v] = vel(x, y);
      const q = Math.min(Math.hypot(u, v) / ref, 3);
      // 0..1: stage -> light blue, 1..3: light blue -> orange
      let col;
      if (q <= 1) { const t = q * 0.28; col = a.map((m, k) => m + (b[k] - m) * t); }
      else { const t = Math.min((q - 1) / 2, 1); const mid = a.map((m, k) => m + (b[k] - m) * 0.28);
             col = mid.map((m, k) => m + (c[k] - m) * t * 0.55); }
      const p = 4 * (j * nx + i);
      img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = nx; tmp.height = ny;
    tmp.getContext('2d').putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, W, H);
  }

  // evenly spaced streamlines (simplified Jobard–Lefer)
  function traceAll() {
    const dsep = 0.2, dtest = 0.09, h = 0.02, cell = dsep;
    const gx = Math.ceil((XMAX - XMIN) / cell) + 1, gy = Math.ceil((YMAX - YMIN) / cell) + 1;
    const grid = Array.from({ length: gx * gy }, () => []);
    const key = (x, y) => Math.floor((x - XMIN) / cell) + gx * Math.floor((y - YMIN) / cell);
    const tooClose = (x, y, d, id) => {
      const ci = Math.floor((x - XMIN) / cell), cj = Math.floor((y - YMIN) / cell);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= gx || j >= gy) continue;
        for (const p of grid[i + gx * j]) if (p[2] !== id && (p[0] - x) ** 2 + (p[1] - y) ** 2 < d * d) return true;
      }
      return false;
    };
    const dir = (x, y, sgn) => { const [u, v] = vel(x, y); const s = Math.hypot(u, v); return s < 1e-6 ? null : [sgn * u / s, sgn * v / s]; };

    function trace(x0, y0, sgn, id) {
      const pts = []; let x = x0, y = y0;
      for (let n = 0; n < 2500; n++) {
        const k1 = dir(x, y, sgn); if (!k1) break;
        const k2 = dir(x + h / 2 * k1[0], y + h / 2 * k1[1], sgn); if (!k2) break;
        const k3 = dir(x + h / 2 * k2[0], y + h / 2 * k2[1], sgn); if (!k3) break;
        const k4 = dir(x + h * k3[0], y + h * k3[1], sgn); if (!k4) break;
        x += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
        y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        if (x < XMIN || x > XMAX || y < YMIN || y > YMAX) break;
        if (nearSingular(x, y, 0.06)) break;
        const [u, v] = vel(x, y); if (Math.hypot(u, v) < 1e-3) break;   // stagnation point
        if (tooClose(x, y, dtest, id)) break;
        if (n > 60 && (x - x0) ** 2 + (y - y0) ** 2 < (h * 1.5) ** 2) { pts.push([x, y]); break; } // closed loop
        pts.push([x, y]);
      }
      return pts;
    }

    function addLine(x0, y0, id) {
      const back = trace(x0, y0, -1, id).reverse(), fwd = trace(x0, y0, 1, id);
      const pts = back.concat([[x0, y0]], fwd);
      if (pts.length < 6) return;
      for (let i = 0; i < pts.length; i += 2) grid[key(pts[i][0], pts[i][1])]?.push([pts[i][0], pts[i][1], id]);
      lines.push(pts);
    }

    lines = [];
    let id = 0;
    // seeds next to singularities first, so their neighbourhood is always drawn
    for (const e of st.els) {
      const n = e.type === 'vortex' ? 0 : 14, r0 = 0.12;
      for (let k = 0; k < n; k++) {
        const a = k / n * TWO_PI, x = e.x + r0 * Math.cos(a), y = e.y + r0 * Math.sin(a);
        if (!tooClose(x, y, dsep * 0.6, -1) && !nearSingular(x, y, 0.05)) addLine(x, y, id++);
      }
      if (e.type === 'vortex') for (let r = 0.25; r < 2.5; r += dsep) {
        const x = e.x + r, y = e.y;
        if (!tooClose(x, y, dsep * 0.9, -1)) addLine(x, y, id++);
      }
    }
    // then a regular grid of candidate seeds
    for (let y = YMIN + dsep / 2; y < YMAX; y += dsep) for (let x = XMIN + dsep / 2; x < XMAX; x += dsep) {
      if (nearSingular(x, y, 0.1) || tooClose(x, y, dsep * 0.95, -1)) continue;
      addLine(x, y, id++);
    }
  }

  function drawArrow(ctx, pts) {
    if (pts.length < 40) return;
    const i = Math.floor(pts.length / 2), a = pts[i], b = pts[i + 1];
    const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), x = X(a[0]), y = Y(a[1]);
    ctx.beginPath();
    ctx.moveTo(x + 5 * Math.cos(ang), y + 5 * Math.sin(ang));
    ctx.lineTo(x - 4 * Math.cos(ang) + 3.5 * Math.sin(ang), y - 4 * Math.sin(ang) - 3.5 * Math.cos(ang));
    ctx.lineTo(x - 4 * Math.cos(ang) - 3.5 * Math.sin(ang), y - 4 * Math.sin(ang) + 3.5 * Math.cos(ang));
    ctx.closePath(); ctx.fill();
  }

  function drawElements(ctx) {
    st.els.forEach((e, i) => {
      const x = X(e.x), y = Y(e.y);
      if (i === st.sel) {
        ctx.beginPath(); ctx.arc(x, y, 15, 0, TWO_PI);
        ctx.strokeStyle = cssVar('--accent-2'); ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.lineWidth = 1.6;
      if (e.type === 'source') {
        const col = e.s >= 0 ? cssVar('--accent') : cssVar('--accent-2');
        ctx.beginPath(); ctx.arc(x, y, 9, 0, TWO_PI); ctx.fillStyle = cssVar('--surface'); ctx.fill();
        ctx.strokeStyle = col; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 4.5, y); ctx.lineTo(x + 4.5, y);
        if (e.s >= 0) { ctx.moveTo(x, y - 4.5); ctx.lineTo(x, y + 4.5); }
        ctx.stroke();
      } else if (e.type === 'vortex') {
        ctx.beginPath(); ctx.arc(x, y, 9, 0, TWO_PI); ctx.fillStyle = cssVar('--surface'); ctx.fill();
        ctx.strokeStyle = cssVar('--danger'); ctx.stroke();
        // arrow: clockwise for Gamma > 0
        const cw = e.s >= 0, a0 = cw ? -2.6 : 0.5, a1 = cw ? 0.5 : -2.6;
        ctx.beginPath(); ctx.arc(x, y, 5, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
        const tip = cw ? 0.5 : -2.6, tx = x + 5 * Math.cos(tip), ty = y + 5 * Math.sin(tip);
        ctx.beginPath(); ctx.arc(tx, ty, 1.8, 0, TWO_PI); ctx.fillStyle = cssVar('--danger'); ctx.fill();
      } else {
        // doublet: source just left, sink just right (kappa > 0)
        ctx.beginPath(); ctx.arc(x, y, 11, 0, TWO_PI); ctx.fillStyle = cssVar('--surface'); ctx.fill();
        ctx.strokeStyle = cssVar('--ink-soft'); ctx.stroke();
        ctx.beginPath(); ctx.arc(x - 4.5, y, 2.6, 0, TWO_PI); ctx.fillStyle = cssVar('--accent'); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 4.5, y, 2.6, 0, TWO_PI); ctx.fillStyle = cssVar('--accent-2'); ctx.fill();
      }
    });
  }

  // stagnation points: local minima of |V| refined with Newton's method
  function stagnation() {
    const out = [], nx = 80, ny = 50, eps = 1e-5;
    const sp = (x, y) => { const [u, v] = vel(x, y); return u * u + v * v; };
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      let x = XMIN + i / nx * (XMAX - XMIN), y = YMIN + j / ny * (YMAX - YMIN);
      const dx = (XMAX - XMIN) / nx, dy = (YMAX - YMIN) / ny, s = sp(x, y);
      if (s > 0.04 * Math.max(st.Vinf, 0.3) ** 2 || nearSingular(x, y, 0.15)) continue;
      if (s > sp(x + dx, y) || s > sp(x - dx, y) || s > sp(x, y + dy) || s > sp(x, y - dy)) continue;
      for (let it = 0; it < 30; it++) {                    // Newton on (u, v) = 0
        const [u, v] = vel(x, y);
        const [ux, vx] = vel(x + eps, y), [uy, vy] = vel(x, y + eps);
        const a = (ux - u) / eps, b = (uy - u) / eps, c = (vx - v) / eps, d = (vy - v) / eps;
        const det = a * d - b * c; if (Math.abs(det) < 1e-12) break;
        x -= (d * u - b * v) / det; y -= (-c * u + a * v) / det;
      }
      const [u, v] = vel(x, y);
      if (Math.hypot(u, v) < 1e-6 && x > XMIN && x < XMAX && y > YMIN && y < YMAX && !nearSingular(x, y, 0.05)
          && !out.some(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 < 1e-4)) out.push([x, y]);
    }
    return out;
  }
  let stag = [];

  function rebuild() {
    layer.width = cv.width; layer.height = cv.height;
    const ctx = layer.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (st.speed) speedImage(ctx); else { ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H); }
    traceAll();
    ctx.strokeStyle = cssVar('--ink-faint'); ctx.fillStyle = cssVar('--ink-faint'); ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.85;
    for (const pts of lines) {
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke();
      drawArrow(ctx, pts);
    }
    ctx.globalAlpha = 1;
    stag = stagnation();
    ctx.fillStyle = cssVar('--danger');
    for (const p of stag) { ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 4.5, 0, TWO_PI); ctx.fill(); }
    drawElements(ctx);
    if (st.Vinf > 0) {
      ctx.save(); ctx.translate(18, 22); ctx.rotate(-st.alpha);
      ctx.strokeStyle = ctx.fillStyle = cssVar('--ink-soft'); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(45, 0); ctx.lineTo(37, -4); ctx.lineTo(37, 4); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = cssVar('--ink-soft'); ctx.font = '13px Inter, system-ui, sans-serif'; ctx.fillText('V∞', 70, 26);
    }
    panel(); readouts();
  }

  // ---------- particles ----------
  const NP = 240, P = [];
  function spawn(p) {
    for (let t = 0; t < 20; t++) {
      p.x = XMIN + Math.random() * (XMAX - XMIN); p.y = YMIN + Math.random() * (YMAX - YMIN);
      if (!nearSingular(p.x, p.y, 0.2)) break;
    }
    p.life = 120 + Math.random() * 220;
  }
  for (let i = 0; i < NP; i++) { const p = {}; spawn(p); P.push(p); }
  function step() {
    const dt = 0.016;
    for (const p of P) {
      let [u, v] = vel(p.x, p.y); const s = Math.hypot(u, v);
      if (s > 6) { u *= 6 / s; v *= 6 / s; }               // cap speed near singularities
      p.x += u * dt; p.y += v * dt; p.life--;
      if (p.life < 0 || p.x < XMIN || p.x > XMAX || p.y < YMIN || p.y > YMAX || nearSingular(p.x, p.y, 0.08)) spawn(p);
    }
  }

  function frame() {
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (st.particles) {
      ctx.fillStyle = cssVar('--accent');
      for (const p of P) { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 1.8, 0, TWO_PI); ctx.fill(); }
    }
    if (st.probe) {
      const [px, py] = st.probe;
      ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(X(px), Y(py), 6, 0, TWO_PI); ctx.stroke();
      const [u, v] = vel(px, py), s = Math.hypot(u, v), L = Math.min(40, 20 * s / Math.max(st.Vinf, .3));
      if (s > 1e-6) {
        ctx.beginPath(); ctx.moveTo(X(px), Y(py)); ctx.lineTo(X(px) + L * u / s, Y(py) - L * v / s); ctx.stroke();
      }
    }
  }
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop() { if (visible) { if (st.particles) step(); frame(); } requestAnimationFrame(loop); })();

  // ---------- readouts ----------
  const $ = id => document.getElementById(id);
  function readouts() {
    $('pf-n').textContent = st.els.length;
    $('pf-stag').textContent = stag.length ? stag.length : 'none';
    if (st.probe) {
      const [u, v] = vel(st.probe[0], st.probe[1]), s = Math.hypot(u, v);
      const ref = st.Vinf > 0 ? st.Vinf : 1;
      $('pf-v').textContent = (s / ref).toFixed(2);
      $('pf-cp').textContent = st.Vinf > 0 ? (1 - (s / st.Vinf) ** 2).toFixed(2) : '—';
      $('pf-pos').textContent = `(${st.probe[0].toFixed(2)}, ${st.probe[1].toFixed(2)})`;
    }
  }

  // ---------- side panel ----------
  const NAMES = { source: 'Source', vortex: 'Vortex', doublet: 'Doublet' };
  const SYM = { source: 'Λ', vortex: 'Γ', doublet: 'κ' };
  function panel() {
    const box = $('pf-selected');
    if (st.sel < 0 || !st.els[st.sel]) {
      box.innerHTML = '<p class="hint">Click an element on the canvas to select it, drag it to move it.</p>'; return;
    }
    const e = st.els[st.sel], [lo, hi] = RANGE[e.type];
    const name = e.type === 'source' && e.s < 0 ? 'Sink' : NAMES[e.type];
    box.innerHTML = `
      <div class="control"><label for="pf-s">${name} strength ${SYM[e.type]} <output id="pf-s-out">${e.s.toFixed(2)}</output></label>
      <input id="pf-s" type="range" min="${lo}" max="${hi}" step="0.05" value="${e.s}">
      <div class="hint">${e.type === 'source' ? 'Positive: source (fluid comes out). Negative: sink.' :
        e.type === 'vortex' ? 'Positive: clockwise. Negative: counter-clockwise.' : 'Doublet strength κ.'}</div></div>
      <div class="btn-row"><button class="btn" id="pf-del">Delete element</button></div>`;
    const s = $('pf-s');
    s.addEventListener('input', () => { e.s = parseFloat(s.value); $('pf-s-out').value = e.s.toFixed(2); schedule(); });
    $('pf-del').addEventListener('click', () => { st.els.splice(st.sel, 1); st.sel = -1; schedule(); });
  }

  // ---------- interaction ----------
  let pending = false;
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; rebuild(); }); } }

  function pos(ev) {
    const r = cv.getBoundingClientRect();
    return [invX(ev.clientX - r.left), invY(ev.clientY - r.top)];
  }
  function hit(x, y) {
    const tol = (XMAX - XMIN) / W * 16;
    return st.els.findIndex(e => (e.x - x) ** 2 + (e.y - y) ** 2 < tol * tol);
  }
  let drag = -1;
  cv.addEventListener('pointerdown', ev => {
    const [x, y] = pos(ev);
    if (st.mode) {
      const type = st.mode === 'sink' ? 'source' : st.mode;
      st.els.push({ type, x, y, s: DEFAULTS[st.mode] });
      st.sel = st.els.length - 1; setMode(null); schedule(); return;
    }
    const i = hit(x, y);
    st.sel = i; if (i >= 0) { drag = i; cv.setPointerCapture(ev.pointerId); }
    schedule();
  });
  cv.addEventListener('pointermove', ev => {
    const [x, y] = pos(ev);
    st.probe = [x, y]; readouts();
    if (drag >= 0) { st.els[drag].x = x; st.els[drag].y = y; schedule(); }
    cv.style.cursor = st.mode ? 'crosshair' : hit(x, y) >= 0 ? 'grab' : 'default';
  });
  cv.addEventListener('pointerup', () => { drag = -1; });
  cv.addEventListener('pointerleave', () => { st.probe = null; });

  function setMode(m) {
    st.mode = m;
    document.querySelectorAll('[data-add]').forEach(b => b.classList.toggle('on', b.dataset.add === m));
    $('pf-mode').textContent = m ? `Click on the flow to place the ${m}.` : '';
  }
  document.querySelectorAll('[data-add]').forEach(b =>
    b.addEventListener('click', () => setMode(st.mode === b.dataset.add ? null : b.dataset.add)));

  const vin = $('pf-vinf'), ain = $('pf-alpha');
  vin.addEventListener('input', () => { st.Vinf = parseFloat(vin.value); $('pf-vinf-out').value = st.Vinf.toFixed(2); schedule(); });
  ain.addEventListener('input', () => { st.alpha = parseFloat(ain.value) * Math.PI / 180; $('pf-alpha-out').value = ain.value + '°'; schedule(); });

  $('pf-particles').addEventListener('click', e => { st.particles = !st.particles; e.target.classList.toggle('on', st.particles); });
  $('pf-speed').addEventListener('click', e => { st.speed = !st.speed; e.target.classList.toggle('on', st.speed); schedule(); });
  $('pf-clear').addEventListener('click', () => { st.els = []; st.sel = -1; schedule(); });

  // ---------- presets ----------
  const PRESETS = {
    uniform:  { V: 1, els: [] },
    source:   { V: 0, els: [{ type: 'source', x: 0, y: 0, s: TWO_PI }] },
    vortex:   { V: 0, els: [{ type: 'vortex', x: 0, y: 0, s: TWO_PI }] },
    doublet:  { V: 0, els: [{ type: 'doublet', x: 0, y: 0, s: TWO_PI }] },
    halfbody: { V: 1, els: [{ type: 'source', x: 0, y: 0, s: Math.PI }] },
    rankine:  { V: 1, els: [{ type: 'source', x: -1, y: 0, s: TWO_PI }, { type: 'source', x: 1, y: 0, s: -TWO_PI }] },
    cylinder: { V: 1, els: [{ type: 'doublet', x: 0, y: 0, s: TWO_PI }] },
    lifting:  { V: 1, els: [{ type: 'doublet', x: 0, y: 0, s: TWO_PI }, { type: 'vortex', x: 0, y: 0, s: TWO_PI }] },
  };
  function preset(name) {
    const p = PRESETS[name];
    st.Vinf = p.V; st.alpha = 0; st.els = p.els.map(e => ({ ...e })); st.sel = -1; setMode(null);
    vin.value = p.V; $('pf-vinf-out').value = p.V.toFixed(2); ain.value = 0; $('pf-alpha-out').value = '0°';
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('on', b.dataset.preset === name));
    schedule();
  }
  document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => preset(b.dataset.preset)));

  window.addEventListener('resize', resize);
  document.addEventListener('themechange', schedule);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);

  resize();
  preset('rankine');
})();
