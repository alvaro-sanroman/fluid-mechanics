/* Exercises for lesson 12: compressibility corrections and the critical Mach number */
(() => {
  const { rnd, f, tex: L, deg, rad } = EX;
  const G = 1.4;
  const beta = M => Math.sqrt(1 - M * M);
  const pg = (c, M) => c / beta(M);
  const kt = (c, M) => { const b = beta(M); return c / (b + M * M / (1 + b) * c / 2); };
  const cps = M => 2 / (G * M * M) * (Math.pow((2 + 0.4 * M * M) / 2.4, 3.5) - 1);
  const mcrit = (c0, rule) => { let lo = 0.02, hi = 0.999; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; rule(c0, m) > cps(m) ? lo = m : hi = m; } return (lo + hi) / 2; };
  const localM = (cp, M) => { const pr = (1 + 0.7 * M * M * cp) * Math.pow(1 + 0.2 * M * M, -3.5); return Math.sqrt((Math.pow(pr, -1 / 3.5) - 1) / 0.2); };

  const sPG = '$$C_p = \\frac{C_{p,0}}{\\sqrt{1 - M_\\infty^2}}$$';
  const sKT = '$$C_p = \\frac{C_{p,0}}{\\sqrt{1 - M_\\infty^2} + \\dfrac{M_\\infty^2}{1 + \\sqrt{1 - M_\\infty^2}}\\,\\dfrac{C_{p,0}}{2}}$$';
  const sCps = '$$C_p^* = \\frac{2}{\\gamma M_\\infty^2}\\left[\\left(\\frac{2 + (\\gamma - 1)M_\\infty^2}{\\gamma + 1}\\right)^{\\frac{\\gamma}{\\gamma - 1}} - 1\\right]$$';
  const cpsVal = M => `$$C_p^* = \\frac{2}{1.4 \\times ${L(M)}^2}\\left[\\left(\\frac{2 + 0.4 \\times ${L(M)}^2}{2.4}\\right)^{3.5} - 1\\right] = ${L(cps(M))}$$`;

  EX.register('prandtl-glauert', [
    {
      title: 'Compressibility corrections',
      versions: ['Cₚ at one point', 'Lift and lift slope', 'From one Mach number to another'],
      gen(v) {
        if (v === 0) {
          const c0 = -rnd(0.3, 1.2, 0.05), M = rnd(0.3, 0.7, 0.05), b = beta(M);
          return {
            text: `<p>In a low-speed wind tunnel, the pressure coefficient at a point on the upper surface of an airfoil is $C_{p,0} = ${f(c0)}$.</p>
              <p>Estimate the pressure coefficient at the same point when the airfoil flies at $M_\\infty = ${M}$ (same angle of attack), with the Prandtl–Glauert and with the Kármán–Tsien rules.</p>`,
            answers: [{ label: 'C<sub>p</sub> (P–G)', unit: '', value: pg(c0, M), tol: { rel: 0.01 } }, { label: 'C<sub>p</sub> (K–T)', unit: '', value: kt(c0, M), tol: { rel: 0.01 } }],
            steps: [`$$\\beta = \\sqrt{1 - M_\\infty^2} = \\sqrt{1 - ${L(M)}^2} = ${L(b)}$$`,
              'Prandtl–Glauert: ' + sPG + `$$C_p = \\frac{${L(c0)}}{${L(b)}} = ${L(pg(c0, M))}$$`,
              'Kármán–Tsien: ' + sKT + `$$C_p = \\frac{${L(c0)}}{${L(b)} + \\dfrac{${L(M * M)}}{${L(1 + b)}} \\times \\dfrac{${L(c0)}}{2}} = ${L(kt(c0, M))}$$`,
              `Kármán–Tsien gives the stronger suction: the extra term in its denominator is negative when $C_{p,0} &lt; 0$.`] };
        }
        if (v === 1) {
          const t = rnd(0, 4, 0.5), a = rnd(1, 5, 0.5), M = rnd(0.4, 0.75, 0.05), b = beta(M), a0 = 2 * Math.PI, al0 = -t;   // thin-airfoil: α_L0 ≈ −camber-ish, given directly
          const cl0 = a0 * rad(a - al0), cl = cl0 / b;
          return {
            text: `<p>An airfoil has a low-speed lift slope $a_0 = 2\\pi$ per radian and a zero-lift angle $\\alpha_{L=0} = ${f(al0)}^\\circ$. It flies at $\\alpha = ${a}^\\circ$ and $M_\\infty = ${M}$.</p>
              <p>Find the lift coefficient at low speed, the compressible lift slope (per radian), and the lift coefficient at $M_\\infty = ${M}$ (Prandtl–Glauert).</p>`,
            answers: [{ label: 'c<sub>l,0</sub>', unit: '', value: cl0, tol: { rel: 0.01 } }, { label: 'a', unit: '/rad', value: a0 / b, tol: { rel: 0.01 } }, { label: 'c<sub>l</sub>', unit: '', value: cl, tol: { rel: 0.01 } }],
            steps: [`$$c_{l,0} = a_0\\,(\\alpha - \\alpha_{L=0}) = 2\\pi \\times \\frac{(${a} - (${f(al0)}))\\pi}{180} = ${L(cl0)}$$`,
              `Lift is the integral of $C_p$, so it scales like $C_p$: $$a = \\frac{a_0}{\\sqrt{1 - M_\\infty^2}} = \\frac{2\\pi}{\\sqrt{1 - ${L(M)}^2}} = ${L(a0 / b)}\\ \\text{per rad}$$`,
              `$$c_l = \\frac{c_{l,0}}{\\sqrt{1 - M_\\infty^2}} = \\frac{${L(cl0)}}{${L(b)}} = ${L(cl)}$$ The zero-lift angle does not change with Mach number in this linear theory.`] };
        }
        const M1 = rnd(0.3, 0.5, 0.05), M2 = rnd(0.6, 0.75, 0.05), cp1 = -rnd(0.4, 1, 0.05), c0 = cp1 * beta(M1), cp2 = c0 / beta(M2);
        return {
          text: `<p>A pressure tap on a wing measures $C_p = ${f(cp1)}$ at $M_\\infty = ${M1}$.</p>
            <p>Using the Prandtl–Glauert rule, find the incompressible value at that point and the value expected at $M_\\infty = ${M2}$, same angle of attack.</p>`,
          answers: [{ label: 'C<sub>p,0</sub>', unit: '', value: c0, tol: { rel: 0.01 } }, { label: `C<sub>p</sub> at M = ${M2}`, unit: '', value: cp2, tol: { rel: 0.01 } }],
          steps: [sPG + `$$C_{p,0} = C_{p}\\sqrt{1 - M_1^2} = ${L(cp1)} \\times \\sqrt{1 - ${L(M1)}^2} = ${L(c0)}$$`,
            `$$C_p(M_2) = \\frac{C_{p,0}}{\\sqrt{1 - M_2^2}} = \\frac{${L(c0)}}{\\sqrt{1 - ${L(M2)}^2}} = ${L(cp2)}$$ Equivalently $C_p(M_2) = C_p(M_1)\\sqrt{1 - M_1^2}/\\sqrt{1 - M_2^2}$.`] };
      }
    },
    {
      title: 'Critical Mach number',
      versions: ['Sonic pressure coefficient', 'M_crit of an airfoil', 'Thickest allowed airfoil'],
      gen(v) {
        if (v === 0) {
          const M = rnd(0.4, 0.9, 0.05), p1 = rnd(20, 100, 1), q = 0.7 * p1 * M * M;
          return {
            text: `<p>An aircraft flies at $M_\\infty = ${M}$ where the static pressure is $p_\\infty = ${p1}$ kPa.</p>
              <p>Find the pressure coefficient at which the local flow over the wing becomes sonic, and the corresponding local static pressure.</p>`,
            answers: [{ label: 'C<sub>p</sub>*', unit: '', value: cps(M), tol: { rel: 0.01 } }, { label: 'p*', unit: 'kPa', value: p1 + cps(M) * q, tol: { rel: 0.01 } }],
            steps: [sCps + cpsVal(M),
              `With $q_\\infty = \\tfrac{1}{2}\\rho_\\infty V_\\infty^2 = \\tfrac{\\gamma}{2}p_\\infty M_\\infty^2 = 0.7 \\times ${p1} \\times ${L(M)}^2 = ${L(q)}$ kPa:
                $$p^* = p_\\infty + C_p^* q_\\infty = ${p1} + (${L(cps(M))}) \\times ${L(q)} = ${L(p1 + cps(M) * q)}\\ \\text{kPa}$$
                Check: $p^*/p_0 = 0.5283$, the sonic value, since $p_\\infty/p_0 = (1 + 0.2 \\times ${L(M)}^2)^{-3.5} = ${L(Math.pow(1 + 0.2 * M * M, -3.5))}$.`] };
        }
        if (v === 1) {
          const c0 = -rnd(0.3, 1.5, 0.05), m = mcrit(c0, pg);
          return {
            text: `<p>The minimum pressure coefficient on an airfoil in incompressible flow is $C_{p,0,min} = ${f(c0)}$.</p>
              <p>Using the Prandtl–Glauert rule, find the critical Mach number of the airfoil, and the value of $C_p^*$ at that Mach number.</p>`,
            answers: [{ label: 'M<sub>crit</sub>', unit: '', value: m, tol: { rel: 0.01 } }, { label: 'C<sub>p</sub>*', unit: '', value: cps(m), tol: { rel: 0.02 } }],
            steps: [`At $M_{crit}$ the minimum pressure, corrected for compressibility, equals the sonic value: $$\\frac{C_{p,0,min}}{\\sqrt{1 - M_{crit}^2}} = C_p^*(M_{crit})$$` + sCps,
              `Solve numerically, or read the crossing of the two curves on a $C_p$–$M_\\infty$ plot. Trying values of $M_\\infty$:
                $$M_\\infty = ${L(m)}: \\quad \\frac{${L(c0)}}{\\sqrt{1 - ${L(m)}^2}} = ${L(pg(c0, m))}, \\qquad C_p^* = ${L(cps(m))}$$
                $$M_{crit} = ${L(m)}$$`] };
        }
        const Mc = rnd(0.6, 0.85, 0.01), c0 = cps(Mc) * beta(Mc), c0kt = (() => { const b = beta(Mc), cs = cps(Mc); return cs * b / (1 - Mc * Mc / (1 + b) * cs / 2); })();
        return {
          text: `<p>A designer wants an airfoil whose critical Mach number is at least $M_{crit} = ${Mc}$.</p>
            <p>Find the most negative incompressible peak pressure coefficient $C_{p,0,min}$ the airfoil may have, with the Prandtl–Glauert rule and with the Kármán–Tsien rule.</p>`,
          answers: [{ label: 'C<sub>p,0,min</sub> (P–G)', unit: '', value: c0, tol: { rel: 0.015 } }, { label: 'C<sub>p,0,min</sub> (K–T)', unit: '', value: c0kt, tol: { rel: 0.015 } }],
          steps: [sCps + cpsVal(Mc),
            `Prandtl–Glauert: $C_p^* = C_{p,0,min}/\\beta$, so $$C_{p,0,min} = C_p^*\\sqrt{1 - M_{crit}^2} = ${L(cps(Mc))} \\times ${L(beta(Mc))} = ${L(c0)}$$`,
            `Kármán–Tsien: solve the rule for $C_{p,0}$, with $C_p = C_p^*$ and $\\beta = \\sqrt{1 - M_\\infty^2}$:
              $$C_{p,0} = \\frac{C_p^*\\,\\beta}{1 - \\dfrac{M_\\infty^2}{1 + \\beta}\\dfrac{C_p^*}{2}} = \\frac{${L(cps(Mc))} \\times ${L(beta(Mc))}}{1 - \\dfrac{${L(Mc * Mc)}}{${L(1 + beta(Mc))}} \\times \\dfrac{${L(cps(Mc))}}{2}} = ${L(c0kt)}$$`,
            `Kármán–Tsien is stricter: it predicts a stronger suction peak at the same Mach number, so the airfoil must be thinner or less loaded.`] };
      }
    },
    {
      title: 'Local flow and sweep',
      versions: ['Local Mach number', 'Local velocity', 'Sweep and critical Mach'],
      gen(v) {
        if (v === 0) {
          const M = rnd(0.5, 0.75, 0.05), c0 = -rnd(0.3, 0.9, 0.05), cp = kt(c0, M), Ml = localM(cp, M);
          return {
            text: `<p>At a point on an airfoil, the incompressible pressure coefficient is $C_{p,0} = ${f(c0)}$. The airfoil flies at $M_\\infty = ${M}$.</p>
              <p>Find the compressible $C_p$ there (Kármán–Tsien) and the local Mach number. Is the flow there supersonic?</p>`,
            answers: [{ label: 'C<sub>p</sub>', unit: '', value: cp, tol: { rel: 0.01 } }, { label: 'M<sub>local</sub>', unit: '', value: Ml, tol: { rel: 0.01 } }],
            steps: [sKT + `$$C_p = ${L(cp)}$$`,
              `Local pressure, and the total pressure (the same everywhere, isentropic flow): $$\\frac{p}{p_\\infty} = 1 + \\frac{\\gamma}{2}M_\\infty^2C_p = 1 + 0.7 \\times ${L(M)}^2 \\times (${L(cp)}) = ${L(1 + 0.7 * M * M * cp)}, \\qquad \\frac{p_\\infty}{p_0} = (1 + 0.2M_\\infty^2)^{-3.5} = ${L(Math.pow(1 + 0.2 * M * M, -3.5))}$$`,
              `$$\\frac{p}{p_0} = ${L((1 + 0.7 * M * M * cp) * Math.pow(1 + 0.2 * M * M, -3.5))}, \\qquad M_{local} = \\sqrt{\\frac{(p_0/p)^{1/3.5} - 1}{0.2}} = ${L(Ml)}$$
                ${Ml > 1 ? 'The flow is <b>supersonic</b> there: the airfoil is above its critical Mach number.' : 'The flow is still <b>subsonic</b> there.'}`] };
        }
        if (v === 1) {
          const M = rnd(0.5, 0.8, 0.05), T = rnd(220, 290, 1), Vinf = M * Math.sqrt(G * 287 * T), cs = cps(M), T0 = T * (1 + 0.2 * M * M), Ts = T0 / 1.2, Vs = Math.sqrt(G * 287 * Ts);
          return {
            text: `<p>An aircraft flies at $M_\\infty = ${M}$ in air at $T_\\infty = ${T}$ K.</p>
              <p>Find the flight speed, the sonic pressure coefficient $C_p^*$, and the local speed of the air over the wing at the point where it first becomes sonic.</p>`,
            answers: [{ label: 'V<sub>∞</sub>', unit: 'm/s', value: Vinf, tol: { rel: 0.01 } }, { label: 'C<sub>p</sub>*', unit: '', value: cs, tol: { rel: 0.01 } }, { label: 'V*', unit: 'm/s', value: Vs, tol: { rel: 0.01 } }],
            steps: [`$$V_\\infty = M_\\infty\\sqrt{\\gamma RT_\\infty} = ${L(M)}\\sqrt{1.4 \\times 287 \\times ${T}} = ${L(Vinf)}\\ \\text{m/s}$$`, sCps + cpsVal(M),
              `At the sonic point $M = 1$. The total temperature is the same as in the free stream: $$T_0 = T_\\infty(1 + 0.2M_\\infty^2) = ${L(T0)}\\ \\text{K}, \\qquad T^* = \\frac{T_0}{1.2} = ${L(Ts)}\\ \\text{K}$$`,
              `$$V^* = a^* = \\sqrt{\\gamma RT^*} = ${L(Vs)}\\ \\text{m/s}$$ That is ${f(Vs / Vinf, 3)} times the flight speed: the air over the wing is faster than the aircraft, but also colder, so its speed of sound is lower.`] };
        }
        const Mc = rnd(0.65, 0.78, 0.01), Lm = rnd(20, 40, 1), Mw = Mc / Math.cos(rad(Lm)), Mt = Math.min(0.95, +(Mc + rnd(0.05, 0.15, 0.01)).toFixed(2)), Lreq = deg(Math.acos(Mc / Mt));
        return {
          text: `<p>An airfoil section has $M_{crit} = ${Mc}$ in two-dimensional flow. It is used on a wing swept back by $\\Lambda = ${Lm}^\\circ$ (simple sweep theory: only the
            velocity component normal to the leading edge matters).</p><p>Find the critical Mach number of the swept wing, and the sweep needed so that the same section reaches a critical Mach number of ${Mt}.</p>`,
          answers: [{ label: 'M<sub>crit</sub> wing', unit: '', value: Mw, tol: { rel: 0.01 } }, { label: 'Λ needed', unit: '°', value: Lreq, tol: { abs: 0.5 } }],
          steps: [`The section sees the normal Mach number $M_n = M_\\infty\\cos\\Lambda$. It becomes critical when $M_n = M_{crit,2D}$:
              $$M_{crit,wing} = \\frac{M_{crit,2D}}{\\cos\\Lambda} = \\frac{${L(Mc)}}{\\cos ${Lm}^\\circ} = ${L(Mw)}$$`,
            `$$\\cos\\Lambda = \\frac{M_{crit,2D}}{M_{crit,wing}} = \\frac{${L(Mc)}}{${L(Mt)}} \\quad\\Rightarrow\\quad \\Lambda = ${L(Lreq)}^\\circ$$
              On a real finite wing the gain is smaller than this, especially near the root and the tips.`] };
      }
    }
  ]);
})();
