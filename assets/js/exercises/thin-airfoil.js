/* Exercises for lesson 04: thin airfoil theory (uses AF.thin from airfoil-tools.js) */
(() => {
  const { rnd, pick, f, tex: L, deg, rad } = EX;
  const RHO = 1.225;

  EX.register('thin-airfoil', [
    {
      title: 'Symmetric thin airfoil',
      versions: ['Given α', 'Given the lift', 'Moment about any point'],
      gen(v) {
        const c = rnd(0.5, 2.5, 0.1), V = rnd(20, 80, 5);
        if (v === 1) {
          const cl = rnd(0.2, 1.2, 0.05), a = cl / (2 * Math.PI);
          return {
            text: `<p>A symmetric thin airfoil must give $c_l = ${cl}$.</p><p>Find the angle of attack needed and the moment coefficient about the leading edge.</p>`,
            answers: [{ label: 'α', unit: '°', value: deg(a), tol: { abs: 0.05 } }, { label: 'c<sub>m,le</sub>', unit: '', value: -cl / 4, tol: { abs: 0.002 } }],
            steps: [`For a symmetric thin airfoil $c_l = 2\\pi\\alpha$: $$\\alpha = \\frac{c_l}{2\\pi} = \\frac{${cl}}{2\\pi} = ${L(a)}\\ \\text{rad} = ${L(deg(a))}^\\circ$$`,
              `The lift acts at the quarter chord, so $$c_{m,le} = -\\frac{c_l}{4} = -\\frac{${cl}}{4} = ${L(-cl / 4)}$$`] };
        }
        const al = rnd(1, 10, 0.5), a = rad(al), cl = 2 * Math.PI * a;
        if (v === 0) {
          const G = Math.PI * a * c * V;
          return {
            text: `<p>A symmetric thin airfoil of chord $c = ${c}$ m is at $\\alpha = ${al}^\\circ$ in a flow at $V_\\infty = ${V}$ m/s.</p>
              <p>Find the lift coefficient, the circulation and the moment coefficient about the leading edge.</p>`,
            answers: [{ label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'Γ', unit: 'm²/s', value: G }, { label: 'c<sub>m,le</sub>', unit: '', value: -cl / 4, tol: { abs: 0.002 } }],
            steps: [`$$\\alpha = ${al}^\\circ = ${L(a)}\\ \\text{rad}, \\qquad c_l = 2\\pi\\alpha = 2\\pi \\times ${L(a)} = ${L(cl)}$$`,
              `Integrating $\\gamma(\\theta) = 2\\alpha V_\\infty (1+\\cos\\theta)/\\sin\\theta$ over the chord: $$\\Gamma = \\pi\\alpha c V_\\infty = \\pi \\times ${L(a)} \\times ${c} \\times ${V} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
              `$$c_{m,le} = -\\frac{c_l}{4} = ${L(-cl / 4)}$$`] };
        }
        const x0 = pick([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]), cm = cl * (x0 - 0.25);
        return {
          text: `<p>A symmetric thin airfoil is at $\\alpha = ${al}^\\circ$.</p><p>Find its lift coefficient and the moment coefficient (positive nose up) about the point $x = ${x0}\\,c$.</p>`,
          answers: [{ label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'c<sub>m</sub>', unit: '', value: cm, tol: { abs: 0.002 } }],
          steps: [`$$c_l = 2\\pi\\alpha = 2\\pi \\times ${L(a)} = ${L(cl)}$$`,
            `For a symmetric airfoil the lift acts at $c/4$ and $c_{m,c/4} = 0$. Moving the reference point to $x_0$:
            $$c_{m,x_0} = c_{m,c/4} + c_l\\left(\\frac{x_0}{c} - \\frac14\\right) = 0 + ${L(cl)} \\times (${x0} - 0.25) = ${L(cm)}$$`] };
      }
    },
    {
      title: 'Parabolic camber line',
      versions: ['Given the camber', 'Design for a c<sub>l</sub>', 'Centre of pressure'],
      gen(v) {
        const intro = `A thin airfoil has the parabolic camber line $z = 4h\\,\\dfrac{x}{c}\\left(1 - \\dfrac{x}{c}\\right)$, with maximum camber $h$ at mid-chord.`;
        const coef = `With $x = \\frac{c}{2}(1 - \\cos\\theta)$ the slope is $\\dfrac{dz}{dx} = \\dfrac{4h}{c}\\left(1 - \\dfrac{2x}{c}\\right) = \\dfrac{4h}{c}\\cos\\theta$, so
          $$A_0 = \\alpha - \\frac{1}{\\pi}\\int_0^\\pi \\frac{4h}{c}\\cos\\theta\\,d\\theta = \\alpha, \\qquad A_1 = \\frac{2}{\\pi}\\int_0^\\pi \\frac{4h}{c}\\cos^2\\theta\\,d\\theta = \\frac{4h}{c}, \\qquad A_2 = 0$$`;
        if (v === 1) {
          const cl = rnd(0.2, 0.9, 0.05), hc = cl / (4 * Math.PI);
          return {
            text: `<p>${intro}</p><p>What camber $h/c$ gives $c_l = ${cl}$ at $\\alpha = 0$, and what is then $c_{m,c/4}$?</p>`,
            answers: [{ label: 'h/c', unit: '', value: hc, tol: { abs: 0.0003 } }, { label: 'c<sub>m,c/4</sub>', unit: '', value: -Math.PI * hc, tol: { abs: 0.002 } }],
            steps: [coef, `$$c_l = \\pi(2A_0 + A_1) = 2\\pi\\alpha + 4\\pi\\frac{h}{c} \\quad\\Rightarrow\\quad \\text{at } \\alpha = 0:\\ \\frac{h}{c} = \\frac{c_l}{4\\pi} = \\frac{${cl}}{4\\pi} = ${L(hc)}$$`,
              `$$c_{m,c/4} = \\frac{\\pi}{4}(A_2 - A_1) = -\\pi\\frac{h}{c} = ${L(-Math.PI * hc)}$$`] };
        }
        const hc = rnd(0.01, 0.06, 0.005), al = rnd(-2, 8, 0.5), a = rad(al), cl = 2 * Math.PI * a + 4 * Math.PI * hc, aL0 = -2 * hc;
        if (v === 0) return {
          text: `<p>${intro} Take $h/c = ${hc}$ and $\\alpha = ${al}^\\circ$.</p><p>Find the zero-lift angle, the lift coefficient and the moment coefficient about the quarter chord.</p>`,
          answers: [{ label: 'α<sub>L=0</sub>', unit: '°', value: deg(aL0), tol: { abs: 0.03 } }, { label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'c<sub>m,c/4</sub>', unit: '', value: -Math.PI * hc, tol: { abs: 0.002 } }],
          steps: [coef, `$$c_l = \\pi(2A_0 + A_1) = 2\\pi\\alpha + 4\\pi\\frac{h}{c} = 2\\pi \\times ${L(a)} + 4\\pi \\times ${hc} = ${L(cl)}$$`,
            `$c_l = 2\\pi(\\alpha - \\alpha_{L=0})$, so $$\\alpha_{L=0} = -\\frac{2h}{c} = ${L(aL0)}\\ \\text{rad} = ${L(deg(aL0))}^\\circ$$`,
            `$$c_{m,c/4} = \\frac{\\pi}{4}(A_2 - A_1) = -\\pi\\frac{h}{c} = ${L(-Math.PI * hc)}$$`] };
        const A1 = 4 * hc, xcp = 0.25 * (1 + Math.PI / cl * A1);
        if (cl <= 0.05) return this.gen(v);
        return {
          text: `<p>${intro} Take $h/c = ${hc}$ and $\\alpha = ${al}^\\circ$.</p><p>Find the lift coefficient and the position of the centre of pressure $x_{cp}/c$.</p>`,
          answers: [{ label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'x<sub>cp</sub>/c', unit: '', value: xcp, tol: { abs: 0.003 } }],
          steps: [coef, `$$c_l = 2\\pi\\alpha + 4\\pi\\frac{h}{c} = ${L(cl)}$$`,
            `$$\\frac{x_{cp}}{c} = \\frac14\\left[1 + \\frac{\\pi}{c_l}(A_1 - A_2)\\right] = \\frac14\\left[1 + \\frac{\\pi}{${L(cl)}} \\times ${L(A1)}\\right] = ${L(xcp)}$$
            The centre of pressure is behind $c/4$ and moves forward as $c_l$ grows.`] };
      }
    },
    {
      title: 'NACA 4-digit airfoil',
      versions: ['Given α', 'α for a given c<sub>l</sub>', 'Centre of pressure'],
      gen(v) {
        const md = pick([1, 2, 3, 4, 6]), pd = pick([2, 3, 4, 5, 6]), td = pick([9, 12, 15]);
        const m = md / 100, p = pd / 10, name = `${md}${pd}${td}`, R0 = AF.thin(m, p, 0);
        const thp = Math.acos(1 - 2 * p), aL0 = R0.aL0, A1 = R0.A[1], A2 = R0.A[2], cm = R0.cmc4;
        const camb = `The NACA ${name} has maximum camber $m = ${m}$ at $p = ${p}$. Its camber line is
          $$\\frac{dz}{dx} = \\frac{2m}{p^2}\\left(p - \\frac{x}{c}\\right)\\ \\ (x &lt; pc), \\qquad \\frac{dz}{dx} = \\frac{2m}{(1-p)^2}\\left(p - \\frac{x}{c}\\right)\\ \\ (x \\ge pc)$$`;
        const split = `With $x/c = \\frac12(1 - \\cos\\theta)$, the change of slope at $x = pc$ is at $$\\theta_p = \\arccos(1 - 2p) = \\arccos(${L(1 - 2 * p)}) = ${L(thp)}\\ \\text{rad}$$
          Splitting each integral at $\\theta_p$ and integrating:
          $$\\alpha_{L=0} = -\\frac{1}{\\pi}\\int_0^\\pi \\frac{dz}{dx}(\\cos\\theta - 1)\\,d\\theta = ${L(aL0)}\\ \\text{rad} = ${L(deg(aL0))}^\\circ$$`;
        const coefs = `$$A_1 = \\frac{2}{\\pi}\\int_0^\\pi \\frac{dz}{dx}\\cos\\theta\\,d\\theta = ${L(A1)}, \\qquad A_2 = \\frac{2}{\\pi}\\int_0^\\pi \\frac{dz}{dx}\\cos 2\\theta\\,d\\theta = ${L(A2)}$$
          $$c_{m,c/4} = \\frac{\\pi}{4}(A_2 - A_1) = ${L(cm)}$$`;
        const info = `<p>Use thin airfoil theory for a NACA ${name} airfoil (thickness is ignored).</p>`;
        if (v === 1) {
          const cl = rnd(0.2, 1.2, 0.05), a = cl / (2 * Math.PI) + aL0;
          return {
            text: `${info}<p>Find its zero-lift angle, its moment coefficient about the quarter chord, and the angle of attack that gives $c_l = ${cl}$.</p>`,
            answers: [{ label: 'α<sub>L=0</sub>', unit: '°', value: deg(aL0), tol: { abs: 0.03 } }, { label: 'c<sub>m,c/4</sub>', unit: '', value: cm, tol: { abs: 0.002 } }, { label: 'α', unit: '°', value: deg(a), tol: { abs: 0.05 } }],
            steps: [camb, split, coefs, `$$c_l = 2\\pi(\\alpha - \\alpha_{L=0}) \\quad\\Rightarrow\\quad \\alpha = \\frac{c_l}{2\\pi} + \\alpha_{L=0} = \\frac{${cl}}{2\\pi} + (${L(aL0)}) = ${L(a)}\\ \\text{rad} = ${L(deg(a))}^\\circ$$`] };
        }
        const al = rnd(0, 8, 0.5), a = rad(al), cl = 2 * Math.PI * (a - aL0);
        if (v === 0) return {
          text: `${info}<p>At $\\alpha = ${al}^\\circ$, find the zero-lift angle, the lift coefficient and the moment coefficient about the quarter chord.</p>`,
          answers: [{ label: 'α<sub>L=0</sub>', unit: '°', value: deg(aL0), tol: { abs: 0.03 } }, { label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'c<sub>m,c/4</sub>', unit: '', value: cm, tol: { abs: 0.002 } }],
          steps: [camb, split, `$$c_l = 2\\pi(\\alpha - \\alpha_{L=0}) = 2\\pi(${L(a)} - (${L(aL0)})) = ${L(cl)}$$`, coefs] };
        const xcp = 0.25 * (1 + Math.PI / cl * (A1 - A2));
        return {
          text: `${info}<p>At $\\alpha = ${al}^\\circ$, find the lift coefficient and the position of the centre of pressure $x_{cp}/c$.</p>`,
          answers: [{ label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'x<sub>cp</sub>/c', unit: '', value: xcp, tol: { abs: 0.003 } }],
          steps: [camb, split, `$$c_l = 2\\pi(\\alpha - \\alpha_{L=0}) = ${L(cl)}$$`, coefs,
            `$$\\frac{x_{cp}}{c} = \\frac14\\left[1 + \\frac{\\pi}{c_l}(A_1 - A_2)\\right] = \\frac14\\left[1 + \\frac{\\pi}{${L(cl)}}(${L(A1)} - ${L(A2)})\\right] = ${L(xcp)}$$`] };
      }
    },
  ]);
})();
