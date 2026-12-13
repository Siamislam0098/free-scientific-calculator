# BingoCalc

A free scientific calculator that runs in your web browser, with a textbook-style display. No install, no sign-up.

![BingoCalc screenshot](screenshot.png)

## Features

- **Textbook display:** fractions, roots, powers, integrals and sums look like they do on paper
- **Maths:** trigonometry, hyperbolic functions, logarithms, factorial, nPr, nCr
- **Calculus:** numerical integration, derivative and summation
- **Equations:** SOLVE, 2 and 3 unknowns, quadratic and cubic
- **Modes:** complex numbers, statistics and regression, base-N, matrix, vector, table
- **Extras:** 40 scientific constants, 40 unit conversions, memory and variables
- **Comfort:** fits your screen, zoom control, keyboard support

## How to use

1. Download this repository (**Code > Download ZIP**) and unzip it.
2. Open `index.html` in a modern browser.

It works offline. Without internet, it uses your system fonts.

## Shortcuts

| Key | Action |
| --- | --- |
| `0-9` `.` `+` `-` `*` `/` | Type numbers and operators |
| `^` `!` `%` `(` `)` `,` | Power, factorial, percent, brackets, comma |
| `Enter` | Calculate |
| `Backspace` | Delete |
| `Esc` | Clear |
| Arrow keys | Move the cursor, view history |
| `Alt` + mouse wheel | Zoom in and out |

## Project structure

```
index.html     page layout
css/style.css  design
js/engine.js   maths
js/app.js      keys, screen, menus, zoom
```

## Known limits

- Some exact answers are shown as decimals.
- Statistics, matrix and equation data are entered in forms.
- Results have not been fully checked against a physical calculator. **Check important answers, especially for exams.**

## Report a bug

Open an issue and include the keys you pressed, the result you got and the result you expected.

## Disclaimer

This is an independent project. It is not made or endorsed by any calculator manufacturer.
