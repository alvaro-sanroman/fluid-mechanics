/* =========================================================
   Shared tools for the airfoil lessons (04 thin airfoil, 05 panel method)
     AF.naca4(m, p, t, n)   NACA 4-digit geometry, cosine spacing
     AF.camber(m, p, x)     camber line z/c and slope dz/dx
     AF.thin(m, p, alpha)   thin airfoil theory (Fourier coefficients)
     AF.contours(...)       marching squares for stream-function plots
     AF.inside(poly, x, y)  point-in-polygon test
   Chord c = 1 everywhere.
   ========================================================= */

const AF = (() => {
  // NACA 4-digit mean line: max camber m at x = p (fractions of chord)
  function camber(m, p, x) {
    if (m === 0 || p <= 0) return { z: 0, s: 0 };
    if (x < p) return { z: m / (p * p) * (2 * p * x - x * x), s: 2 * m / (p * p) * (p - x) };
    return { z: m / ((1 - p) ** 2) * ((1 - 2 * p) + 2 * p * x - x * x), s: 2 * m / ((1 - p) ** 2) * (p - x) };
  }
  // NACA 4-digit thickness, closed trailing edge (last coefficient -0.1036)
  const thick = (t, x) => 5 * t * (0.2969 * Math.sqrt(x) - 0.1260 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);

  // n panels per surface; returns nodes ordered TE -> lower -> LE -> upper -> TE (clockwise), 2n+1 points
  function naca4(m, p, t, n) {
    const up = [], lo = [];
    for (let i = 0; i <= n; i++) {
      const x = 0.5 * (1 - Math.cos(Math.PI * i / n)), { z, s } = camber(m, p, x), yt = thick(t, x), th = Math.atan(s);
      up.push([x - yt * Math.sin(th), z + yt * Math.cos(th)]);
      lo.push([x + yt * Math.sin(th), z - yt * Math.cos(th)]);
    }
    const nodes = [];
    for (let i = n; i >= 0; i--) nodes.push(lo[i]);
    for (let i = 1; i <= n; i++) nodes.push(up[i]);
    return nodes;
  }

  // thin airfoil theory: x = (1 - cos θ)/2, dz/dx expanded in a Fourier series
  function thin(m, p, alpha, NF = 12, M = 1200) {
    const A = new Array(NF + 1).fill(0);
    let I0 = 0, IL0 = 0;
    for (let k = 0; k < M; k++) {
      const th = (k + 0.5) / M * Math.PI, dth = Math.PI / M, s = camber(m, p, 0.5 * (1 - Math.cos(th))).s;
      I0 += s * dth; IL0 += s * (Math.cos(th) - 1) * dth;
      for (let n = 1; n <= NF; n++) A[n] += 2 / Math.PI * s * Math.cos(n * th) * dth;
    }
    A[0] = alpha - I0 / Math.PI;
    const aL0 = -IL0 / Math.PI;                                   // zero-lift angle (rad)
    const cl = Math.PI * (2 * A[0] + A[1]);
    const cmc4 = Math.PI / 4 * (A[2] - A[1]);
    const xcp = Math.abs(cl) > 1e-6 ? 0.25 * (1 + Math.PI / cl * (A[1] - A[2])) : NaN;
    // γ/V∞ at θ (singular at the leading edge if A0 ≠ 0)
    const gamma = th => { let g = A[0] * (1 + Math.cos(th)) / Math.sin(th); for (let n = 1; n <= NF; n++) g += A[n] * Math.sin(n * th); return 2 * g; };
    // γ dx / V∞ over a strip [θ1, θ2], regular everywhere: γ dx = 2V[A0(1+cosθ) + Σ An sin nθ sinθ] (c/2) dθ
    const strip = (t1, t2, q = 8) => { let s = 0; const d = (t2 - t1) / q;
      for (let j = 0; j < q; j++) { const th = t1 + (j + 0.5) * d; let g = A[0] * (1 + Math.cos(th)); for (let n = 1; n <= NF; n++) g += A[n] * Math.sin(n * th) * Math.sin(th); s += g * d; }
      return s; };
    return { A, aL0, cl, cmc4, cmle: cmc4 - cl / 4, xcp, gamma, strip };
  }

  // marching squares on a regular grid; F[i*ny + j] at (X[i], Y[j]); draws to ctx (already in pixel space via px, py)
  function contours(ctx, F, nx, ny, X, Y, levels, px, py, mask) {
    ctx.beginPath();
    const edge = (x1, y1, f1, x2, y2, f2, lv) => { const t = (lv - f1) / (f2 - f1); return [px(x1 + t * (x2 - x1)), py(y1 + t * (y2 - y1))]; };
    for (const lv of levels) {
      for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) {
        if (mask && (mask[i * ny + j] || mask[(i + 1) * ny + j] || mask[i * ny + j + 1] || mask[(i + 1) * ny + j + 1])) continue;
        const a = F[i * ny + j], b = F[(i + 1) * ny + j], c = F[(i + 1) * ny + j + 1], d = F[i * ny + j + 1];
        const pts = [];
        if ((a - lv) * (b - lv) < 0) pts.push(edge(X[i], Y[j], a, X[i + 1], Y[j], b, lv));
        if ((b - lv) * (c - lv) < 0) pts.push(edge(X[i + 1], Y[j], b, X[i + 1], Y[j + 1], c, lv));
        if ((c - lv) * (d - lv) < 0) pts.push(edge(X[i + 1], Y[j + 1], c, X[i], Y[j + 1], d, lv));
        if ((d - lv) * (a - lv) < 0) pts.push(edge(X[i], Y[j + 1], d, X[i], Y[j], a, lv));
        if (pts.length >= 2) { ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); }
        if (pts.length === 4) { ctx.moveTo(...pts[2]); ctx.lineTo(...pts[3]); }
      }
    }
    ctx.stroke();
  }

  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  return { camber, naca4, thin, contours, inside };
})();
