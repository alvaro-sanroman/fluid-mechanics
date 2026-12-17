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
      { n: 4,  title: 'Thin airfoil theory', desc: 'Lift slope 2π and the role of camber.', art: 'camber' },
      { n: 5,  title: 'Vortex panel method', desc: 'Solve any airfoil numerically with vortex panels.', art: 'panels' },
      { n: 6,  title: 'Finite wings & lifting line', desc: 'Tip vortices, downwash and induced drag.', art: 'wing' },
    ] },
  { id: 'aero2', title: 'Aerodynamics II', code: 'AE2130-III', short: 'Aero II',
    blurb: 'Compressible flow: shock waves, expansions and nozzles.',
    lessons: [
      { n: 7,  title: 'Speed of sound & Mach number', desc: 'When density stops being constant.', art: 'mach', href: 'aero2/sound-mach.html' },
      { n: 8,  title: 'Normal shock waves', desc: 'Jumps in pressure, density and entropy.', art: 'shock', href: 'aero2/normal-shock.html' },
      { n: 9,  title: 'Oblique shocks & θ–β–M', desc: 'Wedges, shock angles and detached shocks.', art: 'oblique' },
      { n: 10, title: 'Prandtl–Meyer expansion', desc: 'Turning a supersonic flow around a corner.', art: 'fan' },
      { n: 11, title: 'Quasi-1D nozzle flow', desc: 'Choking, the throat and a shock in the nozzle.', art: 'nozzle' },
      { n: 12, title: 'Prandtl–Glauert & critical Mach', desc: 'Compressibility corrections for subsonic airfoils.', art: 'cp' },
    ] },
  { id: 'viscous', title: 'Viscous Flows', code: 'AE4120', short: 'Viscous',
    blurb: 'Boundary layers, separation and turbulence.',
    lessons: [
      { n: 13, title: 'The boundary layer idea', desc: 'Prandtl’s thin layer where viscosity matters.', art: 'bl', href: 'viscous/boundary-layer.html' },
      { n: 14, title: 'Exact viscous solutions', desc: 'Couette, Poiseuille and stagnation-point flow.', art: 'couette' },
      { n: 15, title: 'Blasius & similarity', desc: 'The flat-plate laminar boundary layer.', art: 'bl' },
      { n: 16, title: 'Pressure gradients & separation', desc: 'Falkner–Skan profiles and when the flow detaches.', art: 'sep' },
      { n: 17, guide: true, title: 'Stability & transition', desc: 'How a laminar layer becomes turbulent.', art: 'wave' },
      { n: 18, guide: true, title: 'Turbulent boundary layers', desc: 'The log law and turbulence models.', art: 'turb' },
    ] },
  { id: 'internal', title: 'Internal Flows', code: 'AE4261', short: 'Internal',
    blurb: 'Vorticity, rotating passages and losses in machines.',
    lessons: [
      { n: 19, guide: true, title: 'Vorticity & circulation', desc: 'Vortex lines, tubes and how vorticity changes.', art: 'vortex' },
      { n: 20, guide: true, title: 'Secondary flows', desc: 'Bends, horseshoe vortices and blade rows.', art: 'bend' },
      { n: 21, title: 'Flow in rotating passages', desc: 'Coriolis, rothalpy and the rotating frame.', art: 'rotor' },
      { n: 22, guide: true, title: 'Loss & entropy', desc: 'Measuring loss in non-uniform flows.', art: 'loss' },
      { n: 23, guide: true, title: 'Mixing', desc: 'Mixing of streams and averaging for a purpose.', art: 'mix' },
    ] },
];

/* ---------- small thumbnail drawings (SVG) ---------- */
const ART = (() => {
  const s = 'stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round"';
  const lines = (fn, n = 7) => Array.from({ length: n }, (_, i) => fn(i, n)).join('');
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
    camber: `<path d="M60 70 Q 165 30 270 70" stroke="var(--accent)" stroke-width="2" fill="none"/>
      <path d="M60 70 L 270 70" ${s} stroke-dasharray="4 4" opacity=".6"/>`,
    panels: `<g ${s}>${lines((i, n) => { const t0 = i / n * 2 * Math.PI, t1 = (i + 1) / n * 2 * Math.PI;
      const P = t => [165 + 105 * Math.cos(t), 60 - 22 * Math.sin(t) * (1 + 0.3 * Math.cos(t))];
      const a = P(t0), b = P(t1); return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}"/><circle cx="${a[0]}" cy="${a[1]}" r="2" fill="currentColor"/>`; }, 16)}</g>`,
    wing: `<path d="M60 90 L 150 40 L 190 40 L 260 90 Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
      <g stroke="var(--accent)" fill="none" stroke-width="1.6"><circle cx="58" cy="96" r="8"/><circle cx="262" cy="96" r="8"/></g>`,
    mach: `<g ${s} opacity=".6">${lines((i) => `<circle cx="${230 - i * 18}" cy="60" r="${8 + i * 9}"/>`, 6)}</g>
      <path d="M70 60 L 250 60" stroke="var(--accent)" stroke-width="2"/>`,
    shock: `<path d="M160 10 L 160 110" stroke="var(--accent-2)" stroke-width="3"/>
      <g ${s} opacity=".6">${lines((i) => `<path d="M20 ${25 + i * 14} L 155 ${25 + i * 14}"/><path d="M165 ${25 + i * 14} L 250 ${25 + i * 14}"/>`, 6)}</g>`,
    oblique: `<path d="M40 100 L 140 100 L 300 60" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M140 100 L 260 10" stroke="var(--accent-2)" stroke-width="3"/>`,
    fan: `<path d="M40 70 L 150 70 L 290 110" stroke="currentColor" stroke-width="2" fill="none"/>
      <g stroke="var(--accent)" stroke-width="1.4" opacity=".8">${lines((i, n) => { const a = -1.1 + i / n * 0.8;
      return `<path d="M150 70 L ${150 + 120 * Math.cos(a)} ${70 + 120 * Math.sin(a)}"/>`; }, 6)}</g>`,
    nozzle: `<path d="M30 20 C 120 20 130 48 160 48 C 200 48 220 14 300 8" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M30 100 C 120 100 130 72 160 72 C 200 72 220 106 300 112" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M232 22 L 232 98" stroke="var(--accent-2)" stroke-width="3"/>`,
    cp: `<path d="M30 30 C 80 110 120 100 300 70" stroke="var(--accent)" stroke-width="2" fill="none"/>
      <path d="M30 30 C 80 95 120 88 300 70" ${s} stroke-dasharray="4 4" opacity=".6"/>`,
    bl: `<path d="M20 100 L 300 100" stroke="currentColor" stroke-width="2.4"/>
      <path d="M20 98 Q 160 60 300 40" stroke="var(--accent)" stroke-width="1.8" fill="none" stroke-dasharray="5 4"/>
      <g ${s} opacity=".6">${lines((i) => { const x = 60 + i * 60, h = 12 + i * 12;
      return `<path d="M${x} 100 Q ${x + h * 0.9} ${100 - h * .6} ${x + h} ${100 - h} L ${x + h} 20"/>`; }, 4)}</g>`,
    couette: `<path d="M20 20 L 300 20" stroke="currentColor" stroke-width="2.4"/><path d="M20 100 L 300 100" stroke="currentColor" stroke-width="2.4"/>
      <g stroke="var(--accent)" stroke-width="1.6">${lines((i) => `<path d="M140 ${28 + i * 12} L ${140 + 12 + i * 15} ${28 + i * 12}"/>`, 7)}</g>`,
    sep: `<path d="M20 100 L 300 100" stroke="currentColor" stroke-width="2.4"/>
      <path d="M150 100 C 180 80 220 70 260 76 C 230 90 200 98 150 100" stroke="var(--accent-2)" stroke-width="1.8" fill="none"/>
      <path d="M20 70 C 120 66 180 40 300 36" ${s} opacity=".6"/>`,
    wave: `<path d="M20 60 ${Array.from({ length: 28 }, (_, i) => `L ${20 + i * 10} ${60 + Math.sin(i * 0.9) * (2 + i * 1.3)}`).join(' ')}" stroke="var(--accent)" stroke-width="1.8" fill="none"/>`,
    turb: `<path d="M20 100 L 300 100" stroke="currentColor" stroke-width="2.4"/>
      <g stroke="var(--accent)" stroke-width="1.4" fill="none">${lines((i) => `<circle cx="${50 + i * 40}" cy="${70 - (i % 3) * 10}" r="${8 + (i % 3) * 4}"/>`, 7)}</g>`,
    vortex: `<g stroke="var(--accent)" fill="none" stroke-width="1.6">${lines((i) => `<ellipse cx="160" cy="60" rx="${18 + i * 16}" ry="${8 + i * 7}"/>`, 5)}</g>`,
    bend: `<path d="M20 30 L 160 30 A 50 50 0 0 1 210 80 L 210 120" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M20 80 L 150 80 A 10 10 0 0 1 160 90 L 160 120" stroke="currentColor" stroke-width="2" fill="none"/>
      <circle cx="185" cy="100" r="9" stroke="var(--accent)" stroke-width="1.6" fill="none"/>`,
    rotor: `<circle cx="160" cy="60" r="46" stroke="currentColor" stroke-width="1.6" fill="none"/>
      <g stroke="var(--accent)" stroke-width="2">${lines((i, n) => { const a = i / n * 2 * Math.PI;
      return `<path d="M${160 + 12 * Math.cos(a)} ${60 + 12 * Math.sin(a)} L ${160 + 44 * Math.cos(a)} ${60 + 44 * Math.sin(a)}"/>`; }, 8)}</g>`,
    loss: `<path d="M30 90 C 100 90 140 30 300 30" stroke="var(--accent-2)" stroke-width="2" fill="none"/>
      <path d="M30 100 L 300 100 M30 100 L 30 15" ${s} opacity=".6"/>`,
    mix: `<g ${s} opacity=".6">${lines((i) => `<path d="M20 ${30 + i * 10} L 120 ${30 + i * 10}"/>`, 3)}</g>
      <g stroke="var(--accent)" stroke-width="1.6" fill="none">${lines((i) => `<path d="M20 ${70 + i * 10} L 120 ${70 + i * 10}"/>`, 3)}
      <path d="M120 50 C 200 50 220 60 300 60"/><path d="M120 80 C 200 80 220 66 300 66"/></g>`,
  };
})();

function lessonArt(key) {
  return `<svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid meet" style="color:var(--ink-soft)">${ART[key] || ''}</svg>`;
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
