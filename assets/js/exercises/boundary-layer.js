/* Exercises for lesson 13: the boundary layer idea (flat plate, zero pressure gradient) */
(() => {
  const { rnd, pick, f, tex: L } = EX;
  const FLUIDS = [{ name: 'Air', nu: 1.50e-5 }, { name: 'Water', nu: 1.00e-6 }, { name: 'SAE 30 oil', nu: 3.25e-4 }];

  EX.register('boundary-layer', [
    {
      title: 'How thick is the boundary layer?',
      versions: ['Given the speed', 'Speed for a thickness'],
      gen(v) {
        const fl = pick(FLUIDS), Lp = rnd(0.1, 1, 0.05);
        let U, d;
        if (v === 0) U = +(rnd(2e4, 4.5e5, 1e3) * fl.nu / Lp).toPrecision(2);
        else { d = +(4.91 * Lp / Math.sqrt(rnd(2e4, 4.5e5, 1e3)) * 1000).toPrecision(2) / 1000; U = fl.nu * Lp * Math.pow(4.91 / d, 2); }
        const Re = U * Lp / fl.nu; if (v === 0) d = 4.91 * Lp / Math.sqrt(Re);
        const ds = 1.721 * Lp / Math.sqrt(Re);
        if (v === 0) return {
          text: `<p>${fl.name} ($\\nu = ${L(fl.nu)}$ m²/s) flows at $U_\\infty = ${U}$ m/s along a smooth flat plate $L = ${Lp}$ m long. Assume a laminar boundary layer.</p>
            <p>Find the Reynolds number at the trailing edge, $\\delta_{99}$ and the displacement thickness there.</p>`,
          answers: [{ label: 'Re<sub>L</sub>', unit: '', value: Re }, { label: 'δ<sub>99</sub>', unit: 'mm', value: d * 1000 }, { label: 'δ*', unit: 'mm', value: ds * 1000 }],
          steps: [`$$Re_L = \\frac{U_\\infty L}{\\nu} = \\frac{${U} \\times ${Lp}}{${L(fl.nu)}} = ${L(Re)}$$ Below about $5\\times10^5$, so laminar is a fair assumption.`,
            `Laminar flat plate (Blasius): $$\\delta_{99} = \\frac{4.91L}{\\sqrt{Re_L}} = \\frac{4.91 \\times ${Lp}}{\\sqrt{${L(Re)}}} = ${L(d * 1000)}\\ \\text{mm}$$`,
            `$$\\delta^* = \\frac{1.721L}{\\sqrt{Re_L}} = ${L(ds * 1000)}\\ \\text{mm}$$`] };
        return {
          text: `<p>${fl.name} ($\\nu = ${L(fl.nu)}$ m²/s) flows along a smooth flat plate $L = ${Lp}$ m long. The laminar boundary layer should be
            $\\delta_{99} = ${f(d * 1000)}$ mm thick at the trailing edge.</p><p>What free-stream speed gives that, and what is $Re_L$?</p>`,
          answers: [{ label: 'U<sub>∞</sub>', unit: 'm/s', value: U }, { label: 'Re<sub>L</sub>', unit: '', value: Re }],
          steps: [`$$\\delta_{99} = \\frac{4.91L}{\\sqrt{U_\\infty L/\\nu}} = 4.91\\sqrt{\\frac{\\nu L}{U_\\infty}} \\quad\\Rightarrow\\quad U_\\infty = \\nu L\\left(\\frac{4.91}{\\delta_{99}}\\right)^2 = ${L(fl.nu)} \\times ${Lp} \\times \\left(\\frac{4.91}{${L(d)}}\\right)^2 = ${L(U)}\\ \\text{m/s}$$`,
            `$$Re_L = \\frac{U_\\infty L}{\\nu} = ${L(Re)}$$ ${Re < 5e5 ? 'This is below about $5\\times10^5$, so the laminar assumption holds.' : ''}`] };
      }
    },
    {
      title: 'Where does transition start?',
      versions: ['Given the speed', 'Longest laminar plate', 'Disturbed free stream'],
      gen(v) {
        const fl = pick(FLUIDS.slice(0, 2)), U = fl.name === 'Air' ? rnd(5, 60, 1) : rnd(0.5, 5, 0.1);
        const Rec = v === 2 ? rnd(2e5, 4e5, 5e4) : 5e5;
        const note = v === 2 ? `The free stream is turbulent, so transition starts early, at $Re_{x} = ${L(Rec)}$.` : `Take transition to start at $Re_{x} = 5\\times10^5$.`;
        if (v === 1) {
          const Lp = rnd(0.2, 3, 0.1), Umax = Rec * fl.nu / Lp;
          return {
            text: `<p>${fl.name} ($\\nu = ${L(fl.nu)}$ m²/s) flows along a smooth flat plate $L = ${Lp}$ m long. ${note}</p>
              <p>Up to what speed is the boundary layer laminar along the whole plate, and how thick is it at the trailing edge at that speed?</p>`,
            answers: [{ label: 'U<sub>max</sub>', unit: 'm/s', value: Umax }, { label: 'δ<sub>99</sub>', unit: 'mm', value: 4.91 * Lp / Math.sqrt(Rec) * 1000 }],
            steps: [`Transition reaches the trailing edge when $Re_L = 5\\times10^5$: $$U_{max} = \\frac{5\\times10^5\\,\\nu}{L} = \\frac{5\\times10^5 \\times ${L(fl.nu)}}{${Lp}} = ${L(Umax)}\\ \\text{m/s}$$`,
              `$$\\delta_{99} = \\frac{4.91L}{\\sqrt{Re_L}} = \\frac{4.91 \\times ${Lp}}{\\sqrt{5\\times10^5}} = ${L(4.91 * Lp / Math.sqrt(Rec) * 1000)}\\ \\text{mm}$$`] };
        }
        const x = Rec * fl.nu / U, d = 4.91 * x / Math.sqrt(Rec);
        return {
          text: `<p>${fl.name} ($\\nu = ${L(fl.nu)}$ m²/s) flows at $U_\\infty = ${U}$ m/s along a smooth flat plate. ${note}</p>
            <p>How far from the leading edge does transition start, and how thick is the laminar layer just before it?</p>`,
          answers: [{ label: 'x<sub>tr</sub>', unit: 'm', value: x }, { label: 'δ<sub>99</sub>', unit: 'mm', value: d * 1000 }],
          steps: [`$$x_{tr} = \\frac{Re_{x,tr}\\,\\nu}{U_\\infty} = \\frac{${L(Rec)} \\times ${L(fl.nu)}}{${U}} = ${L(x)}\\ \\text{m}$$`,
            `$$\\delta_{99} = \\frac{4.91\\,x_{tr}}{\\sqrt{Re_{x,tr}}} = \\frac{4.91 \\times ${L(x)}}{\\sqrt{${L(Rec)}}} = ${L(d * 1000)}\\ \\text{mm}$$`] };
      }
    },
    {
      title: 'Scaling the boundary layer',
      versions: ['Further down the plate', 'Faster flow', 'Another fluid'],
      gen(v) {
        const d1 = rnd(1, 6, 0.1), law = `For a laminar layer $\\delta_{99} = 4.91\\sqrt{\\nu x/U_\\infty}$.`;
        if (v === 0) {
          const x1 = rnd(0.1, 0.5, 0.05), x2 = +(x1 * rnd(1.5, 4, 0.5)).toFixed(2), d2 = d1 * Math.sqrt(x2 / x1);
          return { text: `<p>In a laminar flat-plate boundary layer $\\delta_{99} = ${d1}$ mm at $x = ${x1}$ m. The layer stays laminar.</p><p>How thick is it at $x = ${x2}$ m?</p>`,
            answers: [{ label: 'δ<sub>99</sub>', unit: 'mm', value: d2 }],
            steps: [`${law} At fixed speed $\\delta \\propto \\sqrt{x}$: $$\\delta_2 = \\delta_1\\sqrt{\\frac{x_2}{x_1}} = ${d1}\\sqrt{\\frac{${x2}}{${x1}}} = ${L(d2)}\\ \\text{mm}$$`] };
        }
        if (v === 1) {
          const s = rnd(1.5, 4, 0.5), d2 = d1 / Math.sqrt(s);
          return { text: `<p>At a station on a flat plate the laminar layer is $\\delta_{99} = ${d1}$ mm thick. The free-stream speed is multiplied by ${s}, and the layer stays laminar.</p>
              <p>How thick is it at the same station now?</p>`,
            answers: [{ label: 'δ<sub>99</sub>', unit: 'mm', value: d2 }],
            steps: [`${law} At a fixed station $\\delta \\propto 1/\\sqrt{U_\\infty}$: $$\\delta_2 = \\frac{\\delta_1}{\\sqrt{U_2/U_1}} = \\frac{${d1}}{\\sqrt{${s}}} = ${L(d2)}\\ \\text{mm}$$`] };
        }
        const d2 = d1 * Math.sqrt(1.00e-6 / 1.50e-5);
        return { text: `<p>A model plate in a wind tunnel has a laminar layer $\\delta_{99} = ${d1}$ mm thick at some station (air, $\\nu = 1.50\\times10^{-5}$ m²/s).
            The same plate is tested in a water tunnel ($\\nu = 1.00\\times10^{-6}$ m²/s) at the same speed, and the layer stays laminar.</p><p>How thick is it at the same station in water?</p>`,
          answers: [{ label: 'δ<sub>99</sub>', unit: 'mm', value: d2 }],
          steps: [`${law} At the same station and speed $\\delta \\propto \\sqrt{\\nu}$: $$\\delta_{water} = \\delta_{air}\\sqrt{\\frac{\\nu_{water}}{\\nu_{air}}} = ${d1}\\sqrt{\\frac{1.00\\times10^{-6}}{1.50\\times10^{-5}}} = ${L(d2)}\\ \\text{mm}$$`] };
      }
    },
  ]);
})();
