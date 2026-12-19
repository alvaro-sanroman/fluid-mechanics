/* Exercises for lesson 10: Prandtl–Meyer expansion and shock-expansion theory */
(() => {
  const { rnd, f, tex: L, deg, rad } = EX;
  const G = 1.4, D = Math.PI / 180, K = Math.sqrt(6);
  const nu = M => { const m = Math.sqrt(M * M - 1); return K * Math.atan(m / K) - Math.atan(m); };
  const NUMAX = Math.PI / 2 * (K - 1);
  const Mof = v => { let lo = 0, hi = Math.log(1e4); for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; nu(Math.exp(m)) < v ? lo = m : hi = m; } return Math.exp((lo + hi) / 2); };
  const t0 = M => 1 + 0.2 * M * M, Tr = (a, b) => t0(a) / t0(b), Pr = (a, b) => Math.pow(Tr(a, b), 3.5);
  const mu = M => Math.asin(1 / M);
  const thetaOf = (M, b) => { const s = Math.sin(b); return Math.atan(2 / Math.tan(b) * (M * M * s * s - 1) / (M * M * (G + Math.cos(2 * b)) + 2)); };
  function betaWeak(M, th) {
    let a = Math.asin(1 / M), c = Math.PI / 2; const r = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 90; i++) { const x1 = c - r * (c - a), x2 = a + r * (c - a); thetaOf(M, x1) < thetaOf(M, x2) ? a = x1 : c = x2; }
    const bm = (a + c) / 2; if (th > thetaOf(M, bm)) return null;
    let lo = Math.asin(1 / M), hi = bm; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; thetaOf(M, m) < th ? lo = m : hi = m; } return (lo + hi) / 2;
  }
  const shock = (M, b, th) => { const Mn = M * Math.sin(b), m2 = Mn * Mn, pr = 1 + 7 / 6 * (m2 - 1), rr = 2.4 * m2 / (2 + 0.4 * m2), Mn2 = Math.sqrt((1 + 0.2 * m2) / (1.4 * m2 - 0.2));
    return { Mn, pr, rr, p0: Math.pow(rr, 3.5) * Math.pow(pr, -2.5), M2: Mn2 / Math.sin(b - th), Mn2 }; };

  // formula snippets
  const nuF = 'nu(M) = \\sqrt{\\tfrac{\\gamma + 1}{\\gamma - 1}}\\arctan\\sqrt{\\tfrac{\\gamma - 1}{\\gamma + 1}(M^2 - 1)} - \\arctan\\sqrt{M^2 - 1}';
  const sNu = (M, s = '1') => `$$\\${nuF}$$ $$\\nu(M_{${s}}) = \\sqrt{6}\\arctan\\sqrt{\\tfrac{${L(M)}^2 - 1}{6}} - \\arctan\\sqrt{${L(M)}^2 - 1} = ${L(deg(nu(M)))}^\\circ$$`;
  const sInv = (v, M, s = '2') => `Invert $\\nu$ (table, plot or numerically): $$\\nu(M_{${s}}) = ${L(deg(v))}^\\circ \\quad\\Rightarrow\\quad M_{${s}} = ${L(M)}$$`;
  const sPr = (a, b, s1 = '1', s2 = '2') => `Isentropic, so $p_0$ is the same on both sides: $$\\frac{p_{${s2}}}{p_{${s1}}} = \\left(\\frac{1 + \\frac{\\gamma - 1}{2}M_{${s1}}^2}{1 + \\frac{\\gamma - 1}{2}M_{${s2}}^2}\\right)^{\\frac{\\gamma}{\\gamma - 1}}
      = \\left(\\frac{1 + 0.2 \\times ${L(a)}^2}{1 + 0.2 \\times ${L(b)}^2}\\right)^{3.5} = ${L(Pr(a, b))}$$`;
  const sShock = (M, b, th, s) => `Oblique shock that turns the flow by ${f(deg(th))}° at $M = ${L(M)}$: from θ–β–M, $\\beta = ${L(deg(b))}^\\circ$.
      $$M_n = M\\sin\\beta = ${L(s.Mn)}, \\qquad \\frac{p_2}{p_1} = 1 + \\frac{2\\gamma}{\\gamma + 1}(M_n^2 - 1) = ${L(s.pr)}$$
      $$M_{n,2}^2 = \\frac{1 + 0.2M_n^2}{1.4M_n^2 - 0.2} \\Rightarrow M_{n,2} = ${L(s.Mn2)}, \\qquad M_2 = \\frac{M_{n,2}}{\\sin(\\beta - \\theta)} = ${L(s.M2)}$$`;

  EX.register('expansion-fan', [
    {
      title: 'Flow round an expansion corner',
      versions: ['Given M₁ and θ', 'Corner for a target Mach', 'θ from a pressure tap'],
      gen(v) {
        if (v === 0) {
          const M1 = rnd(1.4, 3.5, 0.1), th = rad(rnd(5, 30, 1)), v2 = nu(M1) + th, M2 = Mof(v2), p1 = rnd(20, 100, 1), T1 = rnd(220, 300, 1);
          return {
            text: `<p>Air at $M_1 = ${M1}$, $p_1 = ${p1}$ kPa and $T_1 = ${T1}$ K flows along a wall that turns away from the flow by $\\theta = ${f(deg(th))}^\\circ$.</p>
              <p>Find the Mach number, the static pressure and the static temperature after the expansion.</p>`,
            answers: [{ label: 'M<sub>2</sub>', unit: '', value: M2, tol: { rel: 0.01 } }, { label: 'p<sub>2</sub>', unit: 'kPa', value: p1 * Pr(M1, M2), tol: { rel: 0.02 } },
              { label: 'T<sub>2</sub>', unit: 'K', value: T1 * Tr(M1, M2), tol: { rel: 0.01 } }],
            steps: [sNu(M1), `$$\\nu(M_2) = \\nu(M_1) + \\theta = ${L(deg(nu(M1)))}^\\circ + ${L(deg(th))}^\\circ = ${L(deg(v2))}^\\circ$$`, sInv(v2, M2),
              sPr(M1, M2) + `$$p_2 = ${L(Pr(M1, M2))} \\times ${p1} = ${L(p1 * Pr(M1, M2))}\\ \\text{kPa}$$`,
              `$$\\frac{T_2}{T_1} = \\frac{1 + 0.2M_1^2}{1 + 0.2M_2^2} = ${L(Tr(M1, M2))}, \\qquad T_2 = ${L(T1 * Tr(M1, M2))}\\ \\text{K}$$`] };
        }
        if (v === 1) {
          const M1 = rnd(1.3, 2.5, 0.1), M2 = rnd(M1 + 0.4, M1 + 1.5, 0.1), th = nu(M2) - nu(M1);
          return {
            text: `<p>A supersonic air stream at $M_1 = ${M1}$ must be accelerated to $M_2 = ${M2}$ by turning it round a sharp convex corner.</p>
              <p>Find the corner angle, and the angles that the first and the last Mach lines of the fan make with the <em>upstream</em> flow direction.</p>`,
            answers: [{ label: 'θ', unit: '°', value: deg(th), tol: { abs: 0.2 } }, { label: 'first line μ₁', unit: '°', value: deg(mu(M1)), tol: { abs: 0.2 } },
              { label: 'last line μ₂ − θ', unit: '°', value: deg(mu(M2) - th), tol: { abs: 0.3 } }],
            steps: [sNu(M1), sNu(M2, '2'), `$$\\theta = \\nu(M_2) - \\nu(M_1) = ${L(deg(nu(M2)))}^\\circ - ${L(deg(nu(M1)))}^\\circ = ${L(deg(th))}^\\circ$$`,
              `$$\\mu_1 = \\arcsin\\frac{1}{M_1} = \\arcsin\\frac{1}{${L(M1)}} = ${L(deg(mu(M1)))}^\\circ, \\qquad \\mu_2 = \\arcsin\\frac{1}{${L(M2)}} = ${L(deg(mu(M2)))}^\\circ$$`,
              `The last Mach line is at $\\mu_2$ to the turned flow, which itself points $\\theta$ below the upstream direction: $$\\mu_2 - \\theta = ${L(deg(mu(M2)))}^\\circ - ${L(deg(th))}^\\circ = ${L(deg(mu(M2) - th))}^\\circ$$`] };
        }
        const M1 = rnd(1.5, 3, 0.1), th0 = rad(rnd(6, 25, 1)), pr = +Pr(M1, Mof(nu(M1) + th0)).toPrecision(3), p1 = rnd(30, 100, 1);
        const M2 = Math.sqrt((t0(M1) * Math.pow(pr, -1 / 3.5) - 1) / 0.2), th = nu(M2) - nu(M1);
        return {
          text: `<p>In a wind tunnel at $M_1 = ${M1}$ and $p_1 = ${p1}$ kPa, a pressure tap just behind a convex corner on the wall reads $p_2 = ${f(pr * p1)}$ kPa.</p>
            <p>Find the Mach number behind the corner and the corner angle.</p>`,
          answers: [{ label: 'M<sub>2</sub>', unit: '', value: M2, tol: { rel: 0.01 } }, { label: 'θ', unit: '°', value: deg(th), tol: { abs: 0.3 } }],
          steps: [`The expansion is isentropic, so invert the pressure ratio at constant $p_0$:
              $$\\frac{p_2}{p_1} = \\left(\\frac{1 + 0.2M_1^2}{1 + 0.2M_2^2}\\right)^{3.5} = ${L(pr)} \\quad\\Rightarrow\\quad
              M_2^2 = \\frac{(1 + 0.2M_1^2)(p_2/p_1)^{-1/3.5} - 1}{0.2} = ${L(M2 * M2)}, \\quad M_2 = ${L(M2)}$$`,
            sNu(M1), sNu(M2, '2'), `$$\\theta = \\nu(M_2) - \\nu(M_1) = ${L(deg(th))}^\\circ$$`] };
      }
    },
    {
      title: 'Shock-expansion theory',
      versions: ['Flat plate at α', 'Exact vs linear theory', 'Diamond airfoil at zero α'],
      gen(v) {
        if (v < 2) {
          let M, a, b; do { M = rnd(1.6, 4, 0.1); a = rad(rnd(v ? 10 : 3, v ? 16 : 10, 1)); b = betaWeak(M, a); } while (!b);
          const Mu = Mof(nu(M) + a), pu = Pr(M, Mu), s = shock(M, b, a), q = 0.7 * M * M, cn = (s.pr - pu) / q, cl = cn * Math.cos(a), cd = cn * Math.sin(a), cll = 4 * a / Math.sqrt(M * M - 1);
          const base = [`Upper surface, expansion by $\\alpha$: $$\\nu(M_u) = \\nu(M_\\infty) + \\alpha = ${L(deg(nu(M)))}^\\circ + ${L(deg(a))}^\\circ = ${L(deg(nu(M) + a))}^\\circ \\Rightarrow M_u = ${L(Mu)}$$` +
              `$$\\frac{p_u}{p_\\infty} = \\left(\\frac{1 + 0.2M_\\infty^2}{1 + 0.2M_u^2}\\right)^{3.5} = ${L(pu)}$$`,
            'Lower surface. ' + sShock(M, b, a, s).replace('\\frac{p_2}{p_1}', '\\frac{p_l}{p_\\infty}').replace(/M_2 = \\frac/, 'M_l = \\frac'),
            `$$c_n = \\frac{p_l - p_u}{q_\\infty} = \\frac{p_l/p_\\infty - p_u/p_\\infty}{\\frac{\\gamma}{2}M_\\infty^2} = \\frac{${L(s.pr)} - ${L(pu)}}{0.7 \\times ${L(M)}^2} = ${L(cn)}$$`,
            `$$c_l = c_n\\cos\\alpha = ${L(cl)}, \\qquad c_d = c_n\\sin\\alpha = ${L(cd)}$$`];
          if (v === 0) return {
            text: `<p>A thin flat plate flies at $M_\\infty = ${M}$ at an angle of attack $\\alpha = ${f(deg(a))}^\\circ$ in air ($\\gamma = 1.4$).</p>
              <p>Using shock-expansion theory, find the pressure ratios on the upper and lower surfaces and the lift and wave-drag coefficients.</p>`,
            answers: [{ label: 'p<sub>u</sub>/p<sub>∞</sub>', unit: '', value: pu, tol: { rel: 0.015 } }, { label: 'p<sub>l</sub>/p<sub>∞</sub>', unit: '', value: s.pr, tol: { rel: 0.015 } },
              { label: 'c<sub>l</sub>', unit: '', value: cl, tol: { rel: 0.02 } }, { label: 'c<sub>d</sub>', unit: '', value: cd, tol: { rel: 0.02 } }],
            steps: base };
          return {
            text: `<p>A flat plate at $M_\\infty = ${M}$ is set to a fairly large angle of attack, $\\alpha = ${f(deg(a))}^\\circ$.</p>
              <p>Find the lift coefficient with shock-expansion theory and with linear theory, and the error of linear theory relative to the exact value, in percent.</p>`,
            answers: [{ label: 'c<sub>l</sub> exact', unit: '', value: cl, tol: { rel: 0.02 } }, { label: 'c<sub>l</sub> linear', unit: '', value: cll, tol: { rel: 0.01 } },
              { label: 'error', unit: '%', value: 100 * (cll - cl) / cl, tol: { abs: 1 } }],
            steps: base.concat([`Linear theory, with $\\alpha$ in radians: $$c_l = \\frac{4\\alpha}{\\sqrt{M_\\infty^2 - 1}} = \\frac{4 \\times ${L(a)}}{\\sqrt{${L(M)}^2 - 1}} = ${L(cll)}$$`,
              `$$\\text{error} = \\frac{c_{l,lin} - c_{l}}{c_{l}} \\times 100 = \\frac{${L(cll)} - ${L(cl)}}{${L(cl)}} \\times 100 = ${L(100 * (cll - cl) / cl)}\\ \\%$$`]) };
        }
        let M, e, b; do { M = rnd(1.8, 4, 0.1); e = rad(rnd(3, 10, 1)); b = betaWeak(M, e); } while (!b);
        const s = shock(M, b, e), M2 = s.M2, M3 = Mof(nu(M2) + 2 * e), p3 = s.pr * Pr(M2, M3), tc = Math.tan(e), cd = (s.pr - p3) / (0.7 * M * M) * tc;
        return {
          text: `<p>A symmetric diamond (double-wedge) airfoil has a half-angle $\\varepsilon = ${f(deg(e))}^\\circ$ at each corner of the leading and trailing edges,
            so its thickness ratio is $t/c = \\tan\\varepsilon$. It flies at $M_\\infty = ${M}$ at zero angle of attack.</p>
            <p>Find the Mach number on the front faces, the Mach number on the rear faces and the wave-drag coefficient.</p>`,
          answers: [{ label: 'M<sub>2</sub> (front)', unit: '', value: M2, tol: { rel: 0.015 } }, { label: 'M<sub>3</sub> (rear)', unit: '', value: M3, tol: { rel: 0.015 } },
            { label: 'c<sub>d</sub>', unit: '', value: cd, tol: { rel: 0.03 } }],
          steps: ['Front faces (the flow is turned into itself by ε). ' + sShock(M, b, e, s).replace(/p_2}{p_1}/, 'p_2}{p_\\infty}'),
            `At the shoulder the surface turns away by $2\\varepsilon$ (from $+\\varepsilon$ to $-\\varepsilon$): expansion.
              $$\\nu(M_3) = \\nu(M_2) + 2\\varepsilon = ${L(deg(nu(M2)))}^\\circ + ${L(2 * deg(e))}^\\circ = ${L(deg(nu(M2) + 2 * e))}^\\circ \\Rightarrow M_3 = ${L(M3)}$$`,
            `$$\\frac{p_3}{p_\\infty} = \\frac{p_2}{p_\\infty}\\left(\\frac{1 + 0.2M_2^2}{1 + 0.2M_3^2}\\right)^{3.5} = ${L(s.pr)} \\times ${L(Pr(M2, M3))} = ${L(p3)}$$`,
            `Each face has a projected height $t/2$ against the flow. The front faces push back with $p_2$, the rear ones with $p_3$ (top and bottom):
              $$D' = 2\\left(p_2 - p_3\\right)\\frac{t}{2} = (p_2 - p_3)\\,t, \\qquad c_d = \\frac{D'}{q_\\infty c} = \\frac{p_2/p_\\infty - p_3/p_\\infty}{0.7M_\\infty^2}\\,\\frac{t}{c}$$
              $$c_d = \\frac{${L(s.pr)} - ${L(p3)}}{0.7 \\times ${L(M)}^2} \\times ${L(tc)} = ${L(cd)}$$`] };
      }
    },
    {
      title: 'Turning limits and jets',
      versions: ['Under-expanded jet', 'Maximum turning angle', 'Expand, then shock back'],
      gen(v) {
        if (v === 0) {
          const Me = rnd(1.5, 2.8, 0.1), r = rnd(1.5, 3.5, 0.1), p0pe = Math.pow(t0(Me), 3.5), M2 = Math.sqrt((Math.pow(p0pe * r, 1 / 3.5) - 1) / 0.2), th = nu(M2) - nu(Me);
          return {
            text: `<p>A two-dimensional nozzle exhausts air at $M_e = ${Me}$ with an exit pressure ${r} times the ambient pressure ($p_e/p_a = ${r}$). At the lip, the jet
              expands through a Prandtl–Meyer fan until its pressure equals $p_a$.</p><p>Find the Mach number after the fan and the angle by which the jet boundary turns outwards.</p>`,
            answers: [{ label: 'M<sub>2</sub>', unit: '', value: M2, tol: { rel: 0.01 } }, { label: 'θ', unit: '°', value: deg(th), tol: { abs: 0.3 } }],
            steps: [`Isentropic expansion from $p_e$ to $p_a$, same $p_0$:
                $$\\frac{p_0}{p_e} = (1 + 0.2M_e^2)^{3.5} = ${L(p0pe)}, \\qquad \\frac{p_0}{p_a} = \\frac{p_0}{p_e}\\,\\frac{p_e}{p_a} = ${L(p0pe * r)}$$
                $$M_2 = \\sqrt{\\frac{(p_0/p_a)^{1/3.5} - 1}{0.2}} = ${L(M2)}$$`, sNu(Me, 'e'), sNu(M2, '2'),
              `$$\\theta = \\nu(M_2) - \\nu(M_e) = ${L(deg(th))}^\\circ$$`] };
        }
        if (v === 1) {
          const M1 = rnd(1.2, 4, 0.1), tm = NUMAX - nu(M1);
          return {
            text: `<p>A uniform stream of air at $M_1 = ${M1}$ flows along a wall that turns sharply away from it.</p>
              <p>Find the Prandtl–Meyer angle of the stream and the largest angle through which the flow can turn while staying attached to the wall (expansion to vacuum).</p>`,
            answers: [{ label: 'ν(M<sub>1</sub>)', unit: '°', value: deg(nu(M1)), tol: { abs: 0.2 } }, { label: 'θ<sub>max</sub>', unit: '°', value: deg(tm), tol: { abs: 0.3 } }],
            steps: [sNu(M1), `As $M \\to \\infty$ both arctangents tend to $\\pi/2$:
                $$\\nu_{max} = \\frac{\\pi}{2}\\left(\\sqrt{\\frac{\\gamma + 1}{\\gamma - 1}} - 1\\right) = \\frac{\\pi}{2}(\\sqrt{6} - 1) = 130.45^\\circ$$`,
              `$$\\theta_{max} = \\nu_{max} - \\nu(M_1) = 130.45^\\circ - ${L(deg(nu(M1)))}^\\circ = ${L(deg(tm))}^\\circ$$ There $p \\to 0$ and $T \\to 0$.`] };
        }
        let M1, th, M2, b; do { M1 = rnd(1.6, 3, 0.1); th = rad(rnd(6, 18, 1)); M2 = Mof(nu(M1) + th); b = betaWeak(M2, th); } while (!b);
        const s = shock(M2, b, th), p31 = Pr(M1, M2) * s.pr;
        return {
          text: `<p>Air at $M_1 = ${M1}$ flows round a convex corner of $\\theta = ${f(deg(th))}^\\circ$ and then meets a concave corner that turns it back by the same angle
            through an oblique shock, so it ends up flowing in its original direction.</p>
            <p>Find the final Mach number, the final static pressure ratio $p_3/p_1$ and the total-pressure ratio $p_{0,3}/p_{0,1}$.</p>`,
          answers: [{ label: 'M<sub>3</sub>', unit: '', value: s.M2, tol: { rel: 0.015 } }, { label: 'p<sub>3</sub>/p<sub>1</sub>', unit: '', value: p31, tol: { rel: 0.02 } },
            { label: 'p<sub>0,3</sub>/p<sub>0,1</sub>', unit: '', value: s.p0, tol: { rel: 0.01 } }],
          steps: [sNu(M1), `$$\\nu(M_2) = \\nu(M_1) + \\theta = ${L(deg(nu(M1) + th))}^\\circ \\Rightarrow M_2 = ${L(M2)}$$`, sPr(M1, M2),
            sShock(M2, b, th, s).replace(/M_2 = \\frac/, 'M_3 = \\frac').replace('\\frac{p_2}{p_1}', '\\frac{p_3}{p_2}'),
            `$$\\frac{p_3}{p_1} = \\frac{p_2}{p_1}\\,\\frac{p_3}{p_2} = ${L(Pr(M1, M2))} \\times ${L(s.pr)} = ${L(p31)}$$`,
            `The fan is isentropic, so all the loss is in the shock: $$\\frac{p_{0,3}}{p_{0,1}} = \\left(\\frac{\\rho_3}{\\rho_2}\\right)^{3.5}\\left(\\frac{p_3}{p_2}\\right)^{-2.5} = ${L(Math.pow(s.rr, 3.5))} \\times ${L(Math.pow(s.pr, -2.5))} = ${L(s.p0)}$$
              The flow does not return to $M_1$ and $p_1$: an expansion followed by a shock is not reversible.`] };
      }
    }
  ]);
})();
