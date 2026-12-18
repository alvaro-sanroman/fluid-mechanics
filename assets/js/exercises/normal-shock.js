/* Exercises for lesson 08: normal shock waves */
(() => {
  const { rnd, f, tex: L } = EX;
  const G = 1.4, R = 287;
  const ns = M => { const m2 = M * M;
    return { M2: Math.sqrt((1 + 0.2 * m2) / (G * m2 - 0.2)), pr: 1 + 2 * G / (G + 1) * (m2 - 1), rr: (G + 1) * m2 / (2 + (G - 1) * m2) }; };
  const pitot = M => { const m2 = M * M; return Math.pow((G + 1) ** 2 * m2 / (4 * G * m2 - 2 * (G - 1)), G / (G - 1)) * (1 - G + 2 * G * m2) / (G + 1); };
  const p0p = M => Math.pow(1 + 0.2 * M * M, 3.5);
  const solve = (fn, target, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; (fn(m) < target) === (fn(hi) > fn(lo)) ? lo = m : hi = m; } return (lo + hi) / 2; };
  const p0r = M => { const s = ns(M); return s.pr * p0p(s.M2) / p0p(M); };      // p02/p01

  EX.register('normal-shock', [
    {
      title: 'State behind a normal shock',
      versions: ['Given M₁', 'Given the pressure jump', 'Given M₂'],
      gen(v) {
        const p1 = rnd(5, 101, 0.5), T1 = rnd(200, 300, 1);
        let M1, given;
        if (v === 0) M1 = rnd(1.2, 4, 0.05);
        if (v === 1) { given = +ns(rnd(1.2, 4, 0.05)).pr.toPrecision(3); M1 = Math.sqrt((given - 1) * (G + 1) / (2 * G) + 1); }
        if (v === 2) { given = +ns(rnd(1.2, 4, 0.05)).M2.toFixed(3); M1 = Math.sqrt((1 + 0.2 * given * given) / (G * given * given - 0.2)); }
        const s = ns(M1), Tr = s.pr / s.rr;
        const intro = `Air ($\\gamma = 1.4$) at $p_1 = ${p1}$ kPa and $T_1 = ${T1}$ K passes through a normal shock`;
        const text = [
          `<p>${intro} at $M_1 = ${M1}$.</p><p>Find the Mach number, static pressure and static temperature behind the shock.</p>`,
          `<p>${intro}. The static pressure jumps by a factor $p_2/p_1 = ${given}$.</p><p>Find the upstream Mach number, the downstream Mach number and $T_2$.</p>`,
          `<p>${intro}. The flow leaves it at $M_2 = ${given}$.</p><p>Find the upstream Mach number, $p_2$ and $T_2$.</p>`][v];
        const A = { M1: { label: 'M<sub>1</sub>', unit: '', value: M1, tol: { abs: 0.005 } }, M2: { label: 'M<sub>2</sub>', unit: '', value: s.M2, tol: { abs: 0.003 } },
          p2: { label: 'p<sub>2</sub>', unit: 'kPa', value: p1 * s.pr }, T2: { label: 'T<sub>2</sub>', unit: 'K', value: T1 * Tr, tol: { rel: 0.005 } } };
        const answers = [[A.M2, A.p2, A.T2], [A.M1, A.M2, A.T2], [A.M1, A.p2, A.T2]][v];
        const sM2 = `$$M_2^2 = \\frac{1 + 0.2M_1^2}{1.4M_1^2 - 0.2} = \\frac{1 + 0.2 \\times ${L(M1)}^2}{1.4 \\times ${L(M1)}^2 - 0.2} \\quad\\Rightarrow\\quad M_2 = ${L(s.M2)}$$`;
        const sP = `$$\\frac{p_2}{p_1} = 1 + \\frac{2\\gamma}{\\gamma+1}(M_1^2 - 1) = ${L(s.pr)} \\quad\\Rightarrow\\quad p_2 = ${L(p1 * s.pr)}\\ \\text{kPa}$$`;
        const sT = `$$\\frac{\\rho_2}{\\rho_1} = \\frac{2.4M_1^2}{2 + 0.4M_1^2} = ${L(s.rr)}, \\qquad \\frac{T_2}{T_1} = \\frac{p_2/p_1}{\\rho_2/\\rho_1} = ${L(Tr)} \\quad\\Rightarrow\\quad T_2 = ${L(T1 * Tr)}\\ \\text{K}$$`;
        const steps = [
          [sM2, sP, sT],
          [`Invert the pressure ratio: $$M_1^2 = 1 + \\frac{\\gamma+1}{2\\gamma}\\left(\\frac{p_2}{p_1} - 1\\right) = 1 + 0.8571 \\times (${given} - 1) \\quad\\Rightarrow\\quad M_1 = ${L(M1)}$$`, sM2, sT],
          [`The $M_2$ relation is symmetric, so it inverts the same way: $$M_1^2 = \\frac{1 + 0.2M_2^2}{1.4M_2^2 - 0.2} = \\frac{1 + 0.2 \\times ${given}^2}{1.4 \\times ${given}^2 - 0.2} \\quad\\Rightarrow\\quad M_1 = ${L(M1)}$$`, sP, sT]][v];
        return { text, answers, steps };
      }
    },
    {
      title: 'Pitot tube',
      versions: ['Supersonic: find M', 'Subsonic: find M', 'Predict the reading'],
      gen(v) {
        const p1 = rnd(10, 100, 0.5), T1 = rnd(210, 290, 1), a = Math.sqrt(G * R * T1);
        if (v === 2) {
          const M1 = rnd(0.5, 3, 0.05), sup = M1 > 1, r = sup ? pitot(M1) : p0p(M1);
          return {
            text: `<p>An aircraft flies at Mach ${M1} where $p_1 = ${p1}$ kPa ($\\gamma = 1.4$).</p><p>What total pressure does its Pitot tube read?</p>`,
            answers: [{ label: 'Pitot reading', unit: 'kPa', value: r * p1 }],
            steps: [sup ? `The flight is supersonic, so a bow shock stands in front of the tube and it reads $p_{0,2}$ (Rayleigh Pitot formula):
                $$\\frac{p_{0,2}}{p_1} = \\left[\\frac{(\\gamma+1)^2 M_1^2}{4\\gamma M_1^2 - 2(\\gamma-1)}\\right]^{\\frac{\\gamma}{\\gamma-1}}\\frac{1 - \\gamma + 2\\gamma M_1^2}{\\gamma+1} = ${L(r)}$$`
                : `The flight is subsonic, so the tube stops the flow isentropically: $$\\frac{p_0}{p_1} = (1 + 0.2M_1^2)^{3.5} = (1 + 0.2 \\times ${M1}^2)^{3.5} = ${L(r)}$$`,
              `$$p_{\\text{Pitot}} = ${L(r)} \\times ${p1} = ${L(r * p1)}\\ \\text{kPa}$$`] };
        }
        const sup = v === 0, M0 = sup ? rnd(1.3, 3.5, 0.05) : rnd(0.3, 0.95, 0.05);
        const read = +((sup ? pitot(M0) : p0p(M0)) * p1).toPrecision(4), ratio = read / p1;
        const M1 = sup ? solve(pitot, ratio, 1, 6) : Math.sqrt(5 * (Math.pow(ratio, 1 / 3.5) - 1)), V1 = M1 * a;
        return {
          text: `<p>A Pitot tube on an aircraft reads ${read} kPa. The static pressure is $p_1 = ${p1}$ kPa and the static temperature $T_1 = ${T1}$ K
            ($\\gamma = 1.4$, $R = 287$ J/(kg·K)). The aircraft is known to be flying ${sup ? 'supersonic' : 'subsonic'}.</p><p>Find the flight Mach number and speed.</p>`,
          answers: [{ label: 'M<sub>1</sub>', unit: '', value: M1, tol: { abs: 0.01 } }, { label: 'V<sub>1</sub>', unit: 'm/s', value: V1 }],
          steps: [sup
            ? `A bow shock stands in front of the tube, so it reads the total pressure behind a normal shock (Rayleigh Pitot formula):
              $$\\left[\\frac{(\\gamma+1)^2 M_1^2}{4\\gamma M_1^2 - 2(\\gamma-1)}\\right]^{\\frac{\\gamma}{\\gamma-1}}\\frac{1 - \\gamma + 2\\gamma M_1^2}{\\gamma+1} = \\frac{${read}}{${p1}} = ${L(ratio)}$$
              It cannot be inverted by hand; solving numerically (or with a table) gives $$M_1 = ${L(M1)}$$`
            : `Subsonic: the tube stops the flow isentropically, $p_0/p_1 = (1 + 0.2M_1^2)^{3.5}$: $$M_1 = \\sqrt{5\\left[\\left(\\frac{${read}}{${p1}}\\right)^{0.2857} - 1\\right]} = ${L(M1)}$$`,
            `$$V_1 = M_1\\sqrt{\\gamma R T_1} = ${L(M1)} \\times ${L(a)} = ${L(V1)}\\ \\text{m/s}$$`] };
      }
    },
    {
      title: 'Total pressure loss in an inlet',
      versions: ['Given M₁', 'Given the loss'],
      gen(v) {
        let M1, r;
        if (v === 0) { M1 = rnd(1.3, 3, 0.05); r = p0r(M1); } else { r = +p0r(rnd(1.3, 3, 0.05)).toFixed(3); M1 = solve(p0r, r, 1.0001, 5); }
        const p01 = rnd(100, 600, 10), s = ns(M1), p1 = p01 / p0p(M1), p2 = p1 * s.pr, p02 = r * p01, ds = -R * Math.log(r);
        if (v === 0) return {
          text: `<p>A Pitot-type engine inlet slows a flow at $M_1 = ${M1}$ to subsonic speed through one normal shock. Upstream $p_{0,1} = ${p01}$ kPa
            ($\\gamma = 1.4$, $R = 287$ J/(kg·K)).</p><p>Find the total pressure behind the shock and the entropy rise.</p>`,
          answers: [{ label: 'p<sub>0,2</sub>', unit: 'kPa', value: p02 }, { label: 's<sub>2</sub> − s<sub>1</sub>', unit: 'J/(kg·K)', value: ds, tol: { rel: 0.015 } }],
          steps: [`$$p_1 = \\frac{p_{0,1}}{(1 + 0.2M_1^2)^{3.5}} = \\frac{${p01}}{${L(p0p(M1))}} = ${L(p1)}\\ \\text{kPa}$$`,
            `Across the shock: $$M_2 = ${L(s.M2)}, \\qquad p_2 = p_1\\left[1 + \\frac{2\\gamma}{\\gamma+1}(M_1^2-1)\\right] = ${L(p2)}\\ \\text{kPa}$$`,
            `$$p_{0,2} = p_2(1 + 0.2M_2^2)^{3.5} = ${L(p2)} \\times ${L(p0p(s.M2))} = ${L(p02)}\\ \\text{kPa}$$ so ${f((1 - r) * 100, 3)} % of the total pressure is lost.`,
            `$T_0$ does not change, so $$s_2 - s_1 = -R\\ln\\frac{p_{0,2}}{p_{0,1}} = -287\\ln ${L(r)} = ${L(ds)}\\ \\text{J/(kg K)}$$`] };
        return {
          text: `<p>Tests show that the normal shock in a Pitot-type inlet keeps only ${f(r * 100)} % of the total pressure ($p_{0,2}/p_{0,1} = ${r}$). Air, $\\gamma = 1.4$, $R = 287$ J/(kg·K).</p>
            <p>Find the entropy rise across the shock and the flight Mach number.</p>`,
          answers: [{ label: 's<sub>2</sub> − s<sub>1</sub>', unit: 'J/(kg·K)', value: ds, tol: { rel: 0.015 } }, { label: 'M<sub>1</sub>', unit: '', value: M1, tol: { abs: 0.01 } }],
          steps: [`$$s_2 - s_1 = -R\\ln\\frac{p_{0,2}}{p_{0,1}} = -287\\ln ${r} = ${L(ds)}\\ \\text{J/(kg K)}$$`,
            `$p_{0,2}/p_{0,1}$ depends only on $M_1$: $$\\frac{p_{0,2}}{p_{0,1}} = \\frac{p_2}{p_1}\\,\\frac{(1 + 0.2M_2^2)^{3.5}}{(1 + 0.2M_1^2)^{3.5}}$$
            Solving it numerically (or with a normal-shock table) for $${r}$$ gives $$M_1 = ${L(M1)}$$`] };
      }
    },
  ]);
})();
