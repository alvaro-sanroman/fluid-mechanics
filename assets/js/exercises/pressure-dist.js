/* Exercises for lesson 24: airfoil pressure distributions */
(() => {
  const { rnd, pick, f, tex: L, deg, rad } = EX;
  const cpStar = M => 2 / (1.4 * M * M) * (Math.pow((2 + 0.4 * M * M) / 2.4, 3.5) - 1);
  const mcritPG = c0 => { let lo = 0.05, hi = 0.999; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; c0 / Math.sqrt(1 - m * m) > cpStar(m) ? lo = m : hi = m; } return (lo + hi) / 2; };

  EX.register('pressure-dist', [
    {
      title: 'Reading a pressure distribution',
      versions: ['Local speeds', 'Lift of an idealised distribution', 'Centre of pressure'],
      gen(v) {
        if (v === 0) {
          const V = rnd(40, 90, 1), cp = -rnd(0.5, 2.5, 0.05), cpte = rnd(0.05, 0.25, 0.01), rho = 1.225;
          return {
            text: `<p>An airfoil flies at $V_\\infty = ${V}$ m/s at sea level ($\\rho = 1.225$ kg/m³). Its suction peak is $C_{p,min} = ${f(cp)}$, and the pressure at the trailing edge is $C_{p,TE} = ${cpte}$.</p>
              <p>Find the flow speed at the suction peak, the speed at the trailing edge, and the pressure rise (in Pa) the upper boundary layer must climb between them.</p>`,
            answers: [{ label: 'V<sub>peak</sub>', unit: 'm/s', value: V * Math.sqrt(1 - cp), tol: { rel: 0.01 } }, { label: 'V<sub>TE</sub>', unit: 'm/s', value: V * Math.sqrt(1 - cpte), tol: { rel: 0.01 } },
              { label: 'Δp', unit: 'Pa', value: 0.5 * rho * V * V * (cpte - cp), tol: { rel: 0.01 } }],
            steps: [`$$C_p = 1 - \\left(\\frac{V}{V_\\infty}\\right)^2 \\quad\\Rightarrow\\quad V = V_\\infty\\sqrt{1 - C_p}$$
                $$V_{peak} = ${V}\\sqrt{1 - (${L(cp)})} = ${L(V * Math.sqrt(1 - cp))}\\ \\text{m/s}, \\qquad V_{TE} = ${V}\\sqrt{1 - ${cpte}} = ${L(V * Math.sqrt(1 - cpte))}\\ \\text{m/s}$$`,
              `$$\\Delta p = q_\\infty(C_{p,TE} - C_{p,min}) = \\tfrac{1}{2} \\times 1.225 \\times ${V}^2 \\times (${cpte} - (${L(cp)})) = ${L(0.5 * rho * V * V * (cpte - cp))}\\ \\text{Pa}$$`] };
        }
        if (v === 1) {
          const a = rnd(0.6, 1.4, 0.05), xr = rnd(0.3, 0.7, 0.05), cte = rnd(0.1, 0.2, 0.01), b = rnd(0.1, 0.5, 0.05);
          // upper: Cp = −a on [0, xr], then linear to cte at x = 1; lower: Cp = +b everywhere
          const up = a * xr + (1 - xr) * (a - cte) / 2, cl = b + up;
          return {
            text: `<p>An idealised "roof-top" pressure distribution: on the upper surface $C_p = -${a}$ from the leading edge to $x/c = ${xr}$, then a straight-line recovery to $C_p = ${cte}$ at the trailing edge.
              On the lower surface $C_p = +${b}$ along the whole chord.</p><p>Find the section lift coefficient.</p>`,
            answers: [{ label: 'c<sub>l</sub>', unit: '', value: cl, tol: { rel: 0.01 } }],
            steps: [`$$c_l = \\int_0^1 (C_{p,l} - C_{p,u})\\,d\\frac{x}{c} = \\int_0^1 C_{p,l}\\,d\\frac{x}{c} - \\int_0^1 C_{p,u}\\,d\\frac{x}{c}$$`,
              `Lower surface: $\\int C_{p,l} = ${b}$. Upper surface, a rectangle plus a trapezoid:
                $$\\int_0^1 C_{p,u} = -${a} \\times ${xr} + (1 - ${xr})\\frac{-${a} + ${cte}}{2} = ${L(-up)}$$`,
              `$$c_l = ${b} - (${L(-up)}) = ${L(cl)}$$`] };
        }
        const q1 = rnd(0.8, 2, 0.1), x1 = rnd(0.1, 0.3, 0.05), q2 = rnd(0.2, 0.8, 0.1);
        // load ΔCp: triangle from q1 at x=0 ... simpler: two blocks: q1 on [0,x1], q2 on [x1,1]
        const cl = q1 * x1 + q2 * (1 - x1), mle = -(q1 * x1 * x1 / 2 + q2 * (1 - x1 * x1) / 2), xcp = -mle / cl, cm4 = mle + cl / 4;
        return {
          text: `<p>A simplified load distribution: $\\Delta C_p = C_{p,l} - C_{p,u} = ${q1}$ from the leading edge to $x/c = ${x1}$, and $\\Delta C_p = ${q2}$ from there to the trailing edge.</p>
            <p>Find the lift coefficient, the pitching moment about the leading edge (nose-up positive), the centre of pressure and the moment about the quarter chord.</p>`,
          answers: [{ label: 'c<sub>l</sub>', unit: '', value: cl, tol: { rel: 0.01 } }, { label: 'c<sub>m,LE</sub>', unit: '', value: mle, tol: { rel: 0.01 } },
            { label: 'x<sub>cp</sub>/c', unit: '', value: xcp, tol: { rel: 0.01 } }, { label: 'c<sub>m,c/4</sub>', unit: '', value: cm4, tol: { rel: 0.02, abs: 0.002 } }],
          steps: [`$$c_l = \\int_0^1\\Delta C_p\\,dx = ${q1} \\times ${x1} + ${q2} \\times (1 - ${x1}) = ${L(cl)}$$`,
            `Lift acting at distance $x$ behind the nose pitches it down: $$c_{m,LE} = -\\int_0^1\\Delta C_p\\,x\\,dx = -\\left[${q1}\\frac{${x1}^2}{2} + ${q2}\\frac{1 - ${x1}^2}{2}\\right] = ${L(mle)}$$`,
            `$$\\frac{x_{cp}}{c} = -\\frac{c_{m,LE}}{c_l} = ${L(xcp)}, \\qquad c_{m,c/4} = c_{m,LE} + \\frac{c_l}{4} = ${L(cm4)}$$`] };
      }
    },
    {
      title: 'Peaky or roof-top',
      versions: ['Same lift, two shapes', 'Critical Mach of each', 'Laminar run'],
      gen(v) {
        if (v < 2) {
          const A = rnd(0.5, 0.9, 0.05), xr = rnd(0.4, 0.6, 0.05);
          // roof-top: −Cp = r on [0, xr], linear to 0 at 1 → area r (1 + xr)/2 = A; peaky: triangle 0→peak at 0.05 then linear to 0 → area p/2 = A
          const r = 2 * A / (1 + xr), pk = 2 * A;
          if (v === 0) return {
            text: `<p>Two upper-surface distributions give the same suction contribution to lift, $\\int -C_{p,u}\\,dx/c = ${A}$. The <b>roof-top</b> has a constant $-C_p$ up to $x/c = ${xr}$
              and then recovers linearly to zero at the trailing edge. The <b>peaky</b> one rises almost at once to a peak and then recovers linearly to zero (a triangle of base 1).</p>
              <p>Find the peak $C_{p,min}$ of each.</p>`,
            answers: [{ label: 'C<sub>p,min</sub> roof-top', unit: '', value: -r, tol: { rel: 0.01 } }, { label: 'C<sub>p,min</sub> peaky', unit: '', value: -pk, tol: { rel: 0.01 } }],
            steps: [`Roof-top area (rectangle + triangle): $$r\\,x_r + r\\frac{1 - x_r}{2} = r\\frac{1 + x_r}{2} = ${A} \\quad\\Rightarrow\\quad r = \\frac{2 \\times ${A}}{1 + ${xr}} = ${L(r)}, \\quad C_{p,min} = ${L(-r)}$$`,
              `Peaky (triangle of base 1): $$\\frac{p}{2} = ${A} \\quad\\Rightarrow\\quad C_{p,min} = -${L(pk)}$$ For the same lift the roof-top needs a much lower peak.`] };
          const m1 = mcritPG(-r), m2 = mcritPG(-pk);
          return {
            text: `<p>Same two distributions as before (equal suction area ${A}, roof-top to $x/c = ${xr}$), measured at low speed. So $C_{p,min,0} = ${f(-r, 3)}$ for the roof-top and $${f(-pk, 3)}$ for the peaky one.</p>
              <p>Using Prandtl–Glauert and $C_p^*$, estimate the critical Mach number of each.</p>`,
            answers: [{ label: 'M<sub>crit</sub> roof-top', unit: '', value: m1, tol: { rel: 0.01 } }, { label: 'M<sub>crit</sub> peaky', unit: '', value: m2, tol: { rel: 0.01 } }],
            steps: [`Solve $\\dfrac{C_{p,min,0}}{\\sqrt{1 - M^2}} = C_p^*(M) = \\dfrac{2}{1.4M^2}\\left[\\left(\\dfrac{2 + 0.4M^2}{2.4}\\right)^{3.5} - 1\\right]$ for each (numerically or from the chart of lesson 12):`,
              `$$\\text{roof-top: } M_{crit} = ${L(m1)}, \\qquad \\text{peaky: } M_{crit} = ${L(m2)}$$ Spreading the load lets the airfoil fly ${f(m1 - m2, 2)} faster in Mach number before any supersonic flow appears.`] };
        }
        const V = rnd(40, 80, 1), c = rnd(1, 3, 0.1), nu = 1.46e-5, xs = rnd(0.2, 0.6, 0.05), Rec = V * c / nu, Rex = Rec * xs;
        return {
          text: `<p>A laminar-flow section keeps a favourable pressure gradient on its upper surface up to $x/c = ${xs}$. It flies at $V_\\infty = ${V}$ m/s with chord ${c} m ($\\nu = 1.46 \\times 10^{-5}$ m²/s).</p>
            <p>Find the chord Reynolds number and the Reynolds number based on the length of the favourable run; transition is then expected close to the start of the adverse gradient.</p>`,
          answers: [{ label: 'Re<sub>c</sub>', unit: '', value: Rec, tol: { rel: 0.01 } }, { label: 'Re<sub>x</sub>', unit: '', value: Rex, tol: { rel: 0.01 } }],
          steps: [`$$Re_c = \\frac{V_\\infty c}{\\nu} = \\frac{${V} \\times ${c}}{1.46 \\times 10^{-5}} = ${L(Rec)}$$`,
            `$$Re_x = Re_c\\,\\frac{x}{c} = ${L(Rec)} \\times ${xs} = ${L(Rex)}$$ Far above the flat-plate value of about $5 \\times 10^5$: the favourable gradient is what keeps the layer laminar this long.`] };
      }
    },
    {
      title: 'Camber, moment and ideal angle',
      versions: ['Thin-airfoil c_l and c_m', 'Moving the camber aft', 'Ideal angle of attack'],
      gen(v) {
        const T = (m, p, a) => AF.thin(m, p, a);
        if (v === 0) {
          const m = pick([2, 3, 4]), p = pick([3, 4, 5]), a = rnd(0, 6, 0.5), r = T(m / 100, p / 10, rad(a));
          return {
            text: `<p>A NACA ${m}${p}12 airfoil (thin-airfoil theory) is at $\\alpha = ${a}^\\circ$.</p><p>Find its zero-lift angle, lift coefficient, moment coefficient about the quarter chord and centre of pressure.</p>`,
            answers: [{ label: 'α<sub>L=0</sub>', unit: '°', value: deg(r.aL0), tol: { abs: 0.05 } }, { label: 'c<sub>l</sub>', unit: '', value: r.cl, tol: { rel: 0.01 } },
              { label: 'c<sub>m,c/4</sub>', unit: '', value: r.cmc4, tol: { rel: 0.01 } }, { label: 'x<sub>cp</sub>/c', unit: '', value: r.xcp, tol: { rel: 0.015 } }],
            steps: [`Thin-airfoil theory with the NACA camber line ($m = ${m / 100}$, $p = ${p / 10}$), from the Fourier coefficients of $dz/dx$ (lesson 04):
                $$\\alpha_{L=0} = -\\frac{1}{\\pi}\\int_0^\\pi\\frac{dz}{dx}(\\cos\\theta - 1)\\,d\\theta = ${L(deg(r.aL0))}^\\circ$$`,
              `$$c_l = 2\\pi(\\alpha - \\alpha_{L=0}) = 2\\pi \\times ${L(rad(a) - r.aL0)} = ${L(r.cl)}$$`,
              `$$c_{m,c/4} = \\frac{\\pi}{4}(A_2 - A_1) = ${L(r.cmc4)}, \\qquad \\frac{x_{cp}}{c} = \\frac{1}{4}\\left(1 + \\frac{\\pi}{c_l}(A_1 - A_2)\\right) = ${L(r.xcp)}$$`] };
        }
        if (v === 1) {
          const m = pick([2, 3, 4]), p1 = 3, p2 = pick([5, 6, 7]), a = rnd(2, 5, 0.5), r1 = T(m / 100, p1 / 10, rad(a)), r2 = T(m / 100, p2 / 10, rad(a));
          return {
            text: `<p>Two sections with ${m}% camber, one with maximum camber at 30% chord and one at ${p2 * 10}% chord, both at $\\alpha = ${a}^\\circ$ (thin-airfoil theory).</p>
              <p>Find $c_l$ and $c_{m,c/4}$ for each.</p>`,
            answers: [{ label: 'c<sub>l</sub> (30%)', unit: '', value: r1.cl, tol: { rel: 0.01 } }, { label: 'c<sub>m</sub> (30%)', unit: '', value: r1.cmc4, tol: { rel: 0.01 } },
              { label: `c<sub>l</sub> (${p2 * 10}%)`, unit: '', value: r2.cl, tol: { rel: 0.01 } }, { label: `c<sub>m</sub> (${p2 * 10}%)`, unit: '', value: r2.cmc4, tol: { rel: 0.01 } }],
            steps: [`$$c_l = 2\\pi(\\alpha - \\alpha_{L=0}), \\qquad c_{m,c/4} = \\frac{\\pi}{4}(A_2 - A_1)$$`,
              `Camber at 30%: $\\alpha_{L=0} = ${L(deg(r1.aL0))}^\\circ$, $$c_l = ${L(r1.cl)}, \\qquad c_{m,c/4} = ${L(r1.cmc4)}$$`,
              `Camber at ${p2 * 10}%: $\\alpha_{L=0} = ${L(deg(r2.aL0))}^\\circ$, $$c_l = ${L(r2.cl)}, \\qquad c_{m,c/4} = ${L(r2.cmc4)}$$ Aft camber gives more lift at the same angle, paid for with a more negative (nose-down) moment.`] };
        }
        const m = pick([2, 3, 4, 5]), p = pick([3, 4, 5]), r0 = T(m / 100, p / 10, 0), aid = -r0.A[0], ri = T(m / 100, p / 10, aid);
        return {
          text: `<p>For a NACA ${m}${p}12 camber line, the ideal angle of attack is the angle at which the flow meets the leading edge smoothly (thin-airfoil coefficient $A_0 = 0$, no leading-edge suction peak).</p>
            <p>Find the ideal angle and the lift coefficient there (the design lift coefficient).</p>`,
          answers: [{ label: 'α<sub>ideal</sub>', unit: '°', value: deg(aid), tol: { abs: 0.05 } }, { label: 'c<sub>l,ideal</sub>', unit: '', value: ri.cl, tol: { rel: 0.01 } }],
          steps: [`$$A_0 = \\alpha - \\frac{1}{\\pi}\\int_0^\\pi\\frac{dz}{dx}\\,d\\theta = 0 \\quad\\Rightarrow\\quad \\alpha_{ideal} = \\frac{1}{\\pi}\\int_0^\\pi\\frac{dz}{dx}\\,d\\theta = ${L(aid)}\\ \\text{rad} = ${L(deg(aid))}^\\circ$$`,
            `$$c_{l,ideal} = \\pi(2A_0 + A_1) = \\pi A_1 = ${L(ri.cl)}$$ At this angle all the lift comes from camber, spread along the chord.`] };
      }
    }
  ]);
})();
