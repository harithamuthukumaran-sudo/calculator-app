const currentEl = document.getElementById("current");
const previousEl = document.getElementById("previous");

let current = "0";
let previous = "";
let operator = null;
let justEvaluated = false;

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function updateDisplay() {
  currentEl.textContent = current;
  previousEl.textContent = operator ? `${previous} ${symbols[operator]}` : "";
}

function appendNumber(num) {
  if (justEvaluated) {
    current = "0";
    justEvaluated = false;
  }
  if (current === "0") current = num;
  else if (current.length < 15) current += num;
  updateDisplay();
}

function appendDecimal() {
  if (justEvaluated) {
    current = "0";
    justEvaluated = false;
  }
  if (!current.includes(".")) current += ".";
  updateDisplay();
}

function chooseOperator(op) {
  if (operator && !justEvaluated && previous !== "") {
    calculate();
  }
  previous = current;
  operator = op;
  current = "0";
  justEvaluated = false;
  updateDisplay();
}

function calculate() {
  if (!operator || previous === "") return;

  const a = parseFloat(previous);
  const b = parseFloat(current);
  let result;

  switch (operator) {
    case "+": result = a + b; break;
    case "-": result = a - b; break;
    case "*": result = a * b; break;
    case "/":
      if (b === 0) {
        current = "Cannot divide by 0";
        previous = "";
        operator = null;
        justEvaluated = true;
        updateDisplay();
        return;
      }
      result = a / b;
      break;
  }

  // Avoid floating-point noise like 0.1 + 0.2 = 0.30000000000000004
  current = String(parseFloat(result.toPrecision(12)));
  previous = "";
  operator = null;
  justEvaluated = true;
  updateDisplay();
}

function clearAll() {
  current = "0";
  previous = "";
  operator = null;
  justEvaluated = false;
  updateDisplay();
}

function deleteLast() {
  if (justEvaluated || current === "Cannot divide by 0") {
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : "0";
  updateDisplay();
}

function percent() {
  if (current === "Cannot divide by 0") return;
  current = String(parseFloat(current) / 100);
  updateDisplay();
}

// Button clicks
document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.dataset.number !== undefined) appendNumber(btn.dataset.number);
  else if (btn.dataset.operator) chooseOperator(btn.dataset.operator);
  else {
    switch (btn.dataset.action) {
      case "decimal": appendDecimal(); break;
      case "equals": calculate(); break;
      case "clear": clearAll(); break;
      case "delete": deleteLast(); break;
      case "percent": percent(); break;
    }
  }
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") appendNumber(e.key);
  else if (e.key === ".") appendDecimal();
  else if (["+", "-", "*", "/"].includes(e.key)) {
    e.preventDefault();
    chooseOperator(e.key);
  }
  else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calculate();
  }
  else if (e.key === "Backspace") deleteLast();
  else if (e.key === "Escape") clearAll();
  else if (e.key === "%") percent();
});

updateDisplay();
