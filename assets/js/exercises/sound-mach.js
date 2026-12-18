/* Exercises for lesson 07: speed of sound and Mach number */
(() => {
  const { rnd, f, tex: L, deg } = EX;
  const G = 1.4, R = 287;
  const isaT = h => h <= 11000 ? 288.15 - 0.0065 * h : 216.65;   // standard atmosphere, up to 20 km

  EX.register('sound-mach', [
    {
      title: 'Mach number in flight',
      versions: ['Subsonic', 'Supersonic', 'Speed for a Mach number'],
      gen(v) {
        const h = rnd(0, 18000, 500), T = isaT(h), a = Math.sqrt(G * R * T);
        const atm = `at ${f(h / 1000)} km altitude, where the standard atmosphere gives $T = ${L(T)}$ K. Use $\\gamma = 1.4$ and $R = 287$ J/(kg·K).`;
        if (v === 2) {
          const M = rnd(0.5, 2.5, 0.05), V = M * a;
          return {
            text: `<p>An aircraft must fly at Mach ${M} ${atm}</p><p>Find the speed of sound and the flight speed in m/s and in km/h.</p>`,
            answers: [{ label: 'a', unit: 'm/s', value: a }, { label: 'V', unit: 'm/s', value: V }, { label: 'V', unit: 'km/h', value: V * 3.6 }],
            steps: [`$$a = \\sqrt{\\gamma R T} = \\sqrt{1.4 \\times 287 \\times ${L(T)}} = ${L(a)}\\ \\text{m/s}$$`,
              `$$V = M a = ${M} \\times ${L(a)} = ${L(V)}\\ \\text{m/s} = ${L(V * 3.6)}\\ \\text{km/h}$$`] };
        }
        const Mt = v === 0 ? rnd(0.4, 0.95, 0.01) : rnd(1.1, 2.4, 0.05);
        const Vkmh = Math.round(Mt * a * 3.6 / 5) * 5, V = Vkmh / 3.6, M = V / a, mu = deg(Math.asin(Math.min(1, 1 / M))), T0 = T * (1 + 0.2 * M * M);
        return {
          text: `<p>An aircraft flies at ${Vkmh} km/h ${atm}</p><p>Find the speed of sound, the flight Mach number and ${v === 0 ? 'the total temperature on the nose (stagnation point)' : 'the Mach angle'}.</p>`,
          answers: [{ label: 'a', unit: 'm/s', value: a }, { label: 'M', unit: '', value: M, tol: { abs: 0.005 } },
            v === 0 ? { label: 'T<sub>0</sub>', unit: 'K', value: T0, tol: { abs: 0.5 } } : { label: 'μ', unit: '°', value: mu, tol: { abs: 0.2 } }],
          steps: [`$$a = \\sqrt{\\gamma R T} = \\sqrt{1.4 \\times 287 \\times ${L(T)}} = ${L(a)}\\ \\text{m/s}$$`,
            `With $V = ${Vkmh}/3.6 = ${L(V)}$ m/s: $$M = \\frac{V}{a} = \\frac{${L(V)}}{${L(a)}} = ${L(M)}$$`,
            v === 0 ? `Air brought to rest adiabatically on the nose: $$T_0 = T\\left(1 + \\frac{\\gamma-1}{2}M^2\\right) = ${L(T)} \\times (1 + 0.2 \\times ${L(M)}^2) = ${L(T0)}\\ \\text{K}$$`
                    : `$$\\mu = \\arcsin\\frac{1}{M} = \\arcsin\\frac{1}{${L(M)}} = ${L(mu)}^\\circ$$`] };
      }
    },
    {
      title: 'When do you hear the boom?',
      versions: ['Given the Mach number', 'Given the delay'],
      gen(v) {
        const H = rnd(5000, 15000, 500), T = isaT(H), a = Math.sqrt(G * R * T);
        const setup = `A jet flies level at ${f(H / 1000)} km altitude, straight over an observer. Take the air as uniform at the flight temperature $T = ${L(T)}$ K
          ($\\gamma = 1.4$, $R = 287$ J/(kg·K)), so the Mach cone has straight sides.`;
        let M, t;
        if (v === 0) { M = rnd(1.2, 3, 0.1); t = H * Math.sqrt(M * M - 1) / (M * a); }
        else { t = +(H * Math.sqrt(rnd(1.2, 3, 0.1) ** 2 - 1) / (rnd(1.2, 3, 0.1) * a)).toPrecision(3); const q = t * a / H; M = 1 / Math.sqrt(1 - q * q); if (!isFinite(M) || q >= 0.98) return this.gen(v); }
        const mu = Math.asin(1 / M), d = H / Math.tan(mu), V = M * a;
        if (v === 0) return {
          text: `<p>${setup} It flies at Mach ${M}.</p><p>Find the Mach angle and how long after the jet passes overhead the observer hears the boom.</p>`,
          answers: [{ label: 'μ', unit: '°', value: deg(mu), tol: { abs: 0.2 } }, { label: 't', unit: 's', value: t, tol: { rel: 0.015 } }],
          steps: [`$$\\mu = \\arcsin\\frac{1}{M} = \\arcsin\\frac{1}{${M}} = ${L(deg(mu))}^\\circ$$`,
            `The boom arrives when the cone reaches the ground; the jet is then ahead by $$d = \\frac{H}{\\tan\\mu} = \\frac{${H}}{\\tan ${L(deg(mu))}^\\circ} = ${L(d)}\\ \\text{m}$$`,
            `With $a = \\sqrt{\\gamma R T} = ${L(a)}$ m/s and $V = Ma = ${L(V)}$ m/s: $$t = \\frac{d}{V} = \\frac{${L(d)}}{${L(V)}} = ${L(t)}\\ \\text{s}$$`] };
        const q = t * a / H;
        return {
          text: `<p>${setup} The observer hears the boom ${t} s after the jet passes overhead.</p><p>Find the Mach number of the jet and the Mach angle.</p>`,
          answers: [{ label: 'M', unit: '', value: M, tol: { abs: 0.01 } }, { label: 'μ', unit: '°', value: deg(mu), tol: { abs: 0.2 } }],
          steps: [`With $d = H/\\tan\\mu$, $\\tan\\mu = 1/\\sqrt{M^2-1}$ and $V = Ma$: $$t = \\frac{H\\sqrt{M^2-1}}{M a} \\quad\\Rightarrow\\quad \\frac{\\sqrt{M^2-1}}{M} = \\frac{t a}{H}$$`,
            `With $a = \\sqrt{\\gamma R T} = ${L(a)}$ m/s: $$q = \\frac{t a}{H} = \\frac{${t} \\times ${L(a)}}{${H}} = ${L(q)}$$ Squaring, $1 - 1/M^2 = q^2$, so $$M = \\frac{1}{\\sqrt{1 - q^2}} = ${L(M)}$$`,
            `$$\\mu = \\arcsin\\frac{1}{M} = ${L(deg(mu))}^\\circ$$`] };
      }
    },
    {
      title: 'Is the flow compressible?',
      versions: ['Density limit', 'Subsonic Pitot tube', 'Error of Bernoulli'],
      gen(v) {
        const T = rnd(250, 300, 1), a = Math.sqrt(G * R * T);
        if (v === 0) {
          const X = rnd(1, 10, 0.5), r0 = 1 + X / 100, M = Math.sqrt(5 * (Math.pow(r0, 0.4) - 1)), V = M * a;
          return {
            text: `<p>Air at $T = ${T}$ K is brought to rest isentropically. Up to what speed does its density rise by less than ${X} % when stopped?
              Use $\\gamma = 1.4$, $R = 287$ J/(kg·K).</p><p>Find the Mach number and the speed.</p>`,
            answers: [{ label: 'M', unit: '', value: M, tol: { abs: 0.003 } }, { label: 'V', unit: 'm/s', value: V }],
            steps: [`A rise of ${X} % means $\\rho_0/\\rho = ${L(r0)}$. From $\\rho_0/\\rho = (1 + \\frac{\\gamma-1}{2}M^2)^{1/(\\gamma-1)}$:
              $$M = \\sqrt{\\frac{2}{\\gamma-1}\\left[\\left(\\frac{\\rho_0}{\\rho}\\right)^{\\gamma-1} - 1\\right]} = \\sqrt{5\\left[${L(r0)}^{0.4} - 1\\right]} = ${L(M)}$$`,
              `$$a = \\sqrt{\\gamma R T} = ${L(a)}\\ \\text{m/s}, \\qquad V = Ma = ${L(V)}\\ \\text{m/s}$$`] };
        }
        if (v === 1) {
          const p = rnd(30, 101, 1), p0 = +(p * Math.pow(1 + 0.2 * rnd(0.2, 0.9, 0.05) ** 2, 3.5)).toPrecision(4);
          const M = Math.sqrt(5 * (Math.pow(p0 / p, 1 / 3.5) - 1)), V = M * a;
          return {
            text: `<p>A Pitot tube in a subsonic air stream at $T = ${T}$ K reads $p_0 = ${p0}$ kPa, and a static port reads $p = ${p}$ kPa ($\\gamma = 1.4$, $R = 287$ J/(kg·K)).</p>
              <p>Find the Mach number and the speed.</p>`,
            answers: [{ label: 'M', unit: '', value: M, tol: { abs: 0.003 } }, { label: 'V', unit: 'm/s', value: V }],
            steps: [`The tube stops the flow isentropically: $$M = \\sqrt{\\frac{2}{\\gamma-1}\\left[\\left(\\frac{p_0}{p}\\right)^{\\frac{\\gamma-1}{\\gamma}} - 1\\right]} = \\sqrt{5\\left[\\left(\\frac{${p0}}{${p}}\\right)^{0.2857} - 1\\right]} = ${L(M)}$$`,
              `$$a = \\sqrt{\\gamma R T} = ${L(a)}\\ \\text{m/s}, \\qquad V = Ma = ${L(V)}\\ \\text{m/s}$$`] };
        }
        const M = rnd(0.2, 0.9, 0.05), ratio = (Math.pow(1 + 0.2 * M * M, 3.5) - 1) / (0.7 * M * M);
        return {
          text: `<p>A flow of air at Mach ${M} is brought to rest isentropically. Someone estimates $p_0 - p$ with the incompressible Bernoulli equation, $p_0 - p \\approx \\tfrac12\\rho V^2$.</p>
            <p>Find the true ratio $(p_0 - p)/(\\tfrac12\\rho V^2)$ and the error of the incompressible estimate, as a percentage of the true value.</p>`,
          answers: [{ label: '(p<sub>0</sub> − p)/(½ρV²)', unit: '', value: ratio, tol: { abs: 0.002 } }, { label: 'Error', unit: '%', value: (1 - 1 / ratio) * 100, tol: { abs: 0.1 } }],
          steps: [`Using $\\tfrac12\\rho V^2 = \\tfrac{\\gamma}{2} p M^2$ (because $a^2 = \\gamma p/\\rho$): $$\\frac{p_0 - p}{\\tfrac12\\rho V^2} = \\frac{p_0/p - 1}{\\tfrac{\\gamma}{2}M^2} = \\frac{(1 + 0.2M^2)^{3.5} - 1}{0.7M^2} = \\frac{(1 + 0.2 \\times ${M}^2)^{3.5} - 1}{0.7 \\times ${M}^2} = ${L(ratio)}$$`,
            `For small $M$ this is $1 + M^2/4 + \\dots$ The incompressible estimate is too low by $$1 - \\frac{1}{${L(ratio)}} = ${L((1 - 1 / ratio) * 100)}\\ \\%$$`] };
      }
    },
  ]);
})();
