/* Exercises for lesson 11: quasi-1D nozzle flow */
(() => {
  const { rnd, f, tex: L } = EX;
  const G = 1.4, R = 287;
  const t0 = M => 1 + 0.2 * M * M;
  const AAs = M => (1 / M) * Math.pow(t0(M) / 1.2, 3);
  const pp0 = M => Math.pow(t0(M), -3.5), TT0 = M => 1 / t0(M);
  const Mfrom = (ar, sup) => { let lo = sup ? 1 : 1e-6, hi = sup ? 50 : 1; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2, d = AAs(m) - ar; (sup ? d < 0 : d > 0) ? lo = m : hi = m; } return (lo + hi) / 2; };
  const ns = M => { const m2 = M * M, pr = 1 + 7 / 6 * (m2 - 1), rr = 2.4 * m2 / (2 + 0.4 * m2); return { M2: Math.sqrt((1 + 0.2 * m2) / (1.4 * m2 - 0.2)), pr, rr, p0: Math.pow(rr, 3.5) * Math.pow(pr, -2.5) }; };
  const MfromP0 = r => { let lo = 1, hi = 50; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; ns(m).p0 > r ? lo = m : hi = m; } return (lo + hi) / 2; };
  const CM = Math.sqrt(G / R * Math.pow(2 / 2.4, 6));                  // choked mass-flow constant for air

  const aF = '\\frac{A}{A^*} = \\frac{1}{M}\\left[\\frac{2}{\\gamma + 1}\\left(1 + \\frac{\\gamma - 1}{2}M^2\\right)\\right]^{\\frac{\\gamma + 1}{2(\\gamma - 1)}} = \\frac{1}{M}\\left(\\frac{1 + 0.2M^2}{1.2}\\right)^{3}';
  const sA = (ar, M, sup, s = '') => `Area–Mach relation, ${sup ? 'supersonic' : 'subsonic'} root: $$${aF}$$ $$\\frac{A${s}}{A^*} = ${L(ar)} \\quad\\Rightarrow\\quad M${s ? s : ''} = ${L(M)}$$`;
  const sP = (M, s = 'e') => `$$\\frac{p_${s}}{p_0} = \\left(1 + 0.2M_${s}^2\\right)^{-3.5} = (1 + 0.2 \\times ${L(M)}^2)^{-3.5} = ${L(pp0(M))}$$`;
  const sMd = `$$\\dot m = \\frac{p_0A_t}{\\sqrt{T_0}}\\sqrt{\\frac{\\gamma}{R}\\left(\\frac{2}{\\gamma + 1}\\right)^{\\frac{\\gamma + 1}{\\gamma - 1}}} = 0.04042\\,\\frac{p_0A_t}{\\sqrt{T_0}}$$`;

  EX.register('nozzle', [
    {
      title: 'Isentropic nozzle flow',
      versions: ['Design exit conditions', 'Mass flow and exit area', 'Two Mach numbers, one area'],
      gen(v) {
        if (v === 0) {
          const AR = rnd(1.5, 5, 0.1), p0 = rnd(300, 1500, 10), T0 = rnd(280, 600, 10), Me = Mfrom(AR, true);
          return {
            text: `<p>A converging-diverging nozzle with $A_e/A_t = ${AR}$ is fed by air from a reservoir at $p_0 = ${p0}$ kPa and $T_0 = ${T0}$ K, and runs at its design condition
              (supersonic and isentropic in the whole diverging part).</p><p>Find the exit Mach number, exit pressure, exit temperature and exit velocity.</p>`,
            answers: [{ label: 'M<sub>e</sub>', unit: '', value: Me, tol: { rel: 0.01 } }, { label: 'p<sub>e</sub>', unit: 'kPa', value: p0 * pp0(Me), tol: { rel: 0.02 } },
              { label: 'T<sub>e</sub>', unit: 'K', value: T0 * TT0(Me), tol: { rel: 0.01 } }, { label: 'u<sub>e</sub>', unit: 'm/s', value: Me * Math.sqrt(G * R * T0 * TT0(Me)), tol: { rel: 0.015 } }],
            steps: [`At the design condition the throat is sonic, so $A^* = A_t$. ` + sA(AR, Me, true, '_e'), sP(Me) + `$$p_e = ${L(pp0(Me))} \\times ${p0} = ${L(p0 * pp0(Me))}\\ \\text{kPa}$$`,
              `$$\\frac{T_e}{T_0} = \\frac{1}{1 + 0.2M_e^2} = ${L(TT0(Me))}, \\qquad T_e = ${L(T0 * TT0(Me))}\\ \\text{K}$$`,
              `$$u_e = M_e\\sqrt{\\gamma RT_e} = ${L(Me)}\\sqrt{1.4 \\times 287 \\times ${L(T0 * TT0(Me))}} = ${L(Me * Math.sqrt(G * R * T0 * TT0(Me)))}\\ \\text{m/s}$$`] };
        }
        if (v === 1) {
          const p0 = rnd(200, 2000, 10), T0 = rnd(280, 800, 10), At = rnd(5, 50, 1), Me = rnd(1.5, 3.5, 0.1), md = CM * p0 * 1e3 * At * 1e-4 / Math.sqrt(T0), AR = AAs(Me);
          return {
            text: `<p>A nozzle with a throat area of ${At} cm² is fed with air at $p_0 = ${p0}$ kPa and $T_0 = ${T0}$ K, and its throat is choked.</p>
              <p>Find the mass flow, and the exit area needed for an isentropic exit Mach number of ${Me}.</p>`,
            answers: [{ label: 'ṁ', unit: 'kg/s', value: md, tol: { rel: 0.015 } }, { label: 'A<sub>e</sub>', unit: 'cm²', value: AR * At, tol: { rel: 0.01 } }],
            steps: [sMd + `$$\\dot m = 0.04042 \\times \\frac{${L(p0 * 1e3)} \\times ${L(At * 1e-4)}}{\\sqrt{${T0}}} = ${L(md)}\\ \\text{kg/s}$$`,
              `With a choked throat $A^* = A_t$: $$${aF}$$ $$\\frac{A_e}{A_t} = \\frac{1}{${L(Me)}}\\left(\\frac{1 + 0.2 \\times ${L(Me)}^2}{1.2}\\right)^{3} = ${L(AR)}, \\qquad A_e = ${L(AR * At)}\\ \\text{cm}^2$$`] };
        }
        const M1 = rnd(0.2, 0.8, 0.05), A1 = rnd(10, 40, 1), A2 = A1 * rnd(1.2, 2.5, 0.1), As = A1 / AAs(M1), ar = A2 / As;
        const Mb = Mfrom(ar, false), Mp = Mfrom(ar, true);
        return {
          text: `<p>At a section of area ${A1} cm² in an isentropic duct flow of air, the Mach number is $M_1 = ${M1}$. Further downstream there is a section of area ${f(A2)} cm²,
            and the duct may contain a throat in between.</p><p>Find the sonic area $A^*$ of this flow, and the two possible Mach numbers at the second section.</p>`,
          answers: [{ label: 'A*', unit: 'cm²', value: As, tol: { rel: 0.01 } }, { label: 'M<sub>2</sub> subsonic', unit: '', value: Mb, tol: { rel: 0.015 } },
            { label: 'M<sub>2</sub> supersonic', unit: '', value: Mp, tol: { rel: 0.01 } }],
          steps: [`$$\\frac{A_1}{A^*} = \\frac{1}{M_1}\\left(\\frac{1 + 0.2M_1^2}{1.2}\\right)^3 = ${L(AAs(M1))}, \\qquad A^* = \\frac{${A1}}{${L(AAs(M1))}} = ${L(As)}\\ \\text{cm}^2$$`,
            `$$\\frac{A_2}{A^*} = \\frac{${L(A2)}}{${L(As)}} = ${L(ar)}$$ The area–Mach relation has two roots: $$${aF}$$ $$M_2 = ${L(Mb)} \\ (\\text{subsonic}) \\qquad M_2 = ${L(Mp)} \\ (\\text{supersonic, only if there is a sonic throat in between})$$`] };
      }
    },
    {
      title: 'Back pressure and regimes',
      versions: ['The three critical pressures', 'Not choked', 'Locating the shock'],
      gen(v) {
        const AR = rnd(1.5, 4, 0.1), Msub = Mfrom(AR, false), Msup = Mfrom(AR, true), p1 = pp0(Msub), p3 = pp0(Msup), n = ns(Msup), p2 = p3 * n.pr;
        if (v === 0) return {
          text: `<p>A converging-diverging nozzle with $A_e/A_t = ${AR}$ exhausts air from a reservoir at $p_0$ into a chamber at back pressure $p_b$.</p>
            <p>Find the three values of $p_b/p_0$ that separate the regimes: when the throat first chokes ($p_1$), when a normal shock stands at the exit ($p_2$), and the design condition ($p_3$).</p>`,
          answers: [{ label: 'p<sub>1</sub>/p<sub>0</sub>', unit: '', value: p1, tol: { rel: 0.005 } }, { label: 'p<sub>2</sub>/p<sub>0</sub>', unit: '', value: p2, tol: { rel: 0.01 } },
            { label: 'p<sub>3</sub>/p<sub>0</sub>', unit: '', value: p3, tol: { rel: 0.01 } }],
          steps: [`$p_1$: the throat is just sonic ($A^* = A_t$) and the rest of the flow subsonic. ` + sA(AR, Msub, false, '_e') + sP(Msub).replace(/p_e}{p_0}/, 'p_1}{p_0}'),
            `$p_3$: same $A^*$, supersonic root. ` + sA(AR, Msup, true, '_e') + sP(Msup).replace(/p_e}{p_0}/, 'p_3}{p_0}'),
            `$p_2$: a normal shock at the exit, at $M_e = ${L(Msup)}$: $$\\frac{p_2}{p_3} = 1 + \\frac{2\\gamma}{\\gamma + 1}(M_e^2 - 1) = ${L(n.pr)}, \\qquad \\frac{p_2}{p_0} = ${L(n.pr)} \\times ${L(p3)} = ${L(p2)}$$`] };
        if (v === 1) {
          const pb = +(p1 + (1 - p1) * rnd(0.2, 0.8, 0.05)).toFixed(3), Me = Math.sqrt((Math.pow(pb, -1 / 3.5) - 1) / 0.2), Asr = AR / AAs(Me), Mt = Mfrom(1 / Asr, false);
          return {
            text: `<p>A nozzle with $A_e/A_t = ${AR}$ discharges air into a back pressure of $p_b/p_0 = ${pb}$.</p>
              <p>Check that the throat is not choked, then find the exit Mach number, the throat Mach number and the mass flow as a fraction of the choked mass flow.</p>`,
            answers: [{ label: 'M<sub>e</sub>', unit: '', value: Me, tol: { rel: 0.01 } }, { label: 'M<sub>t</sub>', unit: '', value: Mt, tol: { rel: 0.015 } },
              { label: 'ṁ/ṁ<sub>max</sub>', unit: '', value: Asr, tol: { rel: 0.01 } }],
            steps: [`Choking would need $p_b/p_0 \\le p_1/p_0$. ` + sA(AR, Msub, false, '_e') + sP(Msub).replace(/p_e}{p_0}/, 'p_1}{p_0}') + `Here $${pb} &gt; ${L(p1)}$: subsonic everywhere, and $p_e = p_b$.`,
              `$$M_e = \\sqrt{\\frac{(p_0/p_e)^{1/3.5} - 1}{0.2}} = \\sqrt{\\frac{${L(1 / pb)}^{0.2857} - 1}{0.2}} = ${L(Me)}$$`,
              `The flow never reaches $M = 1$, so $A^*$ is a virtual area smaller than $A_t$: $$\\frac{A_e}{A^*} = \\frac{1}{M_e}\\left(\\frac{1 + 0.2M_e^2}{1.2}\\right)^3 = ${L(AAs(Me))}, \\qquad \\frac{A^*}{A_t} = \\frac{A_e/A_t}{A_e/A^*} = ${L(Asr)}$$`,
              `$$\\frac{A_t}{A^*} = ${L(1 / Asr)} \\quad\\Rightarrow\\quad M_t = ${L(Mt)} \\ (\\text{subsonic root})$$`,
              `For the same $p_0$ and $T_0$, $\\dot m \\propto p_0A^*/\\sqrt{T_0}$, so $$\\frac{\\dot m}{\\dot m_{max}} = \\frac{A^*}{A_t} = ${L(Asr)}$$`] };
        }
        const pb = +(p2 + (p1 - p2) * rnd(0.15, 0.85, 0.05)).toFixed(3), K = pb * AR;
        let lo = 1e-4, hi = 1; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2, val = 1 / (m * 1.728 * Math.sqrt(t0(m))); val > K ? lo = m : hi = m; }
        const Me = (lo + hi) / 2, p0r = pb / pp0(Me), M1 = MfromP0(p0r), As = AAs(M1);
        return {
          text: `<p>A nozzle with $A_e/A_t = ${AR}$ runs with $p_b/p_0 = ${pb}$, which lies between $p_2/p_0 = ${f(p2, 4)}$ and $p_1/p_0 = ${f(p1, 4)}$, so a normal shock stands in the diverging part.</p>
            <p>Find the exit Mach number, the total-pressure ratio across the shock, the Mach number just ahead of the shock and the area ratio $A_s/A_t$ where it stands.</p>`,
          answers: [{ label: 'M<sub>e</sub>', unit: '', value: Me, tol: { rel: 0.01 } }, { label: 'p<sub>0,2</sub>/p<sub>0,1</sub>', unit: '', value: p0r, tol: { rel: 0.01 } },
            { label: 'M<sub>1</sub> (before shock)', unit: '', value: M1, tol: { rel: 0.015 } }, { label: 'A<sub>s</sub>/A<sub>t</sub>', unit: '', value: As, tol: { rel: 0.015 } }],
          steps: [`Since $p_{0,1}A_t = p_{0,2}A_2^*$ and $p_e = p_b$, the exit satisfies
              $$\\frac{p_e}{p_{0,1}}\\frac{A_e}{A_t} = \\frac{p_e}{p_{0,2}}\\frac{A_e}{A_2^*} = \\frac{1}{M_e}\\left(\\frac{2}{\\gamma + 1}\\right)^{3}\\left(1 + 0.2M_e^2\\right)^{-1/2}$$ $$= \\frac{1}{1.728\\,M_e\\sqrt{1 + 0.2M_e^2}}$$
              $$${pb} \\times ${AR} = ${L(K)} \\quad\\Rightarrow\\quad M_e = ${L(Me)} \\ (\\text{subsonic})$$`,
            `$$\\frac{p_e}{p_{0,2}} = (1 + 0.2M_e^2)^{-3.5} = ${L(pp0(Me))}, \\qquad \\frac{p_{0,2}}{p_{0,1}} = \\frac{p_e/p_{0,1}}{p_e/p_{0,2}} = \\frac{${pb}}{${L(pp0(Me))}} = ${L(p0r)}$$`,
            `Invert the normal-shock total-pressure ratio: $$\\frac{p_{0,2}}{p_{0,1}} = \\left(\\frac{2.4M_1^2}{2 + 0.4M_1^2}\\right)^{3.5}\\left(1 + \\frac{2.8}{2.4}(M_1^2 - 1)\\right)^{-2.5} = ${L(p0r)}$$ $$M_1 = ${L(M1)}$$`,
            `Ahead of the shock the flow is still isentropic from the throat, with $A^* = A_t$: $$\\frac{A_s}{A_t} = \\frac{1}{M_1}\\left(\\frac{1 + 0.2M_1^2}{1.2}\\right)^3 = ${L(As)}$$`] };
      }
    },
    {
      title: 'Wind tunnels and thrusters',
      versions: ['Starting a supersonic tunnel', 'Cold-gas thruster', 'Area ratio from exit pressure'],
      gen(v) {
        if (v === 0) {
          const M = rnd(1.5, 4, 0.1), AR = AAs(M), n = ns(M);
          return {
            text: `<p>A supersonic wind tunnel must give $M = ${M}$ in its test section. Behind the test section, a diffuser with a second throat slows the flow down.
              While the tunnel starts, a normal shock passes through the test section, and the second throat must be able to pass the flow behind that shock.</p>
              <p>Find the test-section-to-first-throat area ratio, and the minimum ratio of second-throat to first-throat area.</p>`,
            answers: [{ label: 'A<sub>test</sub>/A<sub>t,1</sub>', unit: '', value: AR, tol: { rel: 0.01 } }, { label: 'A<sub>t,2</sub>/A<sub>t,1</sub>', unit: '', value: 1 / n.p0, tol: { rel: 0.01 } }],
            steps: [`$$\\frac{A_{test}}{A_{t,1}} = \\frac{1}{M}\\left(\\frac{1 + 0.2M^2}{1.2}\\right)^3 = ${L(AR)}$$`,
              `The mass flow is the same through both throats, and both are choked: $p_{0,1}A_{t,1} = p_{0,2}A_{t,2}$. The largest loss happens with the normal shock in the test section:
                $$\\frac{p_{0,2}}{p_{0,1}} = \\left(\\frac{2.4M^2}{2 + 0.4M^2}\\right)^{3.5}\\left(1 + 1.1667(M^2 - 1)\\right)^{-2.5} = ${L(n.p0)}$$`,
              `$$\\frac{A_{t,2}}{A_{t,1}} = \\frac{p_{0,1}}{p_{0,2}} = ${L(1 / n.p0)}$$ A smaller second throat would choke and push the shock back upstream, so the tunnel would not start.`] };
        }
        if (v === 1) {
          const p0 = rnd(500, 3000, 50), T0 = rnd(280, 320, 1), At = rnd(0.2, 2, 0.1), AR = rnd(10, 40, 1), pa = rnd(0, 20, 1);
          const Me = Mfrom(AR, true), Te = T0 * TT0(Me), ue = Me * Math.sqrt(G * R * Te), pe = p0 * pp0(Me), md = CM * p0 * 1e3 * At * 1e-4 / Math.sqrt(T0), Ae = AR * At * 1e-4;
          const F = md * ue + (pe - pa) * 1e3 * Ae;
          return {
            text: `<p>A cold-gas thruster uses air ($\\gamma = 1.4$) from a tank at $p_0 = ${p0}$ kPa and $T_0 = ${T0}$ K. Its nozzle has a throat of ${At} cm² and $A_e/A_t = ${AR}$,
              and fires into an ambient pressure of ${pa} kPa${pa === 0 ? ' (vacuum)' : ''}.</p><p>Find the mass flow, the exit velocity, the exit pressure and the thrust.</p>`,
            answers: [{ label: 'ṁ', unit: 'kg/s', value: md, tol: { rel: 0.015 } }, { label: 'u<sub>e</sub>', unit: 'm/s', value: ue, tol: { rel: 0.015 } },
              { label: 'p<sub>e</sub>', unit: 'kPa', value: pe, tol: { rel: 0.02 } }, { label: 'F', unit: 'N', value: F, tol: { rel: 0.02 } }],
            steps: [sMd + `$$\\dot m = 0.04042 \\times \\frac{${L(p0 * 1e3)} \\times ${L(At * 1e-4)}}{\\sqrt{${T0}}} = ${L(md)}\\ \\text{kg/s}$$`, sA(AR, Me, true, '_e'),
              `$$T_e = \\frac{T_0}{1 + 0.2M_e^2} = ${L(Te)}\\ \\text{K}, \\qquad u_e = M_e\\sqrt{\\gamma RT_e} = ${L(ue)}\\ \\text{m/s}$$`,
              sP(Me) + `$$p_e = ${L(pe)}\\ \\text{kPa}$$`,
              `Thrust is the momentum flux plus the pressure term over the exit area $A_e = ${L(AR * At)}$ cm²: $$F = \\dot m u_e + (p_e - p_a)A_e = ${L(md)} \\times ${L(ue)} + (${L(pe * 1e3)} - ${L(pa * 1e3)}) \\times ${L(Ae)} = ${L(F)}\\ \\text{N}$$`] };
        }
        const Me0 = rnd(1.5, 3.5, 0.1), pr = +pp0(Me0).toPrecision(3), Me = Math.sqrt((Math.pow(pr, -1 / 3.5) - 1) / 0.2), AR = AAs(Me);
        return {
          text: `<p>A nozzle is to be designed so that, at its design condition, it expands air from the reservoir to $p_e/p_0 = ${pr}$.</p>
            <p>Find the design exit Mach number and the area ratio $A_e/A_t$.</p>`,
          answers: [{ label: 'M<sub>e</sub>', unit: '', value: Me, tol: { rel: 0.01 } }, { label: 'A<sub>e</sub>/A<sub>t</sub>', unit: '', value: AR, tol: { rel: 0.015 } }],
          steps: [`$$M_e = \\sqrt{\\frac{(p_0/p_e)^{(\\gamma - 1)/\\gamma} - 1}{(\\gamma - 1)/2}} = \\sqrt{\\frac{${L(1 / pr)}^{0.2857} - 1}{0.2}} = ${L(Me)}$$`,
            `$$\\frac{A_e}{A_t} = \\frac{1}{M_e}\\left(\\frac{1 + 0.2M_e^2}{1.2}\\right)^3 = ${L(AR)}$$`] };
      }
    }
  ]);
})();
