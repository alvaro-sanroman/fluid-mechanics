/* Exercises for lesson 05: panel methods */
(() => {
  const { rnd, pick, f, tex: L, deg, rad } = EX;
  const RHO = 1.225;

  EX.register('panel-method', [
    {
      title: 'Building the panels',
      versions: ['Node position', 'Shortest and longest panel', 'Size of the system'],
      gen(v) {
        if (v === 0) {
          const n = pick([10, 12, 16, 20, 24, 30, 40]), k = rnd(1, n - 1, 1), x = 0.5 * (1 - Math.cos(Math.PI * k / n)), c = rnd(0.5, 2, 0.1);
          return {
            text: `<p>An airfoil of chord $c = ${c}$ m is split into $n = ${n}$ panels on each surface, with cosine spacing.</p><p>How far from the leading edge is node $k = ${k}$?</p>`,
            answers: [{ label: 'x<sub>k</sub>', unit: 'm', value: x * c }],
            steps: [`$$x_k = \\frac{c}{2}\\left[1 - \\cos\\left(\\frac{\\pi k}{n}\\right)\\right] = \\frac{${c}}{2}\\left[1 - \\cos\\left(\\frac{${k}\\pi}{${n}}\\right)\\right] = ${L(x * c)}\\ \\text{m}$$`] };
        }
        if (v === 1) {
          const n = pick([8, 10, 12, 16, 20, 30, 40, 50]), dmin = 0.5 * (1 - Math.cos(Math.PI / n)), dmax = 0.5 * Math.sin(Math.PI / n);
          return {
            text: `<p>One surface of an airfoil is split into $n = ${n}$ panels with cosine spacing.</p><p>Find the chordwise length (as a fraction of the chord) of the shortest panel and of the longest panel, and their ratio.</p>`,
            answers: [{ label: 'Δx<sub>min</sub>/c', unit: '', value: dmin, tol: { rel: 0.01 } }, { label: 'Δx<sub>max</sub>/c', unit: '', value: dmax, tol: { rel: 0.01 } }, { label: 'Ratio', unit: '', value: dmax / dmin, tol: { rel: 0.01 } }],
            steps: [`The nodes are at $x_k/c = \\frac12[1 - \\cos(\\pi k/n)]$. They are closest at the leading and trailing edges:
              $$\\frac{\\Delta x_{min}}{c} = \\frac{x_1 - x_0}{c} = \\frac12\\left[1 - \\cos\\frac{\\pi}{n}\\right] = \\frac12\\left[1 - \\cos\\frac{\\pi}{${n}}\\right] = ${L(dmin)}$$`,
              `and farthest apart at mid-chord ($k = n/2$):
              $$\\frac{\\Delta x_{max}}{c} = \\frac12\\left[\\cos\\left(\\frac{\\pi}{2} - \\frac{\\pi}{n}\\right) - \\cos\\frac{\\pi}{2}\\right] = \\frac12\\sin\\frac{\\pi}{n} = ${L(dmax)}$$`,
              `$$\\frac{\\Delta x_{max}}{\\Delta x_{min}} = \\frac{\\sin(\\pi/n)}{1 - \\cos(\\pi/n)} = \\cot\\frac{\\pi}{2n} = ${L(dmax / dmin)}$$`] };
        }
        const N = pick([20, 40, 60, 80, 100, 160, 200]);
        return {
          text: `<p>A linear-strength vortex panel method uses $N = ${N}$ panels in total.</p><p>How many unknown vortex strengths are there, how many flow-tangency equations, and how many normal influence coefficients $A^n_{ij}$ must be computed for those equations?</p>`,
          answers: [{ label: 'Unknowns', unit: '', value: N + 1, tol: { abs: 0.1 } }, { label: 'Tangency equations', unit: '', value: N, tol: { abs: 0.1 } }, { label: 'Coefficients A<sup>n</sup><sub>ij</sub>', unit: '', value: N * (N + 1), tol: { abs: 0.1 } }],
          steps: [`The strength varies linearly on each panel, so the unknowns are the values at the $N + 1$ nodes: $${N + 1}$ unknowns.`,
            `There is one control point per panel, so $${N}$ flow-tangency equations. The Kutta condition $\\gamma_1 + \\gamma_{N+1} = 0$ is the extra equation that closes the system.`,
            `Each of the $N$ control points feels all $N+1$ node strengths: $$N(N+1) = ${N} \\times ${N + 1} = ${N * (N + 1)}$$ coefficients. The cost of building the system grows as $N^2$ and of solving it directly as $N^3$.`] };
      }
    },
    {
      title: 'The lumped-vortex element',
      versions: ['One element', 'Two elements', 'Cambered plate'],
      gen(v) {
        const c = rnd(0.5, 2, 0.1), V = rnd(20, 60, 5), al = rnd(1, 8, 0.5), a = rad(al);
        const model = `In the lumped-vortex model, each element carries a point vortex at its quarter chord and has its control point at its three-quarter chord. A clockwise vortex $\\Gamma$ at a distance $d$ ahead of a point induces there a downward velocity $\\Gamma/(2\\pi d)$.`;
        if (v === 0) {
          const G = Math.PI * c * V * a, cl = 2 * G / (V * c);
          return {
            text: `<p>${model}</p><p>Model a flat plate of chord $c = ${c}$ m at $\\alpha = ${al}^\\circ$, $V_\\infty = ${V}$ m/s, with a single element. Find $\\Gamma$ and $c_l$.</p>`,
            answers: [{ label: 'Γ', unit: 'm²/s', value: G }, { label: 'c<sub>l</sub>', unit: '', value: cl }],
            steps: [`Vortex at $c/4$, control point at $3c/4$, so $d = c/2$. No flow through the plate at the control point:
              $$\\frac{\\Gamma}{2\\pi (c/2)} = V_\\infty \\sin\\alpha \\approx V_\\infty\\alpha \\quad\\Rightarrow\\quad \\Gamma = \\pi c V_\\infty\\alpha = \\pi \\times ${c} \\times ${V} \\times ${L(a)} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
              `$$c_l = \\frac{2\\Gamma}{V_\\infty c} = 2\\pi\\alpha = ${L(cl)}$$ One element already reproduces thin airfoil theory exactly.`] };
        }
        if (v === 1) {
          const G1 = 0.75 * Math.PI * c * V * a, G2 = 0.25 * Math.PI * c * V * a;
          return {
            text: `<p>${model}</p><p>Model a flat plate of chord $c = ${c}$ m at $\\alpha = ${al}^\\circ$, $V_\\infty = ${V}$ m/s, with two equal elements. Find the two circulations.</p>`,
            answers: [{ label: 'Γ<sub>1</sub> (front)', unit: 'm²/s', value: G1 }, { label: 'Γ<sub>2</sub> (rear)', unit: 'm²/s', value: G2 }],
            steps: [`Element 1 spans $[0, c/2]$: vortex at $c/8$, control point at $3c/8$. Element 2 spans $[c/2, c]$: vortex at $5c/8$, control point at $7c/8$.`,
              `Downwash $\\Gamma_j / [2\\pi(x_i - x_j)]$ at each control point must equal $V_\\infty\\alpha$:
              $$\\frac{\\Gamma_1}{2\\pi (c/4)} - \\frac{\\Gamma_2}{2\\pi (c/4)} = V_\\infty\\alpha, \\qquad \\frac{\\Gamma_1}{2\\pi (3c/4)} + \\frac{\\Gamma_2}{2\\pi (c/4)} = V_\\infty\\alpha$$
              (the rear vortex is behind the first control point, so it induces an upwash there).`,
              `Multiplying both equations by $2\\pi (c/4) = \\pi c/2$:
              $$\\Gamma_1 - \\Gamma_2 = \\frac{\\pi c}{2}V_\\infty\\alpha, \\qquad \\frac{\\Gamma_1}{3} + \\Gamma_2 = \\frac{\\pi c}{2}V_\\infty\\alpha$$
              Adding them, $\\frac43\\Gamma_1 = \\pi c V_\\infty\\alpha$, so
              $$\\Gamma_1 = \\frac{3}{4}\\pi c V_\\infty \\alpha = ${L(G1)}\\ \\text{m}^2/\\text{s}, \\qquad \\Gamma_2 = \\Gamma_1 - \\frac{\\pi c}{2}V_\\infty\\alpha = \\frac{1}{4}\\pi c V_\\infty \\alpha = ${L(G2)}\\ \\text{m}^2/\\text{s}$$`,
              `Check: $\\Gamma_1 + \\Gamma_2 = \\pi c V_\\infty\\alpha = ${L(G1 + G2)}$ m²/s, the same total as thin airfoil theory, and most of the load is on the front half.`] };
        }
        const hc = rnd(0.01, 0.05, 0.005), slope = -2 * hc, G = Math.PI * c * V * (a - slope), aL0 = -2 * hc;
        return {
          text: `<p>${model}</p><p>A thin plate of chord $c = ${c}$ m has the parabolic camber line $z = 4h\\frac{x}{c}(1 - \\frac{x}{c})$ with $h/c = ${hc}$, at $\\alpha = ${al}^\\circ$ and $V_\\infty = ${V}$ m/s.
            Using one element, find $\\Gamma$ and the zero-lift angle.</p>`,
          answers: [{ label: 'Γ', unit: 'm²/s', value: G }, { label: 'α<sub>L=0</sub>', unit: '°', value: deg(aL0), tol: { abs: 0.03 } }],
          steps: [`The control point is at $x = 3c/4$, where the camber slope is $$\\frac{dz}{dx} = \\frac{4h}{c}\\left(1 - \\frac{2x}{c}\\right) = \\frac{4h}{c}(1 - 1.5) = -\\frac{2h}{c} = ${L(slope)}$$`,
            `No flow through the camber line: the downwash equals $V_\\infty(\\alpha - dz/dx)$:
            $$\\Gamma = \\pi c V_\\infty\\left(\\alpha - \\frac{dz}{dx}\\right) = \\pi \\times ${c} \\times ${V} \\times (${L(a)} + ${L(-slope)}) = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
            `$\\Gamma = 0$ when $\\alpha = dz/dx$: $$\\alpha_{L=0} = -\\frac{2h}{c} = ${L(aL0)}\\ \\text{rad} = ${L(deg(aL0))}^\\circ$$ exactly the thin airfoil theory result.`] };
      }
    },
    {
      title: 'Reading panel-method output',
      versions: ['Pressure from velocity', 'Lift from circulation'],
      gen(v) {
        const V = rnd(20, 80, 5), pinf = rnd(80, 101.3, 0.1);
        if (v === 0) {
          const r = rnd(0.4, 1.9, 0.01), Cp = 1 - r * r, p = pinf * 1000 + 0.5 * RHO * V * V * Cp;
          return {
            text: `<p>A panel code returns a surface speed $V_i/V_\\infty = ${r}$ at one control point. The flow is air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s and $p_\\infty = ${pinf}$ kPa.</p><p>Find the pressure coefficient and the pressure there.</p>`,
            answers: [{ label: 'C<sub>p</sub>', unit: '', value: Cp, tol: { abs: 0.003 } }, { label: 'p', unit: 'kPa', value: p / 1000, tol: { abs: 0.02 } }],
            steps: [`$$C_{p,i} = 1 - \\left(\\frac{V_i}{V_\\infty}\\right)^2 = 1 - ${r}^2 = ${L(Cp)}$$`,
              `$$p = p_\\infty + \\tfrac12\\rho V_\\infty^2 C_p = ${L(pinf * 1000)} + \\tfrac12 \\times ${RHO} \\times ${V}^2 \\times (${L(Cp)}) = ${L(p)}\\ \\text{Pa}$$`] };
        }
        const c = rnd(0.5, 2.5, 0.1), cl0 = rnd(0.2, 1.4, 0.01), G = +(cl0 * V * c / 2).toPrecision(3), cl = 2 * G / (V * c), Lp = RHO * V * G;
        return {
          text: `<p>Adding up $\\gamma\\,ds$ over all panels, a panel code finds a total circulation $\\Gamma = ${G}$ m²/s around an airfoil of chord $c = ${c}$ m in air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s.</p>
            <p>Find the lift per unit span and the lift coefficient.</p>`,
          answers: [{ label: 'L′', unit: 'N/m', value: Lp }, { label: 'c<sub>l</sub>', unit: '', value: cl }],
          steps: [`Kutta–Joukowski: $$L' = \\rho V_\\infty \\Gamma = ${RHO} \\times ${V} \\times ${G} = ${L(Lp)}\\ \\text{N/m}$$`,
            `$$c_l = \\frac{L'}{\\tfrac12\\rho V_\\infty^2 c} = \\frac{2\\Gamma}{V_\\infty c} = \\frac{2 \\times ${G}}{${V} \\times ${c}} = ${L(cl)}$$`] };
      }
    },
  ]);
})();
