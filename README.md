# CodeAlpha_Calculator

A responsive, modern calculator built with HTML, CSS, and JavaScript for **CodeAlpha Frontend Development — Task 2**.

## Features

- **Arithmetic Operations:** Addition (`+`), subtraction (`−`), multiplication (`×`), and division (`÷`) with standard operator precedence and floating-point precision handling.
- **Real-Time Result Preview:** Displays a live evaluated result beneath the active expression as you type.
- **Controls & Error Handling:** `AC` (all clear), `DEL` (backspace), `+/−` (sign toggle), decimal guard, and division-by-zero protection.
- **Calculation History:** Collapsible history drawer allowing you to inspect or reuse previous results.
- **Keyboard Support:**
  - `0–9` and `.` / `,` for numbers and decimals
  - `+`, `-`, `*`, `/` for operators
  - `Enter` or `=` to calculate
  - `Backspace` to delete the last character
  - `Escape`, `Delete`, or `C` to clear
- **Light & Dark Themes:** Toggleable theme persisted via `localStorage`.

## Project Structure

- `index.html` — Calculator markup and accessible button grid
- `style.css` — Responsive layout, dark/light themes, and tactile button styles
- `script.js` — Safe token-based expression evaluator, history management, and keyboard shortcuts

## Getting Started

Open `index.html` directly in any modern web browser.
