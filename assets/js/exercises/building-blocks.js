/* Exercises for lesson 01: potential flow building blocks */
(() => {
  const { rnd, pick, f, tex: L } = EX;
  const RHO = 1.225;

  EX.register('building-blocks', [
    {
      title: 'Flow over a half-body',
      versions: ['Given the source', 'Given the thickness', 'Given the nose position'],
      gen(v) {
        const V = rnd(10, 40, 1);
        let lam, h, d;
        if (v === 0) { lam = rnd(4, 40, 0.5); h = lam / V; d = lam / (2 * Math.PI * V); }
        if (v === 1) { h = rnd(0.2, 2.5, 0.05); lam = V * h; d = h / (2 * Math.PI); }
        if (v === 2) { d = rnd(0.05, 0.4, 0.01); lam = 2 * Math.PI * V * d; h = lam / V; }
        const intro = `A source in a uniform flow of $V_\\infty = ${V}$ m/s forms a Rankine half-body.`;
        const text = [
          `<p>${intro} The source strength is $\\Lambda = ${lam}$ m²/s.</p><p>Find the distance $d$ from the source to the stagnation point, and the thickness $h$ of the body far downstream.</p>`,
          `<p>${intro} The body should be $h = ${h}$ m thick far downstream.</p><p>Find the source strength $\\Lambda$ and the distance $d$ from the source to the stagnation point.</p>`,
          `<p>${intro} The nose of the body (the stagnation point) should be $d = ${d}$ m upstream of the source.</p><p>Find the source strength $\\Lambda$ and the thickness $h$ far downstream.</p>`][v];
        const A = { d: { label: 'd', unit: 'm', value: d }, h: { label: 'h', unit: 'm', value: h }, lam: { label: 'Λ', unit: 'm²/s', value: lam } };
        const answers = [[A.d, A.h], [A.lam, A.d], [A.lam, A.h]][v];
        const sStag = `At the stagnation point the source velocity $\\Lambda/(2\\pi r)$ cancels the free stream: $$V_\\infty = \\frac{\\Lambda}{2\\pi d}$$`;
        const sThick = `Far downstream the whole source flow $\\Lambda$ passes through the thickness $h$ at speed $V_\\infty$: $$h = \\frac{\\Lambda}{V_\\infty}$$`;
        const steps = [
          [`${sStag}$$d = \\frac{\\Lambda}{2\\pi V_\\infty} = \\frac{${lam}}{2\\pi \\times ${V}} = ${L(d)}\\ \\text{m}$$`, `${sThick}$$h = \\frac{${lam}}{${V}} = ${L(h)}\\ \\text{m}$$`],
          [`${sThick}$$\\Lambda = V_\\infty h = ${V} \\times ${h} = ${L(lam)}\\ \\text{m}^2/\\text{s}$$`, `${sStag}$$d = \\frac{\\Lambda}{2\\pi V_\\infty} = \\frac{h}{2\\pi} = \\frac{${h}}{2\\pi} = ${L(d)}\\ \\text{m}$$`],
          [`${sStag}$$\\Lambda = 2\\pi V_\\infty d = 2\\pi \\times ${V} \\times ${d} = ${L(lam)}\\ \\text{m}^2/\\text{s}$$`, `${sThick}$$h = \\frac{${L(lam)}}{${V}} = 2\\pi d = ${L(h)}\\ \\text{m}$$`]][v];
        return { text, answers, steps };
      }
    },
    {
      title: 'Pressure on a cylinder',
      versions: ['Given the radius', 'Given the doublet', 'Where p equals p∞'],
      gen(v) {
        const V = rnd(10, 60, 1), theta = pick([30, 45, 60, 75, 90, 105, 120, 135, 150]);
        const q = 0.5 * RHO * V * V;
        if (v === 2) {
          const R = rnd(0.2, 1.5, 0.05);
          return {
            text: `<p>Air ($\\rho = ${RHO}$ kg/m³) flows at $V_\\infty = ${V}$ m/s past a circular cylinder of radius $R = ${R}$ m (no circulation).</p>
              <p>Find the angle $\\theta$ on the upper front quarter ($90^\\circ &lt; \\theta &lt; 180^\\circ$, measured from the rear stagnation point) where the surface pressure equals $p_\\infty$, and the lowest value of $p - p_\\infty$ on the surface.</p>`,
            answers: [{ label: 'θ', unit: '°', value: 150, tol: { abs: 0.2 } }, { label: '(p − p<sub>∞</sub>)<sub>min</sub>', unit: 'Pa', value: -3 * q }],
            steps: [
              `On the surface $C_p = 1 - 4\\sin^2\\theta$. It is zero where $$\\sin^2\\theta = \\tfrac14 \\quad\\Rightarrow\\quad \\sin\\theta = \\tfrac12 \\quad\\Rightarrow\\quad \\theta = 150^\\circ$$ (and $30^\\circ$, $210^\\circ$, $330^\\circ$ on the other quarters). The result does not depend on $V_\\infty$ or $R$.`,
              `The lowest pressure is at the top, $\\theta = 90^\\circ$, where $C_p = 1 - 4 = -3$:
              $$(p - p_\\infty)_{min} = \\tfrac12\\rho V_\\infty^2 C_{p,min} = \\tfrac12 \\times ${RHO} \\times ${V}^2 \\times (-3) = ${L(-3 * q)}\\ \\text{Pa}$$`],
          };
        }
        let R, kappa;
        if (v === 1) { kappa = +(2 * Math.PI * V * Math.pow(rnd(0.2, 1.5, 0.05), 2)).toPrecision(3); R = Math.sqrt(kappa / (2 * Math.PI * V)); }
        else R = rnd(0.2, 1.5, 0.05);
        const s = Math.sin(theta * Math.PI / 180), Vs = 2 * V * s, Cp = 1 - 4 * s * s, dp = q * Cp;
        const text = `<p>${v === 1 ? `A doublet of strength $\\kappa = ${kappa}$ m³/s in a uniform flow` : `A circular cylinder of radius $R = ${R}$ m sits in a uniform flow`}
          of air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s${v === 1 ? ', forming the flow past a circular cylinder' : ''}.
          Consider the surface point at $\\theta = ${theta}^\\circ$, measured from the rear stagnation point.</p>
          <p>Find ${v === 1 ? 'the radius of the cylinder' : 'the flow speed at that point'}, the pressure coefficient there and $p - p_\\infty$.</p>`;
        const answers = [v === 1 ? { label: 'R', unit: 'm', value: R } : { label: '|V<sub>θ</sub>|', unit: 'm/s', value: Vs },
          { label: 'C<sub>p</sub>', unit: '', value: Cp, tol: { abs: 0.01 } }, { label: 'p − p<sub>∞</sub>', unit: 'Pa', value: dp, tol: { abs: Math.max(0.5, Math.abs(dp) * 0.01) } }];
        const steps = [];
        if (v === 1) steps.push(`The cylinder radius is where the dividing streamline $\\psi = 0$ closes:
          $$R = \\sqrt{\\frac{\\kappa}{2\\pi V_\\infty}} = \\sqrt{\\frac{${kappa}}{2\\pi \\times ${V}}} = ${L(R)}\\ \\text{m}$$`);
        steps.push(`On the surface the velocity is tangential: $$V_\\theta = -2 V_\\infty \\sin\\theta = -2 \\times ${V} \\times \\sin ${theta}^\\circ \\quad\\Rightarrow\\quad |V_\\theta| = ${L(Vs)}\\ \\text{m/s}$$`);
        steps.push(`$$C_p = 1 - \\left(\\frac{V}{V_\\infty}\\right)^2 = 1 - 4\\sin^2\\theta = 1 - 4\\sin^2 ${theta}^\\circ = ${L(Cp)}$$`);
        steps.push(`$$p - p_\\infty = \\tfrac12 \\rho V_\\infty^2 C_p = \\tfrac12 \\times ${RHO} \\times ${V}^2 \\times (${L(Cp)}) = ${L(dp)}\\ \\text{Pa}$$`);
        return { text, answers, steps };
      }
    },
    {
      title: 'A free vortex',
      versions: ['Given Γ', 'Given a measured speed', 'Given a pressure drop'],
      gen(v) {
        if (v === 0) {
          const G = rnd(5, 80, 1), r = rnd(0.5, 10, 0.5), V = G / (2 * Math.PI * r), dp = 0.5 * RHO * V * V;
          return {
            text: `<p>A line vortex of circulation $\\Gamma = ${G}$ m²/s spins in air ($\\rho = ${RHO}$ kg/m³). Far away the pressure is $p_\\infty$.</p>
              <p>Find the speed at $r = ${r}$ m from the centre, and how much lower the pressure is there.</p>`,
            answers: [{ label: 'V<sub>θ</sub>', unit: 'm/s', value: V }, { label: 'p<sub>∞</sub> − p', unit: 'Pa', value: dp }],
            steps: [`$$V_\\theta = \\frac{\\Gamma}{2\\pi r} = \\frac{${G}}{2\\pi \\times ${r}} = ${L(V)}\\ \\text{m/s}$$`,
              `The flow outside the centre is irrotational, so Bernoulli holds out to infinity, where the air is at rest:
              $$p_\\infty - p = \\tfrac12 \\rho V_\\theta^2 = \\tfrac12 \\times ${RHO} \\times ${L(V)}^2 = ${L(dp)}\\ \\text{Pa}$$`] };
        }
        if (v === 1) {
          const r1 = rnd(0.5, 4, 0.5), V1 = rnd(5, 30, 1), r2 = rnd(5, 15, 1), G = 2 * Math.PI * r1 * V1, V2 = G / (2 * Math.PI * r2);
          return {
            text: `<p>Air moves in circles at ${V1} m/s at ${r1} m from the centre of a vortex. Model it as a line vortex.</p>
              <p>Find the circulation $\\Gamma$ and the speed at $r = ${r2}$ m.</p>`,
            answers: [{ label: 'Γ', unit: 'm²/s', value: G }, { label: 'V<sub>θ</sub> at ' + r2 + ' m', unit: 'm/s', value: V2 }],
            steps: [`$$\\Gamma = 2\\pi r_1 V_{\\theta,1} = 2\\pi \\times ${r1} \\times ${V1} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
              `$$V_{\\theta,2} = \\frac{\\Gamma}{2\\pi r_2} = \\frac{${L(G)}}{2\\pi \\times ${r2}} = ${L(V2)}\\ \\text{m/s}$$`] };
        }
        const r = rnd(1, 8, 0.5), dp = rnd(20, 400, 5), V = Math.sqrt(2 * dp / RHO), G = 2 * Math.PI * r * V;
        return {
          text: `<p>A pressure probe at $r = ${r}$ m from the centre of a line vortex in air ($\\rho = ${RHO}$ kg/m³) reads ${dp} Pa below the far-field pressure.</p>
            <p>Find the speed there and the circulation of the vortex.</p>`,
          answers: [{ label: 'V<sub>θ</sub>', unit: 'm/s', value: V }, { label: 'Γ', unit: 'm²/s', value: G }],
          steps: [`Bernoulli between the probe and infinity (irrotational flow): $$p_\\infty - p = \\tfrac12\\rho V_\\theta^2 \\quad\\Rightarrow\\quad V_\\theta = \\sqrt{\\frac{2(p_\\infty - p)}{\\rho}} = \\sqrt{\\frac{2 \\times ${dp}}{${RHO}}} = ${L(V)}\\ \\text{m/s}$$`,
            `$$\\Gamma = 2\\pi r V_\\theta = 2\\pi \\times ${r} \\times ${L(V)} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`] };
      }
    },
  ]);
})();
