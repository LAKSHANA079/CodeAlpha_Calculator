(() => {
  const expressionLine = document.getElementById("expressionLine");
  const currentLine = document.getElementById("currentLine");
  const previewLine = document.getElementById("previewLine");
  const keypad = document.querySelector(".keypad");
  const themeToggle = document.getElementById("themeToggle");
  const historyToggle = document.getElementById("historyToggle");
  const historyDrawer = document.getElementById("historyDrawer");
  const historyList = document.getElementById("historyList");
  const historyEmpty = document.getElementById("historyEmpty");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");

  const DISPLAY_SYMBOLS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
  };

  const MAX_HISTORY = 20;

  let tokens = ["0"];
  let justEvaluated = false;
  let errorState = false;
  let history = [];

  function isOperator(token) {
    return token === "+" || token === "-" || token === "*" || token === "/";
  }

  function formatNumber(num) {
    if (!Number.isFinite(num)) {
      return null;
    }
    // Eliminate binary floating-point artifacts like 0.1 + 0.2 = 0.30000000000000004
    const rounded = Number(num.toPrecision(12));
    if (Math.abs(rounded) >= 1e12 || (rounded !== 0 && Math.abs(rounded) < 1e-9)) {
      return rounded.toExponential(6).replace(/\.?0+e/, "e");
    }
    return String(rounded);
  }

  function evaluateTokens(rawTokens) {
    if (rawTokens.length === 0) return { ok: false, reason: "empty" };

    const expr = rawTokens.slice();
    if (isOperator(expr[expr.length - 1])) {
      expr.pop();
    }
    if (expr.length === 0) return { ok: false, reason: "empty" };

    // First pass: * and /
    const highPrec = [];
    let i = 0;
    while (i < expr.length) {
      const token = expr[i];
      if (token === "*" || token === "/") {
        const left = highPrec.pop();
        const right = parseFloat(expr[i + 1]);
        if (Number.isNaN(left) || Number.isNaN(right)) {
          return { ok: false, reason: "syntax" };
        }
        if (token === "/" && right === 0) {
          return { ok: false, reason: "divide_by_zero" };
        }
        highPrec.push(token === "*" ? left * right : left / right);
        i += 2;
      } else if (token === "+" || token === "-") {
        highPrec.push(token);
        i += 1;
      } else {
        const val = parseFloat(token);
        if (Number.isNaN(val)) return { ok: false, reason: "syntax" };
        highPrec.push(val);
        i += 1;
      }
    }

    // Second pass: + and -
    let total = highPrec[0];
    if (typeof total !== "number" || Number.isNaN(total)) {
      return { ok: false, reason: "syntax" };
    }
    for (let j = 1; j < highPrec.length; j += 2) {
      const op = highPrec[j];
      const rhs = highPrec[j + 1];
      if (typeof rhs !== "number" || Number.isNaN(rhs)) {
        return { ok: false, reason: "syntax" };
      }
      total = op === "+" ? total + rhs : total - rhs;
    }

    const formatted = formatNumber(total);
    if (formatted === null) {
      return { ok: false, reason: "overflow" };
    }
    return { ok: true, value: formatted };
  }

  function formatExpressionForDisplay(exprTokens) {
    return exprTokens
      .map((t) => (isOperator(t) ? DISPLAY_SYMBOLS[t] : t))
      .join(" ");
  }

  function updateDisplay() {
    currentLine.classList.toggle("is-error", errorState);

    if (errorState) {
      previewLine.textContent = "";
      return;
    }

    currentLine.textContent = formatExpressionForDisplay(tokens);
    currentLine.scrollLeft = currentLine.scrollWidth;

    const hasOperator = tokens.some(isOperator);
    const endsWithOperator = isOperator(tokens[tokens.length - 1]);

    if (hasOperator && !endsWithOperator && tokens.length >= 3) {
      const result = evaluateTokens(tokens);
      if (result.ok) {
        previewLine.textContent = `= ${result.value}`;
      } else if (result.reason === "divide_by_zero") {
        previewLine.textContent = "Cannot divide by 0";
      } else {
        previewLine.textContent = "";
      }
    } else {
      previewLine.textContent = "";
    }
  }

  function clearAll() {
    tokens = ["0"];
    justEvaluated = false;
    errorState = false;
    expressionLine.textContent = "";
    updateDisplay();
  }

  function inputDigit(digit) {
    if (errorState) {
      clearAll();
    }

    if (justEvaluated) {
      tokens = [digit];
      justEvaluated = false;
      expressionLine.textContent = "";
      updateDisplay();
      return;
    }

    const last = tokens[tokens.length - 1];
    if (isOperator(last)) {
      tokens.push(digit);
    } else if (last === "0") {
      tokens[tokens.length - 1] = digit;
    } else if (last === "-0") {
      tokens[tokens.length - 1] = `-${digit}`;
    } else {
      tokens[tokens.length - 1] = last + digit;
    }

    updateDisplay();
  }

  function inputDecimal() {
    if (errorState) {
      clearAll();
    }

    if (justEvaluated) {
      tokens = ["0."];
      justEvaluated = false;
      expressionLine.textContent = "";
      updateDisplay();
      return;
    }

    const last = tokens[tokens.length - 1];
    if (isOperator(last)) {
      tokens.push("0.");
    } else if (!last.includes(".")) {
      tokens[tokens.length - 1] = `${last}.`;
    }

    updateDisplay();
  }

  function inputOperator(op) {
    if (errorState) {
      clearAll();
    }

    justEvaluated = false;
    const last = tokens[tokens.length - 1];

    if (isOperator(last)) {
      tokens[tokens.length - 1] = op;
    } else {
      if (last.endsWith(".")) {
        tokens[tokens.length - 1] = last.slice(0, -1);
      }
      tokens.push(op);
    }

    updateDisplay();
  }

  function toggleSign() {
    if (errorState) {
      clearAll();
      return;
    }

    const last = tokens[tokens.length - 1];
    if (isOperator(last)) return;
    if (last === "0" || last === "0.") return;

    tokens[tokens.length - 1] = last.startsWith("-") ? last.slice(1) : `-${last}`;
    justEvaluated = false;
    updateDisplay();
  }

  function deleteLast() {
    if (errorState) {
      clearAll();
      return;
    }

    if (justEvaluated) {
      expressionLine.textContent = "";
      justEvaluated = false;
    }

    const last = tokens[tokens.length - 1];
    if (isOperator(last)) {
      tokens.pop();
    } else if (last.length > 1 && !(last.length === 2 && last.startsWith("-"))) {
      tokens[tokens.length - 1] = last.slice(0, -1);
    } else if (tokens.length > 1) {
      tokens.pop();
    } else {
      tokens[0] = "0";
    }

    updateDisplay();
  }

  function evaluate() {
    if (errorState) {
      clearAll();
      return;
    }

    if (tokens.length === 1 && !isOperator(tokens[0])) {
      return;
    }

    const cleanTokens = tokens.slice();
    if (isOperator(cleanTokens[cleanTokens.length - 1])) {
      cleanTokens.pop();
    }

    const exprText = formatExpressionForDisplay(cleanTokens);
    const result = evaluateTokens(cleanTokens);

    if (!result.ok) {
      errorState = true;
      expressionLine.textContent = exprText;
      currentLine.textContent =
        result.reason === "divide_by_zero" ? "Cannot divide by 0" : "Error";
      updateDisplay();
      return;
    }

    expressionLine.textContent = `${exprText} =`;
    tokens = [result.value];
    justEvaluated = true;
    addToHistory(exprText, result.value);
    updateDisplay();
  }

  function addToHistory(exprText, resultValue) {
    history.unshift({ expr: exprText, result: resultValue });
    if (history.length > MAX_HISTORY) {
      history.pop();
    }
    renderHistory();
  }

  function renderHistory() {
    historyList.innerHTML = "";
    historyEmpty.hidden = history.length > 0;

    history.forEach((entry) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-item";
      const exprSpan = document.createElement("span");
      exprSpan.className = "history-expr";
      exprSpan.textContent = `${entry.expr} =`;

      const resSpan = document.createElement("span");
      resSpan.className = "history-res";
      resSpan.textContent = entry.result;

      btn.append(exprSpan, resSpan);
      btn.addEventListener("click", () => {
        errorState = false;
        expressionLine.textContent = `${entry.expr} =`;
        tokens = [entry.result];
        justEvaluated = true;
        updateDisplay();
      });
      li.appendChild(btn);
      historyList.appendChild(li);
    });
  }

  keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.digit !== undefined) {
      inputDigit(button.dataset.digit);
    } else if (button.dataset.operator !== undefined) {
      inputOperator(button.dataset.operator);
    } else if (button.dataset.action === "decimal") {
      inputDecimal();
    } else if (button.dataset.action === "clear") {
      clearAll();
    } else if (button.dataset.action === "delete") {
      deleteLast();
    } else if (button.dataset.action === "negate") {
      toggleSign();
    } else if (button.dataset.action === "equals") {
      evaluate();
    }
  });

  function flashKey(selector) {
    const btn = keypad.querySelector(selector);
    if (!btn) return;
    btn.classList.add("is-pressed");
    setTimeout(() => btn.classList.remove("is-pressed"), 110);
  }

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const { key } = event;
    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      inputDigit(key);
      flashKey(`[data-key="${key}"]`);
    } else if (key === "." || key === ",") {
      event.preventDefault();
      inputDecimal();
      flashKey(`[data-key="."]`);
    } else if (key === "+" || key === "-" || key === "*" || key === "/") {
      event.preventDefault();
      inputOperator(key);
      flashKey(`[data-key="${key}"]`);
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      evaluate();
      flashKey(`[data-key="Enter"]`);
    } else if (key === "Backspace") {
      event.preventDefault();
      deleteLast();
      flashKey(`[data-key="Backspace"]`);
    } else if (key === "Escape" || key === "Delete" || key.toLowerCase() === "c") {
      event.preventDefault();
      clearAll();
      flashKey(`[data-key="Escape"]`);
    }
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
    try {
      localStorage.setItem("calc-theme", theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  historyToggle.addEventListener("click", () => {
    const isOpen = !historyDrawer.hidden;
    historyDrawer.hidden = isOpen;
    historyToggle.setAttribute("aria-expanded", String(!isOpen));
  });

  clearHistoryBtn.addEventListener("click", () => {
    history = [];
    renderHistory();
  });

  try {
    const savedTheme = localStorage.getItem("calc-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      applyTheme(savedTheme);
    }
  } catch {
    // Ignore storage errors
  }

  renderHistory();
  updateDisplay();
})();
