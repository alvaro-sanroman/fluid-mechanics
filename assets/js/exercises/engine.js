/* =========================================================
   Exercises engine (shared by every lesson)

   A lesson page loads this file, then its own exercise file,
   which calls EX.register('set-name', [ problems ]).
   The page has  <div class="exercises" data-set="set-name"></div>
   and this file fills it in.

   Each problem is { title, versions, gen }:
     versions : optional list of short names, e.g. ['Given Λ', 'Given thickness'].
                Each version is the same scenario with a different assumption
                or a different unknown. gen(v) receives the version index.
   gen(v) returns:
     text    : the statement (HTML, $...$ for maths)
     answers : [{ label, unit, value, tol }]   tol = { rel: 0.01 } or { abs: 0.5 }
     steps   : [ HTML, ... ]  the worked solution, one step per item
   gen(v) is called again on "New numbers", so it should draw new values.
   ========================================================= */

const EX = (() => {
  const sets = {};

  // ---------- helpers for the exercise files ----------
  const rnd = (a, b, step = 1) => { const n = Math.round((b - a) / step); return +(a + step * Math.floor(Math.random() * (n + 1))).toFixed(10); };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  // number for text: 4 significant figures, no trailing zeros, × 10ⁿ for very large or small values
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const f = (v, sig = 4) => {
    if (Math.abs(v) < 1e-9) return '0';
    const a = Math.abs(v);
    if (a >= 1e5 || a < 1e-3) {
      const e = Math.floor(Math.log10(a)), m = v / Math.pow(10, e);
      return `${(+m.toPrecision(sig)).toString().replace('-', '−')} × 10${String(e).split('').map(c => SUP[c]).join('')}`;
    }
    return (+v.toPrecision(sig)).toString().replace('-', '−');
  };
  // number for LaTeX: plain, or a × 10^{n} for very large or small values
  const tex = (v, sig = 4) => {
    if (Math.abs(v) < 1e-9) return '0';
    const e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (e >= -2 && e < 5) return (+v.toPrecision(sig)).toString();
    return `{${(+m.toPrecision(sig))} \\times 10^{${e}}}`;
  };
  const deg = r => r * 180 / Math.PI, rad = d => d * Math.PI / 180;

  // ---------- rendering ----------
  function renderMath(el) {
    if (window.renderMathInElement) renderMathInElement(el, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  }

  function card(problem, index) {
    const el = document.createElement('div');
    el.className = 'exercise';
    let data, version = 0;
    const versions = problem.versions || [];

    function build() {
      data = problem.gen(version);
      el.innerHTML = `
        <div class="ex-head">
          <span class="ex-num">Exercise ${index + 1}</span><span class="ex-title">${problem.title}</span>
          <button class="btn ex-new" type="button" title="Same problem, new numbers or assumptions">↻ New numbers</button>
        </div>
        ${versions.length > 1 ? `<div class="ex-versions" role="tablist">${versions.map((v, i) =>
          `<button class="ex-v${i === version ? ' on' : ''}" type="button" data-v="${i}">${String.fromCharCode(65 + i)} · ${v}</button>`).join('')}</div>` : ''}
        <div class="ex-text">${data.text}</div>
        <div class="ex-answers">${data.answers.map((a, i) => `
          <label class="ex-answer"><span class="ex-label">${a.label}</span>
            <input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${a.label.replace(/<[^>]+>|\$/g, '')}">
            <span class="ex-unit">${a.unit || ''}</span><span class="ex-mark" data-m="${i}"></span></label>`).join('')}
        </div>
        <div class="btn-row">
          <button class="btn ex-check" type="button">Check</button>
          <button class="btn ex-show" type="button">Show solution</button>
        </div>
        <div class="ex-feedback"></div>
        <div class="ex-solution" hidden>
          <div class="box-title">Solution</div>
          ${data.steps.map((s, i) => `<div class="ex-step"><span class="ex-step-n">${i + 1}</span><div>${s}</div></div>`).join('')}
          <div class="ex-final">${data.answers.map(a => `<span>${a.label} = <b>${f(a.value)}</b> ${a.unit || ''}</span>`).join('')}</div>
        </div>`;
      renderMath(el);
      el.querySelector('.ex-new').addEventListener('click', build);
      el.querySelectorAll('.ex-v').forEach(b => b.addEventListener('click', () => { version = +b.dataset.v; build(); }));
      el.querySelector('.ex-check').addEventListener('click', check);
      el.querySelector('.ex-show').addEventListener('click', () => {
        const s = el.querySelector('.ex-solution'), b = el.querySelector('.ex-show');
        s.hidden = !s.hidden; b.textContent = s.hidden ? 'Show solution' : 'Hide solution';
      });
      el.querySelectorAll('input').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); }));
    }

    function check() {
      let ok = 0, filled = 0;
      el.querySelectorAll('input').forEach(inp => {
        const a = data.answers[+inp.dataset.i], mark = el.querySelector(`[data-m="${inp.dataset.i}"]`);
        const txt = inp.value.trim().replace(',', '.').replace('−', '-').replace(/\s/g, '');
        if (!txt) { mark.textContent = ''; inp.classList.remove('right', 'wrong'); return; }
        filled++;
        const v = parseFloat(txt.replace(/[x×]10\^?/i, 'e'));
        const tol = a.tol || { rel: 0.01 };
        const good = isFinite(v) && (tol.abs !== undefined ? Math.abs(v - a.value) <= tol.abs
                                                           : Math.abs(v - a.value) <= Math.abs(a.value) * tol.rel + 1e-12);
        if (good) ok++;
        inp.classList.toggle('right', good); inp.classList.toggle('wrong', !good);
        mark.textContent = good ? '✓' : '✗';
      });
      const fb = el.querySelector('.ex-feedback');
      if (!filled) fb.textContent = 'Type your answers first.';
      else if (ok === data.answers.length) fb.textContent = 'All correct.';
      else fb.textContent = `${ok} of ${data.answers.length} correct. Answers are accepted within about 1 %.`;
      fb.className = 'ex-feedback ' + (ok === data.answers.length ? 'ok' : 'no');
    }

    build();
    return el;
  }

  function mount() {
    document.querySelectorAll('.exercises[data-set]').forEach(box => {
      const list = sets[box.dataset.set];
      if (!list) return;
      box.innerHTML = `<p class="ex-intro">Type your answer and press <b>Check</b>. Each exercise has up to three versions
        (A, B, C) that change an assumption or the unknown, and <b>New numbers</b> gives you the same version again with different values.
        Use the values given in each statement.</p>`;
      list.forEach((p, i) => box.appendChild(card(p, i)));
    });
  }
  document.addEventListener('DOMContentLoaded', mount);

  return { register: (name, problems) => { sets[name] = problems; }, rnd, pick, f, tex, deg, rad };
})();
