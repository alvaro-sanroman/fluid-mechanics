# Interactive Fluid Mechanics

**Live site:** https://alvaro-sanroman.github.io/fluid-mechanics/

Interactive lessons on aerodynamics and fluid mechanics. Every lesson opens with a live simulation you can change and play with, followed by the theory behind it, derived step by step with every symbol defined, and a set of exercises that generate new numbers and scenarios each time.

The content follows five courses I took or studied during my Erasmus exchange at Delft University of Technology:

| Part | Course | Lessons |
|---|---|---|
| Aerodynamics I | AE2130-I | 01–06 |
| Aerodynamics II | AE2130-III | 07–12 |
| Viscous Flows | AE4120 | 13–18 |
| Internal Flows | AE4261 | 19–23 |
| Advanced Aircraft Design | AE4240 | 24–33 |

19 of the 33 lessons are online; the rest are being added.

## What is in a lesson

- **Simulation:** computed live in the browser from the equations of the lesson (panel methods, lifting-line theory, shock and expansion relations, boundary-layer and Navier–Stokes solutions, and more). Nothing is a pre-rendered animation.
- **Theory:** the derivation, step by step, rendered with KaTeX.
- **Key results** and **Try this:** a summary and guided experiments with the simulation.
- **Exercises:** three original exercises per lesson, each in up to three versions, with a "new numbers" button and worked solutions.
- **References:** the textbooks used for that lesson.

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no build step. Equations are rendered with [KaTeX](https://katex.org/). See [`HOW-IT-WORKS.md`](HOW-IT-WORKS.md) for a guide to the code.

To run it locally, serve the folder with any static server, for example:

```
python -m http.server 8000
```

and open http://localhost:8000.

## Notes

This is a personal project. It is not affiliated with or endorsed by Delft University of Technology or any other university. It does not reproduce course slides, exam questions or textbook figures: all figures, simulations and exercises are original, and each lesson cites the textbooks it draws on.

Álvaro San Román Benítez
