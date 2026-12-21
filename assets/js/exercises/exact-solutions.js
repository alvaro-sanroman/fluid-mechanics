/* Exercises for lesson 14: exact solutions of the Navier–Stokes equations */
(() => {
  const { rnd, pick, f, tex: L } = EX;
  const FL = [{ n: 'water', rho: 998, mu: 1.0e-3 }, { n: 'engine oil', rho: 880, mu: 0.29 }, { n: 'glycerine', rho: 1260, mu: 1.49 }, { n: 'air', rho: 1.204, mu: 1.81e-5 }];
  const FPP0 = 1.2326, E99 = 2.38, DST = 0.648;                       // Hiemenz constants

  EX.register('exact-solutions', [
    {
      title: 'Flow between parallel plates',
      versions: ['Oil film bearing', 'Couette with a pressure gradient', 'Zero net flow'],
      gen(v) {
        if (v === 0) {
          const fl = pick(FL.slice(1, 3)), h = rnd(0.1, 1, 0.05), U = rnd(1, 10, 0.5), A = rnd(0.01, 0.2, 0.01), tau = fl.mu * U / (h * 1e-3), F = tau * A;
          return {
            text: `<p>A flat slider of area ${A} m² moves at $U = ${U}$ m/s over a fixed surface, separated by a film of ${fl.n} ($\\mu = ${fl.mu}$ Pa s) ${h} mm thick. There is no pressure gradient.</p>
              <p>Find the shear stress in the film, the force needed to drag the slider and the power dissipated.</p>`,
            answers: [{ label: 'τ', unit: 'Pa', value: tau, tol: { rel: 0.01 } }, { label: 'F', unit: 'N', value: F, tol: { rel: 0.01 } }, { label: 'P', unit: 'W', value: F * U, tol: { rel: 0.01 } }],
            steps: [`Pure Couette flow: $u = Uy/h$, a straight line, so the shear stress is the same across the film:
                $$\\tau = \\mu\\frac{du}{dy} = \\mu\\frac{U}{h} = ${fl.mu} \\times \\frac{${U}}{${L(h * 1e-3)}} = ${L(tau)}\\ \\text{Pa}$$`,
              `$$F = \\tau A = ${L(tau)} \\times ${A} = ${L(F)}\\ \\text{N}, \\qquad P = FU = ${L(F * U)}\\ \\text{W}$$`] };
        }
        if (v === 1) {
          const fl = FL[1], h = rnd(0.5, 3, 0.1), U = rnd(0.5, 3, 0.1), dp = pick([-1, 1]) * rnd(1, 30, 1) * 1e3;
          const G = -((h * 1e-3) ** 2) / (2 * fl.mu) * dp, P = G / U, q = U / 2 + G / 6, tb = fl.mu / (h * 1e-3) * (U + G);
          return {
            text: `<p>${fl.n[0].toUpperCase() + fl.n.slice(1)} ($\\mu = ${fl.mu}$ Pa s) fills a ${h} mm gap between a fixed lower plate and an upper plate moving at $U = ${U}$ m/s.
              A pressure gradient $dp/dx = ${f(dp)}$ Pa/m acts along the gap.</p><p>Find the pressure parameter $P = G/U$, the flow rate per unit width and the shear stress on the lower plate. Is there reverse flow?</p>`,
            answers: [{ label: 'P', unit: '', value: P, tol: { rel: 0.01 } }, { label: 'Q/b', unit: 'cm²/s', value: q * h * 1e-3 * 1e4, tol: { rel: 0.01 } }, { label: 'τ<sub>bottom</sub>', unit: 'Pa', value: tb, tol: { rel: 0.01 } }],
            steps: [`$$G = -\\frac{h^2}{2\\mu}\\frac{dp}{dx} = -\\frac{(${L(h * 1e-3)})^2}{2 \\times ${fl.mu}} \\times (${L(dp)}) = ${L(G)}\\ \\text{m/s}, \\qquad P = \\frac{G}{U} = ${L(P)}$$`,
              `$$u = U\\frac{y}{h} + G\\frac{y}{h}\\left(1 - \\frac{y}{h}\\right), \\qquad \\frac{Q}{b} = \\int_0^h u\\,dy = h\\left(\\frac{U}{2} + \\frac{G}{6}\\right) = ${L(h * 1e-3)} \\times ${L(q)} = ${L(q * h * 1e-3)}\\ \\text{m}^2/\\text{s}$$`,
              `$$\\tau_{bottom} = \\mu\\frac{du}{dy}\\bigg|_0 = \\frac{\\mu}{h}(U + G) = \\frac{${fl.mu}}{${L(h * 1e-3)}}(${L(U)} + ${L(G)}) = ${L(tb)}\\ \\text{Pa}$$`,
              P < -1 ? `$P &lt; -1$: $du/dy &lt; 0$ at the lower wall, so the flow there runs backwards (<b>reverse flow</b>).` : `$P \\ge -1$: the velocity is positive everywhere across the gap, <b>no reverse flow</b>.`] };
        }
        const h = rnd(0.5, 4, 0.1), U = rnd(0.5, 5, 0.1), mu = FL[1].mu, dp = 6 * mu * U / (h * 1e-3) ** 2;
        return {
          text: `<p>A belt moving at $U = ${U}$ m/s drags engine oil ($\\mu = ${mu}$ Pa s) along a closed slot ${h} mm deep, whose far end is sealed, so the net flow rate must be zero.</p>
            <p>Find the pressure gradient that builds up along the slot, the minimum velocity in the gap and the height where it occurs.</p>`,
          answers: [{ label: 'dp/dx', unit: 'Pa/m', value: dp, tol: { rel: 0.01 } }, { label: 'u<sub>min</sub>', unit: 'm/s', value: -U / 3, tol: { rel: 0.01 } }, { label: 'y/h', unit: '', value: 1 / 3, tol: { abs: 0.01 } }],
          steps: [`Zero net flow: $\\dfrac{Q}{bh} = \\dfrac{U}{2} + \\dfrac{G}{6} = 0 \\Rightarrow G = -3U$, that is $P = -3$.
              $$\\frac{dp}{dx} = -\\frac{2\\mu G}{h^2} = \\frac{6\\mu U}{h^2} = \\frac{6 \\times ${mu} \\times ${U}}{(${L(h * 1e-3)})^2} = ${L(dp)}\\ \\text{Pa/m}$$`,
            `$$\\frac{u}{U} = \\frac{y}{h} - 3\\frac{y}{h}\\left(1 - \\frac{y}{h}\\right), \\qquad \\frac{d(u/U)}{d(y/h)} = 1 - 3 + 6\\frac{y}{h} = 0 \\Rightarrow \\frac{y}{h} = \\frac{1}{3}$$`,
            `$$\\frac{u_{min}}{U} = \\frac{1}{3} - 3 \\times \\frac{1}{3} \\times \\frac{2}{3} = -\\frac{1}{3}, \\qquad u_{min} = ${L(-U / 3)}\\ \\text{m/s}$$ The fluid dragged forward at the top returns along the bottom.`] };
      }
    },
    {
      title: 'Laminar pipe flow',
      versions: ['Pressure drop for a flow rate', 'Viscosity from a capillary', 'Largest laminar flow'],
      gen(v) {
        if (v === 0) {
          const fl = pick(FL.slice(0, 3)), D = rnd(2, 20, 1), Lp = rnd(1, 20, 1), ub = fl.n === 'water' ? rnd(0.02, 0.15, 0.01) : rnd(0.1, 1, 0.05), R = D / 2000;
          const dpdx = 8 * fl.mu * ub / (R * R), Re = fl.rho * ub * D / 1000 / fl.mu, tw = dpdx * R / 2;
          return {
            text: `<p>${fl.n[0].toUpperCase() + fl.n.slice(1)} ($\\rho = ${fl.rho}$ kg/m³, $\\mu = ${f(fl.mu)}$ Pa s) flows at a mean velocity of ${ub} m/s through a pipe of ${D} mm diameter and ${Lp} m length.</p>
              <p>Check that the flow is laminar, then find the pressure drop over the pipe, the wall shear stress and the maximum velocity.</p>`,
            answers: [{ label: 'Re<sub>D</sub>', unit: '', value: Re, tol: { rel: 0.01 } }, { label: 'Δp', unit: 'Pa', value: dpdx * Lp, tol: { rel: 0.01 } }, { label: 'τ<sub>w</sub>', unit: 'Pa', value: tw, tol: { rel: 0.01 } }, { label: 'u<sub>max</sub>', unit: 'm/s', value: 2 * ub, tol: { rel: 0.01 } }],
            steps: [`$$Re_D = \\frac{\\rho\\bar uD}{\\mu} = \\frac{${fl.rho} \\times ${ub} \\times ${L(D / 1000)}}{${L(fl.mu)}} = ${L(Re)}$$ ${Re < 2300 ? 'Below 2300: laminar.' : 'Above 2300: a real pipe would probably be turbulent; the laminar result is only an estimate.'}`,
              `From $\\bar u = \\dfrac{R^2}{8\\mu}\\left(-\\dfrac{dp}{dx}\\right)$: $$-\\frac{dp}{dx} = \\frac{8\\mu\\bar u}{R^2} = \\frac{8 \\times ${L(fl.mu)} \\times ${ub}}{(${L(R)})^2} = ${L(dpdx)}\\ \\text{Pa/m}, \\qquad \\Delta p = ${L(dpdx)} \\times ${Lp} = ${L(dpdx * Lp)}\\ \\text{Pa}$$`,
              `$$\\tau_w = -\\frac{dp}{dx}\\frac{R}{2} = ${L(dpdx)} \\times \\frac{${L(R)}}{2} = ${L(tw)}\\ \\text{Pa}, \\qquad u_{max} = 2\\bar u = ${L(2 * ub)}\\ \\text{m/s}$$`] };
        }
        if (v === 1) {
          const mu = rnd(0.5, 3, 0.1) * 1e-3, D = rnd(0.5, 1.5, 0.1), Lc = rnd(5, 20, 1), dp = rnd(2, 20, 1) * 1e3, R = D / 2000, Q = Math.PI * R ** 4 * dp / (8 * mu * Lc / 100);
          const Qml = +(Q * 6e7).toPrecision(3), Qs = Qml / 6e7, muM = Math.PI * R ** 4 * dp / (8 * Qs * Lc / 100);
          return {
            text: `<p>A capillary viscometer has a tube of ${D} mm diameter and ${Lc} cm length. With a pressure difference of ${f(dp / 1000)} kPa across it, a liquid flows through at ${Qml} mL/min.</p>
              <p>Find the dynamic viscosity of the liquid and the wall shear stress.</p>`,
            answers: [{ label: 'μ', unit: 'mPa s', value: muM * 1e3, tol: { rel: 0.01 } }, { label: 'τ<sub>w</sub>', unit: 'Pa', value: dp / (Lc / 100) * R / 2, tol: { rel: 0.01 } }],
            steps: [`$$Q = ${Qml}\\ \\text{mL/min} = ${L(Qs)}\\ \\text{m}^3/\\text{s}$$`,
              `Hagen–Poiseuille: $$Q = \\frac{\\pi R^4}{8\\mu}\\frac{\\Delta p}{L} \\quad\\Rightarrow\\quad \\mu = \\frac{\\pi R^4\\Delta p}{8QL} = \\frac{\\pi \\times (${L(R)})^4 \\times ${L(dp)}}{8 \\times ${L(Qs)} \\times ${L(Lc / 100)}} = ${L(muM)}\\ \\text{Pa s}$$`,
              `$$\\tau_w = \\frac{\\Delta p}{L}\\frac{R}{2} = \\frac{${L(dp)}}{${L(Lc / 100)}} \\times \\frac{${L(R)}}{2} = ${L(dp / (Lc / 100) * R / 2)}\\ \\text{Pa}$$`] };
        }
        const fl = pick([FL[0], FL[3]]), D = rnd(5, 50, 1), ub = 2300 * fl.mu / (fl.rho * D / 1000), R = D / 2000, dpdx = 8 * fl.mu * ub / (R * R), Q = Math.PI * R * R * ub;
        return {
          text: `<p>${fl.n[0].toUpperCase() + fl.n.slice(1)} at 20 °C ($\\rho = ${fl.rho}$ kg/m³, $\\mu = ${f(fl.mu)}$ Pa s) flows through a pipe of ${D} mm diameter. Take $Re_D = 2300$ as the end of laminar flow.</p>
            <p>Find the largest mean velocity and flow rate that stay laminar, and the pressure gradient needed for them.</p>`,
          answers: [{ label: 'ū', unit: 'm/s', value: ub, tol: { rel: 0.01 } }, { label: 'Q', unit: 'L/min', value: Q * 6e4, tol: { rel: 0.01 } }, { label: '−dp/dx', unit: 'Pa/m', value: dpdx, tol: { rel: 0.01 } }],
          steps: [`$$\\bar u = \\frac{Re_D\\,\\mu}{\\rho D} = \\frac{2300 \\times ${L(fl.mu)}}{${fl.rho} \\times ${L(D / 1000)}} = ${L(ub)}\\ \\text{m/s}$$`,
            `$$Q = \\pi R^2\\bar u = \\pi \\times (${L(R)})^2 \\times ${L(ub)} = ${L(Q)}\\ \\text{m}^3/\\text{s} = ${L(Q * 6e4)}\\ \\text{L/min}$$`,
            `$$-\\frac{dp}{dx} = \\frac{8\\mu\\bar u}{R^2} = ${L(dpdx)}\\ \\text{Pa/m}$$ Check with $f = 64/Re_D = ${L(64 / 2300)}$: $\\; -\\dfrac{dp}{dx} = \\dfrac{f}{D}\\dfrac{\\rho\\bar u^2}{2} = ${L(64 / 2300 / (D / 1000) * fl.rho * ub * ub / 2)}$ Pa/m.`] };
      }
    },
    {
      title: 'Unsteady and stagnation flows',
      versions: ['Suddenly started plate', 'How long to diffuse', 'Stagnation-point boundary layer'],
      gen(v) {
        const erfc = x => { const t = 1 / (1 + 0.3275911 * x); return (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); };
        if (v === 0) {
          const fl = pick(FL.slice(0, 2)), nu = fl.mu / fl.rho, U = rnd(0.5, 3, 0.1), t = rnd(1, 20, 1), d = 3.64 * Math.sqrt(nu * t), y = +(d * rnd(0.2, 0.6, 0.05) * 1000).toPrecision(2), eta = y / 1000 / (2 * Math.sqrt(nu * t));
          return {
            text: `<p>A large flat plate under a layer of ${fl.n} ($\\nu = ${f(nu)}$ m²/s), initially at rest, is suddenly set moving at $U = ${U}$ m/s.</p>
              <p>After $t = ${t}$ s, find the thickness $\\delta_{99}$ of the moving layer, the velocity ${y} mm above the plate, and the wall shear stress ($\\mu = ${f(fl.mu)}$ Pa s).</p>`,
            answers: [{ label: 'δ<sub>99</sub>', unit: 'mm', value: d * 1000, tol: { rel: 0.01 } }, { label: 'u', unit: 'm/s', value: U * erfc(eta), tol: { rel: 0.02 } }, { label: 'τ<sub>w</sub>', unit: 'Pa', value: fl.mu * U / Math.sqrt(Math.PI * nu * t), tol: { rel: 0.01 } }],
            steps: [`$$\\delta_{99} = 3.64\\sqrt{\\nu t} = 3.64\\sqrt{${L(nu)} \\times ${t}} = ${L(d)}\\ \\text{m}$$`,
              `$$\\eta = \\frac{y}{2\\sqrt{\\nu t}} = \\frac{${L(y / 1000)}}{2\\sqrt{${L(nu)} \\times ${t}}} = ${L(eta)}, \\qquad u = U\\operatorname{erfc}(\\eta) = ${U} \\times ${L(erfc(eta))} = ${L(U * erfc(eta))}\\ \\text{m/s}$$`,
              `$$\\tau_w = \\mu\\frac{\\partial u}{\\partial y}\\bigg|_0 = \\frac{\\mu U}{\\sqrt{\\pi\\nu t}} = \\frac{${L(fl.mu)} \\times ${U}}{\\sqrt{\\pi \\times ${L(nu)} \\times ${t}}} = ${L(fl.mu * U / Math.sqrt(Math.PI * nu * t))}\\ \\text{Pa}$$`] };
        }
        if (v === 1) {
          const fl = pick(FL), nu = fl.mu / fl.rho, d = rnd(1, 50, 1), t = (d / 1000 / 3.64) ** 2 / nu, t2 = 4 * t;
          return {
            text: `<p>A plate in ${fl.n} ($\\nu = ${f(nu)}$ m²/s) is suddenly started from rest.</p>
              <p>How long does it take for the disturbed layer to reach $\\delta_{99} = ${d}$ mm? And how long for twice that thickness?</p>`,
            answers: [{ label: 't', unit: 's', value: t, tol: { rel: 0.01 } }, { label: 't (2δ)', unit: 's', value: t2, tol: { rel: 0.01 } }],
            steps: [`$$\\delta_{99} = 3.64\\sqrt{\\nu t} \\quad\\Rightarrow\\quad t = \\frac{1}{\\nu}\\left(\\frac{\\delta_{99}}{3.64}\\right)^2 = \\frac{1}{${L(nu)}}\\left(\\frac{${L(d / 1000)}}{3.64}\\right)^2 = ${L(t)}\\ \\text{s}$$`,
              `Since $\\delta \\propto \\sqrt{t}$, doubling the thickness takes four times as long: $$t_{2\\delta} = 4t = ${L(t2)}\\ \\text{s}$$`] };
        }
        const fl = pick([FL[0], FL[3]]), nu = fl.mu / fl.rho, a = rnd(5, 500, 5), x = rnd(1, 10, 1), dn = Math.sqrt(nu / a);
        return {
          text: `<p>A jet of ${fl.n} ($\\nu = ${f(nu)}$ m²/s, $\\mu = ${f(fl.mu)}$ Pa s) hits a flat wall head-on. Near the stagnation point the outer flow is $u_e = ax$ with $a = ${a}$ s⁻¹.
            Use the Hiemenz solution: $f''(0) = 1.2326$, $u/u_e = 0.99$ at $\\eta = 2.38$, $\\delta^* = 0.648\\sqrt{\\nu/a}$.</p>
            <p>Find the boundary-layer thickness, the displacement thickness, and the wall shear stress ${x} mm from the stagnation point.</p>`,
          answers: [{ label: 'δ<sub>99</sub>', unit: 'mm', value: E99 * dn * 1000, tol: { rel: 0.01 } }, { label: 'δ*', unit: 'mm', value: DST * dn * 1000, tol: { rel: 0.01 } }, { label: 'τ<sub>w</sub>', unit: 'Pa', value: fl.mu * a * x / 1000 * FPP0 / dn, tol: { rel: 0.01 } }],
          steps: [`$$\\sqrt{\\frac{\\nu}{a}} = \\sqrt{\\frac{${L(nu)}}{${a}}} = ${L(dn)}\\ \\text{m}$$`,
            `$$\\delta_{99} = 2.38\\sqrt{\\frac{\\nu}{a}} = ${L(E99 * dn)}\\ \\text{m}, \\qquad \\delta^* = 0.648\\sqrt{\\frac{\\nu}{a}} = ${L(DST * dn)}\\ \\text{m}$$ Both are independent of $x$.`,
            `With $u = axf'(\\eta)$ and $\\eta = y\\sqrt{a/\\nu}$: $$\\tau_w = \\mu\\frac{\\partial u}{\\partial y}\\bigg|_0 = \\mu\\,a\\,x\\,f''(0)\\sqrt{\\frac{a}{\\nu}} = ${L(fl.mu)} \\times ${a} \\times ${L(x / 1000)} \\times 1.2326 \\times ${L(1 / dn)} = ${L(fl.mu * a * x / 1000 * FPP0 / dn)}\\ \\text{Pa}$$`] };
      }
    }
  ]);
})();
