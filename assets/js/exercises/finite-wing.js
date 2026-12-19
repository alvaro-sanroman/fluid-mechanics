/* Exercises for lesson 06: finite wings and lifting-line theory */
(() => {
  const { rnd, pick, f, tex: L, deg, rad } = EX;
  const G = 9.81;

  EX.register('finite-wing', [
    {
      title: 'Elliptic wing',
      versions: ['Given α', 'Given C<sub>L</sub>', 'An aircraft in cruise'],
      gen(v) {
        const AR = rnd(5, 12, 0.5), a0 = 2 * Math.PI;
        if (v === 0) {
          const al = rnd(2, 8, 0.5), a = rad(al), slope = a0 / (1 + a0 / (Math.PI * AR)), CL = slope * a, ai = CL / (Math.PI * AR), CDi = CL * CL / (Math.PI * AR);
          return {
            text: `<p>An untwisted elliptic wing of aspect ratio $AR = ${AR}$ uses symmetric thin airfoils ($a_0 = 2\\pi$ per rad). It flies at $\\alpha = ${al}^\\circ$.</p>
              <p>Find the lift coefficient, the induced angle and the induced drag coefficient.</p>`,
            answers: [{ label: 'C<sub>L</sub>', unit: '', value: CL }, { label: 'α<sub>i</sub>', unit: '°', value: deg(ai), tol: { abs: 0.02 } }, { label: 'C<sub>D,i</sub>', unit: '', value: CDi, tol: { rel: 0.015 } }],
            steps: [`For the elliptic wing $\\tau = 0$: $$a = \\frac{a_0}{1 + a_0/(\\pi AR)} = \\frac{2\\pi}{1 + 2/${AR}} = ${L(slope)}\\ \\text{per rad}$$`,
              `$$C_L = a\\,\\alpha = ${L(slope)} \\times ${L(a)} = ${L(CL)}$$`,
              `$$\\alpha_i = \\frac{C_L}{\\pi AR} = \\frac{${L(CL)}}{\\pi \\times ${AR}} = ${L(ai)}\\ \\text{rad} = ${L(deg(ai))}^\\circ$$ (check: $\\alpha - \\alpha_i = ${L(deg(a - ai))}^\\circ$ and $2\\pi(\\alpha - \\alpha_i) = C_L$)`,
              `$$C_{D,i} = \\frac{C_L^2}{\\pi AR} = \\frac{${L(CL)}^2}{\\pi \\times ${AR}} = ${L(CDi)}$$`] };
        }
        if (v === 1) {
          const CL = rnd(0.3, 1.2, 0.05), ai = CL / (Math.PI * AR), CDi = CL * CL / (Math.PI * AR), al = CL / a0 + ai;
          return {
            text: `<p>An untwisted elliptic wing of aspect ratio $AR = ${AR}$ (symmetric thin airfoils, $a_0 = 2\\pi$) flies at $C_L = ${CL}$.</p>
              <p>Find the induced drag coefficient, the induced angle and the angle of attack.</p>`,
            answers: [{ label: 'C<sub>D,i</sub>', unit: '', value: CDi, tol: { rel: 0.015 } }, { label: 'α<sub>i</sub>', unit: '°', value: deg(ai), tol: { abs: 0.02 } }, { label: 'α', unit: '°', value: deg(al), tol: { abs: 0.03 } }],
            steps: [`$$C_{D,i} = \\frac{C_L^2}{\\pi AR} = \\frac{${CL}^2}{\\pi \\times ${AR}} = ${L(CDi)}$$`,
              `$$\\alpha_i = \\frac{C_L}{\\pi AR} = ${L(ai)}\\ \\text{rad} = ${L(deg(ai))}^\\circ$$`,
              `Each section works at $\\alpha_{eff} = \\alpha - \\alpha_i$ with $C_L = 2\\pi\\alpha_{eff}$: $$\\alpha = \\frac{C_L}{2\\pi} + \\alpha_i = ${L(CL / a0)} + ${L(ai)} = ${L(al)}\\ \\text{rad} = ${L(deg(al))}^\\circ$$`] };
        }
        const m = rnd(800, 6000, 50), b = rnd(10, 25, 0.5), Vk = rnd(150, 400, 10), V = Vk / 3.6, rho = pick([1.225, 1.112, 1.007, 0.909]);
        const S = b * b / AR, Lf = m * G, q = 0.5 * rho * V * V, CL = Lf / (q * S), CDi = CL * CL / (Math.PI * AR), Di = q * S * CDi;
        return {
          text: `<p>An aircraft of mass ${m} kg cruises at ${Vk} km/h in air of density $\\rho = ${rho}$ kg/m³. Its wing has a span of ${b} m and $AR = ${AR}$; assume elliptic loading.</p>
            <p>Find the lift coefficient and the induced drag in newtons.</p>`,
          answers: [{ label: 'C<sub>L</sub>', unit: '', value: CL }, { label: 'D<sub>i</sub>', unit: 'N', value: Di }],
          steps: [`Wing area and dynamic pressure, with $V = ${Vk}/3.6 = ${L(V)}$ m/s: $$S = \\frac{b^2}{AR} = \\frac{${b}^2}{${AR}} = ${L(S)}\\ \\text{m}^2, \\qquad q = \\tfrac12\\rho V^2 = ${L(q)}\\ \\text{Pa}$$`,
            `In level flight $L = mg = ${L(Lf)}$ N: $$C_L = \\frac{mg}{qS} = \\frac{${L(Lf)}}{${L(q)} \\times ${L(S)}} = ${L(CL)}$$`,
            `$$C_{D,i} = \\frac{C_L^2}{\\pi AR} = ${L(CDi)}, \\qquad D_i = q S C_{D,i} = ${L(Di)}\\ \\text{N}$$
            Equivalently $D_i = \\dfrac{L^2}{\\pi q b^2}$: it does not depend on the chord, only on the span.`] };
      }
    },
    {
      title: 'Real wing: efficiency and lift slope',
      versions: ['Induced drag with δ', 'Lift slope', 'Changing the aspect ratio'],
      gen(v) {
        const AR = rnd(5, 12, 0.5);
        if (v === 0) {
          const CL = rnd(0.3, 1.2, 0.05), delta = rnd(0.01, 0.08, 0.005), e = 1 / (1 + delta), CDi = CL * CL / (Math.PI * AR) * (1 + delta);
          return {
            text: `<p>Lifting-line theory gives an induced drag factor $\\delta = ${delta}$ for a straight tapered wing of $AR = ${AR}$ at $C_L = ${CL}$.</p>
              <p>Find the span efficiency factor and the induced drag coefficient. How much larger is it than for an elliptic wing?</p>`,
            answers: [{ label: 'e', unit: '', value: e, tol: { abs: 0.002 } }, { label: 'C<sub>D,i</sub>', unit: '', value: CDi, tol: { rel: 0.015 } }, { label: 'Increase', unit: '%', value: delta * 100, tol: { abs: 0.05 } }],
            steps: [`$$e = \\frac{1}{1 + \\delta} = \\frac{1}{1 + ${delta}} = ${L(e)}$$`,
              `$$C_{D,i} = \\frac{C_L^2}{\\pi AR}(1 + \\delta) = \\frac{${CL}^2}{\\pi \\times ${AR}}(1 + ${delta}) = ${L(CDi)}$$`,
              `Compared with the elliptic wing ($\\delta = 0$) at the same $C_L$ and $AR$, the induced drag is larger by a factor $1 + \\delta$: $${L(delta * 100)}$$ %.`] };
        }
        if (v === 1) {
          const a0d = rnd(0.1, 0.11, 0.001), a0 = a0d * 180 / Math.PI, tau = rnd(0, 0.2, 0.01), a = a0 / (1 + a0 / (Math.PI * AR) * (1 + tau));
          return {
            text: `<p>A wing of $AR = ${AR}$ uses an airfoil with lift slope $a_0 = ${a0d}$ per degree. Its lift-slope factor is $\\tau = ${tau}$.</p>
              <p>Find the lift slope of the wing, per radian and per degree.</p>`,
            answers: [{ label: 'a', unit: '/rad', value: a, tol: { rel: 0.01 } }, { label: 'a', unit: '/deg', value: a * Math.PI / 180, tol: { abs: 0.0005 } }],
            steps: [`The formula needs radians: $$a_0 = ${a0d} \\times \\frac{180}{\\pi} = ${L(a0)}\\ \\text{per rad}$$`,
              `$$a = \\frac{a_0}{1 + \\dfrac{a_0}{\\pi AR}(1 + \\tau)} = \\frac{${L(a0)}}{1 + \\dfrac{${L(a0)}}{\\pi \\times ${AR}}(1 + ${tau})} = ${L(a)}\\ \\text{per rad} = ${L(a * Math.PI / 180)}\\ \\text{per deg}$$`] };
        }
        const AR2 = +(AR * rnd(1.3, 2, 0.1)).toFixed(1), CL = rnd(0.4, 1, 0.05), e = rnd(0.85, 0.98, 0.01);
        const c1 = CL * CL / (Math.PI * e * AR), c2 = CL * CL / (Math.PI * e * AR2);
        return {
          text: `<p>A wing with span efficiency $e = ${e}$ flies at $C_L = ${CL}$. Its aspect ratio is increased from ${AR} to ${AR2} (same $e$, same $C_L$).</p>
            <p>Find the induced drag coefficient before and after, and the reduction in percent.</p>`,
          answers: [{ label: 'C<sub>D,i</sub> before', unit: '', value: c1, tol: { rel: 0.015 } }, { label: 'C<sub>D,i</sub> after', unit: '', value: c2, tol: { rel: 0.015 } }, { label: 'Reduction', unit: '%', value: (1 - c2 / c1) * 100, tol: { abs: 0.2 } }],
          steps: [`$$C_{D,i} = \\frac{C_L^2}{\\pi e AR}: \\qquad \\frac{${CL}^2}{\\pi \\times ${e} \\times ${AR}} = ${L(c1)}, \\qquad \\frac{${CL}^2}{\\pi \\times ${e} \\times ${AR2}} = ${L(c2)}$$`,
            `At the same $C_L$ the induced drag scales as $1/AR$: $$1 - \\frac{${AR}}{${AR2}} = ${L((1 - c2 / c1) * 100)}\\ \\%$$`] };
      }
    },
    {
      title: 'Vortices and downwash',
      versions: ['Horseshoe vortex', 'Elliptic circulation', 'Wing tip vortex'],
      gen(v) {
        if (v === 0) {
          const Gm = rnd(5, 60, 1), b = rnd(5, 30, 1), w = Gm / (Math.PI * b);
          return {
            text: `<p>A wing is modelled by a single horseshoe vortex of strength $\\Gamma = ${Gm}$ m²/s and span $b = ${b}$ m.</p><p>Find the downwash at the middle of the bound vortex.</p>`,
            answers: [{ label: 'w', unit: 'm/s', value: w }],
            steps: [`The bound vortex induces nothing on itself. Each trailing vortex is semi-infinite, starts at the bound vortex, and is at a distance $h = b/2$ from the midpoint. By Biot–Savart, each induces $$\\frac{\\Gamma}{4\\pi h} = \\frac{\\Gamma}{2\\pi b}$$ downwards.`,
              `Both add up: $$w = 2 \\times \\frac{\\Gamma}{2\\pi b} = \\frac{\\Gamma}{\\pi b} = \\frac{${Gm}}{\\pi \\times ${b}} = ${L(w)}\\ \\text{m/s}$$`] };
        }
        if (v === 1) {
          const m = rnd(800, 6000, 50), b = rnd(10, 25, 0.5), V = rnd(40, 110, 5), rho = 1.225, Lf = m * G;
          const G0 = 4 * Lf / (rho * V * Math.PI * b), w = G0 / (2 * b);
          return {
            text: `<p>An aircraft of mass ${m} kg flies level at $V_\\infty = ${V}$ m/s at sea level ($\\rho = ${rho}$ kg/m³). Its wing has span $b = ${b}$ m and elliptic loading.</p>
              <p>Find the circulation at the root, $\\Gamma_0$, and the downwash at the wing.</p>`,
            answers: [{ label: 'Γ<sub>0</sub>', unit: 'm²/s', value: G0 }, { label: 'w', unit: 'm/s', value: w }],
            steps: [`Integrating $\\rho V_\\infty \\Gamma(y)$ over the span with $\\Gamma = \\Gamma_0\\sqrt{1-(2y/b)^2}$: $$L = \\rho_\\infty V_\\infty \\Gamma_0 \\frac{\\pi b}{4}$$`,
              `With $L = mg = ${L(Lf)}$ N: $$\\Gamma_0 = \\frac{4L}{\\rho V_\\infty \\pi b} = \\frac{4 \\times ${L(Lf)}}{${rho} \\times ${V} \\times \\pi \\times ${b}} = ${L(G0)}\\ \\text{m}^2/\\text{s}$$`,
              `The elliptic loading gives constant downwash: $$w = \\frac{\\Gamma_0}{2b} = \\frac{${L(G0)}}{2 \\times ${b}} = ${L(w)}\\ \\text{m/s}$$`] };
        }
        const Gm = rnd(20, 200, 5), r = rnd(0.5, 5, 0.5), V = Gm / (2 * Math.PI * r), Vfar = Gm / (4 * Math.PI * r);
        return {
          text: `<p>A wing tip vortex of strength $\\Gamma = ${Gm}$ m²/s trails behind an aircraft. Treat it as a straight vortex filament.</p>
            <p>Find the swirl speed at $r = ${r}$ m from its axis far behind the wing (infinite filament), and next to the wing tip, where the filament starts (semi-infinite).</p>`,
          answers: [{ label: 'V far behind', unit: 'm/s', value: V }, { label: 'V at the tip', unit: 'm/s', value: Vfar }],
          steps: [`Far behind, the filament extends a long way both ways, like an infinite line vortex: $$V = \\frac{\\Gamma}{2\\pi r} = \\frac{${Gm}}{2\\pi \\times ${r}} = ${L(V)}\\ \\text{m/s}$$`,
            `At the start of a semi-infinite filament (Biot–Savart): $$V = \\frac{\\Gamma}{4\\pi r} = ${L(Vfar)}\\ \\text{m/s}$$ exactly half, because only one half of the line exists.`] };
      }
    },
  ]);
})();
