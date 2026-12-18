/* Exercises for lesson 03: Joukowski airfoils and the Kutta condition */
(() => {
  const { rnd, f, tex: L, deg, rad } = EX;
  const RHO = 1.225;

  EX.register('kutta-condition', [
    {
      title: 'Circulation of a Joukowski airfoil',
      versions: ['Cambered', 'Symmetric', 'Angle for a given Γ'],
      gen(v) {
        const c = rnd(0.2, 0.5, 0.05), ex = rnd(0.05, 0.15, 0.01), ey = v === 1 ? 0 : rnd(0.02, 0.1, 0.01), V = rnd(20, 80, 5);
        const a = c * Math.hypot(1 + ex, ey), beta = Math.atan2(ey, 1 + ex);
        let a0, G;
        if (v < 2) { a0 = rnd(-2, 10, 0.5); G = 4 * Math.PI * a * V * Math.sin(rad(a0) + beta); }
        else { G = +(4 * Math.PI * a * V * Math.sin(rad(rnd(-1, 8, 0.5)) + beta)).toPrecision(3); a0 = deg(Math.asin(G / (4 * Math.PI * a * V)) - beta); }
        const shape = v === 1 ? `$\\varepsilon_x = ${ex}$ and $\\varepsilon_y = 0$ (a symmetric airfoil)` : `$\\varepsilon_x = ${ex}$ and $\\varepsilon_y = ${ey}$`;
        const text = `<p>A Joukowski airfoil comes from the mapping $z = \\zeta + c^2/\\zeta$, $c = ${c}$ m, applied to a circle centred at
          $\\zeta_0 = c(-\\varepsilon_x + i\\varepsilon_y)$ with ${shape}. The free stream is $V_\\infty = ${V}$ m/s.</p>
          <p>${v < 2 ? `At $\\alpha = ${a0}^\\circ$, find the radius of the circle, the zero-lift angle and the circulation given by the Kutta condition.`
                     : `Find the radius of the circle, the zero-lift angle, and the angle of attack at which the Kutta condition gives $\\Gamma = ${G}$ m²/s.`}</p>`;
        const answers = [{ label: 'a', unit: 'm', value: a }, { label: 'α<sub>L=0</sub>', unit: '°', value: -deg(beta), tol: { abs: 0.05 } },
          v < 2 ? { label: 'Γ', unit: 'm²/s', value: G } : { label: 'α', unit: '°', value: a0, tol: { abs: 0.1 } }];
        const steps = [
          `The circle passes through $\\zeta = c$, which becomes the trailing edge: $$a = c\\sqrt{(1+\\varepsilon_x)^2 + \\varepsilon_y^2} = ${c}\\sqrt{(1+${ex})^2 + ${ey}^2} = ${L(a)}\\ \\text{m}$$`,
          `$$\\beta = \\arctan\\frac{\\varepsilon_y}{1+\\varepsilon_x} = ${L(deg(beta))}^\\circ \\quad\\Rightarrow\\quad \\alpha_{L=0} = -\\beta = ${L(-deg(beta))}^\\circ$$` + (v === 1 ? ' A symmetric airfoil makes no lift at zero incidence.' : ''),
          v < 2 ? `Kutta condition: $$\\Gamma = 4\\pi a V_\\infty \\sin(\\alpha + \\beta) = 4\\pi \\times ${L(a)} \\times ${V} \\times \\sin(${a0}^\\circ + ${L(deg(beta))}^\\circ) = ${L(G)}\\ \\text{m}^2/\\text{s}$$`
                : `Kutta condition solved for $\\alpha$: $$\\sin(\\alpha + \\beta) = \\frac{\\Gamma}{4\\pi a V_\\infty} = \\frac{${G}}{4\\pi \\times ${L(a)} \\times ${V}} = ${L(G / (4 * Math.PI * a * V))} \\quad\\Rightarrow\\quad \\alpha = ${L(a0)}^\\circ$$`];
        return { text, answers, steps };
      }
    },
    {
      title: 'Circular-arc airfoil',
      versions: ['Given the camber', 'Design for a c<sub>l</sub>'],
      gen(v) {
        const c = rnd(0.25, 0.5, 0.05), V = rnd(20, 70, 5), chord = 4 * c;
        if (v === 1) {
          const cl = rnd(0.15, 0.6, 0.01), ey = cl / (2 * Math.PI);
          return {
            text: `<p>With $\\varepsilon_x = 0$ the Joukowski mapping turns the circle into a thin circular arc of chord $4c$ and maximum camber $\\varepsilon_y/2$ of the chord.</p>
              <p>What $\\varepsilon_y$, and what camber (as % of chord), gives $c_l = ${cl}$ at $\\alpha = 0^\\circ$?</p>`,
            answers: [{ label: 'ε<sub>y</sub>', unit: '', value: ey, tol: { abs: 0.0005 } }, { label: 'Camber', unit: '% chord', value: ey / 2 * 100, tol: { abs: 0.03 } }],
            steps: [
              `For the arc $a = c\\sqrt{1+\\varepsilon_y^2}$, $\\sin\\beta = \\varepsilon_y/\\sqrt{1+\\varepsilon_y^2}$ and the chord is $4c$. At $\\alpha = 0$: $$c_l = \\frac{2\\Gamma}{V_\\infty 4c} = \\frac{2\\pi a}{c}\\sin\\beta = 2\\pi\\sqrt{1+\\varepsilon_y^2}\\,\\frac{\\varepsilon_y}{\\sqrt{1+\\varepsilon_y^2}} = 2\\pi\\varepsilon_y$$`,
              `$$\\varepsilon_y = \\frac{c_l}{2\\pi} = \\frac{${cl}}{2\\pi} = ${L(ey)}, \\qquad \\text{camber} = \\frac{\\varepsilon_y}{2} = ${L(ey / 2 * 100)}\\ \\%$$`] };
        }
        const ey = rnd(0.02, 0.1, 0.01), a0 = rnd(-2, 8, 0.5), a = c * Math.hypot(1, ey), beta = Math.atan(ey);
        const G = 4 * Math.PI * a * V * Math.sin(rad(a0) + beta), cl = 2 * G / (V * chord), Lp = RHO * V * G;
        return {
          text: `<p>With $\\varepsilon_x = 0$ the Joukowski mapping ($c = ${c}$ m) gives a thin circular arc of chord $4c$ and camber $\\varepsilon_y/2$. Take
            $\\varepsilon_y = ${ey}$, $\\alpha = ${a0}^\\circ$, $V_\\infty = ${V}$ m/s and $\\rho = ${RHO}$ kg/m³.</p><p>Find the zero-lift angle, the lift coefficient and the lift per unit span.</p>`,
          answers: [{ label: 'α<sub>L=0</sub>', unit: '°', value: -deg(beta), tol: { abs: 0.05 } }, { label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'L′', unit: 'N/m', value: Lp }],
          steps: [
            `$$\\beta = \\arctan\\varepsilon_y = ${L(deg(beta))}^\\circ, \\qquad \\alpha_{L=0} = -\\beta = ${L(-deg(beta))}^\\circ$$`,
            `$$a = c\\sqrt{1+\\varepsilon_y^2} = ${L(a)}\\ \\text{m}, \\qquad \\Gamma = 4\\pi a V_\\infty\\sin(\\alpha + \\beta) = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
            `$$c_l = \\frac{2\\Gamma}{V_\\infty\\, 4c} = \\frac{2 \\times ${L(G)}}{${V} \\times ${L(chord)}} = ${L(cl)}$$`,
            `$$L' = \\rho V_\\infty \\Gamma = ${RHO} \\times ${V} \\times ${L(G)} = ${L(Lp)}\\ \\text{N/m}$$`] };
      }
    },
    {
      title: 'Flat plate at incidence',
      versions: ['Given α', 'Given the lift'],
      gen(v) {
        const C = rnd(0.5, 2.5, 0.1), V = rnd(15, 60, 1);
        if (v === 0) {
          const al = rnd(1, 10, 0.5), G = Math.PI * C * V * Math.sin(rad(al)), cl = 2 * Math.PI * Math.sin(rad(al)), Lp = RHO * V * G;
          return {
            text: `<p>A thin flat plate of chord $C = ${C}$ m is at $\\alpha = ${al}^\\circ$ in air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s.
              Apply the Kutta condition (Joukowski flat plate, $c = C/4$).</p><p>Find the circulation, the lift coefficient and the lift per unit span.</p>`,
            answers: [{ label: 'Γ', unit: 'm²/s', value: G }, { label: 'c<sub>l</sub>', unit: '', value: cl }, { label: 'L′', unit: 'N/m', value: Lp }],
            steps: [
              `For the flat plate $a = c = C/4$ and $\\beta = 0$: $$\\Gamma = 4\\pi\\frac{C}{4}V_\\infty\\sin\\alpha = \\pi C V_\\infty \\sin\\alpha = \\pi \\times ${C} \\times ${V} \\times \\sin ${al}^\\circ = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
              `$$c_l = \\frac{2\\Gamma}{V_\\infty C} = 2\\pi\\sin\\alpha = ${L(cl)}$$`,
              `$$L' = \\rho V_\\infty\\Gamma = ${RHO} \\times ${V} \\times ${L(G)} = ${L(Lp)}\\ \\text{N/m}$$`] };
        }
        const Lp = +(RHO * V * Math.PI * C * V * Math.sin(rad(rnd(1, 10, 0.5)))).toPrecision(3);
        const G = Lp / (RHO * V), s = G / (Math.PI * C * V), alpha = deg(Math.asin(s));
        return {
          text: `<p>A thin flat plate of chord $C = ${C}$ m in air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s must give $L' = ${Lp}$ N per metre of span.
            Apply the Kutta condition.</p><p>Find the circulation and the angle of attack needed.</p>`,
          answers: [{ label: 'Γ', unit: 'm²/s', value: G }, { label: 'α', unit: '°', value: alpha, tol: { abs: 0.05 } }],
          steps: [`$$\\Gamma = \\frac{L'}{\\rho V_\\infty} = \\frac{${Lp}}{${RHO} \\times ${V}} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
            `With $\\Gamma = \\pi C V_\\infty\\sin\\alpha$: $$\\sin\\alpha = \\frac{\\Gamma}{\\pi C V_\\infty} = \\frac{${L(G)}}{\\pi \\times ${C} \\times ${V}} = ${L(s)} \\quad\\Rightarrow\\quad \\alpha = ${L(alpha)}^\\circ$$`] };
      }
    },
  ]);
})();
