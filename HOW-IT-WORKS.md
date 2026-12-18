# How the website works

A guide to how *Interactive Fluid Mechanics* is built, written to be read with the code open beside it.
It explains the three web languages (HTML, CSS and JavaScript) using this site's own files as examples,
then goes through each file, the anatomy of a lesson page and of a simulator, and finally step-by-step
recipes for the changes you will make most often.

---

## Contents

1. [The big picture](#1-the-big-picture)
2. [Folder structure](#2-folder-structure)
3. [HTML: the structure](#3-html-the-structure)
4. [CSS: the look](#4-css-the-look)
5. [JavaScript: the behaviour](#5-javascript-the-behaviour)
6. [The shared files](#6-the-shared-files)
7. [Anatomy of a lesson page](#7-anatomy-of-a-lesson-page)
8. [Anatomy of a simulator](#8-anatomy-of-a-simulator)
9. [Recipes: common changes](#9-recipes-common-changes)
10. [When something goes wrong](#10-when-something-goes-wrong)
11. [Glossary](#11-glossary)
12. [Where to learn more](#12-where-to-learn-more)

---

## 1. The big picture

The site is a **static website**: a set of files that the browser downloads and displays. There is no
server program, no database and no installation. Everything (the equations, the simulations, the
animations) runs inside the visitor's browser.

Each page is built from three languages, each with one job:

| Language | Job | Analogy | Files |
|---|---|---|---|
| **HTML** | What is on the page: headings, text, buttons, sliders, the canvas | The skeleton | `*.html` |
| **CSS** | How it looks: colours, fonts, sizes, layout, dark mode | The skin and clothes | `assets/css/style.css` |
| **JavaScript (JS)** | What it does: compute the flow, draw it, react to the slider | The muscles | `assets/js/*.js` |

When you open a page, the browser:

1. reads the `.html` file from top to bottom and builds the page structure;
2. loads the CSS named in the `<head>` and applies the styles;
3. loads the libraries (KaTeX for equations) and the fonts from the internet;
4. runs the `.js` files listed at the end of the `<body>`, which fill the sidebar, draw the canvas and
   start the animation.

Two external services are used, both loaded from the internet:

- **KaTeX** (from `cdnjs.cloudflare.com`): turns `$...$` LaTeX into formatted equations.
- **Google Fonts**: the two fonts, *Inter* (interface) and *Source Serif 4* (lesson text).

GitHub Pages simply serves these same files on the internet, exactly as they are in the folder.

---

## 2. Folder structure

```
fluid-mechanics/
├── index.html                 home page (hero + lesson cards)
├── about.html                 About page
├── HOW-IT-WORKS.md            this guide
├── LICENSE                    MIT licence
├── aero1/                     lessons of Aerodynamics I (AE2130-I)
│   ├── building-blocks.html   lesson 01
│   └── lifting-cylinder.html  lesson 02
└── assets/
    ├── favicon.svg            the small icon in the browser tab
    ├── css/
    │   └── style.css          ALL the styles of the site
    └── js/
        ├── common.js          used by every page: dark mode + equations
        ├── lessons.js         the lesson list: sidebar, cards, progress, tabs
        ├── hero.js            animation on the home page
        ├── building-blocks.js simulator of lesson 01
        └── cylinder.js        simulator of lesson 02
```

New parts get their own folders: `aero2/` for compressible, `viscous/`, `internal/`.

**Rule of thumb:** one lesson = one `.html` page in its part's folder + (if interactive) one `.js`
simulator in `assets/js/`. Everything else is shared.

---

## 3. HTML: the structure

### 3.1 Elements and tags

HTML is made of **elements**. An element has an opening tag, content and a closing tag:

```html
<h1>Potential flow building blocks</h1>
<p>Four elementary flows are enough to build...</p>
```

- `<h1>`: main heading of the page (there is one per page). `<h2>`, `<h3>`: smaller headings.
- `<p>`: paragraph.
- `<a href="...">`: link.
- `<button>`: button.
- `<input type="range">`: slider.
- `<canvas>`: a blank rectangle where JavaScript draws (the flow).
- `<div>`: a generic box used to group things.
- `<section>`, `<main>`, `<header>`, `<footer>`, `<aside>`, `<nav>`: boxes with a meaning (main
  content, top bar, sidebar...). They work like `<div>` but tell the browser what the part is.

Elements go inside each other, like folders. Indentation is only for readability.

### 3.2 Attributes: `class`, `id`, `href`, `data-...`

Extra information goes inside the opening tag:

```html
<input id="cyl-k" type="range" min="0" max="1.5" step="0.01" value="0">
<button class="btn" data-k="0.5">Γ/(4πV∞R) = 0.5</button>
```

| Attribute | What it is | Used by |
|---|---|---|
| `id="cyl-k"` | A **unique** name for one element | JavaScript finds it with `document.getElementById('cyl-k')` |
| `class="btn"` | A **group** name; many elements can share it | CSS styles all `.btn` the same way |
| `href="..."` | Where a link goes | the browser |
| `min`, `max`, `step`, `value` | Slider range, step and starting value | the browser |
| `data-k="0.5"` | Any custom data you want to attach | JavaScript reads it as `button.dataset.k` |

### 3.3 The page skeleton

Every page has the same frame:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  ... information about the page: title, fonts, CSS, KaTeX ...
</head>
<body data-lesson="1" data-root="../">
  ... everything you see ...
  <script src="../assets/js/common.js"></script>    ← scripts go last
</body>
</html>
```

- `<head>`: not visible. Holds the `<title>` (text in the browser tab), the description used by
  search engines, and the links to CSS, fonts and KaTeX.
- `<body>`: everything visible.
- `data-lesson="1"` tells `lessons.js` which lesson this page is (to highlight it in the sidebar).
- `data-root="../"` tells it how to reach the site root from this page (see 3.4).

### 3.4 Relative paths

Links between files are written **relative to the current file**:

| In this file | To reach | Write |
|---|---|---|
| `index.html` (root) | `style.css` | `assets/css/style.css` |
| `aero1/building-blocks.html` | `style.css` | `../assets/css/style.css` |
| `aero1/building-blocks.html` | lesson 02 (same folder) | `lifting-cylinder.html` |
| `aero1/building-blocks.html` | home page | `../index.html` |

`../` means "go up one folder". This is why a file in the wrong folder breaks the page: the paths no
longer point to the right place.

### 3.5 Equations

Equations are written in LaTeX directly in the HTML, between dollar signs:

```html
<p>The stagnation point is at $x_s = -\Lambda/(2\pi V_\infty)$.</p>
$$\nabla^2 \phi = 0$$
```

- `$...$`: inline equation, inside the text.
- `$$...$$`: display equation, centred on its own line.

KaTeX (loaded in the `<head>`) finds them when the page opens and turns them into formatted maths.
It is the same LaTeX you use in your papers.

---

## 4. CSS: the look

### 4.1 Rules: selector + properties

A CSS rule says *which elements* (selector) get *which styles* (properties):

```css
.btn {
  font-size: 12.5px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--line);
}
```

| Selector | Selects | Example |
|---|---|---|
| `p` | every element of that type | all paragraphs |
| `.btn` | every element with `class="btn"` | all buttons styled as buttons |
| `#cyl-k` | the element with `id="cyl-k"` | one specific slider |
| `.panel h3` | `<h3>` elements **inside** `.panel` | the small titles of the control panel |
| `.btn.on` | elements with **both** classes | the active (blue) button |

### 4.2 Colour variables (the palette)

At the top of `style.css` all colours are defined **once** as variables:

```css
:root {
  --bg:       #ffffff;   /* page background         */
  --stage:    #eaf4fb;   /* behind the simulations   */
  --ink:      #0f1c2e;   /* main text                */
  --accent:   #0b6bcb;   /* sky blue: flow, links    */
  --accent-2: #ff7a1a;   /* aviation orange          */
  ...
}
```

and everything else uses them: `color: var(--ink);`. Changing one hex code there changes that colour
on the whole site, **including the simulations**, because the JS reads the same variables with
`cssVar('--accent')`.

### 4.3 Dark mode

Just below, the same variables are defined again with dark values, in two places:

```css
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #12151b; ... } }
:root[data-theme="dark"] { --bg: #12151b; ... }
```

- The first applies when the visitor's computer is in dark mode (and they haven't chosen light).
- The second applies when they press the ☾ Dark button (which sets `data-theme="dark"`).

So: **light colours in the first `:root` block, dark colours in the two blocks below it.** If you
change a dark colour, change it in both blocks.

### 4.4 Layout

Two CSS tools place the boxes on the page:

- **Grid**: divides an area into columns. The lesson layout is
  `grid-template-columns: var(--sidebar) 1fr;` meaning "a column as wide as the sidebar, then the
  rest of the space". The stage is `1fr 280px`: "the canvas takes what's left, the panel 280 px".
- **Flex**: lines things up in a row that wraps, like the buttons (`.btn-row`) or the readouts
  (`.telemetry`).

### 4.5 Phones: media queries

```css
@media (max-width: 960px) { .app { grid-template-columns: 1fr; } }
```

"When the screen is 960 px wide or less, use one column." This is how the sidebar disappears behind
the ☰ Lessons button on a phone and the control panel moves below the canvas.

### 4.6 Map of `style.css`

| Section in the file | What it styles |
|---|---|
| `:root` and the dark blocks | the palette and fonts |
| `top bar` | the bar at the top: logo, menu, theme button |
| `lesson app layout` | sidebar + main column, progress bar, lesson list |
| `stage` | the simulator box: canvas, readouts (`.chip`), control panel, sliders, buttons, legend |
| `guide tabs` | the tabs and the lesson text (`.prose`), symbol lists, coloured boxes |
| `home page` | hero, lesson cards, feature boxes |
| `footer` | the bottom of every page |

---

## 5. JavaScript: the behaviour

### 5.1 JavaScript for a MATLAB user

The simulators do the same things your MATLAB scripts do (define functions, loop, integrate, plot),
with different spelling.

| Idea | MATLAB | JavaScript |
|---|---|---|
| Variable | `k = 0.5;` | `let k = 0.5;` (can change) or `const k = 0.5;` (cannot) |
| Comment | `% text` | `// text` or `/* text */` |
| Function | `function v = f(x) ... end` | `function f(x) { ... return v; }` |
| Short function | `f = @(x) x.^2;` | `const f = x => x ** 2;` |
| Several outputs | `[u, v] = vel(x, y)` | `const [u, v] = vel(x, y);` (return `[u, v]`) |
| `for` loop | `for i = 1:10 ... end` | `for (let i = 1; i <= 10; i++) { ... }` |
| Loop over a list | `for e = els ... end` | `for (const e of els) { ... }` |
| `if` | `if a > 0 ... elseif ... else ... end` | `if (a > 0) { ... } else if (...) { ... } else { ... }` |
| Equal / not equal | `==`, `~=` | `===`, `!==` |
| And / or / not | `&&`, `\|\|`, `~` | `&&`, `\|\|`, `!` |
| Power | `x^2` | `x ** 2` or `Math.pow(x, 2)` |
| Maths | `sin`, `sqrt`, `pi`, `atan2` | `Math.sin`, `Math.sqrt`, `Math.PI`, `Math.atan2` |
| Array | `a = [1 2 3]; a(1)` | `const a = [1, 2, 3]; a[0]` (**indices start at 0**) |
| Struct | `s.x = 1;` | `const s = { x: 1 };` then `s.x` |
| Add to array | `a(end+1) = 4;` | `a.push(4);` |
| Display | `disp(x)` | `console.log(x)` (seen with F12 → Console) |

Two things that catch MATLAB users:

1. **Indices start at 0**: the first element is `a[0]`.
2. **Every statement ends with `;`** and blocks use `{ }` instead of `end`.

### 5.2 Talking to the page (the DOM)

JavaScript reads and changes the HTML through the **DOM** (Document Object Model): the page seen as
objects.

```js
const slider = document.getElementById('cyl-k');   // find the slider by its id
slider.value                                       // its current value (as text)
parseFloat(slider.value)                           // ...as a number
document.getElementById('ro-cl').textContent = '6.28';   // write into a readout
```

### 5.3 Events: reacting to the user

```js
slider.addEventListener('input', () => {
  st.k = parseFloat(slider.value);   // read the new value
  update();                          // recompute and redraw
});
```

"When the slider moves (`input` event), run this function." Other events used: `click` (buttons),
`pointerdown` / `pointermove` / `pointerup` (clicking and dragging on the canvas), `resize` (window
size changes).

### 5.4 Drawing on the canvas

The canvas is drawn with commands, much like `plot` but lower level:

```js
const ctx = canvas.getContext('2d');   // the "pen"
ctx.strokeStyle = cssVar('--accent');   // line colour
ctx.lineWidth = 2;
ctx.beginPath();
ctx.moveTo(x1, y1);                    // pen up, move
ctx.lineTo(x2, y2);                    // draw a line
ctx.stroke();                          // actually draw it
ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();   // filled circle
```

Canvas coordinates are **pixels** with the origin at the **top-left** and **y pointing down**. The
physics uses metres-like units with y up. Two small functions convert between them (section 8.2).

### 5.5 Animation

```js
function loop() {
  step();                          // move the particles a time step
  frame();                         // redraw
  requestAnimationFrame(loop);     // ask the browser to call loop again (~60 times a second)
}
```

This is the same as a `for` loop over time steps in a MATLAB simulation, except the browser decides
when the next step happens, in sync with the screen.

---

## 6. The shared files

### 6.1 `common.js` (every page)

Two jobs:

1. **Theme button**: switches `data-theme` between `light` and `dark` on the page, remembers the choice
   in the browser (`localStorage`), and sends a `themechange` event so the simulators redraw with the
   new colours.
2. **Equations**: when the page has loaded, calls KaTeX's `renderMathInElement` to turn every `$...$`
   and `$$...$$` into formatted maths.

It also defines `cssVar(name)`, used by all simulators to read a colour from the CSS palette.

### 6.2 `lessons.js` (the catalogue)

This file is the **single list of all lessons**. Everything that lists lessons is generated from it:

```js
const COURSES = [
  { id: 'aero1', title: 'Aerodynamics I', code: 'AE2130-I', ...,
    lessons: [
      { n: 1, title: 'Potential flow building blocks', desc: '...', art: 'sources',
        href: 'aero1/building-blocks.html' },
      { n: 3, title: 'Airfoils & the Kutta condition', desc: '...', art: 'airfoil' },
      ...
```

| Field | Meaning |
|---|---|
| `n` | lesson number |
| `title`, `desc` | title and one-line description (cards and sidebar) |
| `art` | which small drawing to use on the card (the drawings are in `ART`, below the list) |
| `href` | path to the page. **If a lesson has `href`, it is live; if not, it shows "soon".** |
| `guide: true` | marks an illustrated guide (no simulator) instead of an interactive lesson |

Functions in the file:

| Function | Builds |
|---|---|
| `buildSidebar(n)` | the lesson list on the left of a lesson page, with lesson `n` highlighted |
| `buildCatalogue()` | the cards on the home page |
| `buildPager(n)` | the Previous / Next links at the bottom of a lesson |
| `setupTabs()` | makes the Overview / Theory / ... tabs switch |
| `markSeen`, `getSeen` | the "x / 23 lessons explored" counter (stored in the visitor's browser) |

**To publish a new lesson, you add its `href` here.** Nothing else needs to change for it to appear
in the sidebar, the home page and the pager.

### 6.3 `hero.js` (home page)

A small version of the lesson 02 physics with a fixed circulation, drawing particles with short
trails around a cylinder. It stops when the hero is scrolled out of view, and stays still for visitors
who have "reduce motion" turned on in their system.

---

## 7. Anatomy of a lesson page

Every lesson page (for example `aero1/building-blocks.html`) has the same blocks, top to bottom:

```
┌ header.topbar ──────────────────────────────── logo · menu · ☰ Lessons · ☾ Dark ┐
├ aside#sidebar ┬ main.lesson-main ──────────────────────────────────────────────┤
│ (filled by    │ .lesson-head      → part · number · title · subtitle           │
│  lessons.js)  │ section.stage-wrap                                              │
│               │   ├ .stage   → <canvas> + .telemetry (readout chips)            │
│               │   └ .panel   → sliders, buttons, presets, legend                │
│               │ .tabs          → Overview · Theory · Key results · Try this ·   │
│               │                  References                                     │
│               │ .tab-panel × 5 → one per tab (only the selected one is shown)   │
│               │ nav#pager      → Previous / Next (filled by lessons.js)         │
└───────────────┴─────────────────────────────────────────────────────────────────┘
  footer
  <script> common.js · lessons.js · the lesson's simulator
```

Text conventions inside the tabs:

```html
<div class="tab-panel prose" id="p-theory">        ← one tab's content
  <h2>1. Section title</h2>
  <p>Text with an inline equation $V_\infty$.</p>
  $$ display equation $$
  <div class="symbols">                            ← symbol definitions under each equation
    <p>$\Lambda$: source strength (m²/s)</p>
  </div>
  <div class="box result"><div class="box-title">Kutta–Joukowski theorem</div>
    <p>...</p></div>                               ← coloured box: idea / result / warn
</div>
```

| Box class | Colour | Use |
|---|---|---|
| `box idea` | blue | key idea |
| `box result` | green | important result |
| `box warn` | orange | limitation, warning, "why it matters" |

---

## 8. Anatomy of a simulator

Both simulators (`cylinder.js`, `building-blocks.js`) follow the same plan. Read them in this order.

### 8.1 State

```js
const st = { Vinf: 1, alpha: 0, els: [], sel: -1, particles: true, ... };
```

One object holds everything the user can change. Every drawing function reads from `st`.

### 8.2 Physical window and coordinate conversion

```js
const XMIN = -4, XMAX = 4, YMIN = -2.5, YMAX = 2.5;      // physical domain
const X = x => (x - XMIN) / (XMAX - XMIN) * W;            // physical x → pixel
const Y = y => (YMAX - y) / (YMAX - YMIN) * H;            // physical y → pixel (flipped)
```

`invX`, `invY` do the opposite (pixel → physical), used to know where the user clicked.

### 8.3 Physics: the velocity field

The heart of each simulator is a function `vel(x, y)` that returns `[u, v]`.

**Lesson 01** adds the contribution of each element to the uniform flow, exactly the superposition
of the Theory tab:

```js
function vel(x, y) {
  let u = st.Vinf * Math.cos(st.alpha), v = st.Vinf * Math.sin(st.alpha);   // uniform flow
  for (const e of st.els) {                       // + each element
    const dx = x - e.x, dy = y - e.y, r2 = dx*dx + dy*dy;
    const k = e.s / (2 * Math.PI);
    if (e.type === 'source')      { u += k*dx/r2;  v += k*dy/r2; }                 // Λ/(2πr) radial
    else if (e.type === 'vortex') { u += k*dy/r2;  v -= k*dx/r2; }                 // Γ clockwise
    else { u += k*(dy*dy - dx*dx)/(r2*r2);  v -= k*2*dx*dy/(r2*r2); }              // doublet
  }
  return [u, v];
}
```

These are the Cartesian forms of the polar formulas in the Theory tab: for example, the source's
$V_r = \Lambda/(2\pi r)$ pointing along $(dx, dy)/r$ gives $u = \frac{\Lambda}{2\pi}\frac{dx}{r^2}$.

**Lesson 02** uses the complex velocity $u - iv = V_\infty\left(1 - R^2/z^2\right) + i\Gamma/(2\pi z)$,
written out in real and imaginary parts, and the stream function
$\psi = y(1 - 1/r^2) + \frac{\Gamma}{2\pi}\ln r$.

### 8.4 Streamlines: two methods

| | Lesson 02: contours of ψ | Lesson 01: tracing |
|---|---|---|
| Idea | compute ψ on a grid; streamlines are lines of constant ψ | start at a point and follow the velocity, like integrating a particle path |
| Code | `computeGrid` + `contour` (marching squares) | `traceAll` + `trace` (RK4 integration) |
| Why | ψ is known in closed form and has no jumps | with sources, ψ contains θ, which jumps by 2π: contours would show false lines. Tracing works for any combination |

**Marching squares** (lesson 02): for each grid cell, check on which edges ψ crosses the level value,
interpolate the crossing points linearly, and join them with a segment. All segments together draw
the contour. Same as MATLAB's `contour`.

**Streamline tracing** (lesson 01): integrate $d\mathbf{x}/ds = \mathbf{V}/|\mathbf{V}|$ with
the classic 4th-order Runge–Kutta method (RK4; MATLAB's `ode45` uses a higher-order relative of it),
forwards and backwards from a seed point.
Stop at the domain edge, near a singularity, at a stagnation point (|V| ≈ 0), or when the line gets too
close to one already drawn. Seeds are tried on a regular grid; this gives evenly spaced streamlines
(a simplified version of the Jobard–Lefer method).

### 8.5 Stagnation points (lesson 01)

1. Compute |V|² on a coarse grid and keep the points that are local minima and nearly zero.
2. Refine each one with **Newton's method** on $(u, v) = (0, 0)$, with the Jacobian computed by finite
   differences: the same Newton iteration you used for the Lyapunov orbit correction.

### 8.6 Two layers: static and animated

Redrawing all the streamlines 60 times a second would be slow. So:

- the **static layer** (an invisible canvas called `layer`) holds the background, streamlines,
  stagnation points and elements. It is redrawn **only when something changes** (`rebuild()` /
  `drawLayer()`);
- the **visible canvas** copies the static layer and draws the particles on top, every frame
  (`frame()`).

### 8.7 Particles

Each particle is `{x, y, life}`. Every frame, `step()` moves it with the local velocity
(`x += u·dt`, `y += v·dt`; lesson 02 uses a midpoint/RK2 step). When it leaves the window, enters the
body or its `life` runs out, `spawn()` places it again at a random point.

### 8.8 Controls and readouts

- Sliders and buttons: `addEventListener` → change `st` → `schedule()` / `update()` → redraw.
- Readouts: `readouts()` writes numbers into the `.chip` boxes with `textContent`.
- `schedule()` groups many quick changes (for example while dragging) into one redraw per frame.

### 8.9 Resize and theme

`resize()` reads the canvas width, sets its pixel size (times `devicePixelRatio`, so it is sharp on
high-resolution screens) and redraws. The `themechange` event redraws with the new colours.

---

## 9. Recipes: common changes

Always: **edit → save (Ctrl+S) → reload the page (Ctrl+F5, or automatic with Live Server) → check →
commit in GitHub Desktop.**

### 9.1 Change a colour

1. Open `assets/css/style.css`.
2. In the first `:root { ... }` block, change the hex code of the variable (each line says what it is
   used for). VS Code shows a colour square: click it for a picker.
3. For dark mode, change the same variable in the two dark blocks below.

### 9.2 Change text in a lesson

1. Open the lesson's `.html` (for example `aero1/building-blocks.html`).
2. Ctrl+F to find the sentence.
3. Edit the words between the tags. Don't delete the `<p>` / `</p>` tags around them.

### 9.3 Add an equation

```html
<p>The lift per unit span is</p>
$$L' = \rho_\infty V_\infty \Gamma$$
<div class="symbols">
  <p>$L'$: lift per unit span</p>
  <p>$\rho_\infty$: free-stream density</p>
</div>
```

### 9.4 Add a preset to lesson 01

In `assets/js/building-blocks.js`, inside `PRESETS`, add a line:

```js
vortexpair: { V: 0, els: [{ type: 'vortex', x: -1, y: 0, s: 6.28 }, { type: 'vortex', x: 1, y: 0, s: -6.28 }] },
```

and in `aero1/building-blocks.html`, in the Presets row, add the button:

```html
<button class="btn" data-preset="vortexpair">Vortex pair</button>
```

The name in `data-preset` must match the name in `PRESETS`.

### 9.5 Add a new lesson

1. **Copy** an existing lesson page (for example `aero1/lifting-cylinder.html`) and rename it.
2. In the copy, change:
   - the `<title>` and `<meta name="description">`,
   - `data-lesson="N"` in `<body>` (the lesson number),
   - the `.lesson-head` (part, number, title, subtitle),
   - the stage (canvas, readouts and controls),
   - the five tab contents,
   - the last `<script>` line, to point to the new simulator.
3. Create the simulator `assets/js/new-name.js` (copy the structure of section 8).
4. In `assets/js/lessons.js`, add `href: 'folder/new-name.html'` to that lesson.
5. Check: home page card is green "Interactive", the sidebar links to it, Previous/Next work.

### 9.6 Check the site locally

- **Quick**: open `index.html` with Chrome. After a change, Ctrl+F5.
- **Better**: VS Code → right-click `index.html` → *Open with Live Server*. Reloads on every save.

### 9.7 Publish a change

GitHub Desktop → check the list of changed files → Summary → *Commit to main* → *Push origin*.
Once the repo is public with Pages on, the website updates about a minute after the push.

---

## 10. When something goes wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| Page shows old content after replacing files | browser cache | Ctrl+F5 |
| Page has no styles (plain text, blue links) | `style.css` missing or in the wrong folder | it must be in `assets/css/` |
| Sidebar empty, no lesson cards | `lessons.js` missing, misplaced, or has an error | check `assets/js/lessons.js`; open the console (below) |
| Canvas empty | the simulator `.js` has an error or is not linked | check the last `<script>` line of the page; open the console |
| Equations show as `$...$` | no internet (KaTeX loads online) or a LaTeX typo | check the connection; check the `$` are paired |
| A file called `name (1).js` | downloaded twice | delete the old one, rename the new one to the exact name |
| Lesson shows "soon" | no `href` for it in `lessons.js` | add `href` |

**The console (your best friend):** in Chrome press **F12** → **Console** tab. Errors appear in red
with the file name and line number, for example `building-blocks.js:142 Uncaught ReferenceError...`.
Go to that line in VS Code. Same idea as MATLAB's red error messages.

---

## 11. Glossary

| Term | Meaning |
|---|---|
| **Static site** | A site made only of files served as they are; no server program |
| **Element / tag** | A piece of HTML, written `<tag> ... </tag>` |
| **Attribute** | Extra information in a tag: `id`, `class`, `href`, `data-...` |
| **Selector** | The part of a CSS rule that says which elements it applies to |
| **CSS variable** | A named value like `--accent`, used as `var(--accent)` |
| **Media query** | A CSS block that applies only on some screens: `@media (max-width: 960px)` |
| **DOM** | The page as objects that JavaScript can read and change |
| **Event** | Something that happens (click, slider moved) that JS can react to |
| **Canvas** | An HTML element JavaScript draws on, pixel by pixel |
| **requestAnimationFrame** | Asks the browser to run a function before the next screen refresh |
| **localStorage** | Small storage in the visitor's browser (theme choice, lessons seen) |
| **CDN** | A server that hosts libraries for websites (cdnjs, Google Fonts) |
| **KaTeX** | Library that renders LaTeX equations in the browser |
| **GitHub Pages** | GitHub's free hosting for static sites |

---

## 12. Where to learn more

- **MDN Web Docs: *Getting started with the web*** (developer.mozilla.org). The reference for HTML, CSS
  and JavaScript, with short tutorials. Search "MDN" + any tag or property you don't know.
- **freeCodeCamp: *Responsive Web Design*** (freecodecamp.org). Free, practical HTML and CSS course in
  the browser.
- **MDN: *Canvas tutorial***. Everything about drawing on the canvas.
- **KaTeX: list of supported functions** (katex.org). Which LaTeX commands work in the equations.

The fastest way to learn is to change something small in this site, save, and see what happens.

---

## 13. Exercises

Every built lesson has an **Exercises** tab. The exercises are written for this site (not copied from the course), and each one can be regenerated with new numbers or assumptions.

**Files**

```
assets/js/exercises/
├── engine.js            the shared engine: draws the cards, checks answers, shows solutions
├── building-blocks.js   exercises of lesson 01
├── lifting-cylinder.js  lesson 02
└── ...                  one file per lesson
```

**How a lesson page uses them**

1. In the tabs, a button `data-panel="p-ex"` and a panel `<div class="tab-panel prose" id="p-ex">`.
2. Inside the panel: `<div class="exercises" data-set="normal-shock"></div>`. The `data-set` name must match the name used in the exercise file.
3. At the bottom of the page, after `lessons.js`:
   ```html
   <script src="../assets/js/exercises/engine.js"></script>
   <script src="../assets/js/exercises/normal-shock.js"></script>
   ```

**Anatomy of one exercise** (inside `EX.register('set-name', [ ... ])`)

```js
{
  title: 'State behind a normal shock',
  versions: ['Given M₁', 'Given the pressure jump', 'Given M₂'],   // buttons A, B, C (optional)
  gen(v) {                                  // v = chosen version; called again on "New numbers"
    const M1 = rnd(1.2, 4, 0.05);           // random value between 1.2 and 4, step 0.05
    if (v === 1) { ... }                    // change the assumption or the unknown for version B
    const p2 = ...;                         // compute the answers with the lesson's equations
    return {
      text:    `<p>Air at $M_1 = ${M1}$ ...</p>`,                              // statement, $...$ for maths
      answers: [{ label: 'p<sub>2</sub>', unit: 'kPa', value: p2 }],           // tol: { rel: 0.01 } by default
      steps:   [ `$$\\frac{p_2}{p_1} = ... = ${L(p2)}$$` ],                    // worked solution, one step each
    };
  }
}
```

- Each exercise has 1–3 versions: the same scenario with one assumption changed or a different unknown, so that between them they cover every case.
- `rnd(a, b, step)` draws a value, `pick([...])` chooses one item, `f(x)` formats a number for text and `L(x)` (alias of `tex`) for LaTeX.
- Inside the backtick strings every LaTeX backslash is written twice: `\\frac`, `\\times`.
- For angles use an absolute tolerance, for example `tol: { abs: 0.2 }`.
