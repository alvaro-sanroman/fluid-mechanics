/* Exercises for lesson 02: lifting cylinder and Kutta–Joukowski */
(() => {
  const { rnd, f, tex: L, deg, rad } = EX;
  const RHO = 1.225;

  EX.register('lifting-cylinder', [
    {
      title: 'Stagnation points and lift',
      versions: ['Given Γ', 'Given c<sub>l</sub>', 'Given a stagnation point'],
      gen(v) {
        const V = rnd(5, 30, 1), R = rnd(0.1, 1, 0.05);
        let G, th;
        if (v === 0) G = +(4 * Math.PI * V * R * rnd(0.1, 0.9, 0.05)).toPrecision(3);
        if (v === 1) G = rnd(1, 11, 0.5) * V * R;
        if (v === 2) { th = -rnd(5, 70, 1); G = -4 * Math.PI * V * R * Math.sin(rad(th)); }
        const k = G / (4 * Math.PI * V * R), cl = G / (V * R), Lp = RHO * V * G;
        if (v !== 2) th = deg(Math.asin(-k));
        const base = `A lifting cylinder of radius $R = ${R}$ m is in air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s. Angles are measured from the rear, with $\\Gamma$ positive clockwise.`;
        const text = [
          `<p>${base} Its circulation is $\\Gamma = ${G}$ m²/s.</p><p>Find the stagnation point between $-90^\\circ$ and $0^\\circ$, the lift per unit span and the lift coefficient (based on the diameter).</p>`,
          `<p>${base} It must give a lift coefficient $c_l = ${f(cl)}$ (based on the diameter).</p><p>Find the circulation needed, the stagnation point between $-90^\\circ$ and $0^\\circ$, and the lift per unit span.</p>`,
          `<p>${base} One stagnation point is seen at $\\theta_s = ${th}^\\circ$.</p><p>Find the circulation and the lift per unit span.</p>`][v];
        const A = { th: { label: 'θ<sub>s</sub>', unit: '°', value: th, tol: { abs: 0.3 } }, L: { label: 'L′', unit: 'N/m', value: Lp },
          cl: { label: 'c<sub>l</sub>', unit: '', value: cl }, G: { label: 'Γ', unit: 'm²/s', value: G } };
        const answers = [[A.th, A.L, A.cl], [A.G, A.th, A.L], [A.G, A.L]][v];
        const sTh = `On the surface $V_\\theta = -2V_\\infty\\sin\\theta - \\Gamma/(2\\pi R)$, which is zero where $$\\sin\\theta_s = -\\frac{\\Gamma}{4\\pi V_\\infty R}$$`;
        const sL = `Kutta–Joukowski: $$L' = \\rho_\\infty V_\\infty \\Gamma = ${RHO} \\times ${V} \\times ${L(G)} = ${L(Lp)}\\ \\text{N/m}$$`;
        const sCl = `With the diameter as reference length: $$c_l = \\frac{L'}{\\tfrac12\\rho V_\\infty^2 (2R)} = \\frac{\\Gamma}{V_\\infty R}$$`;
        const steps = [
          [`${sTh}$$\\sin\\theta_s = -\\frac{${G}}{4\\pi \\times ${V} \\times ${R}} = ${L(-k)} \\quad\\Rightarrow\\quad \\theta_s = ${L(th)}^\\circ$$ The other one is at $180^\\circ - \\theta_s = ${L(180 - th)}^\\circ$.`,
            sL, `${sCl}$$c_l = \\frac{${G}}{${V} \\times ${R}} = ${L(cl)}$$`],
          [`${sCl}$$\\Gamma = c_l V_\\infty R = ${f(cl)} \\times ${V} \\times ${R} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
            `${sTh}$$\\sin\\theta_s = -\\frac{${L(G)}}{4\\pi \\times ${V} \\times ${R}} = ${L(-k)} \\quad\\Rightarrow\\quad \\theta_s = ${L(th)}^\\circ$$`, sL],
          [`${sTh}$$\\Gamma = -4\\pi V_\\infty R \\sin\\theta_s = -4\\pi \\times ${V} \\times ${R} \\times \\sin(${th}^\\circ) = ${L(G)}\\ \\text{m}^2/\\text{s}$$`, sL]][v];
        return { text, answers, steps };
      }
    },
    {
      title: 'Lowest pressure on the surface',
      versions: ['Given Γ', 'Pressure limit'],
      gen(v) {
        const V = rnd(10, 40, 1), R = rnd(0.1, 0.8, 0.05), pinf = rnd(80, 101.3, 0.1), q = 0.5 * RHO * V * V;
        if (v === 0) {
          const G = +(4 * Math.PI * V * R * rnd(0.1, 0.9, 0.05)).toPrecision(3), k = G / (4 * Math.PI * V * R);
          const Vmax = 2 * V + G / (2 * Math.PI * R), Cp = 1 - Math.pow(Vmax / V, 2), pmin = pinf * 1000 + q * Cp;
          return {
            text: `<p>A cylinder of radius $R = ${R}$ m with circulation $\\Gamma = ${G}$ m²/s (clockwise) is in air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s and $p_\\infty = ${pinf}$ kPa.</p>
              <p>Find the minimum pressure coefficient on the surface and the lowest pressure.</p>`,
            answers: [{ label: 'C<sub>p,min</sub>', unit: '', value: Cp }, { label: 'p<sub>min</sub>', unit: 'kPa', value: pmin / 1000, tol: { abs: 0.05 } }],
            steps: [
              `Both velocity terms add up at the top, $\\theta = 90^\\circ$: $$|V|_{max} = 2V_\\infty + \\frac{\\Gamma}{2\\pi R} = 2 \\times ${V} + \\frac{${G}}{2\\pi \\times ${R}} = ${L(Vmax)}\\ \\text{m/s}$$`,
              `$$C_{p,min} = 1 - \\left(\\frac{|V|_{max}}{V_\\infty}\\right)^2 = 1 - \\left(\\frac{${L(Vmax)}}{${V}}\\right)^2 = ${L(Cp)}$$ Equivalently $C_{p,min} = 1 - 4(1+k)^2$ with $k = \\Gamma/(4\\pi V_\\infty R) = ${L(k)}$.`,
              `$$p_{min} = p_\\infty + \\tfrac12\\rho V_\\infty^2 C_{p,min} = ${L(pinf * 1000)} + \\tfrac12 \\times ${RHO} \\times ${V}^2 \\times (${L(Cp)}) = ${L(pmin)}\\ \\text{Pa}$$`] };
        }
        const k0 = rnd(0.15, 0.9, 0.05), dpLim = +(q * (4 * (1 + k0) ** 2 - 1)).toPrecision(3);
        const Cp = -dpLim / q, k = Math.sqrt((1 - Cp) / 4) - 1, G = 4 * Math.PI * V * R * k;
        return {
          text: `<p>A cylinder of radius $R = ${R}$ m spins in air ($\\rho = ${RHO}$ kg/m³) at $V_\\infty = ${V}$ m/s. To avoid trouble with a surface sensor, the
            pressure anywhere on the surface must not drop more than ${dpLim} Pa below $p_\\infty$.</p><p>Find the largest allowed $k = \\Gamma/(4\\pi V_\\infty R)$ and circulation.</p>`,
          answers: [{ label: 'k<sub>max</sub>', unit: '', value: k, tol: { abs: 0.005 } }, { label: 'Γ<sub>max</sub>', unit: 'm²/s', value: G }],
          steps: [
            `The limit as a pressure coefficient: $$C_{p,lim} = \\frac{p - p_\\infty}{\\tfrac12\\rho V_\\infty^2} = \\frac{-${dpLim}}{\\tfrac12 \\times ${RHO} \\times ${V}^2} = ${L(Cp)}$$`,
            `The lowest pressure is at the top, where $C_{p,min} = 1 - 4(1+k)^2$. Setting it equal to the limit: $$k = \\sqrt{\\frac{1 - C_{p,lim}}{4}} - 1 = \\sqrt{\\frac{1 - (${L(Cp)})}{4}} - 1 = ${L(k)}$$`,
            `$$\\Gamma_{max} = 4\\pi V_\\infty R\\, k = 4\\pi \\times ${V} \\times ${R} \\times ${L(k)} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`] };
      }
    },
    {
      title: 'Sizing a rotor sail',
      versions: ['Given the force', 'Given the circulation'],
      gen(v) {
        const V = rnd(6, 15, 0.5), R = rnd(0.8, 2, 0.1), H = rnd(10, 30, 1);
        if (v === 0) {
          const Ltot = +(RHO * V * 4 * Math.PI * V * R * rnd(0.2, 0.95, 0.05) * H).toPrecision(3), Lp = Ltot / H, G = Lp / (RHO * V), k = G / (4 * Math.PI * V * R);
          return {
            text: `<p>A ship's rotor sail is a vertical cylinder ${H} m tall with radius $R = ${R}$ m. In a wind of $V_\\infty = ${V}$ m/s ($\\rho = ${RHO}$ kg/m³) it must
              give a side force of ${f(Ltot / 1000)} kN. Treat it as a two-dimensional lifting cylinder.</p><p>Find the circulation needed and $k = \\Gamma/(4\\pi V_\\infty R)$.</p>`,
            answers: [{ label: 'Γ', unit: 'm²/s', value: G }, { label: 'k', unit: '', value: k, tol: { abs: 0.005 } }],
            steps: [`$$L' = \\frac{L}{H} = \\frac{${L(Ltot)}}{${H}} = ${L(Lp)}\\ \\text{N/m}$$`,
              `$$\\Gamma = \\frac{L'}{\\rho V_\\infty} = \\frac{${L(Lp)}}{${RHO} \\times ${V}} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
              `$$k = \\frac{\\Gamma}{4\\pi V_\\infty R} = ${L(k)}$$ Since $k ${k < 1 ? '&lt;' : '&gt;'} 1$, the stagnation points ${k < 1 ? 'stay on' : 'leave'} the surface.`] };
        }
        const G = rnd(50, 400, 5), Lp = RHO * V * G, Ltot = Lp * H, k = G / (4 * Math.PI * V * R);
        return {
          text: `<p>A rotor sail ${H} m tall with radius $R = ${R}$ m runs with circulation $\\Gamma = ${G}$ m²/s in a wind of $V_\\infty = ${V}$ m/s ($\\rho = ${RHO}$ kg/m³).</p>
            <p>Find the side force on the whole sail and $k = \\Gamma/(4\\pi V_\\infty R)$.</p>`,
          answers: [{ label: 'L', unit: 'kN', value: Ltot / 1000 }, { label: 'k', unit: '', value: k, tol: { abs: 0.005 } }],
          steps: [`$$L' = \\rho V_\\infty \\Gamma = ${RHO} \\times ${V} \\times ${G} = ${L(Lp)}\\ \\text{N/m}$$`,
            `$$L = L' H = ${L(Lp)} \\times ${H} = ${L(Ltot)}\\ \\text{N}$$`,
            `$$k = \\frac{\\Gamma}{4\\pi V_\\infty R} = \\frac{${G}}{4\\pi \\times ${V} \\times ${R}} = ${L(k)}$$ ${k < 1 ? 'The stagnation points stay on the surface.' : 'With $k &gt; 1$ the stagnation point leaves the surface and stands off in the flow.'}`] };
      }
    },
  ]);
})();
