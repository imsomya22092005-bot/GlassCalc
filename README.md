# GlassCalc

A responsive, glassmorphism-style calculator built with vanilla HTML, CSS, and JavaScript. GlassCalc combines a scientific calculator with a set of practical math and developer tools in one workspace.

**Live demo:** https://calculator-pi-two-69.vercel.app/

## Features

### Calculator
- Addition, subtraction, multiplication, division, and modulo
- Scientific functions: sin, cos, tan, square root, powers, factorial, log, ln, and absolute value
- Constants: π and e
- Live expression preview with a safe expression parser (no `eval()`)
- DEG/RAD trigonometry toggle
- Memory controls: MC, MR, M+, and M−
- Previous-answer reuse with `Ans`
- Keyboard input and one-click result copy

### Math and productivity tools
- Step Solver for supported arithmetic expressions
- Function Graph Plotter for expressions such as `x^2`, `sin(x)`, and `2*x+1`
- Unit Converter for length, weight, temperature, speed, area, and digital storage
- Voice Calculation using the browser Speech Recognition API when supported and permitted
- Programmer Mode with binary, octal, decimal, hexadecimal, and bitwise operations
- Searchable calculation history with favourites, custom names, result reuse, and CSV export
- Calculation history saved locally in the browser (up to 30 recent calculations)

### Experience
- Light and dark themes
- Animated function wheel for tool navigation
- Responsive layouts for narrow phones, tablets, laptops, desktops, and wide displays
- Smooth in-page navigation with reduced-motion support
- Glass-inspired interface with touch-friendly controls

## Tech stack

- HTML5
- CSS3 (Grid, Flexbox, custom properties, responsive media queries, glassmorphism)
- Vanilla JavaScript
- Browser APIs: Local Storage, Clipboard, Canvas, and Speech Recognition (where available)

No framework, build step, backend, or external math library is required.

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/imsomya22092005-bot/calculator.git
   ```

2. Open the folder in VS Code.
3. Start the project with the Live Server extension, or open `index.html` directly in a modern browser.

Clipboard access and voice recognition may require HTTPS or localhost and browser permission.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0–9` and `.` | Enter numbers |
| `+`, `-`, `*`, `/`, `%`, `^` | Enter operators |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last character |
| `Escape` | Clear the current expression |
| DEG/RAD control | Switch trigonometry angle mode |

Keyboard shortcuts are ignored while typing in form fields, so they do not interfere with the graph, converter, or programmer inputs.

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Page structure, calculator controls, tool panels, and metadata |
| `style.css` | Theme, layout, responsive rules, animations, and accessibility states |
| `script.js` | Expression parsing, calculator state, display, memory, history, and keyboard controls |
| `features.js` | Step Solver, graphing, unit conversion, voice commands, and Programmer Mode |
| `favicon.png` | GlassCalc browser icon |

## Compatibility notes

- Use a current version of Chrome, Edge, Firefox, or Safari for the core calculator.
- Voice input depends on browser support and microphone permission.
- Clipboard support depends on a secure browser context (HTTPS or localhost).
- Reduced-motion preferences are respected.
- The app stores calculation history in the current browser's local storage; clearing site data removes it.

## Testing checklist

- [ ] Basic arithmetic, operator precedence, and parentheses
- [ ] Division by zero and invalid expressions
- [ ] Scientific functions in DEG and RAD modes
- [ ] Memory and Ans controls
- [ ] History persistence and clear-history action
- [ ] Graph plotting and invalid graph expressions
- [ ] Unit conversions, including temperature
- [ ] Programmer Mode and bitwise operations
- [ ] Voice input with microphone permission and unsupported-browser fallback
- [ ] Clipboard copy on HTTPS or localhost
- [ ] Keyboard shortcuts while focused on calculator vs. form fields
- [ ] Layout at 280px, 320px, 360px, 390px, 768px, 1024px, 1440px, and ultrawide widths
- [ ] Light/dark themes, touch controls, and reduced-motion preference

## Author

Created by **Somya Saloni** as a frontend development internship project.
