/* Exercises for lesson 20: secondary flows */
(() => {
  const { rnd, pick, f, tex: L, deg, rad } = EX;

  EX.register('secondary', [
    {
      title: 'Streamwise vorticity from turning',
      versions: ['Squire–Winter estimate', 'Passage-vortex circulation', 'Turning one way, then back'],
      gen(v) {
        if (v === 0) {
          const U = rnd(10, 60, 1), d = rnd(5, 40, 1), e = rnd(10, 40, 1), wn = U / (d / 1000), ws = 2 * rad(e) * wn;
          return {
            text: `<p>A duct flow with core velocity $U = ${U}$ m/s has a boundary layer of thickness $\\delta = ${d}$ mm on its endwall; take the velocity to rise linearly across it.
              The duct then turns the flow through $\\varepsilon = ${e}^\\circ$.</p><p>Find the normal vorticity in the boundary layer and the streamwise vorticity after the bend (magnitudes).</p>`,
            answers: [{ label: 'ω<sub>n</sub>', unit: '1/s', value: wn, tol: { rel: 0.01 } }, { label: 'ω<sub>s</sub>', unit: '1/s', value: ws, tol: { rel: 0.01 } }],
            steps: [`Linear profile: $$\\omega_n = \\frac{du}{dz} = \\frac{U}{\\delta} = \\frac{${U}}{${L(d / 1000)}} = ${L(wn)}\\ \\text{s}^{-1}$$`,
              `Squire–Winter, with $\\varepsilon$ in radians ($${e}^\\circ = ${L(rad(e))}$ rad): $$|\\omega_s| = 2\\varepsilon\\,\\omega_n = 2 \\times ${L(rad(e))} \\times ${L(wn)} = ${L(ws)}\\ \\text{s}^{-1}$$`] };
        }
        if (v === 1) {
          const U = rnd(10, 80, 1), Wd = rnd(0.05, 0.5, 0.01), e = rnd(20, 90, 5), G = 2 * rad(e) * U * Wd;
          return {
            text: `<p>A rectangular bend of width $W = ${Wd}$ m turns a flow with core velocity $U = ${U}$ m/s through $\\varepsilon = ${e}^\\circ$. Both endwalls carry a boundary layer.</p>
              <p>Using the small-turning result, find the circulation of each passage vortex. Does it depend on the boundary-layer thickness?</p>`,
            answers: [{ label: '|Γ|', unit: 'm²/s', value: G, tol: { rel: 0.01 } }],
            steps: [`Each vortex holds the streamwise vorticity of one half of the section: $$\\Gamma = \\iint\\omega_s\\,dA = -2\\varepsilon W\\int_0^{H/2}\\frac{du}{dz}dz = -2\\varepsilon W\\,(U - 0)$$`,
              `$$|\\Gamma| = 2\\varepsilon UW = 2 \\times ${L(rad(e))} \\times ${U} \\times ${Wd} = ${L(G)}\\ \\text{m}^2/\\text{s}$$ It depends only on the velocity jump across the layer, not on its thickness or shape: a thin layer gives more intense but more concentrated vorticity.`] };
        }
        let e1, e2; do { e1 = rnd(20, 40, 1); e2 = rnd(10, 40, 1); } while (Math.abs(e1 - e2) < 4);
        const U = rnd(10, 40, 1), d = rnd(10, 40, 1), wn = U / (d / 1000), ws = 2 * rad(e1 - e2) * wn;
        return {
          text: `<p>An S-shaped duct first turns the flow through $${e1}^\\circ$ one way and then $${e2}^\\circ$ back. The inlet endwall boundary layer has a linear profile with $U = ${U}$ m/s and $\\delta = ${d}$ mm.</p>
            <p>To first order in the turning angles (Squire–Winter), find the streamwise vorticity at the exit, with its sign relative to that after the first bend alone.</p>`,
          answers: [{ label: 'ω<sub>s</sub> exit', unit: '1/s', value: -ws, tol: { rel: 0.015 } }],
          steps: [`$$\\omega_n = \\frac{U}{\\delta} = ${L(wn)}\\ \\text{s}^{-1}$$ The result is linear in the turning angle, so the contributions add with their signs (taking the first bend's result as $\\omega_s = -2\\varepsilon_1\\omega_n$):`,
            `$$\\omega_s = -2(\\varepsilon_1 - \\varepsilon_2)\\,\\omega_n = -2 \\times ${L(rad(e1 - e2))} \\times ${L(wn)} = ${L(-ws)}\\ \\text{s}^{-1}$$
              ${e1 === e2 ? 'Equal and opposite bends cancel to this order.' : e1 > e2 ? 'The first bend dominates, so the sign is the same as after the first bend.' : 'The second bend dominates: the passage vortices reverse their sense.'}`] };
      }
    },
    {
      title: 'Curvature and pressure',
      versions: ['Pressure across a bend', 'Radius of the slow fluid', 'Dean number of a pipe bend'],
      gen(v) {
        if (v === 0) {
          const U = rnd(10, 60, 1), R = rnd(0.2, 2, 0.05), Wd = rnd(0.05, 0.3, 0.01), rho = pick([1.2, 998]), g = rho * U * U / R;
          return {
            text: `<p>${rho > 100 ? 'Water' : 'Air'} ($\\rho = ${rho}$ kg/m³) flows at $U = ${U}$ m/s round a bend with centreline radius $R = ${R}$ m and width $W = ${Wd}$ m.</p>
              <p>Estimate the radial pressure gradient and the pressure difference between the outer and inner walls.</p>`,
            answers: [{ label: '∂p/∂r', unit: 'kPa/m', value: g / 1000, tol: { rel: 0.01 } }, { label: 'Δp', unit: 'Pa', value: g * Wd, tol: { rel: 0.01 } }],
            steps: [`$$\\frac{\\partial p}{\\partial r} = \\frac{\\rho U^2}{R} = \\frac{${rho} \\times ${U}^2}{${R}} = ${L(g)}\\ \\text{Pa/m}$$`,
              `For a bend that is narrow compared with its radius: $$\\Delta p \\approx \\frac{\\rho U^2}{R}W = ${L(g)} \\times ${Wd} = ${L(g * Wd)}\\ \\text{Pa}$$ The same gradient acts on the slow fluid near the endwalls, which is why it is swept inwards.`] };
        }
        if (v === 1) {
          const R = rnd(0.2, 2, 0.05), r = rnd(0.2, 0.9, 0.05), Rb = R * r * r;
          return {
            text: `<p>In a bend of radius $R = ${R}$ m, a fluid particle inside the endwall boundary layer moves at $u = ${r}U$, where $U$ is the core speed. The pressure across the thin layer equals that of the core.</p>
              <p>Find the radius of curvature of its path, and say towards which wall it drifts.</p>`,
            answers: [{ label: 'R<sub>BL</sub>', unit: 'm', value: Rb, tol: { rel: 0.01 } }],
            steps: [`The core sets $\\dfrac{\\partial p}{\\partial n} = \\dfrac{\\rho U^2}{R}$. For the slow particle the same gradient must give $\\dfrac{\\rho u^2}{R_{BL}}$:
                $$R_{BL} = R\\left(\\frac{u}{U}\\right)^2 = ${R} \\times ${r}^2 = ${L(Rb)}\\ \\text{m}$$`,
              `Its path is tighter than the core's, so it drifts towards the <b>inner</b> wall of the bend (overturning).`] };
        }
        const D = rnd(0.01, 0.1, 0.005), Rc = D * rnd(2, 10, 0.5), ub = rnd(0.05, 1, 0.05), nu = 1e-6, Re = ub * D / nu, De = Re * Math.sqrt(D / (2 * Rc));
        return {
          text: `<p>Water ($\\nu = 1.0 \\times 10^{-6}$ m²/s) flows at a mean velocity of ${ub} m/s through a pipe of diameter ${D} m that bends with a radius of curvature $R_c = ${f(Rc)}$ m.</p>
            <p>Find the Reynolds number and the Dean number $De = Re\\sqrt{D/(2R_c)}$, which measures the strength of the secondary flow in curved pipes.</p>`,
          answers: [{ label: 'Re', unit: '', value: Re, tol: { rel: 0.01 } }, { label: 'De', unit: '', value: De, tol: { rel: 0.01 } }],
          steps: [`$$Re = \\frac{\\bar uD}{\\nu} = \\frac{${ub} \\times ${D}}{1.0 \\times 10^{-6}} = ${L(Re)}$$`,
            `$$De = Re\\sqrt{\\frac{D}{2R_c}} = ${L(Re)}\\sqrt{\\frac{${D}}{2 \\times ${L(Rc)}}} = ${L(De)}$$ It compares the centrifugal forces driving the secondary flow with the viscous forces resisting it.`] };
      }
    },
    {
      title: 'Horseshoe vortex',
      versions: ['Stagnation pressure in the layer', 'Downward pressure gradient', 'Overturning angle'],
      gen(v) {
        if (v === 0) {
          const U = rnd(10, 60, 1), d = rnd(10, 50, 1), y = rnd(1, d * 0.7, 1), rho = 1.2, u = U * Math.pow(y / d, 1 / 7), dp0 = rho * (U * U - u * u) / 2;
          return {
            text: `<p>A turbulent boundary layer ($u/U = (y/\\delta)^{1/7}$, $\\delta = ${d}$ mm, $U = ${U}$ m/s, air with $\\rho = 1.2$ kg/m³) approaches a vertical strut.</p>
              <p>Find the velocity at $y = ${y}$ mm, and how much lower the stagnation pressure there is than in the free stream (same static pressure).</p>`,
            answers: [{ label: 'u', unit: 'm/s', value: u, tol: { rel: 0.01 } }, { label: 'p<sub>0,∞</sub> − p<sub>0</sub>', unit: 'Pa', value: dp0, tol: { rel: 0.01 } }],
            steps: [`$$u = U\\left(\\frac{y}{\\delta}\\right)^{1/7} = ${U}\\left(\\frac{${y}}{${d}}\\right)^{1/7} = ${L(u)}\\ \\text{m/s}$$`,
              `The static pressure is uniform across the layer, so $$p_{0,\\infty} - p_0 = \\frac{\\rho}{2}(U^2 - u^2) = 0.6 \\times (${U}^2 - ${L(u)}^2) = ${L(dp0)}\\ \\text{Pa}$$
                On the strut's leading edge each layer stagnates at its own $p_0$: the pressure is lower near the wall, pushing fluid downwards and rolling the layer into a horseshoe vortex.`] };
        }
        if (v === 1) {
          const U = rnd(10, 60, 1), d = rnd(10, 50, 1), y = rnd(2, d * 0.6, 1), rho = 1.2, u = U * Math.pow(y / d, 1 / 7), dudy = u / (7 * y / 1000), g = rho * u * dudy;
          return {
            text: `<p>Same situation: a $1/7$-power boundary layer ($\\delta = ${d}$ mm, $U = ${U}$ m/s, $\\rho = 1.2$ kg/m³) stagnates on the leading edge of a strut.</p>
              <p>Find the vertical gradient of the stagnation pressure on the leading edge at $y = ${y}$ mm.</p>`,
            answers: [{ label: 'dp<sub>0</sub>/dy', unit: 'kPa/m', value: g / 1000, tol: { rel: 0.015 } }],
            steps: [`On the leading edge $p = p_0(y) = p + \\tfrac{1}{2}\\rho u^2$, so $$\\frac{dp_0}{dy} = \\rho u\\frac{du}{dy}, \\qquad \\frac{du}{dy} = \\frac{u}{7y}$$`,
              `$$u = ${L(u)}\\ \\text{m/s}, \\quad \\frac{du}{dy} = \\frac{${L(u)}}{7 \\times ${L(y / 1000)}} = ${L(dudy)}\\ \\text{s}^{-1}, \\quad \\frac{dp_0}{dy} = 1.2 \\times ${L(u)} \\times ${L(dudy)} = ${L(g)}\\ \\text{Pa/m}$$
                The pressure rises upwards along the edge, so near the wall the fluid is driven down towards the floor.`] };
        }
        const U = rnd(10, 60, 1), e = rnd(20, 60, 5), r = rnd(0.3, 0.8, 0.05), R = rnd(0.3, 1.5, 0.05), arcC = R * rad(e), Rb = R * r * r, ang = arcC / Rb, over = deg(ang) - e;
        return {
          text: `<p>A bend of centreline radius $R = ${R}$ m turns the core flow through $${e}^\\circ$. A particle in the endwall layer moves at $u = ${r}U$ and travels the same distance along the bend as the core.</p>
            <p>Using $R_{BL} = R(u/U)^2$, estimate the angle through which the slow particle turns and its overturning relative to the core.</p>`,
          answers: [{ label: 'turning', unit: '°', value: deg(ang), tol: { rel: 0.01 } }, { label: 'overturning', unit: '°', value: over, tol: { rel: 0.015 } }],
          steps: [`$$s = R\\,\\varepsilon = ${R} \\times ${L(rad(e))} = ${L(arcC)}\\ \\text{m}, \\qquad R_{BL} = R\\left(\\frac{u}{U}\\right)^2 = ${L(Rb)}\\ \\text{m}$$`,
            `$$\\theta_{BL} = \\frac{s}{R_{BL}} = \\frac{\\varepsilon}{(u/U)^2} = ${L(ang)}\\ \\text{rad} = ${L(deg(ang))}^\\circ, \\qquad \\Delta\\theta = ${L(deg(ang))}^\\circ - ${e}^\\circ = ${L(over)}^\\circ$$
              A crude upper bound: in reality the slow fluid is also dragged by the core and stopped by the wall, but the trend (slower fluid, more turning) is right.`] };
      }
    }
  ]);
})();
