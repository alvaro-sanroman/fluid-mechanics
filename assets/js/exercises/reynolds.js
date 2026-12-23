/* Exercises for lesson 25: Reynolds number effects */
(() => {
  const { rnd, pick, f, tex: L } = EX;
  const cfl = R => 1.328 / Math.sqrt(R), cft = R => 0.455 / Math.pow(Math.log10(R), 2.58);
  const ATM = [{ h: 0, rho: 1.225, mu: 1.789e-5, a: 340.3 }, { h: 5, rho: 0.7364, mu: 1.628e-5, a: 320.5 }, { h: 10, rho: 0.4135, mu: 1.458e-5, a: 299.5 }, { h: 11, rho: 0.3639, mu: 1.422e-5, a: 295.1 }];

  EX.register('reynolds', [
    {
      title: 'Matching the Reynolds number',
      versions: ['Flight and model Reynolds numbers', 'Speed needed in the tunnel', 'Pressurised tunnel'],
      gen(v) {
        const A = pick(ATM.slice(1)), S0 = ATM[0], c = rnd(2, 6, 0.1), M = rnd(0.7, 0.85, 0.01), V = M * A.a, s = pick([8, 10, 12, 15, 20]);
        const Ref = A.rho * V * c / A.mu;
        if (v === 0) {
          const Vt = rnd(50, 100, 5), Rem = S0.rho * Vt * (c / s) / S0.mu;
          return {
            text: `<p>An airliner wing section of chord ${c} m flies at $M = ${M}$ at ${A.h} km ($\\rho = ${A.rho}$ kg/m³, $\\mu = ${f(A.mu)}$ Pa s, $a = ${A.a}$ m/s).
              A 1:${s} model is tested in a sea-level tunnel ($\\rho = 1.225$ kg/m³, $\\mu = 1.789 \\times 10^{-5}$ Pa s) at ${Vt} m/s.</p><p>Find both Reynolds numbers and their ratio.</p>`,
            answers: [{ label: 'Re flight', unit: '', value: Ref, tol: { rel: 0.01 } }, { label: 'Re model', unit: '', value: Rem, tol: { rel: 0.01 } }, { label: 'ratio', unit: '', value: Ref / Rem, tol: { rel: 0.01 } }],
            steps: [`$$V = Ma = ${M} \\times ${A.a} = ${L(V)}\\ \\text{m/s}, \\qquad Re_f = \\frac{\\rho Vc}{\\mu} = \\frac{${A.rho} \\times ${L(V)} \\times ${c}}{${L(A.mu)}} = ${L(Ref)}$$`,
              `$$Re_m = \\frac{1.225 \\times ${Vt} \\times ${L(c / s)}}{1.789 \\times 10^{-5}} = ${L(Rem)}, \\qquad \\frac{Re_f}{Re_m} = ${L(Ref / Rem)}$$`] };
        }
        if (v === 1) {
          const Vm = V * s * (A.rho / S0.rho) * (S0.mu / A.mu);
          return {
            text: `<p>Same aircraft: chord ${c} m, $M = ${M}$ at ${A.h} km ($\\rho = ${A.rho}$ kg/m³, $\\mu = ${f(A.mu)}$ Pa s, $a = ${A.a}$ m/s). A 1:${s} model goes in an atmospheric tunnel at sea-level conditions.</p>
              <p>Find the tunnel speed that would match the flight Reynolds number, and the Mach number that would mean in the tunnel ($a = 340.3$ m/s).</p>`,
            answers: [{ label: 'V<sub>tunnel</sub>', unit: 'm/s', value: Vm, tol: { rel: 0.01 } }, { label: 'M<sub>tunnel</sub>', unit: '', value: Vm / S0.a, tol: { rel: 0.01 } }],
            steps: [`$$Re_m = Re_f: \\quad \\frac{\\rho_tV_t(c/s)}{\\mu_t} = \\frac{\\rho_fV_fc}{\\mu_f} \\quad\\Rightarrow\\quad V_t = V_f\\,s\\,\\frac{\\rho_f}{\\rho_t}\\frac{\\mu_t}{\\mu_f}$$`,
              `$$V_t = ${L(V)} \\times ${s} \\times \\frac{${A.rho}}{1.225} \\times \\frac{1.789 \\times 10^{-5}}{${L(A.mu)}} = ${L(Vm)}\\ \\text{m/s}, \\qquad M_t = \\frac{${L(Vm)}}{340.3} = ${L(Vm / S0.a)}$$
                Supersonic in the tunnel for a subsonic aircraft: matching Re by speed alone is impossible, and the Mach number would be wrong anyway.`] };
        }
        const Vt = M * S0.a, pr = Ref / (S0.rho * Vt * (c / s) / S0.mu);
        return {
          text: `<p>Same aircraft (chord ${c} m, $M = ${M}$ at ${A.h} km: $\\rho = ${A.rho}$ kg/m³, $\\mu = ${f(A.mu)}$ Pa s, $a = ${A.a}$ m/s). A 1:${s} model is tested at the flight Mach number in a tunnel whose air is at sea-level
            temperature ($a = 340.3$ m/s, $\\mu = 1.789 \\times 10^{-5}$ Pa s) and whose pressure can be raised; the density grows in proportion to the pressure.</p>
            <p>Find the tunnel speed and the pressure (in atmospheres, from 1.225 kg/m³ at 1 atm) needed to match the flight Reynolds number.</p>`,
          answers: [{ label: 'V<sub>t</sub>', unit: 'm/s', value: Vt, tol: { rel: 0.01 } }, { label: 'p<sub>t</sub>', unit: 'atm', value: pr, tol: { rel: 0.015 } }],
          steps: [`Same Mach number: $V_t = Ma_t = ${M} \\times 340.3 = ${L(Vt)}$ m/s. $$Re_f = \\frac{${A.rho} \\times ${L(V)} \\times ${c}}{${L(A.mu)}} = ${L(Ref)}$$`,
            `At 1 atm the model would reach $Re = \\dfrac{1.225 \\times ${L(Vt)} \\times ${L(c / s)}}{1.789 \\times 10^{-5}} = ${L(Ref / pr)}$. Since $Re \\propto \\rho \\propto p$ at fixed temperature:
              $$p_t = \\frac{Re_f}{Re_{1\\,atm}} = ${L(pr)}\\ \\text{atm}$$`] };
      }
    },
    {
      title: 'Skin friction and profile drag',
      versions: ['Laminar or turbulent', 'With transition', 'Section profile drag'],
      gen(v) {
        if (v === 0) {
          const R = rnd(1, 50, 1) * 1e6;
          return {
            text: `<p>A flat plate has a length Reynolds number of $${f(R)}$.</p><p>Find the average skin-friction coefficient if the boundary layer were laminar over the whole plate, and if it were turbulent from the leading edge. How many times larger is the turbulent value?</p>`,
            answers: [{ label: 'C<sub>f,lam</sub>', unit: '', value: cfl(R), tol: { rel: 0.01 } }, { label: 'C<sub>f,turb</sub>', unit: '', value: cft(R), tol: { rel: 0.01 } }, { label: 'ratio', unit: '', value: cft(R) / cfl(R), tol: { rel: 0.01 } }],
            steps: [`$$C_{f,lam} = \\frac{1.328}{\\sqrt{Re}} = \\frac{1.328}{\\sqrt{${L(R)}}} = ${L(cfl(R))}$$`,
              `$$C_{f,turb} = \\frac{0.455}{(\\log_{10}Re)^{2.58}} = \\frac{0.455}{${L(Math.log10(R))}^{2.58}} = ${L(cft(R))}, \\qquad \\frac{C_{f,turb}}{C_{f,lam}} = ${L(cft(R) / cfl(R))}$$`] };
        }
        if (v === 1) {
          const R = rnd(4, 20, 0.5) * 1e6, Rt = pick([5e5, 1e6, 2e6]), xt = Rt / R, C = cft(R) - xt * (cft(Rt) - cfl(Rt));
          return {
            text: `<p>A model wing section has chord Reynolds number $Re_c = ${f(R)}$, and transition occurs at $Re_{x,tr} = ${f(Rt)}$.</p>
              <p>Find the transition position and the average skin-friction coefficient of one surface.</p>`,
            answers: [{ label: 'x<sub>tr</sub>/c', unit: '', value: xt, tol: { rel: 0.01 } }, { label: 'C<sub>f</sub>', unit: '', value: C, tol: { rel: 0.015 } }],
            steps: [`$$\\frac{x_{tr}}{c} = \\frac{Re_{x,tr}}{Re_c} = \\frac{${L(Rt)}}{${L(R)}} = ${L(xt)}$$`,
              `$$C_f = C_{f,turb}(Re_c) - \\frac{x_{tr}}{c}\\left[C_{f,turb}(Re_{x,tr}) - C_{f,lam}(Re_{x,tr})\\right]$$
                $$C_f = ${L(cft(R))} - ${L(xt)} \\times (${L(cft(Rt))} - ${L(cfl(Rt))}) = ${L(C)}$$`] };
        }
        const R = rnd(5, 40, 1) * 1e6, t = rnd(0.08, 0.18, 0.01), xt = pick([0, 0.05, 0.1, 0.3]), Rt = xt * R, C = xt > 0 ? cft(R) - xt * (cft(Rt) - cfl(Rt)) : cft(R), FF = 1 + 2 * t + 60 * t ** 4;
        return {
          text: `<p>A wing section with $t/c = ${t}$ operates at $Re_c = ${f(R)}$ with transition ${xt === 0 ? 'at the leading edge (fully turbulent)' : `at $x/c = ${xt}$ on both surfaces`}.</p>
            <p>Estimate the skin-friction coefficient of one surface, the form factor and the profile drag coefficient.</p>`,
          answers: [{ label: 'C<sub>f</sub>', unit: '', value: C, tol: { rel: 0.015 } }, { label: 'form factor', unit: '', value: FF, tol: { rel: 0.005 } }, { label: 'c<sub>d</sub>', unit: '', value: 2 * C * FF, tol: { rel: 0.015 } }],
          steps: [xt === 0 ? `$$C_f = \\frac{0.455}{(\\log_{10}${L(R)})^{2.58}} = ${L(C)}$$`
            : `$Re_{x,tr} = ${L(xt)} \\times ${L(R)} = ${L(Rt)}$: $$C_f = ${L(cft(R))} - ${xt}(${L(cft(Rt))} - ${L(cfl(Rt))}) = ${L(C)}$$`,
            `$$FF = 1 + 2\\frac{t}{c} + 60\\left(\\frac{t}{c}\\right)^4 = 1 + 2 \\times ${t} + 60 \\times ${t}^4 = ${L(FF)}$$`,
            `$$c_d \\approx 2C_f\\,FF = 2 \\times ${L(C)} \\times ${L(FF)} = ${L(2 * C * FF)}$$`] };
      }
    },
    {
      title: 'Boundary layers on model and aircraft',
      versions: ['Trailing-edge thickness', 'Where transition happens', 'Placing a trip strip'],
      gen(v) {
        if (v === 0) {
          const Rf = rnd(20, 60, 1) * 1e6, s = pick([10, 15, 20]), Rm = Rf / s / rnd(1, 3, 0.5), c = rnd(2, 5, 0.1);
          const df = 0.37 / Math.pow(Rf, 0.2), dm = 0.37 / Math.pow(Rm, 0.2);
          return {
            text: `<p>An aircraft section of chord ${c} m flies at $Re_c = ${f(Rf)}$; its 1:${s} model is tested at $Re_c = ${f(Rm)}$. Assume turbulent flow from the leading edge on both.</p>
              <p>Find $\\delta/c$ at the trailing edge for each, and the actual thickness in millimetres.</p>`,
            answers: [{ label: 'δ/c flight', unit: '', value: df, tol: { rel: 0.01 } }, { label: 'δ/c model', unit: '', value: dm, tol: { rel: 0.01 } },
              { label: 'δ flight', unit: 'mm', value: df * c * 1000, tol: { rel: 0.01 } }, { label: 'δ model', unit: 'mm', value: dm * c / s * 1000, tol: { rel: 0.01 } }],
            steps: [`$$\\frac{\\delta}{c} = \\frac{0.37}{Re_c^{1/5}}: \\qquad \\frac{\\delta_f}{c} = \\frac{0.37}{(${L(Rf)})^{0.2}} = ${L(df)}, \\qquad \\frac{\\delta_m}{c} = \\frac{0.37}{(${L(Rm)})^{0.2}} = ${L(dm)}$$`,
              `$$\\delta_f = ${L(df)} \\times ${c} = ${L(df * c * 1000)}\\ \\text{mm}, \\qquad \\delta_m = ${L(dm)} \\times ${L(c / s)} = ${L(dm * c / s * 1000)}\\ \\text{mm}$$
                Relative to its chord, the model's boundary layer is ${f(dm / df, 2)} times thicker.`] };
        }
        if (v === 1) {
          const Rf = rnd(15, 60, 1) * 1e6, Rm = rnd(1, 4, 0.1) * 1e6, Rt = pick([5e5, 1e6, 2e6]);
          return {
            text: `<p>With a free-stream transition Reynolds number $Re_{x,tr} = ${f(Rt)}$, where does transition occur on the aircraft ($Re_c = ${f(Rf)}$) and on its model ($Re_c = ${f(Rm)}$)?</p>`,
            answers: [{ label: 'x<sub>tr</sub>/c flight', unit: '', value: Rt / Rf, tol: { rel: 0.01 } }, { label: 'x<sub>tr</sub>/c model', unit: '', value: Math.min(1, Rt / Rm), tol: { rel: 0.01 } }],
            steps: [`$$\\frac{x_{tr}}{c} = \\frac{Re_{x,tr}}{Re_c}: \\qquad \\text{flight } \\frac{${L(Rt)}}{${L(Rf)}} = ${L(Rt / Rf)}, \\qquad \\text{model } \\frac{${L(Rt)}}{${L(Rm)}} = ${L(Math.min(1, Rt / Rm))}$$
                ${Rt / Rm >= 1 ? 'On the model the layer stays laminar over the whole chord.' : 'The model keeps a much longer laminar run than the aircraft.'}`] };
        }
        const Rm = rnd(1, 4, 0.1) * 1e6, Rt = 5e5, xf = rnd(0.03, 0.1, 0.01), C0 = cft(Rm) - (Rt / Rm) * (cft(Rt) - cfl(Rt)), Rx = xf * Rm, C1 = cft(Rm) - xf * (cft(Rx) - cfl(Rx));
        return {
          text: `<p>A model at $Re_c = ${f(Rm)}$ would naturally have transition at $Re_{x,tr} = 5 \\times 10^5$. In flight, transition is expected at about $x/c = ${xf}$, so a trip strip is placed there on the model.</p>
            <p>Find the natural transition position on the model and the skin-friction coefficient of one surface without and with the trip.</p>`,
          answers: [{ label: 'x<sub>tr</sub>/c natural', unit: '', value: Rt / Rm, tol: { rel: 0.01 } }, { label: 'C<sub>f</sub> natural', unit: '', value: C0, tol: { rel: 0.015 } }, { label: 'C<sub>f</sub> tripped', unit: '', value: C1, tol: { rel: 0.015 } }],
          steps: [`$$\\frac{x_{tr}}{c} = \\frac{5 \\times 10^5}{${L(Rm)}} = ${L(Rt / Rm)}, \\qquad C_f = ${L(cft(Rm))} - ${L(Rt / Rm)}(${L(cft(Rt))} - ${L(cfl(Rt))}) = ${L(C0)}$$`,
            `With the trip at $x/c = ${xf}$: $Re_{x,tr} = ${L(Rx)}$, $$C_f = ${L(cft(Rm))} - ${xf}(${L(cft(Rx))} - ${L(cfl(Rx))}) = ${L(C1)}$$
              The trip fixes where transition happens, but the friction is still that of a low Reynolds number: it must still be corrected to flight.`] };
      }
    }
  ]);
})();
