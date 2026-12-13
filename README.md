# GlassCalc — Glassmorphism Calculator

A responsive calculator with a soft glassmorphism interface, scientific operations, keyboard support, and a calculation history panel.

## Features

- Basic arithmetic: addition, subtraction, multiplication, division, and modulo
- Scientific functions: sine, cosine, tangent, square root, powers, factorial, logarithms, absolute value, pi, and e
- Degree-based trigonometry
- Live expression preview
- Calculation history (up to 30 entries), saved between visits with local storage
- Quick reuse of previous calculations
- DEG/RAD angle-mode switch
- Memory functions: MC, MR, M+, and M−
- Ans button to reuse the previous answer
- One-click result copying
- Step-by-step arithmetic solver with operator precedence
- Interactive function plotter for expressions such as `x^2` and `sin(x)`
- Unit converter for length, weight, temperature, speed, area, and digital storage
- Voice calculation using the browser Speech Recognition API (where supported)
- Programmer mode with binary, octal, decimal, hexadecimal, and bitwise operations
- Searchable, favouritable, renamable calculation history with CSV export
- Light and dark themes
- Keyboard support
- Responsive layout for mobile, tablet, and desktop
- Custom expression parser — no eval() used

## Built with

- HTML5
- CSS3 (glassmorphism, responsive grid, backdrop filters)
- Vanilla JavaScript

## Run locally

1. Clone this repository:
   git clone https://github.com/imsomya22092005-bot/calculator.git
2. Open the project folder in VS Code.
3. Open index.html in your browser, or use the Live Server extension.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| 0–9 and . | Enter numbers |
| +, -, *, /, %, ^ | Operators |
| Enter or = | Calculate |
| Backspace | Delete last character |
| Escape | Clear expression |
| Click DEG/RAD | Switch trigonometry angle mode |

## Project structure

- index.html — app structure
- style.css — visual design and responsive styles
- script.js — calculator logic and interactions
- features.js — learning tools, graphing, conversion, voice, and programmer mode

## Author

Built as a frontend development internship project by Somya Saloni.
