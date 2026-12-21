/* =========================================================
   Shared behaviour for every page:
   - light / dark theme button (remembered between visits)
   - KaTeX rendering of $...$ (inline) and $$...$$ (display)
   ========================================================= */

(function () {
  // ---- theme ----
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem('theme');
    if (saved) root.setAttribute('data-theme', saved);
  } catch (e) { /* storage blocked: follow the system theme */ }

  function currentTheme() {
    const t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  // ---- sliders: paint the filled part of the track (also when a script sets .value) ----
  const paint = el => { const lo = +el.min || 0, hi = el.max === '' ? 100 : +el.max, v = +el.value;
    el.style.setProperty('--fill', (hi > lo ? (v - lo) / (hi - lo) * 100 : 0) + '%'); };
  const vd = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  if (vd && vd.set) Object.defineProperty(HTMLInputElement.prototype, 'value', { configurable: true, enumerable: vd.enumerable,
    get() { return vd.get.call(this); }, set(x) { vd.set.call(this, x); if (this.type === 'range') paint(this); } });
  document.addEventListener('input', e => { if (e.target.type === 'range') paint(e.target); }, true);

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('input[type=range]').forEach(paint);
    const btn = document.querySelector('.theme-btn');
    if (btn) {
      const label = () => { btn.textContent = currentTheme() === 'dark' ? '☀ Light' : '☾ Dark'; };
      label();
      btn.addEventListener('click', () => {
        const next = currentTheme() === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        label();
        document.dispatchEvent(new Event('themechange'));   // widgets redraw
      });
    }

    // ---- equations ----
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$',  right: '$',  display: false }
        ],
        throwOnError: false
      });
    }
  });
})();

/* Read a CSS colour variable, so canvases follow the light/dark theme */
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
