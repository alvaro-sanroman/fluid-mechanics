/* =========================================================
   Lesson catalogue: the single list of all lessons.
   Adding a lesson = adding one line here. It builds:
   - the sidebar on every lesson page
   - the lesson cards on the home page
   - the progress counter (lessons opened, kept in the browser)
   ========================================================= */

const COURSES = [
  { id: 'aero1', title: 'Aerodynamics I', code: 'AE2130-I', short: 'Aero I',
    blurb: 'Incompressible flow: potential flow, airfoils and wings.',
    lessons: [
      { n: 1,  title: 'Potential flow building blocks', desc: 'Uniform flow, sources, doublets and vortices, and how to add them.', art: 'sources', href: 'aero1/building-blocks.html' },
      { n: 2,  title: 'Lifting cylinder & Kutta–Joukowski', desc: 'Add circulation to the flow past a cylinder and lift appears.', art: 'cylinder', href: 'aero1/lifting-cylinder.html' },
      { n: 3,  title: 'Airfoils & the Kutta condition', desc: 'Why a sharp trailing edge fixes the circulation.', art: 'airfoil', href: 'aero1/kutta-condition.html' },
      { n: 4,  title: 'Thin airfoil theory', desc: 'Lift slope 2π and the role of camber.', art: 'camber', href: 'aero1/thin-airfoil.html' },
      { n: 5,  title: 'Vortex panel method', desc: 'Solve any airfoil numerically with vortex panels.', art: 'panels', href: 'aero1/panel-method.html' },
      { n: 6,  title: 'Finite wings & lifting line', desc: 'Tip vortices, downwash and induced drag.', art: 'wing', href: 'aero1/finite-wing.html' },
    ] },
  { id: 'aero2', title: 'Aerodynamics II', code: 'AE2130-III', short: 'Aero II',
    blurb: 'Compressible flow: shock waves, expansions and nozzles.',
    lessons: [
      { n: 7,  title: 'Speed of sound & Mach number', desc: 'When density stops being constant.', art: 'mach', href: 'aero2/sound-mach.html' },
      { n: 8,  title: 'Normal shock waves', desc: 'Jumps in pressure, density and entropy.', art: 'shock', href: 'aero2/normal-shock.html' },
      { n: 9,  title: 'Oblique shocks & θ–β–M', desc: 'Wedges, shock angles and detached shocks.', art: 'oblique', href: 'aero2/oblique-shock.html' },
      { n: 10, title: 'Prandtl–Meyer expansion', desc: 'Turning a supersonic flow around a corner.', art: 'fan', href: 'aero2/expansion-fan.html' },
      { n: 11, title: 'Quasi-1D nozzle flow', desc: 'Choking, the throat and a shock in the nozzle.', art: 'nozzle', href: 'aero2/nozzle.html' },
      { n: 12, title: 'Prandtl–Glauert & critical Mach', desc: 'Compressibility corrections for subsonic airfoils.', art: 'cp', href: 'aero2/prandtl-glauert.html' },
    ] },
  { id: 'viscous', title: 'Viscous Flows', code: 'AE4120', short: 'Viscous',
    blurb: 'Boundary layers, separation and turbulence.',
    lessons: [
      { n: 13, title: 'The boundary layer idea', desc: 'Prandtl’s thin layer where viscosity matters.', art: 'bl', href: 'viscous/boundary-layer.html' },
      { n: 14, title: 'Exact viscous solutions', desc: 'Couette, Poiseuille and stagnation-point flow.', art: 'couette', href: 'viscous/exact-solutions.html' },
      { n: 15, title: 'Blasius & similarity', desc: 'The flat-plate laminar boundary layer.', art: 'blasius' },
      { n: 16, title: 'Pressure gradients & separation', desc: 'Falkner–Skan profiles and when the flow detaches.', art: 'sep' },
      { n: 17, guide: true, title: 'Stability & transition', desc: 'How a laminar layer becomes turbulent.', art: 'wave' },
      { n: 18, guide: true, title: 'Turbulent boundary layers', desc: 'The log law and turbulence models.', art: 'turb' },
    ] },
  { id: 'internal', title: 'Internal Flows', code: 'AE4261', short: 'Internal',
    blurb: 'Vorticity, rotating passages and losses in machines.',
    lessons: [
      { n: 19, title: 'Vorticity & circulation', desc: 'Vortex lines, tubes and how vorticity changes.', art: 'vortex', href: 'internal/vorticity.html' },
      { n: 20, title: 'Secondary flows', desc: 'Bends, horseshoe vortices and blade rows.', art: 'bend', href: 'internal/secondary-flows.html' },
      { n: 21, title: 'Flow in rotating passages', desc: 'Coriolis, rothalpy and the rotating frame.', art: 'rotor', href: 'internal/rotating-passages.html' },
      { n: 22, guide: true, title: 'Loss & entropy', desc: 'Measuring loss in non-uniform flows.', art: 'loss' },
      { n: 23, guide: true, title: 'Mixing', desc: 'Mixing of streams and averaging for a purpose.', art: 'mix' },
    ] },
  { id: 'design', title: 'Advanced Aircraft Design', code: 'AE4240', short: 'Design',
    blurb: 'Aerodynamic design of wings, high-lift systems and intakes.',
    lessons: [
      { n: 24, title: 'Airfoil pressure distributions', desc: 'How the shape of an airfoil sets its pressure distribution.', art: 'cpArrows', href: 'design/pressure-distributions.html' },
      { n: 25, title: 'Reynolds number effects', desc: 'Why model tests and real aircraft do not match.', art: 'reynolds', href: 'design/reynolds-effects.html' },
      { n: 26, guide: true, title: 'Low-speed & high-speed stall', desc: 'Trailing-edge, leading-edge and shock-induced stall.', art: 'stall' },
      { n: 27, title: 'High-lift devices', desc: 'Flaps and slats, and what they do to the lift curve.', art: 'highlift' },
      { n: 28, title: 'Swept wings', desc: 'Why airliners sweep their wings back.', art: 'sweep' },
      { n: 29, title: 'Area ruling', desc: 'Shaping the fuselage to cut transonic wave drag.', art: 'arearule' },
      { n: 30, title: 'Tip stall & spanwise loading', desc: 'Where a wing stalls first, and how to control it.', art: 'tipstall' },
      { n: 31, title: 'Tail & control surface design', desc: 'Tail sizing, static margin and control power.', art: 'tail' },
      { n: 32, guide: true, title: 'Buffet onset & MMO', desc: 'The high-speed limits of the flight envelope.', art: 'buffet' },
      { n: 33, title: 'Engine intakes', desc: 'Capture, spillage and pressure recovery.', art: 'intake' },
    ] },
];

/* ---------- small thumbnail drawings (SVG) ---------- */
const ART = (() => {
  const s = 'stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round"';
  const lines = (fn, n = 7) => Array.from({ length: n }, (_, i) => fn(i, n)).join('');
  const arr = (x1, y1, x2, y2, col = 'currentColor', w = 1.6) => {           // line with an arrowhead
    const a = Math.atan2(y2 - y1, x2 - x1), h = 5;
    return `<path d="M${x1} ${y1} L ${x2} ${y2} M${x2} ${y2} L ${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} M${x2} ${y2} L ${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; };
  const T = (x, y, t, extra = '') => `<text x="${x}" y="${y}" font-size="11.5" fill="currentColor" ${extra}>${t}</text>`;
  return {
    cylinder: `<g ${s} opacity=".55">${lines((i) => { const y = 18 + i * 14; const d = (y - 60) * 0.6;
      return `<path d="M10 ${y} C 90 ${y} 100 ${y + (y < 60 ? -22 + d * .2 : 22 + d * .2)} 160 ${y + (y < 60 ? -22 + d * .2 : 22 + d * .2)} S 230 ${y} 310 ${y}"/>`; })}</g>
      <circle cx="160" cy="60" r="26" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <path d="M140 46 A 24 24 0 0 1 180 46" stroke="var(--accent)" stroke-width="2" fill="none"/>`,
    sources: `<g ${s} opacity=".6">${lines((i, n) => { const a = i / n * 2 * Math.PI;
      return `<path d="M110 60 L ${110 + 40 * Math.cos(a)} ${60 + 40 * Math.sin(a)}"/>`; }, 12)}
      <circle cx="210" cy="60" r="14"/><circle cx="210" cy="60" r="26"/><circle cx="210" cy="60" r="38"/></g>
      <circle cx="110" cy="60" r="4" fill="var(--accent)"/>`,
    airfoil: `<path d="M60 64 C 90 36 190 34 270 62 C 190 70 100 72 60 64 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <g ${s} opacity=".5"><path d="M10 40 C 100 20 200 30 310 52"/><path d="M10 86 C 100 90 200 82 310 70"/></g>`,
    camber: (() => {                              // vortex sheet along the camber line
      const q = t => [ (1-t)*(1-t)*60 + 2*(1-t)*t*165 + t*t*270, (1-t)*(1-t)*72 + 2*(1-t)*t*32 + t*t*72 ];
      let g = ''; for (let i = 1; i < 8; i++) { const t = i / 8, [x, y] = q(t), r = 3.5 + 9 * Math.pow(1 - t, 1.3);
        g += `<path d="M${x + r} ${y} A ${r} ${r} 0 1 1 ${x} ${y - r}" fill="none"/><path d="M${x} ${y - r} l 3.5 -2.5 M${x} ${y - r} l 3.5 2.5" fill="none"/>`; }
      return `<path d="M60 72 L 270 72" ${s} stroke-dasharray="4 4" opacity=".5"/>
        <path d="M60 72 Q 165 32 270 72" stroke="currentColor" stroke-width="2" fill="none"/>
        <g stroke="var(--accent)" stroke-width="1.4">${g}</g>
        ${arr(14, 100, 52, 88, 'var(--accent-2)', 1.8)}${T(150, 112, 'γ(x)', 'font-style="italic"')}`; })(),
    panels: `<g ${s}>${lines((i, n) => { const t0 = i / n * 2 * Math.PI, t1 = (i + 1) / n * 2 * Math.PI;
      const P = t => [165 + 105 * Math.cos(t), 60 - 22 * Math.sin(t) * (1 + 0.3 * Math.cos(t))];
      const a = P(t0), b = P(t1); return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}"/><circle cx="${a[0]}" cy="${a[1]}" r="2" fill="currentColor"/>`; }, 16)}</g>`,
    wing: (() => {                                // planform, elliptic loading and rolled-up tip vortices
      const spiral = (y0, dir) => { let d = `M150 ${y0}`; for (let k = 1; k <= 60; k++) { const t = k / 60, x = 150 + 150 * t, r = 3 + 9 * Math.sqrt(t);
        d += ` L ${x + r * 0.35 * Math.cos(t * 26)} ${y0 + dir * r * Math.sin(t * 26)}`; } return d; };
      return `<path d="M110 106 A 52 46 0 0 1 110 14" fill="var(--accent-2)" fill-opacity=".12" stroke="var(--accent-2)" stroke-width="1.6"/>
        <g stroke="var(--accent-2)" stroke-width="1" opacity=".6">${lines(i => { const y = 22 + i * 11, w = 52 * Math.sqrt(1 - Math.pow((y - 60) / 46, 2)); return `<path d="M${110 - w} ${y} L 110 ${y}"/>`; }, 8)}</g>
        <path d="M110 14 L 150 18 L 150 102 L 110 106 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
        <g stroke="var(--accent)" stroke-width="1.5" fill="none"><path d="${spiral(18, 1)}"/><path d="${spiral(102, -1)}"/></g>
        <g ${s} opacity=".45">${lines(i => `<path d="M160 ${34 + i * 13} L 300 ${34 + i * 13}" stroke-dasharray="3 5"/>`, 5)}</g>
        ${T(22, 64, 'L′(y)', 'font-style="italic"')}`; })(),
    mach: `<g ${s} opacity=".6">${lines((i) => `<circle cx="${230 - i * 18}" cy="60" r="${8 + i * 9}"/>`, 6)}</g>
      <path d="M70 60 L 250 60" stroke="var(--accent)" stroke-width="2"/>`,
    shock: `<path d="M20 20 L 300 20 M20 100 L 300 100" stroke="currentColor" stroke-width="2.4"/>
      <g fill="var(--accent)">${lines(i => lines(j => `<circle cx="${30 + i * 18}" cy="${32 + j * 14}" r="1.9"/>`, 5), 7)}${lines(i => lines(j => `<circle cx="${170 + i * 7.2}" cy="${32 + j * 14}" r="1.9"/>`, 5), 18)}</g>
      <rect x="162" y="20" width="138" height="80" fill="var(--accent-2)" fill-opacity=".08"/>
      <path d="M160 18 L 160 102" stroke="var(--accent-2)" stroke-width="4"/>
      ${T(54, 14, 'M₁ &gt; 1')}${T(214, 14, 'M₂ &lt; 1')}${T(40, 116, 'fast, sparse')}${T(196, 116, 'slow, dense, hot')}`,
    oblique: `<path d="M40 100 L 140 100 L 300 60" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M140 100 L 260 10" stroke="var(--accent-2)" stroke-width="3"/>`,
    fan: `<path d="M40 70 L 150 70 L 290 110" stroke="currentColor" stroke-width="2" fill="none"/>
      <g stroke="var(--accent)" stroke-width="1.4" opacity=".8">${lines((i, n) => { const a = -1.1 + i / n * 0.8;
      return `<path d="M150 70 L ${150 + 120 * Math.cos(a)} ${70 + 120 * Math.sin(a)}"/>`; }, 6)}</g>`,
    nozzle: `<path d="M30 20 C 120 20 130 48 160 48 C 200 48 220 14 300 8" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M30 100 C 120 100 130 72 160 72 C 200 72 220 106 300 112" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M232 22 L 232 98" stroke="var(--accent-2)" stroke-width="3"/>`,
    cp: `<path d="M30 92 L 300 92" ${s} opacity=".4"/>
      <path d="M30 92 C 40 34 90 54 300 90" stroke="currentColor" stroke-width="1.8" fill="none" opacity=".55"/>
      <path d="M30 92 C 38 6 92 38 300 88" stroke="var(--accent)" stroke-width="2.2" fill="none"/>
      <path d="M40 106 C 90 97 200 97 290 106 C 200 110 90 112 40 106 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.4"/>
      ${arr(150, 64, 150, 40, 'var(--accent-2)', 1.6)}${T(160, 48, 'M∞ ↑')}${T(196, 66, '−Cp, M∞ = 0', 'opacity=".7"')}${T(98, 22, '−Cp, M∞ = 0.7')}`,
    bl: `<path d="M20 100 L 300 100" stroke="currentColor" stroke-width="2.4"/>
      <path d="M20 98 Q 160 60 300 40" stroke="var(--accent)" stroke-width="1.8" fill="none" stroke-dasharray="5 4"/>
      <g ${s} opacity=".6">${lines((i) => { const x = 60 + i * 60, h = 12 + i * 12;
      return `<path d="M${x} 100 Q ${x + h * 0.9} ${100 - h * .6} ${x + h} ${100 - h} L ${x + h} 20"/>`; }, 4)}</g>`,
    couette: `<path d="M20 20 L 150 20 M20 100 L 150 100 M170 20 L 300 20 M170 100 L 300 100" stroke="currentColor" stroke-width="2.4"/>
      ${arr(70, 12, 120, 12, 'var(--accent-2)', 1.8)}
      <path d="M40 100 L 40 20" ${s} opacity=".5"/><path d="M188 100 L 188 20" ${s} opacity=".5"/>
      <g>${lines(i => { const y = 30 + i * 12, L = (100 - y) / 80 * 90; return arr(40, y, 40 + L, y, 'var(--accent)', 1.4); }, 7)}</g>
      <path d="M40 100 L 130 20" stroke="var(--accent)" stroke-width="1" opacity=".5"/>
      <g>${lines(i => { const y = 30 + i * 10, L = 4 * (y - 20) * (100 - y) / 6400 * 95; return arr(188, y, 188 + L, y, 'var(--accent)', 1.4); }, 8)}</g>
      ${T(62, 116, 'Couette')}${T(208, 116, 'Poiseuille')}`,
    sep: (() => {                                 // profiles losing momentum until the flow reverses
      const prof = (x0, b) => { let d = ''; for (let k = 0; k <= 20; k++) { const e = k / 20, u = (2 * e - e * e) + b * e * (1 - e) * (1 - e);
        d += (k ? ' L ' : 'M ') + (x0 + 34 * u).toFixed(1) + ' ' + (104 - 62 * e).toFixed(1); } return d; };
      return `<path d="M10 104 L 310 104" stroke="currentColor" stroke-width="2.4"/>
        <path d="M206 104 C 232 92 262 82 310 74 L 310 104 Z" fill="var(--accent-2)" fill-opacity=".14"/>
        <path d="M206 104 C 232 92 262 82 310 74" stroke="var(--accent-2)" stroke-width="1.8" fill="none"/>
        <g ${s} opacity=".45">${[30, 100, 170, 245].map(x => `<path d="M${x} 104 L ${x} 38"/>`).join('')}</g>
        <g stroke="var(--accent)" stroke-width="1.8" fill="none">${[[30, 0], [100, -1.2], [170, -2], [245, -3.2]].map(([x, b]) => `<path d="${prof(x, b)}"/>`).join('')}</g>
        <path d="M282 96 C 270 90 262 96 272 100" stroke="var(--accent-2)" stroke-width="1.4" fill="none"/>
        ${T(162, 30, 'τ<tspan dy="3" font-size="9">w</tspan><tspan dy="-3"> = 0</tspan>')}${T(18, 22, 'dp/dx &gt; 0 →', 'opacity=".8"')}`; })(),
    wave: (() => {                                 // TS waves growing, then breaking down into turbulence
      let w = 'M14 74'; for (let x = 14; x <= 180; x += 3) w += ` L ${x} ${74 + Math.sin(x / 9) * (0.6 + Math.pow((x - 14) / 166, 2) * 11)}`;
      let t = ''; for (let i = 0; i < 9; i++) { const x = 196 + i * 13, y = 56 + ((i * 37) % 30), r = 5 + ((i * 7) % 6); t += `<circle cx="${x}" cy="${y}" r="${r}"/>`; }
      return `<path d="M10 104 L 310 104" stroke="currentColor" stroke-width="2.4"/>
        <path d="M14 102 C 100 94 160 90 190 86 C 220 70 260 46 310 38" ${s} stroke-dasharray="4 4" opacity=".6"/>
        <path d="${w}" stroke="var(--accent)" stroke-width="1.8" fill="none"/>
        <g stroke="var(--accent-2)" stroke-width="1.4" fill="none">${t}</g>
        ${T(30, 30, 'laminar')}${T(130, 30, 'transition')}${T(244, 30, 'turbulent')}`; })(),
    turb: (() => {                                 // fuller mean profile and eddies of every size
      const prof = f => { let d = ''; for (let k = 0; k <= 24; k++) { const e = k / 24; d += (k ? ' L ' : 'M ') + (40 + 70 * f(e)).toFixed(1) + ' ' + (104 - 80 * e).toFixed(1); } return d; };
      let e = ''; const C = [[150, 90, 4], [175, 94, 3.5], [200, 88, 5], [228, 92, 4], [260, 90, 5], [288, 93, 4], [165, 70, 9], [215, 66, 11], [268, 68, 10], [190, 42, 15], [250, 38, 16]];
      for (const [x, y, r] of C) e += `<path d="M${x + r} ${y} A ${r} ${r} 0 1 0 ${x} ${y + r}"/>`;
      return `<path d="M10 104 L 310 104" stroke="currentColor" stroke-width="2.4"/>
        <path d="M40 104 L 40 22" ${s} opacity=".5"/>
        <path d="${prof(x => 2 * x - x * x)}" stroke="currentColor" stroke-width="1.4" fill="none" stroke-dasharray="4 4" opacity=".6"/>
        <path d="${prof(x => Math.pow(x, 1 / 7))}" stroke="var(--accent)" stroke-width="2.2" fill="none"/>
        <g stroke="var(--accent-2)" stroke-width="1.4" fill="none">${e}</g>
        ${T(116, 26, 'turbulent', 'fill="var(--accent)"')}${T(96, 86, 'laminar', 'opacity=".7"')}`; })(),
    vortex: `<path d="M60 30 L 250 30 M60 90 L 250 90" stroke="currentColor" stroke-width="1.6"/>
      <ellipse cx="60" cy="60" rx="11" ry="30" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>
      <path d="M250 30 A 11 30 0 0 1 250 90" stroke="currentColor" stroke-width="1.6" fill="none"/>
      ${lines(i => arr(70, 42 + i * 12, 262, 42 + i * 12, 'var(--accent)', 1.4), 4)}
      <ellipse cx="160" cy="60" rx="17" ry="44" fill="none" stroke="var(--accent-2)" stroke-width="1.8"/>
      ${arr(150, 18, 162, 16, 'var(--accent-2)', 1.8)}
      ${T(182, 14, 'Γ = ∮ V · ds')}${T(270, 64, 'ω')}`,
    bend: `<path d="M14 22 L 110 22 A 76 76 0 0 1 186 98 L 186 118" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M14 66 L 110 66 A 32 32 0 0 1 142 98 L 142 118" stroke="currentColor" stroke-width="2" fill="none"/>
      <g stroke="var(--accent)" stroke-width="1.4" fill="none" opacity=".8"><path d="M14 44 L 110 44 A 54 54 0 0 1 164 98 L 164 118"/></g>
      <path d="M128 42 L 176 60" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>
      <circle cx="262" cy="60" r="40" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <g stroke="var(--accent-2)" stroke-width="1.6" fill="none"><circle cx="246" cy="60" r="14"/><circle cx="278" cy="60" r="14"/></g>
      ${arr(246, 46, 253, 47, 'var(--accent-2)', 1.6)}${arr(278, 46, 271, 47, 'var(--accent-2)', 1.6)}
      ${T(232, 116, 'cross-section')}`,
    rotor: (() => {                                // impeller and its velocity triangle
      let b = ''; for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * Math.PI, p = r => [92 + r * Math.cos(a - (r - 14) / 55), 60 + r * Math.sin(a - (r - 14) / 55)];
        const [x1, y1] = p(14), [x2, y2] = p(34), [x3, y3] = p(48); b += `<path d="M${x1} ${y1} Q ${x2} ${y2} ${x3} ${y3}"/>`; }
      return `<circle cx="92" cy="60" r="50" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>
        <circle cx="92" cy="60" r="12" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>
        <g stroke="var(--accent)" stroke-width="2" fill="none">${b}</g>
        <path d="M30 24 A 70 70 0 0 1 60 2" stroke="var(--accent-2)" stroke-width="1.6" fill="none"/>${arr(52, 6, 62, 2, 'var(--accent-2)', 1.6)}
        ${T(24, 16, 'Ω')}
        ${arr(186, 96, 228, 40, 'var(--accent)', 1.8)}${arr(228, 40, 300, 40, 'currentColor', 1.8)}${arr(186, 96, 300, 40, 'var(--accent-2)', 1.8)}
        ${T(192, 62, 'w')}${T(258, 34, 'U')}${T(252, 80, 'c')}`; })(),
    loss: `<path d="M40 10 L 40 108 L 310 108" ${s} opacity=".6"/>
      <path d="M50 104 C 110 78 170 50 236 12" stroke="currentColor" stroke-width="1.6" fill="none"/>
      <path d="M118 108 C 170 82 230 54 300 16" stroke="currentColor" stroke-width="1.6" fill="none"/>
      <path d="M40 62 L 300 62" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" opacity=".5"/>
      ${arr(150, 62, 206, 62, 'var(--accent-2)', 2.2)}
      <circle cx="150" cy="62" r="4" fill="var(--accent)"/><circle cx="208" cy="62" r="4" fill="var(--accent-2)"/>
      <path d="M150 74 L 150 80 L 208 80 L 208 74" stroke="var(--accent-2)" stroke-width="1.2" fill="none"/>
      ${T(168, 94, 'Δs')}${T(214, 18, 'p₀₁')}${T(276, 32, 'p₀₂')}${T(44, 58, 'h₀')}${T(18, 18, 'h', 'font-style="italic"')}${T(296, 120, 's', 'font-style="italic"')}`,
    mix: `<path d="M14 60 L 96 60" stroke="currentColor" stroke-width="3"/>
      ${lines(i => arr(20, 18 + i * 12, 20 + 62, 18 + i * 12, 'var(--accent)', 1.5), 3)}
      ${lines(i => arr(20, 74 + i * 12, 20 + 26, 74 + i * 12, 'var(--accent-2)', 1.5), 3)}
      <path d="M96 60 L 300 30 M96 60 L 300 92" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 4" opacity=".6"/>
      <g stroke="var(--accent)" stroke-width="1.4" fill="none">${[[140, 58, 6], [180, 62, 9], [222, 58, 12], [266, 62, 15]].map(([x, y, r]) => `<path d="M${x + r} ${y} A ${r} ${r} 0 1 0 ${x} ${y - r}"/>`).join('')}</g>
      ${T(232, 116, 'shear layer')}`,
    /* ----- one drawing per lesson from here on ----- */
    blasius: (() => {                       // profiles at several stations collapse onto one curve
      const curve = (sc, dx) => { let d = ''; for (let k = 0; k <= 30; k++) { const e = k / 30 * 6, u = Math.tanh(0.45 * e + 0.06 * e * e);
        d += (k ? ' L ' : 'M ') + (70 + dx + 130 * u * sc).toFixed(1) + ' ' + (104 - e * 14).toFixed(1); } return d; };
      return `<path d="M70 18 L 70 104 L 300 104" ${s} opacity=".6"/>
        <g stroke="currentColor" stroke-width="1.3" fill="none" opacity=".45" stroke-dasharray="4 4">
          <path d="${curve(0.96, 0)}"/><path d="${curve(1.03, 0)}"/></g>
        <path d="${curve(1, 0)}" stroke="var(--accent)" stroke-width="2.2" fill="none"/>
        <text x="40" y="22" font-size="13" fill="currentColor" font-style="italic">η</text>
        <text x="270" y="118" font-size="12" fill="currentColor" font-style="italic">u/U</text>`; })(),
    cpArrows: (() => {                      // suction above, pressure below, arrows normal to the surface
      const bez = (p, t) => { const m = 1 - t; return [0, 1].map(j => m*m*m*p[0][j] + 3*m*m*t*p[1][j] + 3*m*t*t*p[2][j] + t*t*t*p[3][j]); };
      const up = [[60, 64], [90, 36], [190, 34], [270, 62]], lo = [[270, 62], [190, 70], [100, 72], [60, 64]];
      let a = '';
      for (let i = 1; i < 12; i++) { const t = i / 12, p = bez(up, t), q = bez(up, t + 0.01);
        let nx = q[1] - p[1], ny = -(q[0] - p[0]); const L = Math.hypot(nx, ny); nx /= L; ny /= L; if (ny > 0) { nx = -nx; ny = -ny; }
        const len = 6 + 30 * Math.pow(1 - t, 2.2); a += `<path d="M${p[0]} ${p[1]} L ${p[0] + nx * len} ${p[1] + ny * len}"/>`; }
      let b = '';
      for (let i = 2; i < 11; i++) { const t = i / 12, p = bez(lo, t), q = bez(lo, t + 0.01);
        let nx = q[1] - p[1], ny = -(q[0] - p[0]); const L = Math.hypot(nx, ny); nx /= L; ny /= L; if (ny < 0) { nx = -nx; ny = -ny; }
        b += `<path d="M${p[0] + nx * 12} ${p[1] + ny * 12} L ${p[0] + nx * 2} ${p[1] + ny * 2}"/>`; }
      return `<g stroke="var(--accent)" stroke-width="1.5">${a}</g><g stroke="var(--accent-2)" stroke-width="1.5">${b}</g>
        <path d="M60 64 C 90 36 190 34 270 62 C 190 70 100 72 60 64 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>`; })(),
    reynolds: `<path d="M40 10 L 40 108 L 310 108" ${s} opacity=".6"/>
      <g fill="none" stroke-width="1.8">
        <path d="M40 104 L 170 52 Q 200 40 230 70" stroke="currentColor" opacity=".45"/>
        <path d="M40 104 L 185 46 Q 215 32 245 62" stroke="currentColor" opacity=".7"/>
        <path d="M40 104 L 200 40 Q 232 22 265 54" stroke="var(--accent)"/></g>
      <text x="246" y="26" font-size="12" fill="currentColor">higher Re</text>`,
    stall: `<g transform="rotate(-16 160 62)">
        <path d="M70 64 C 100 38 190 36 270 62 C 190 70 110 72 70 64 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/></g>
      <g ${s} opacity=".55"><path d="M10 74 C 50 74 60 60 92 50"/><path d="M10 96 C 120 96 200 96 310 92"/></g>
      <path d="M100 44 C 160 26 230 24 310 22" stroke="var(--accent-2)" stroke-width="1.6" fill="none" stroke-dasharray="5 4"/>
      <g stroke="var(--accent-2)" stroke-width="1.5" fill="none"><circle cx="205" cy="50" r="10"/><circle cx="245" cy="44" r="13"/><circle cx="288" cy="46" r="11"/></g>`,
    highlift: `<path d="M38 70 Q 46 50 76 46 Q 60 56 54 72 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>
      <path d="M82 60 C 112 40 190 38 232 54 C 190 64 120 68 82 60 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <g transform="rotate(28 236 60)"><path d="M238 58 C 252 54 278 56 298 62 C 278 66 252 66 238 62 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/></g>
      <g stroke="var(--accent)" stroke-width="1.5" fill="none" stroke-dasharray="4 3"><path d="M20 82 C 50 80 60 66 92 56"/><path d="M200 74 C 220 70 228 64 248 66 C 262 70 270 84 284 96"/></g>`,
    sweep: `<path d="M90 112 L 190 12 L 232 12 L 150 112 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <g stroke="var(--accent)" stroke-width="2" fill="none"><path d="M22 70 L 84 70"/><path d="M84 70 L 77 66 M84 70 L 77 74"/></g>
      <g stroke="var(--accent-2)" stroke-width="1.6" fill="none" stroke-dasharray="4 3"><path d="M22 70 L 53 40"/><path d="M22 70 L 52 100"/></g>
      <text x="18" y="60" font-size="12" fill="currentColor" font-style="italic">V∞</text>
      <text x="258" y="40" font-size="12" fill="currentColor">Λ</text>
      <path d="M232 12 L 262 12 M 226 18 A 30 30 0 0 1 252 22" ${s} opacity=".6"/>`,
    arearule: `<path d="M24 60 C 60 44 100 40 132 44 C 160 48 182 48 212 44 C 250 40 284 50 304 60 C 284 70 250 80 212 76 C 182 72 160 72 132 76 C 100 80 60 76 24 60 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <g fill="var(--surface)" stroke="currentColor" stroke-width="1.6"><path d="M140 47 L 200 8 L 222 8 L 196 46 Z"/><path d="M140 73 L 200 112 L 222 112 L 196 74 Z"/></g>
      <g stroke="var(--accent)" stroke-width="2" fill="none"><path d="M150 40 C 160 46 176 46 186 40"/><path d="M150 80 C 160 74 176 74 186 80"/></g>`,
    tipstall: `<path d="M40 12 L 40 108 L 300 108" ${s} opacity=".6"/>
      <path d="M40 34 L 296 54" stroke="var(--accent-2)" stroke-width="1.7" stroke-dasharray="5 4" fill="none"/>
      <path d="M40 78 C 120 74 190 62 230 50 C 262 46 284 64 296 108" stroke="var(--accent)" stroke-width="2.2" fill="none"/>
      <circle cx="234" cy="49" r="6" stroke="var(--danger)" stroke-width="2" fill="none"/>
      <text x="200" y="28" font-size="11.5" fill="currentColor">c<tspan dy="3" font-size="9">l,max</tspan></text>
      <text x="262" y="122" font-size="11" fill="currentColor">tip</text><text x="30" y="122" font-size="11" fill="currentColor">root</text>`,
    tail: `<path d="M26 62 C 36 50 66 48 96 48 L 236 50 C 262 50 280 42 300 38 L 302 60 C 276 66 256 70 236 70 L 96 72 C 66 72 36 70 26 62 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <path d="M270 44 L 290 12 L 304 12 L 302 40" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>
      <path d="M258 58 L 312 56" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M118 62 L 190 64" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
      <g stroke="currentColor" stroke-width="1.4"><circle cx="146" cy="92" r="7" fill="var(--surface)"/><path d="M146 85 L 146 99 M139 92 L 153 92"/></g>
      <path d="M174 86 L 181 98 L 167 98 Z" fill="var(--accent-2)"/>
      <text x="128" y="114" font-size="11" fill="currentColor">cg</text><text x="166" y="114" font-size="11" fill="currentColor">np</text>`,
    buffet: `<path d="M40 10 L 40 108 L 310 108" ${s} opacity=".6"/>
      <path d="M40 22 C 140 24 220 36 262 108" stroke="var(--accent)" stroke-width="2.2" fill="none"/>
      <path d="M240 14 L 240 108" stroke="var(--accent-2)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <circle cx="190" cy="68" r="5" fill="currentColor"/>
      <text x="248" y="24" font-size="11.5" fill="currentColor">MMO</text><text x="70" y="16" font-size="11.5" fill="currentColor">buffet onset</text>
      <text x="286" y="122" font-size="11" fill="currentColor" font-style="italic">M</text><text x="12" y="24" font-size="11" fill="currentColor" font-style="italic">C<tspan dy="3" font-size="9">L</tspan></text>`,
    intake: `<g fill="var(--surface)" stroke="currentColor" stroke-width="1.8">
        <path d="M196 32 Q 204 22 228 22 L 312 22 L 312 32 L 228 34 Q 210 34 196 32 Z"/>
        <path d="M196 88 Q 210 86 228 86 L 312 88 L 312 98 L 228 98 Q 204 98 196 88 Z"/></g>
      <g ${s} opacity=".55"><path d="M10 48 L 312 48"/><path d="M10 60 L 312 60"/><path d="M10 72 L 312 72"/></g>
      <g stroke="var(--accent)" stroke-width="1.5" fill="none"><path d="M10 38 C 150 38 170 20 312 12"/><path d="M10 82 C 150 82 170 100 312 108"/></g>
      <path d="M176 24 Q 162 60 176 96" stroke="var(--accent-2)" stroke-width="3" fill="none"/>`,
  };
})();

function lessonArt(key) {
  return `<svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid meet">${ART[key] || ''}</svg>`;
}

/* ---------- progress (lessons opened in this browser) ---------- */
function getSeen() {
  try { return new Set(JSON.parse(localStorage.getItem('seenLessons') || '[]')); } catch (e) { return new Set(); }
}
function markSeen(n) {
  try { const s = getSeen(); s.add(n); localStorage.setItem('seenLessons', JSON.stringify([...s])); } catch (e) {}
}
const TOTAL = COURSES.reduce((a, c) => a + c.lessons.length, 0);

/* ---------- sidebar (lesson pages) ---------- */
function buildSidebar(current) {
  const el = document.getElementById('sidebar');
  if (!el) return;
  const root = document.body.dataset.root || '';
  if (current) markSeen(current);
  const seen = getSeen();
  let html = `<div class="progress">${seen.size} / ${TOTAL} lessons explored</div>
    <div class="progress-bar"><span style="width:${(seen.size / TOTAL * 100).toFixed(1)}%"></span></div>`;
  for (const c of COURSES) {
    html += `<div class="group"><div class="group-title">${c.title}</div>`;
    for (const l of c.lessons) {
      const cls = ['lesson-link', l.href ? '' : 'soon', l.n === current ? 'active' : '', seen.has(l.n) && l.n !== current ? 'done' : ''].join(' ');
      html += `<a class="${cls}" href="${l.href ? root + l.href : '#'}"><span class="n">${String(l.n).padStart(2, '0')}</span><span>${l.title}</span></a>`;
    }
    html += `</div>`;
  }
  el.innerHTML = html;

  const btn = document.querySelector('.menu-btn');
  if (btn) btn.addEventListener('click', () => el.classList.toggle('open'));
}

/* ---------- lesson cards (home page) ---------- */
function buildCatalogue() {
  const el = document.getElementById('catalogue');
  if (!el) return;
  let html = '';
  for (const c of COURSES) {
    html += `<div class="section-title" id="${c.id}"><h2>${c.title}</h2><span>${c.code} · ${c.blurb}</span></div><div class="cards">`;
    for (const l of c.lessons) {
      const live = !!l.href;
      html += `<a class="card ${live ? '' : 'soon'}" href="${live ? l.href : '#'}">
        <div class="thumb">${lessonArt(l.art)}</div>
        <div class="body"><div class="num">LESSON ${String(l.n).padStart(2, '0')}</div>
        <h3>${l.title}</h3><p>${l.desc}</p>
        <span class="badge ${live ? 'live' : 'soon'}">${live ? (l.guide ? 'Illustrated guide' : 'Interactive') : (l.guide ? 'Guide · soon' : 'Interactive · soon')}</span></div></a>`;
    }
    html += `</div>`;
  }
  el.innerHTML = html;
}

/* ---------- prev / next links (lesson pages) ---------- */
function buildPager(current) {
  const el = document.getElementById('pager');
  if (!el) return;
  const root = document.body.dataset.root || '';
  const all = COURSES.flatMap(c => c.lessons);
  const i = all.findIndex(l => l.n === current);
  const cell = (l, cls, word) => !l ? `<span class="${cls}"></span>`
    : l.href ? `<a class="${cls}" href="${root + l.href}"><small>${word}</small>${String(l.n).padStart(2, '0')} · ${l.title}</a>`
             : `<span class="${cls}"><small>${word} · coming soon</small>${String(l.n).padStart(2, '0')} · ${l.title}</span>`;
  el.innerHTML = cell(all[i - 1], 'prev', 'Previous') + cell(all[i + 1], 'next', 'Next');
}

/* ---------- tabs (lesson pages) ---------- */
function setupTabs() {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.setAttribute('aria-selected', x === t ? 'true' : 'false'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('show', p.id === t.dataset.panel));
  }));
}

document.addEventListener('DOMContentLoaded', () => {
  const n = parseInt(document.body.dataset.lesson || '0', 10);
  buildSidebar(n);
  buildCatalogue();
  buildPager(n);
  setupTabs();
});
