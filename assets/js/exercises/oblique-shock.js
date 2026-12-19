/* Exercises for lesson 09: oblique shocks and the θ–β–M relation */
(() => {
  const { rnd, f, tex: L, deg, rad } = EX;
  const G = 1.4, D = Math.PI / 180;
  const thetaOf = (M, b) => { const s = Math.sin(b); return Math.atan(2 / Math.tan(b) * (M * M * s * s - 1) / (M * M * (G + Math.cos(2 * b)) + 2)); };
  function betaMax(M) {
    let a = Math.asin(1 / M), c = Math.PI / 2; const r = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 90; i++) { const x1 = c - r * (c - a), x2 = a + r * (c - a); thetaOf(M, x1) < thetaOf(M, x2) ? a = x1 : c = x2; }
    const b = (a + c) / 2; return { b, th: thetaOf(M, b) };
  }
  const betaWeak = (M, th) => { const bm = betaMax(M); if (th > bm.th) return null; let lo = Math.asin(1 / M), hi = bm.b;
    for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; thetaOf(M, m) < th ? lo = m : hi = m; } return (lo + hi) / 2; };
  const ns = Mn => { const m2 = Mn * Mn, pr = 1 + 2 * G / (G + 1) * (m2 - 1), rr = (G + 1) * m2 / (2 + (G - 1) * m2);
    return { pr, rr, Tr: pr / rr, Mn2: Math.sqrt((1 + 0.2 * m2) / (G * m2 - 0.2)), p0: Math.pow(rr, 3.5) * Math.pow(pr, -2.5) }; };
  const obl = (M, b, th) => { const s = ns(M * Math.sin(b)); return Object.assign(s, { Mn1: M * Math.sin(b), M2: s.Mn2 / Math.sin(b - th) }); };

  // LaTeX snippets showing the formula used at each step
  const tbm = '\\tan\\theta = 2\\cot\\beta\\,\\frac{M_1^2\\sin^2\\beta - 1}{M_1^2(\\gamma + \\cos 2\\beta) + 2}';
  const sMn1 = (M, b) => `$$M_{n,1} = M_1\\sin\\beta = ${L(M)}\\sin ${L(deg(b))}^\\circ = ${L(M * Math.sin(b))}$$`;
  const sPr = (Mn, s) => `$$\\frac{p_2}{p_1} = 1 + \\frac{2\\gamma}{\\gamma + 1}(M_{n,1}^2 - 1) = 1 + 1.1667 \\times (${L(Mn)}^2 - 1) = ${L(s.pr)}$$`;
  const sM2 = (Mn, b, th, s, sub = '2', up = '1') => `$$M_{n,${sub}}^2 = \\frac{1 + 0.2M_{n,${up}}^2}{1.4M_{n,${up}}^2 - 0.2} \\Rightarrow M_{n,${sub}} = ${L(s.Mn2)}$$ $$M_${sub} = \\frac{M_{n,${sub}}}{\\sin(\\beta - \\theta)} = \\frac{${L(s.Mn2)}}{\\sin(${L(deg(b))}^\\circ - ${L(deg(th))}^\\circ)} = ${L(s.Mn2 / Math.sin(b - th))}$$`;
  const sP0 = (Mn, s, a = '2', b = '1') => `$$\\frac{p_{0,${a}}}{p_{0,${b}}} = \\left(\\frac{\\rho_2}{\\rho_1}\\right)^{\\frac{\\gamma}{\\gamma-1}}\\left(\\frac{p_2}{p_1}\\right)^{-\\frac{1}{\\gamma-1}}
$$ with $M_n = ${L(Mn)}$: $$\\frac{\\rho_2}{\\rho_1} = \\frac{2.4M_n^2}{2 + 0.4M_n^2} = ${L(s.rr)}, \\qquad \\frac{p_2}{p_1} = ${L(s.pr)} \\qquad\\Rightarrow\\qquad \\frac{p_{0,${a}}}{p_{0,${b}}} = ${L(s.p0)}$$`;
  const solveBeta = (M, th, b) => `Solve the θ–β–M relation for the weak shock (numerically, or read it from the θ–β–M chart):
      $$${tbm}$$ with $M_1 = ${L(M)}$ and $\\theta = ${L(deg(th))}^\\circ$: $$\\beta = ${L(deg(b))}^\\circ$$`;

  EX.register('oblique-shock', [
    {
      title: 'Supersonic flow over a wedge',
      versions: ['Given M₁ and θ', 'Given M₁ and β', 'Given θ and β'],
      gen(v) {
        let M, th, b;
        do { M = rnd(1.6, 4.5, 0.1); th = rad(rnd(5, 25, 1)); b = betaWeak(M, th); } while (!b || obl(M, b, th).M2 < 1.05);
        const s = obl(M, b, th), p1 = rnd(20, 100, 1), T1 = rnd(210, 290, 1);
        if (v === 0) return {
          text: `<p>Air ($\\gamma = 1.4$) at $M_1 = ${M}$ and $p_1 = ${p1}$ kPa flows over a wedge of half-angle $\\theta = ${f(deg(th))}^\\circ$.
            An attached weak oblique shock forms at the nose.</p><p>Find the shock angle, the static pressure on the wedge surface and the Mach number there.</p>`,
          answers: [{ label: 'β', unit: '°', value: deg(b), tol: { abs: 0.5 } }, { label: 'p<sub>2</sub>', unit: 'kPa', value: p1 * s.pr, tol: { rel: 0.02 } },
            { label: 'M<sub>2</sub>', unit: '', value: s.M2, tol: { rel: 0.02 } }],
          steps: [solveBeta(M, th, b), sMn1(M, b), sPr(s.Mn1, s) + `$$p_2 = ${L(s.pr)} \\times ${p1} = ${L(p1 * s.pr)}\\ \\text{kPa}$$`, sM2(s.Mn1, b, th, s)] };
        const bb = rad(+deg(b).toFixed(1)), s2 = obl(M, bb, thetaOf(M, bb)), t2 = thetaOf(M, bb);
        if (v === 1) return {
          text: `<p>A schlieren photograph of a wedge in a wind tunnel running with air at $M_1 = ${M}$ and $T_1 = ${T1}$ K shows an attached oblique shock
            at $\\beta = ${f(deg(bb))}^\\circ$ to the flow.</p><p>Find the half-angle of the wedge, the Mach number behind the shock and the temperature there.</p>`,
          answers: [{ label: 'θ', unit: '°', value: deg(t2), tol: { abs: 0.2 } }, { label: 'M<sub>2</sub>', unit: '', value: s2.M2, tol: { rel: 0.01 } },
            { label: 'T<sub>2</sub>', unit: 'K', value: T1 * s2.Tr, tol: { rel: 0.01 } }],
          steps: [`The θ–β–M relation gives $\\theta$ directly: $$${tbm}$$ $$\\tan\\theta = 2\\cot ${L(deg(bb))}^\\circ\\,\\frac{${L(M)}^2\\sin^2 ${L(deg(bb))}^\\circ - 1}{${L(M)}^2(1.4 + \\cos ${L(2 * deg(bb))}^\\circ) + 2} \\quad\\Rightarrow\\quad \\theta = ${L(deg(t2))}^\\circ$$`,
            sMn1(M, bb), sM2(s2.Mn1, bb, t2, s2),
            `$$\\frac{T_2}{T_1} = \\frac{p_2/p_1}{\\rho_2/\\rho_1} = \\frac{1 + 1.1667(M_{n,1}^2 - 1)}{2.4M_{n,1}^2/(2 + 0.4M_{n,1}^2)} = \\frac{${L(s2.pr)}}{${L(s2.rr)}} = ${L(s2.Tr)} \\quad\\Rightarrow\\quad T_2 = ${L(T1 * s2.Tr)}\\ \\text{K}$$`] };
        // v === 2: find M1 from θ and β
        const tt = rad(+deg(th).toFixed(0)), bm = rad(+deg(b).toFixed(1)), c = 1 / Math.tan(bm), t = Math.tan(tt), s3 = Math.sin(bm) ** 2;
        const M2sq = 2 * (c + t) / (2 * c * s3 - t * (G + Math.cos(2 * bm))), M1 = Math.sqrt(M2sq), s4 = obl(M1, bm, tt);
        return {
          text: `<p>A ramp of $\\theta = ${f(deg(tt))}^\\circ$ in a supersonic air flow ($\\gamma = 1.4$) produces an attached oblique shock measured at
            $\\beta = ${f(deg(bm))}^\\circ$.</p><p>Find the upstream Mach number and the pressure ratio across the shock.</p>`,
          answers: [{ label: 'M<sub>1</sub>', unit: '', value: M1, tol: { rel: 0.01 } }, { label: 'p<sub>2</sub>/p<sub>1</sub>', unit: '', value: s4.pr, tol: { rel: 0.02 } }],
          steps: [`Solve the θ–β–M relation for $M_1$. Multiplying out $${tbm}$ and collecting $M_1^2$:
              $$M_1^2 = \\frac{2(\\cot\\beta + \\tan\\theta)}{2\\cot\\beta\\sin^2\\beta - \\tan\\theta(\\gamma + \\cos 2\\beta)} = \\frac{2(${L(c)} + ${L(t)})}{2 \\times ${L(c)} \\times ${L(s3)} - ${L(t)}(1.4 + ${L(Math.cos(2 * bm))})} = ${L(M2sq)}$$
              $$M_1 = ${L(M1)}$$`, sMn1(M1, bm), sPr(s4.Mn1, s4)] };
      }
    },
    {
      title: 'Shocks in a supersonic inlet',
      versions: ['Ramp + normal shock', 'Two ramps + normal shock', 'Reflection from a wall'],
      gen(v) {
        if (v === 2) {
          let M, th, b1, s1, M2, b2;
          do { M = rnd(2.2, 3.6, 0.1); th = rad(rnd(6, 14, 1)); b1 = betaWeak(M, th); if (!b1) continue; s1 = obl(M, b1, th); M2 = s1.M2; b2 = M2 > 1 ? betaWeak(M2, th) : null; } while (!b2);
          const s2 = obl(M2, b2, th);
          return {
            text: `<p>In a two-dimensional duct, air at $M_1 = ${M}$ meets a ramp of $\\theta = ${f(deg(th))}^\\circ$ on the lower wall. The weak oblique shock
              from the ramp hits the flat upper wall and reflects. The reflected shock must turn the flow back by ${f(deg(th))}° so that it runs parallel to the upper wall.</p>
              <p>Find the Mach number between the two shocks, the angle of the reflected shock relative to the upper wall, and the Mach number behind it.</p>`,
            answers: [{ label: 'M<sub>2</sub>', unit: '', value: M2, tol: { rel: 0.01 } }, { label: 'Φ = β₂ − θ', unit: '°', value: deg(b2 - th), tol: { abs: 0.5 } },
              { label: 'M<sub>3</sub>', unit: '', value: s2.M2, tol: { rel: 0.02 } }],
            steps: [solveBeta(M, th, b1), sMn1(M, b1), sM2(s1.Mn1, b1, th, s1),
              `The reflected shock sees $M_2 = ${L(M2)}$ and must turn the flow by the same $\\theta = ${L(deg(th))}^\\circ$. From θ–β–M with $M_2$:
                $$\\beta_2 = ${L(deg(b2))}^\\circ$$ This angle is measured from the flow in region 2, which is itself inclined by $\\theta$, so relative to the upper wall:
                $$\\Phi = \\beta_2 - \\theta = ${L(deg(b2))}^\\circ - ${L(deg(th))}^\\circ = ${L(deg(b2 - th))}^\\circ$$`,
              `$$M_{n,2} = M_2\\sin\\beta_2 = ${L(M2)}\\sin ${L(deg(b2))}^\\circ = ${L(s2.Mn1)}$$` + sM2(s2.Mn1, b2, th, s2, '3', '2'),
              `The reflected shock is not the mirror image of the incident one: $\\Phi \\ne \\beta_1 = ${L(deg(b1))}^\\circ$, because it sees a lower Mach number.`] };
        }
        const two = v === 1;
        let M, th, b1, s1, M2, b2, s2, Mf;
        do { M = rnd(2, 3.5, 0.1); th = rad(rnd(6, two ? 10 : 14, 1)); b1 = betaWeak(M, th); if (!b1) continue; s1 = obl(M, b1, th); M2 = s1.M2;
          if (two) { b2 = M2 > 1.1 ? betaWeak(M2, th) : null; if (!b2) continue; s2 = obl(M2, b2, th); Mf = s2.M2; } else Mf = M2; } while (!b1 || Mf < 1.15 || (two && !b2));
        const nf = ns(Mf), single = ns(M), tot = s1.p0 * (two ? s2.p0 : 1) * nf.p0;
        const ramps = two ? `two successive ramps of $\\theta = ${f(deg(th))}^\\circ$ each` : `a single ramp of $\\theta = ${f(deg(th))}^\\circ$`;
        const steps = [solveBeta(M, th, b1), sMn1(M, b1), sM2(s1.Mn1, b1, th, s1), sP0(s1.Mn1, s1, '2', '1')];
        if (two) steps.push(`Second ramp: the flow at $M_2 = ${L(M2)}$ is turned again by $\\theta$. From θ–β–M, $\\beta_2 = ${L(deg(b2))}^\\circ$.
            $$M_{n,2} = M_2\\sin\\beta_2 = ${L(s2.Mn1)}$$` + sM2(s2.Mn1, b2, th, s2, '3', '2') + sP0(s2.Mn1, s2, '3', '2'));
        const k = two ? '4' : '3', km = two ? '3' : '2';
        steps.push(`Final normal shock at $M_${km} = ${L(Mf)}$: $$M_${k}^2 = \\frac{1 + 0.2M_${km}^2}{1.4M_${km}^2 - 0.2} \\Rightarrow M_${k} = ${L(nf.Mn2)}$$` + sP0(Mf, nf, k, km));
        steps.push(`Total-pressure recovery is the product of the ratios across each shock:
            $$\\frac{p_{0,${k}}}{p_{0,1}} = ${two ? `${L(s1.p0)} \\times ${L(s2.p0)} \\times ${L(nf.p0)}` : `${L(s1.p0)} \\times ${L(nf.p0)}`} = ${L(tot)}$$
            A single normal shock at $M_1 = ${M}$ would give only ${f(single.p0, 3)}.`);
        return {
          text: `<p>A two-dimensional inlet flies at $M_1 = ${M}$ in air. The flow is slowed by ${ramps}, each producing a weak oblique shock,
            and then by a normal shock into the subsonic diffuser.</p>
            <p>Find the Mach number ${two ? 'after the second oblique shock' : 'after the oblique shock'}, the Mach number after the normal shock and the
            total-pressure recovery $p_{0,${k}}/p_{0,1}$ of the whole inlet.</p>`,
          answers: [{ label: `M<sub>${km}</sub>`, unit: '', value: Mf, tol: { rel: 0.015 } }, { label: `M<sub>${k}</sub>`, unit: '', value: nf.Mn2, tol: { rel: 0.015 } },
            { label: `p<sub>0,${k}</sub>/p<sub>0,1</sub>`, unit: '', value: tot, tol: { rel: 0.02 } }],
          steps };
      }
    },
    {
      title: 'Attachment and measurements',
      versions: ['Maximum deflection', 'Minimum Mach number', 'Ramp angle from pressure'],
      gen(v) {
        if (v === 0) {
          const M = rnd(1.4, 4, 0.1), bm = betaMax(M), th = rnd(10, 35, 1), att = th <= deg(bm.th);
          return {
            text: `<p>A wedge of half-angle ${th}° is placed in a stream of air at $M_1 = ${M}$.</p>
              <p>Find the maximum deflection angle for this Mach number and the shock angle at which it occurs. Is the shock on the wedge attached?</p>`,
            answers: [{ label: 'θ<sub>max</sub>', unit: '°', value: deg(bm.th), tol: { abs: 0.3 } }, { label: 'β at θ<sub>max</sub>', unit: '°', value: deg(bm.b), tol: { abs: 0.5 } }],
            steps: [`For fixed $M_1$, $\\theta(\\beta)$ from θ–β–M is zero at $\\beta = \\mu = \\arcsin(1/M_1) = ${L(deg(Math.asin(1 / M)))}^\\circ$ and at $\\beta = 90^\\circ$, with a maximum in between.
                Set $d\\theta/d\\beta = 0$ (numerically, or read the peak of the $M_1$ curve on the θ–β–M chart):
                $$${tbm}$$ $$\\theta_{max} = ${L(deg(bm.th))}^\\circ \\text{ at } \\beta = ${L(deg(bm.b))}^\\circ$$`,
              att ? `$\\theta = ${th}^\\circ \\le \\theta_{max}$: the shock is <b>attached</b>.` : `$\\theta = ${th}^\\circ &gt; \\theta_{max}$: no attached solution, the shock is <b>detached</b> (a bow shock stands ahead of the nose).`] };
        }
        if (v === 1) {
          const th = rad(rnd(8, 35, 1));
          let lo = 1.0001, hi = 60; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; betaMax(m).th < th ? lo = m : hi = m; }
          const M = (lo + hi) / 2, bm = betaMax(M);
          return {
            text: `<p>A wedge of half-angle $\\theta = ${f(deg(th))}^\\circ$ accelerates through the supersonic range in air.</p>
              <p>Find the lowest Mach number at which the oblique shock can be attached to its nose, and the shock angle at that moment.</p>`,
            answers: [{ label: 'M<sub>1,min</sub>', unit: '', value: M, tol: { rel: 0.015 } }, { label: 'β', unit: '°', value: deg(bm.b), tol: { abs: 0.6 } }],
            steps: [`The shock stays attached while $\\theta \\le \\theta_{max}(M_1)$, and $\\theta_{max}$ grows with $M_1$. The limit is the Mach number whose maximum deflection equals the wedge angle:
                $$\\theta_{max}(M_{1,min}) = ${L(deg(th))}^\\circ$$`,
              `For each trial $M_1$, find $\\theta_{max}$ as the peak of $${tbm}$ over $\\beta$; iterate on $M_1$ (or read off the θ<sub>max</sub> line of the chart):
                $$M_{1,min} = ${L(M)}, \\qquad \\beta = ${L(deg(bm.b))}^\\circ$$`,
              `Below this Mach number the shock detaches and stands in front of the nose.`] };
        }
        let M, th, b, s;
        do { M = rnd(1.8, 4, 0.1); th = rad(rnd(5, 22, 1)); b = betaWeak(M, th); } while (!b);
        s = obl(M, b, th); const pr = +s.pr.toPrecision(3), Mn = Math.sqrt((pr - 1) * (G + 1) / (2 * G) + 1), bb = Math.asin(Mn / M), tt = thetaOf(M, bb), p1 = rnd(10, 60, 1);
        return {
          text: `<p>A wind tunnel runs with air at $M_1 = ${M}$ and $p_1 = ${p1}$ kPa. A pressure tap on a ramp, behind the attached weak oblique shock, reads
            $p_2 = ${f(pr * p1)}$ kPa.</p><p>Find the normal Mach number, the shock angle and the ramp angle.</p>`,
          answers: [{ label: 'M<sub>n,1</sub>', unit: '', value: Mn, tol: { rel: 0.01 } }, { label: 'β', unit: '°', value: deg(bb), tol: { abs: 0.3 } },
            { label: 'θ', unit: '°', value: deg(tt), tol: { abs: 0.3 } }],
          steps: [`Invert the pressure jump, which depends only on the normal component:
              $$\\frac{p_2}{p_1} = ${L(pr)}, \\qquad M_{n,1}^2 = 1 + \\frac{\\gamma + 1}{2\\gamma}\\left(\\frac{p_2}{p_1} - 1\\right) = 1 + 0.8571 \\times (${L(pr)} - 1) \\quad\\Rightarrow\\quad M_{n,1} = ${L(Mn)}$$`,
            `$$\\sin\\beta = \\frac{M_{n,1}}{M_1} = \\frac{${L(Mn)}}{${L(M)}} \\quad\\Rightarrow\\quad \\beta = ${L(deg(bb))}^\\circ$$`,
            `$$${tbm}$$ $$\\theta = ${L(deg(tt))}^\\circ$$`] };
      }
    }
  ]);
})();
