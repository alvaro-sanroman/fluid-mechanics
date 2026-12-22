/* Exercises for lesson 21: flow in rotating passages */
(() => {
  const { rnd, pick, f, tex: L, deg, rad } = EX;
  const cp = 1005;

  EX.register('rotating', [
    {
      title: 'Euler\u2019s equation and velocity triangles',
      versions: ['Axial compressor rotor', 'Centrifugal impeller with slip', 'Degree of reaction'],
      gen(v) {
        if (v === 0) {
          const U = rnd(200, 400, 10), cx = rnd(120, 220, 5), b2 = -rnd(15, 45, 1), T01 = rnd(280, 320, 1);
          const b1 = Math.atan(-U / cx), ct2 = U + cx * Math.tan(rad(b2)), dh = U * ct2, a2 = Math.atan(ct2 / cx);
          return {
            text: `<p>Air enters an axial compressor rotor with no swirl ($\\alpha_1 = 0$) at $c_x = ${cx}$ m/s, constant through the rotor. The blade speed is $U = ${U}$ m/s and the
              flow leaves the rotor at a relative angle $\\beta_2 = ${b2}^\\circ$ (angles from axial, positive in the direction of rotation). $T_{01} = ${T01}$ K, $c_p = 1005$ J/(kg K).</p>
              <p>Find the inlet relative angle, the work per unit mass, the stagnation temperature rise and the absolute exit angle.</p>`,
            answers: [{ label: 'β<sub>1</sub>', unit: '°', value: deg(b1), tol: { abs: 0.3 } }, { label: 'Δh<sub>0</sub>', unit: 'kJ/kg', value: dh / 1000, tol: { rel: 0.01 } },
              { label: 'ΔT<sub>0</sub>', unit: 'K', value: dh / cp, tol: { rel: 0.01 } }, { label: 'α<sub>2</sub>', unit: '°', value: deg(a2), tol: { abs: 0.3 } }],
            steps: [`Inlet: $c_{\\theta 1} = 0$, so $w_{\\theta 1} = c_{\\theta 1} - U = -U$: $$\\tan\\beta_1 = \\frac{w_{\\theta 1}}{c_x} = \\frac{-${U}}{${cx}} \\quad\\Rightarrow\\quad \\beta_1 = ${L(deg(b1))}^\\circ$$`,
              `Exit: $$w_{\\theta 2} = c_x\\tan\\beta_2 = ${cx}\\tan(${b2}^\\circ) = ${L(cx * Math.tan(rad(b2)))}\\ \\text{m/s}, \\qquad c_{\\theta 2} = U + w_{\\theta 2} = ${L(ct2)}\\ \\text{m/s}$$`,
              `Euler: $$\\Delta h_0 = U(c_{\\theta 2} - c_{\\theta 1}) = ${U} \\times ${L(ct2)} = ${L(dh)}\\ \\text{J/kg}, \\qquad \\Delta T_0 = \\frac{\\Delta h_0}{c_p} = ${L(dh / cp)}\\ \\text{K}$$`,
              `$$\\tan\\alpha_2 = \\frac{c_{\\theta 2}}{c_x} = \\frac{${L(ct2)}}{${cx}} \\quad\\Rightarrow\\quad \\alpha_2 = ${L(deg(a2))}^\\circ$$`] };
        }
        if (v === 1) {
          const rpm = rnd(20000, 60000, 1000), D2 = rnd(0.15, 0.4, 0.01), sig = rnd(0.85, 0.93, 0.01), eta = rnd(0.75, 0.85, 0.01), T01 = rnd(280, 300, 1);
          const U2 = Math.PI * D2 * rpm / 60, dh = sig * U2 * U2, Tr = 1 + dh / (cp * T01), pr = Math.pow(1 + eta * dh / (cp * T01), 3.5);
          return {
            text: `<p>A centrifugal compressor impeller of tip diameter ${D2} m spins at ${rpm} rpm. Air enters without swirl ($T_{01} = ${T01}$ K) and the blades are radial at the exit.
              Because of the relative eddy, the exit swirl is only a fraction $\\sigma = ${sig}$ (slip factor) of the tip speed. The isentropic efficiency is ${eta}.</p>
              <p>Find the tip speed, the work per unit mass, the stagnation temperature ratio and the stagnation pressure ratio.</p>`,
            answers: [{ label: 'U<sub>2</sub>', unit: 'm/s', value: U2, tol: { rel: 0.01 } }, { label: 'Δh<sub>0</sub>', unit: 'kJ/kg', value: dh / 1000, tol: { rel: 0.01 } },
              { label: 'T<sub>02</sub>/T<sub>01</sub>', unit: '', value: Tr, tol: { rel: 0.005 } }, { label: 'p<sub>02</sub>/p<sub>01</sub>', unit: '', value: pr, tol: { rel: 0.01 } }],
            steps: [`$$U_2 = \\frac{\\pi D_2N}{60} = \\frac{\\pi \\times ${D2} \\times ${rpm}}{60} = ${L(U2)}\\ \\text{m/s}$$`,
              `Euler with $c_{\\theta 1} = 0$ and $c_{\\theta 2} = \\sigma U_2$: $$\\Delta h_0 = U_2c_{\\theta 2} = \\sigma U_2^2 = ${sig} \\times ${L(U2)}^2 = ${L(dh)}\\ \\text{J/kg}$$`,
              `$$\\frac{T_{02}}{T_{01}} = 1 + \\frac{\\Delta h_0}{c_pT_{01}} = 1 + \\frac{${L(dh)}}{1005 \\times ${T01}} = ${L(Tr)}$$`,
              `With the isentropic efficiency $\\eta = \\dfrac{T_{02s} - T_{01}}{T_{02} - T_{01}}$: $$\\frac{p_{02}}{p_{01}} = \\left(1 + \\eta\\frac{\\Delta T_0}{T_{01}}\\right)^{\\frac{\\gamma}{\\gamma - 1}} = \\left(1 + ${eta} \\times ${L(dh / (cp * T01))}\\right)^{3.5} = ${L(pr)}$$`] };
        }
        const U = rnd(200, 350, 10), phi = rnd(0.4, 0.8, 0.05), a1 = rnd(0, 30, 1), b2 = -rnd(10, 40, 1), cx = phi * U;
        const ct1 = cx * Math.tan(rad(a1)), wt1 = ct1 - U, wt2 = cx * Math.tan(rad(b2)), ct2 = U + wt2, w1 = Math.hypot(cx, wt1), w2 = Math.hypot(cx, wt2), dh0 = U * (ct2 - ct1), dh = (w1 * w1 - w2 * w2) / 2;
        return {
          text: `<p>An axial compressor stage has blade speed $U = ${U}$ m/s and flow coefficient $\\phi = c_x/U = ${phi}$ (constant $c_x$). The flow enters the rotor with $\\alpha_1 = ${a1}^\\circ$ and leaves it with $\\beta_2 = ${b2}^\\circ$.
            The stator returns the flow to $\\alpha_3 = \\alpha_1$.</p><p>Find the relative velocities at rotor inlet and exit, the static enthalpy rise in the rotor (from rothalpy), the stage work and the degree of reaction.</p>`,
          answers: [{ label: 'w<sub>1</sub>', unit: 'm/s', value: w1, tol: { rel: 0.01 } }, { label: 'w<sub>2</sub>', unit: 'm/s', value: w2, tol: { rel: 0.01 } },
            { label: 'Δh<sub>rotor</sub>', unit: 'kJ/kg', value: dh / 1000, tol: { rel: 0.015 } }, { label: 'R', unit: '', value: dh / dh0, tol: { rel: 0.015 } }],
          steps: [`$$c_x = \\phi U = ${L(cx)}, \\quad c_{\\theta 1} = c_x\\tan\\alpha_1 = ${L(ct1)}, \\quad w_{\\theta 1} = c_{\\theta 1} - U = ${L(wt1)}\\ \\text{m/s}$$
              $$w_1 = \\sqrt{c_x^2 + w_{\\theta 1}^2} = ${L(w1)}\\ \\text{m/s}$$`,
            `$$w_{\\theta 2} = c_x\\tan\\beta_2 = ${L(wt2)}\\ \\text{m/s}, \\qquad w_2 = \\sqrt{c_x^2 + w_{\\theta 2}^2} = ${L(w2)}\\ \\text{m/s}$$`,
            `Rothalpy $h + w^2/2 - U^2/2$ is constant through the rotor and $U$ is the same: $$h_2 - h_1 = \\frac{w_1^2 - w_2^2}{2} = ${L(dh)}\\ \\text{J/kg}$$`,
            `$$\\Delta h_0 = U(c_{\\theta 2} - c_{\\theta 1}) = ${U} \\times (${L(ct2)} - ${L(ct1)}) = ${L(dh0)}\\ \\text{J/kg}, \\qquad R = \\frac{h_2 - h_1}{\\Delta h_0} = ${L(dh / dh0)}$$
              (With $\\alpha_3 = \\alpha_1$, the stage static enthalpy rise equals $\\Delta h_0$.)`] };
      }
    },
    {
      title: 'Rothalpy and centrifugal effects',
      versions: ['Static rise in an impeller', 'Rotating radial tube', 'Rothalpy along a passage'],
      gen(v) {
        if (v === 0) {
          const rpm = rnd(3000, 12000, 500), r1 = rnd(0.03, 0.08, 0.005), r2 = rnd(0.12, 0.25, 0.01), w1 = rnd(20, 60, 1), w2 = rnd(10, w1 * 0.8, 1), rho = 998;
          const Om = rpm * 2 * Math.PI / 60, U1 = Om * r1, U2 = Om * r2, cen = (U2 * U2 - U1 * U1) / 2, dif = (w1 * w1 - w2 * w2) / 2;
          return {
            text: `<p>Water ($\\rho = 998$ kg/m³) flows through a pump impeller turning at ${rpm} rpm, from radius $r_1 = ${r1}$ m to $r_2 = ${r2}$ m. The relative velocity falls from $w_1 = ${w1}$ m/s to $w_2 = ${w2}$ m/s.</p>
              <p>Assuming constant rothalpy (no losses), find the part of the static pressure rise due to the centrifugal effect, the part due to the relative diffusion, and the total static pressure rise.</p>`,
            answers: [{ label: 'Δp centrifugal', unit: 'kPa', value: rho * cen / 1000, tol: { rel: 0.01 } }, { label: 'Δp diffusion', unit: 'kPa', value: rho * dif / 1000, tol: { rel: 0.01 } }, { label: 'Δp total', unit: 'kPa', value: rho * (cen + dif) / 1000, tol: { rel: 0.01 } }],
            steps: [`$$\\Omega = \\frac{2\\pi \\times ${rpm}}{60} = ${L(Om)}\\ \\text{rad/s}, \\qquad U_1 = \\Omega r_1 = ${L(U1)}, \\quad U_2 = \\Omega r_2 = ${L(U2)}\\ \\text{m/s}$$`,
              `Constant rothalpy for an incompressible fluid, $p/\\rho + w^2/2 - U^2/2 = \\text{const}$: $$\\frac{p_2 - p_1}{\\rho} = \\frac{U_2^2 - U_1^2}{2} + \\frac{w_1^2 - w_2^2}{2}$$`,
              `$$\\Delta p_{cen} = \\rho\\frac{U_2^2 - U_1^2}{2} = ${L(rho * cen)}\\ \\text{Pa}, \\qquad \\Delta p_{dif} = \\rho\\frac{w_1^2 - w_2^2}{2} = ${L(rho * dif)}\\ \\text{Pa}$$
                $$\\Delta p = ${L(rho * (cen + dif))}\\ \\text{Pa}$$ The centrifugal part needs no diffusion at all, which is why radial machines reach high pressure ratios per stage.`] };
        }
        if (v === 1) {
          const rpm = rnd(500, 3000, 100), r1 = rnd(0, 0.1, 0.01), r2 = rnd(0.3, 1, 0.05), rho = 998, Om = rpm * 2 * Math.PI / 60;
          return {
            text: `<p>A closed radial tube full of water spins about a vertical axis at ${rpm} rpm. The water is at rest relative to the tube.</p>
              <p>Find the pressure difference between the outer end ($r_2 = ${r2}$ m) and the inner end ($r_1 = ${r1}$ m), and the radial pressure gradient at the outer end.</p>`,
            answers: [{ label: 'p<sub>2</sub> − p<sub>1</sub>', unit: 'kPa', value: rho * Om * Om * (r2 * r2 - r1 * r1) / 2 / 1000, tol: { rel: 0.01 } }, { label: 'dp/dr at r₂', unit: 'kPa/m', value: rho * Om * Om * r2 / 1000, tol: { rel: 0.01 } }],
            steps: [`With $W = 0$, only the centrifugal term remains: $$\\frac{1}{\\rho}\\frac{dp}{dr} = \\Omega^2r \\quad\\Rightarrow\\quad p_2 - p_1 = \\frac{\\rho\\Omega^2}{2}(r_2^2 - r_1^2)$$`,
              `$$\\Omega = ${L(Om)}\\ \\text{rad/s}, \\qquad p_2 - p_1 = \\frac{998 \\times ${L(Om)}^2}{2}(${r2}^2 - ${r1}^2) = ${L(rho * Om * Om * (r2 * r2 - r1 * r1) / 2)}\\ \\text{Pa}$$`,
              `$$\\frac{dp}{dr}\\bigg|_{r_2} = \\rho\\Omega^2r_2 = ${L(rho * Om * Om * r2)}\\ \\text{Pa/m}$$`] };
        }
        const T1 = rnd(280, 320, 1), U1 = rnd(150, 300, 10), U2 = U1 * rnd(1.5, 2.5, 0.1), w1 = rnd(100, 250, 5), w2 = rnd(80, w1, 5), ct1 = 0;
        const I = cp * T1 + w1 * w1 / 2 - U1 * U1 / 2, T2 = (I - w2 * w2 / 2 + U2 * U2 / 2) / cp;
        return {
          text: `<p>Air enters a centrifugal impeller without swirl at $T_1 = ${T1}$ K (static) with relative velocity $w_1 = ${w1}$ m/s, where the blade speed is $U_1 = ${f(U1)}$ m/s.
            At the exit $U_2 = ${f(U2)}$ m/s and $w_2 = ${w2}$ m/s. The flow is adiabatic and steady in the rotating frame ($c_p = 1005$ J/(kg K)).</p>
            <p>Find the rothalpy (per unit mass, taking $h = c_pT$) and the static temperature at the exit.</p>`,
          answers: [{ label: 'I', unit: 'kJ/kg', value: I / 1000, tol: { rel: 0.001 } }, { label: 'T<sub>2</sub>', unit: 'K', value: T2, tol: { rel: 0.003 } }],
          steps: [`$$I = c_pT_1 + \\frac{w_1^2}{2} - \\frac{U_1^2}{2} = 1005 \\times ${T1} + \\frac{${w1}^2}{2} - \\frac{${L(U1)}^2}{2} = ${L(I)}\\ \\text{J/kg}$$`,
            `$I$ is the same at the exit: $$T_2 = \\frac{1}{c_p}\\left(I - \\frac{w_2^2}{2} + \\frac{U_2^2}{2}\\right) = ${L(T2)}\\ \\text{K}$$ The static temperature rises mainly because of the $U^2/2$ term.`] };
      }
    },
    {
      title: 'Coriolis and the relative eddy',
      versions: ['Coriolis acceleration', 'Relative eddy in a passage', 'Blade loading'],
      gen(v) {
        if (v === 0) {
          const rpm = rnd(3000, 30000, 1000), W = rnd(20, 200, 5), Om = rpm * 2 * Math.PI / 60, a = 2 * Om * W;
          return {
            text: `<p>Fluid moves radially outwards at $W = ${W}$ m/s relative to a rotor spinning at ${rpm} rpm.</p>
              <p>Find the magnitude of the Coriolis acceleration and compare it with gravity (as a multiple of $g = 9.81$ m/s²). In which direction does it act?</p>`,
            answers: [{ label: '2ΩW', unit: 'm/s²', value: a, tol: { rel: 0.01 } }, { label: 'in g', unit: '', value: a / 9.81, tol: { rel: 0.01 } }],
            steps: [`$$\\Omega = \\frac{2\\pi \\times ${rpm}}{60} = ${L(Om)}\\ \\text{rad/s}, \\qquad |2\\boldsymbol\\Omega\\times\\mathbf{W}| = 2\\Omega W = ${L(a)}\\ \\text{m/s}^2 = ${L(a / 9.81)}\\,g$$`,
              `The apparent acceleration is $-2\\boldsymbol\\Omega\\times\\mathbf{W}$: for outward radial flow it points against the direction of rotation, pressing the fluid onto the pressure side of the blade behind it. Gravity is negligible in comparison.`] };
        }
        if (v === 1) {
          const rpm = rnd(1000, 6000, 100), b = rnd(0.01, 0.05, 0.005), Om = rpm * 2 * Math.PI / 60, Wm = rnd(Om * b * 0.6, Om * b * 3, 0.1);
          return {
            text: `<p>A long straight radial passage of width $b = ${b}$ m in a pump impeller turns at ${rpm} rpm; the mean relative through-flow velocity is $\\bar W = ${f(Wm)}$ m/s. The absolute flow is irrotational.</p>
              <p>Find the rotation number, the relative velocities on the suction and pressure sides, and the mean velocity below which the flow on the pressure side reverses.</p>`,
            answers: [{ label: 'Ro', unit: '', value: Om * b / Wm, tol: { rel: 0.01 } }, { label: 'W<sub>SS</sub>', unit: 'm/s', value: Wm + Om * b, tol: { rel: 0.01 } },
              { label: 'W<sub>PS</sub>', unit: 'm/s', value: Wm - Om * b, tol: { abs: 0.05 } }, { label: 'W̄<sub>min</sub>', unit: 'm/s', value: Om * b, tol: { rel: 0.01 } }],
            steps: [`$$\\Omega = ${L(Om)}\\ \\text{rad/s}, \\qquad Ro = \\frac{\\Omega b}{\\bar W} = \\frac{${L(Om)} \\times ${b}}{${L(Wm)}} = ${L(Om * b / Wm)}$$`,
              `Relative vorticity $-2\\Omega$ with $\\nabla^2\\psi = 2\\Omega$ across a long passage gives $W(y) = \\bar W + \\Omega(2y - b)$, $y = 0$ on the pressure side:
                $$W_{SS} = \\bar W + \\Omega b = ${L(Wm + Om * b)}\\ \\text{m/s}, \\qquad W_{PS} = \\bar W - \\Omega b = ${L(Wm - Om * b)}\\ \\text{m/s}$$`,
              `Reversal starts when $W_{PS} = 0$: $$\\bar W_{min} = \\Omega b = ${L(Om * b)}\\ \\text{m/s} \\quad (Ro = 1)$$`] };
        }
        const rpm = rnd(1000, 6000, 100), b = rnd(0.01, 0.05, 0.005), Om = rpm * 2 * Math.PI / 60, Wm = rnd(2, 15, 0.5), rho = 998, Lb = rnd(0.05, 0.2, 0.01), dp = 2 * rho * Om * Wm * b;
        return {
          text: `<p>Water ($\\rho = 998$ kg/m³) flows outwards at $\\bar W = ${Wm}$ m/s through a radial passage of width $b = ${b}$ m in an impeller turning at ${rpm} rpm.</p>
            <p>Using the long-passage relative eddy and constant rothalpy at a given radius, find the pressure difference between the pressure side and the suction side, and the force per unit blade height on a blade of radial length ${Lb} m.</p>`,
          answers: [{ label: 'p<sub>PS</sub> − p<sub>SS</sub>', unit: 'kPa', value: dp / 1000, tol: { rel: 0.01 } }, { label: 'F/h', unit: 'N/m', value: dp * Lb, tol: { rel: 0.01 } }],
          steps: [`At the same radius $U$ is the same, so constant rothalpy gives $p_{PS} - p_{SS} = \\dfrac{\\rho}{2}(W_{SS}^2 - W_{PS}^2)$, with $W = \\bar W \\pm \\Omega b$:
              $$p_{PS} - p_{SS} = \\frac{\\rho}{2}\\left[(\\bar W + \\Omega b)^2 - (\\bar W - \\Omega b)^2\\right] = 2\\rho\\Omega\\bar Wb$$`,
            `$$\\Omega = ${L(Om)}\\ \\text{rad/s}, \\qquad \\Delta p = 2 \\times 998 \\times ${L(Om)} \\times ${Wm} \\times ${b} = ${L(dp)}\\ \\text{Pa}$$
              This is exactly the Coriolis force on the fluid in the passage, $2\\rho\\Omega\\bar W$ per unit volume, taken over the width $b$.`,
            `$$\\frac{F}{h} = \\Delta p\\,L = ${L(dp)} \\times ${Lb} = ${L(dp * Lb)}\\ \\text{N/m}$$`] };
      }
    }
  ]);
})();
