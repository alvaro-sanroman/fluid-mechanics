/* Home page hero: particles flowing past a lifting cylinder (k = 0.35) */
(function () {
  const cv = document.getElementById('hero-flow');
  if (!cv) return;
  const XMIN = -3.4, XMAX = 3.4, YMIN = -2.1, YMAX = 2.1, G = 4 * Math.PI * 0.35;
  let W, H, dpr;

  function vel(x, y) {
    const r2 = x * x + y * y, r4 = r2 * r2, c = G / (2 * Math.PI * r2);
    return [1 - (x * x - y * y) / r4 + c * y, -((2 * x * y) / r4 + c * x)];
  }
  const X = x => (x - XMIN) / (XMAX - XMIN) * W;
  const Y = y => (YMAX - y) / (YMAX - YMIN) * H;

  const P = [];
  function spawn(p, any) {
    p.x = any ? XMIN + Math.random() * (XMAX - XMIN) : XMIN;
    p.y = YMIN + Math.random() * (YMAX - YMIN);
    if (p.x * p.x + p.y * p.y < 1.05) return spawn(p, any);
    p.trail = []; p.life = 300 + Math.random() * 300;
  }
  for (let i = 0; i < 170; i++) { const p = {}; spawn(p, true); P.push(p); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = Math.round(W * 0.62);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
  }

  let visible = true;
  if ('IntersectionObserver' in window)
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame() {
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--stage'); ctx.fillRect(0, 0, W, H);
    const dt = 0.02;
    ctx.strokeStyle = cssVar('--accent'); ctx.lineWidth = parseFloat(cssVar('--hero-width')) || 1.4; ctx.lineCap = 'round';
    const alpha = parseFloat(cssVar('--hero-alpha')) || 0.65;
    for (const p of P) {
      const [u1, v1] = vel(p.x, p.y);
      const [u2, v2] = vel(p.x + .5 * dt * u1, p.y + .5 * dt * v1);
      p.x += dt * u2; p.y += dt * v2; p.life--;
      p.trail.push([p.x, p.y]); if (p.trail.length > 18) p.trail.shift();
      if (p.x > XMAX || p.y > YMAX || p.y < YMIN || p.x * p.x + p.y * p.y < 1 || p.life < 0) { spawn(p, p.life < 0); continue; }
      ctx.globalAlpha = alpha; ctx.beginPath();
      p.trail.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1])));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(X(0), Y(0), X(1) - X(0), 0, 2 * Math.PI);
    ctx.fillStyle = cssVar('--surface'); ctx.fill();
    ctx.strokeStyle = cssVar('--ink'); ctx.lineWidth = 1.6; ctx.stroke();
  }

  function loop() { if (visible) frame(); if (!still) requestAnimationFrame(loop); }
  window.addEventListener('resize', resize);
  resize();
  if (still) { for (let i = 0; i < 18; i++) frame(); } else loop();
})();
