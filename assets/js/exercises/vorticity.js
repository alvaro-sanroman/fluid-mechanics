/* Exercises for lesson 19: vorticity and circulation */
(() => {
  const { rnd, pick, f, tex: L } = EX;

  EX.register('vorticity', [
    {
      title: 'Circulation and Stokes\u2019 theorem',
      versions: ['Solid-body rotation', 'Free vortex', 'Rankine vortex'],
      gen(v) {
        if (v === 0) {
          const rpm = rnd(10, 120, 5), Om = rpm * 2 * Math.PI / 60, R = rnd(0.05, 0.3, 0.01), s = rnd(0.05, 0.2, 0.01);
          return {
            text: `<p>Water in a tank spins as a rigid body at ${rpm} rpm.</p><p>Find the vorticity, the circulation round a horizontal circle of radius ${R} m centred on the axis,
              and the circulation round a square of side ${s} m placed anywhere in the tank.</p>`,
            answers: [{ label: 'ω', unit: '1/s', value: 2 * Om, tol: { rel: 0.01 } }, { label: 'Γ circle', unit: 'm²/s', value: 2 * Math.PI * R * Om * R, tol: { rel: 0.01 } }, { label: 'Γ square', unit: 'm²/s', value: 2 * Om * s * s, tol: { rel: 0.01 } }],
            steps: [`$$\\Omega = \\frac{2\\pi \\times ${rpm}}{60} = ${L(Om)}\\ \\text{rad/s}, \\qquad v_\\theta = \\Omega r, \\qquad \\omega = \\frac{1}{r}\\frac{d(rv_\\theta)}{dr} = 2\\Omega = ${L(2 * Om)}\\ \\text{s}^{-1}$$`,
              `Line integral round the circle: $$\\Gamma = \\oint\\mathbf{V}\\cdot d\\mathbf{s} = v_\\theta(R)\\,2\\pi R = 2\\pi\\Omega R^2 = ${L(2 * Math.PI * Om * R * R)}\\ \\text{m}^2/\\text{s}$$ which equals $\\omega\\pi R^2$ (Stokes).`,
              `The vorticity is uniform, so for any loop $\\Gamma = \\omega A$: $$\\Gamma = ${L(2 * Om)} \\times ${L(s)}^2 = ${L(2 * Om * s * s)}\\ \\text{m}^2/\\text{s}$$ wherever the square is.`] };
        }
        if (v === 1) {
          const G = rnd(0.5, 5, 0.1), r = rnd(0.1, 1, 0.05), r1 = rnd(0.2, 0.5, 0.05), r2 = r1 + rnd(0.2, 0.6, 0.05), th = rnd(30, 120, 10);
          return {
            text: `<p>A free vortex has circulation $\\Gamma = ${G}$ m²/s. Find the swirl velocity at $r = ${r}$ m, the circulation round a circle of radius ${r} m centred on the axis,
              and the circulation round the annular sector between $r_1 = ${r1}$ m and $r_2 = ${f(r2)}$ m spanning ${th}° (which does not contain the axis).</p>`,
            answers: [{ label: 'v<sub>θ</sub>', unit: 'm/s', value: G / (2 * Math.PI * r), tol: { rel: 0.01 } }, { label: 'Γ circle', unit: 'm²/s', value: G, tol: { rel: 0.01 } }, { label: 'Γ sector', unit: 'm²/s', value: 0, tol: { abs: 0.01 } }],
            steps: [`$$v_\\theta = \\frac{\\Gamma}{2\\pi r} = \\frac{${G}}{2\\pi \\times ${r}} = ${L(G / (2 * Math.PI * r))}\\ \\text{m/s}$$`,
              `Round the circle $v_\\theta$ is tangent and constant: $\\oint\\mathbf{V}\\cdot d\\mathbf{s} = v_\\theta \\cdot 2\\pi r = \\Gamma = ${G}$ m²/s, for any radius.`,
              `For the sector, the radial sides give nothing ($\\mathbf{V}\\perp d\\mathbf{s}$) and the two arcs cancel:
                $$\\Gamma = \\frac{\\Gamma_v}{2\\pi r_2}\\,r_2\\theta - \\frac{\\Gamma_v}{2\\pi r_1}\\,r_1\\theta = 0$$ The flow is irrotational wherever $r &gt; 0$; the circulation lives on the axis.`] };
        }
        const G = rnd(1, 10, 0.5), rc = rnd(0.05, 0.3, 0.01), r = +(rc * rnd(0.3, 0.8, 0.05)).toFixed(3), wc = G / (Math.PI * rc * rc);
        return {
          text: `<p>A Rankine vortex has total circulation $\\Gamma = ${G}$ m²/s and core radius $r_c = ${rc}$ m.</p>
            <p>Find the maximum swirl velocity, the vorticity in the core, and the circulation round a circle of radius ${r} m centred on the axis.</p>`,
          answers: [{ label: 'v<sub>θ,max</sub>', unit: 'm/s', value: G / (2 * Math.PI * rc), tol: { rel: 0.01 } }, { label: 'ω<sub>core</sub>', unit: '1/s', value: wc, tol: { rel: 0.01 } }, { label: 'Γ(r)', unit: 'm²/s', value: G * r * r / (rc * rc), tol: { rel: 0.01 } }],
          steps: [`The swirl peaks at the edge of the core: $$v_{\\theta,max} = \\frac{\\Gamma}{2\\pi r_c} = \\frac{${G}}{2\\pi \\times ${rc}} = ${L(G / (2 * Math.PI * rc))}\\ \\text{m/s}$$`,
            `The core is in solid-body rotation with $\\Omega = v_{\\theta,max}/r_c$: $$\\omega = 2\\Omega = \\frac{\\Gamma}{\\pi r_c^2} = ${L(wc)}\\ \\text{s}^{-1}$$`,
            `Inside the core: $$\\Gamma(r) = \\omega\\pi r^2 = \\Gamma\\frac{r^2}{r_c^2} = ${G} \\times \\frac{${L(r)}^2}{${L(rc)}^2} = ${L(G * r * r / (rc * rc))}\\ \\text{m}^2/\\text{s}$$`] };
      }
    },
    {
      title: 'Kelvin, Helmholtz and stretching',
      versions: ['Stretching a vortex tube', 'Spin-up of a draining tank', 'Burgers vortex'],
      gen(v) {
        if (v === 0) {
          const L0 = rnd(0.1, 1, 0.05), k = rnd(1.5, 5, 0.5), d0 = rnd(5, 50, 1), w0 = rnd(5, 50, 1);
          return {
            text: `<p>A straight vortex tube in an inviscid, incompressible fluid has length ${L0} m, diameter ${d0} mm and uniform vorticity ${w0} s⁻¹. The flow stretches it to ${k} times its length.</p>
              <p>Find the new diameter, the new vorticity and the circulation before and after.</p>`,
            answers: [{ label: 'd', unit: 'mm', value: d0 / Math.sqrt(k), tol: { rel: 0.01 } }, { label: 'ω', unit: '1/s', value: w0 * k, tol: { rel: 0.01 } }, { label: 'Γ', unit: 'm²/s', value: w0 * Math.PI * (d0 / 2000) ** 2, tol: { rel: 0.01 } }],
            steps: [`The tube is made of the same fluid particles (Helmholtz), and its volume is constant: $$A_0L_0 = AL \\quad\\Rightarrow\\quad d = d_0\\sqrt{\\frac{L_0}{L}} = \\frac{${d0}}{\\sqrt{${k}}} = ${L(d0 / Math.sqrt(k))}\\ \\text{mm}$$`,
              `Kelvin: the circulation round the tube is constant, $\\Gamma = \\omega A$: $$\\Gamma = ${w0} \\times \\pi \\times (${L(d0 / 2000)})^2 = ${L(w0 * Math.PI * (d0 / 2000) ** 2)}\\ \\text{m}^2/\\text{s}$$`,
              `$$\\omega = \\frac{\\Gamma}{A} = \\omega_0\\frac{A_0}{A} = \\omega_0\\frac{L}{L_0} = ${w0} \\times ${k} = ${L(w0 * k)}\\ \\text{s}^{-1}$$`] };
        }
        if (v === 1) {
          const r1 = rnd(0.3, 1, 0.05), u1 = rnd(0.01, 0.1, 0.005), r2 = rnd(0.01, 0.05, 0.005), G = 2 * Math.PI * r1 * u1;
          return {
            text: `<p>Water in a large tank has a slight swirl: at radius ${r1} m it moves round at ${u1} m/s. When the drain opens, a ring of this water is drawn inwards to a radius of ${r2} m without friction.</p>
              <p>Find the circulation of the ring and its swirl velocity at the drain.</p>`,
            answers: [{ label: 'Γ', unit: 'm²/s', value: G, tol: { rel: 0.01 } }, { label: 'v<sub>θ,2</sub>', unit: 'm/s', value: u1 * r1 / r2, tol: { rel: 0.01 } }],
            steps: [`The ring of fluid is a material loop: $$\\Gamma = 2\\pi r_1v_1 = 2\\pi \\times ${r1} \\times ${u1} = ${L(G)}\\ \\text{m}^2/\\text{s}$$`,
              `Kelvin: $\\Gamma$ is conserved as the ring moves in: $$2\\pi r_2v_2 = 2\\pi r_1v_1 \\quad\\Rightarrow\\quad v_2 = v_1\\frac{r_1}{r_2} = ${u1} \\times \\frac{${r1}}{${r2}} = ${L(u1 * r1 / r2)}\\ \\text{m/s}$$ This is conservation of angular momentum per unit mass, $rv_\\theta$.`] };
        }
        const nu = pick([1.0e-6, 1.5e-5]), a = rnd(0.5, 50, 0.5), G = rnd(0.01, 1, 0.01), rc = Math.sqrt(4 * nu / a);
        return {
          text: `<p>A vortex of circulation $\\Gamma = ${G}$ m²/s is held in a steady axial straining flow ($u_z = az$, $u_r = -ar/2$) with $a = ${a}$ s⁻¹, in a fluid with $\\nu = ${f(nu)}$ m²/s.
            Stretching and viscous diffusion balance, giving a Burgers vortex with vorticity $\\omega = \\frac{\\Gamma}{\\pi r_c^2}e^{-r^2/r_c^2}$.</p><p>Find the core radius and the vorticity on the axis.</p>`,
          answers: [{ label: 'r<sub>c</sub>', unit: 'mm', value: rc * 1000, tol: { rel: 0.01 } }, { label: 'ω<sub>max</sub>', unit: '1/s', value: G / (Math.PI * rc * rc), tol: { rel: 0.01 } }],
          steps: [`The core radius evolves as $\\dfrac{dr_c^2}{dt} = -ar_c^2 + 4\\nu$; at equilibrium: $$r_c = \\sqrt{\\frac{4\\nu}{a}} = \\sqrt{\\frac{4 \\times ${L(nu)}}{${a}}} = ${L(rc)}\\ \\text{m}$$`,
            `$$\\omega_{max} = \\frac{\\Gamma}{\\pi r_c^2} = \\frac{${G}}{\\pi \\times (${L(rc)})^2} = ${L(G / (Math.PI * rc * rc))}\\ \\text{s}^{-1}$$ A stronger strain gives a thinner, more intense core with the same $\\Gamma$.`] };
      }
    },
    {
      title: 'Where vorticity comes from',
      versions: ['Boundary layer', 'Mixing layer', 'Crocco: entropy gradient'],
      gen(v) {
        if (v === 0) {
          const U = rnd(5, 50, 1), d = rnd(2, 20, 1), Lx = rnd(0.1, 2, 0.1);
          return {
            text: `<p>A boundary layer of thickness $\\delta = ${d}$ mm grows on a flat wall under a free stream $U = ${U}$ m/s.</p>
              <p>Find the circulation round a rectangle of length ${Lx} m along the wall that encloses the whole boundary layer (anticlockwise, $y$ up, flow in $+x$), and the mean vorticity in the layer.</p>`,
            answers: [{ label: 'Γ', unit: 'm²/s', value: -U * Lx, tol: { rel: 0.01 } }, { label: 'ω̄', unit: '1/s', value: -U / (d / 1000), tol: { rel: 0.01 } }],
            steps: [`Go round anticlockwise: along the wall ($u = 0$) nothing; up the downstream side and down the upstream side the $v$ contributions are negligible; along the top, from $x + L$ back to $x$, $u = U$ against the direction of travel:
                $$\\Gamma = \\oint\\mathbf{V}\\cdot d\\mathbf{s} \\approx -UL = -${U} \\times ${Lx} = ${L(-U * Lx)}\\ \\text{m}^2/\\text{s}$$`,
              `Per unit length of wall, $\\int_0^\\delta\\omega\\,dy = -\\int_0^\\delta\\frac{\\partial u}{\\partial y}dy = -U$, whatever the profile. Spread over the thickness:
                $$\\bar\\omega = -\\frac{U}{\\delta} = -\\frac{${U}}{${L(d / 1000)}} = ${L(-U / (d / 1000))}\\ \\text{s}^{-1}$$ The wall is a source of vorticity; the flow carries it downstream.`] };
        }
        if (v === 1) {
          const U1 = rnd(10, 60, 1), U2 = rnd(0, U1 * 0.7, 1);
          return {
            text: `<p>Two parallel streams at $U_1 = ${U1}$ m/s and $U_2 = ${U2}$ m/s meet at the trailing edge of a thin splitter plate and form a mixing layer.</p>
              <p>Find the circulation per unit length of the mixing layer, and the rate at which circulation is shed from the trailing edge (per unit span).</p>`,
            answers: [{ label: 'Γ per length', unit: 'm/s', value: U1 - U2, tol: { rel: 0.01 } }, { label: 'dΓ/dt', unit: 'm²/s²', value: (U1 * U1 - U2 * U2) / 2, tol: { rel: 0.01 } }],
            steps: [`A loop of length $\\ell$ enclosing the layer has $\\Gamma = (U_1 - U_2)\\ell$ (the top and bottom sides differ by the velocity jump), so per unit length:
                $$\\frac{\\Gamma}{\\ell} = U_1 - U_2 = ${L(U1 - U2)}\\ \\text{m/s}$$`,
              `The vorticity is carried away at the mean speed $\\bar U = (U_1 + U_2)/2$: $$\\frac{d\\Gamma}{dt} = (U_1 - U_2)\\frac{U_1 + U_2}{2} = \\frac{U_1^2 - U_2^2}{2} = ${L((U1 * U1 - U2 * U2) / 2)}\\ \\text{m}^2/\\text{s}^2$$`] };
        }
        const T = rnd(250, 400, 5), V = rnd(100, 400, 10), ds = rnd(5, 50, 1), dn = rnd(0.01, 0.2, 0.01);
        return {
          text: `<p>Behind a curved shock, the flow is steady and has uniform stagnation enthalpy, but the entropy changes by ${ds} J/(kg K) over a distance of ${dn} m across the streamlines.
            Locally $T = ${T}$ K and $V = ${V}$ m/s.</p><p>Using Crocco's theorem, estimate the vorticity there.</p>`,
          answers: [{ label: '|ω|', unit: '1/s', value: T * ds / dn / V, tol: { rel: 0.01 } }],
          steps: [`Crocco, with $\\nabla h_0 = 0$: $\\mathbf{V}\\times\\boldsymbol\\omega = -T\\nabla s$. With $\\mathbf{V}$ along the streamline and $\\boldsymbol\\omega$ normal to the plane of the flow, the component normal to the streamlines gives
              $$V\\omega = T\\frac{ds}{dn}$$`,
            `$$\\omega = \\frac{T}{V}\\frac{ds}{dn} = \\frac{${T}}{${V}} \\times \\frac{${ds}}{${dn}} = ${L(T * ds / dn / V)}\\ \\text{s}^{-1}$$ A uniform flow passing through a curved (non-uniform) shock comes out rotational.`] };
      }
    }
  ]);
})();
