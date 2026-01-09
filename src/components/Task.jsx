import React, { useCallback, useMemo, useRef, useState } from "react";
import "./Task.css";

/*
Covers tasks 1–13:
1) Why optimization matters (text)
2) DevTools setup (text)
3) Identify re-renders (console logs + profiler guidance)
4) React.memo basic
5) React.memo with props unchanged
6) useMemo expensive compute
7) useMemo dependency array
8) useCallback event handler
9) useCallback dependency update
10) Avoid inline functions using useCallback
11) Profiling instructions
12) Pure functions refactor
13) Combine memo + useMemo + useCallback
*/

// ---------- Task 12: Pure utility functions ----------
function money(n) {
  return `RM ${Number(n).toFixed(2)}`;
}

// ---------- Task 6/7: Expensive calculation ----------
function expensiveCalculation(n) {
  let total = 0;
  for (let i = 0; i < 12_000_000; i++) {
    total += (i % 10) * n;
  }
  return total;
}

// ---------- Task 11: Artificial slow render (profiling demo) ----------
function busyWait(ms = 18) {
  const start = performance.now();
  while (performance.now() - start < ms) {}
}

// ---------- Task 4/5: memoized components ----------
const MemoChild = React.memo(function MemoChild({ label }) {
  console.log("MemoChild rendered:", label);
  return (
    <div className="box">
      <div style={{ fontWeight: 700 }}>React.memo Child</div>
      <div className="muted">Prop label: {label}</div>
      <div style={{ fontSize: 12, opacity: 0.7 }}>
        Re-renders only if props change.
      </div>
    </div>
  );
});

const MemoButton = React.memo(function MemoButton({ onClick, children }) {
  console.log("MemoButton rendered:", children);
  return (
    <button className="btn" onClick={onClick}>
      {children}
    </button>
  );
});

const MemoList = React.memo(function MemoList({ items, onRemove }) {
  console.log("MemoList rendered");
  return (
    <div className="box">
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Memoized List</div>
      {items.length === 0 ? (
        <div className="muted">No items.</div>
      ) : (
        <ul className="list">
          {items.map((it) => (
            <li key={it.id} style={{ marginBottom: 6 }}>
              {it.name} — {money(it.price)}
              <button className="smallBtn" onClick={() => onRemove(it.id)}>
                remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
        Uses React.memo + stable props to reduce re-renders.
      </div>
    </div>
  );
});

export default function Task() {
  const [theme, setTheme] = useState("light");
  const [count, setCount] = useState(0);

  // For Task 5
  const [childLabel, setChildLabel] = useState("I stay the same");

  // List demo
  const [items, setItems] = useState([
    { id: 1, name: "Apple", price: 2 },
    { id: 2, name: "Milk", price: 4.2 },
    { id: 3, name: "Bread", price: 3.5 },
  ]);

  // useMemo demo
  const [calcInput, setCalcInput] = useState(1);

  // useCallback dependency demo
  const [step, setStep] = useState(1);

  // profiling toggle
  const [simulateSlow, setSimulateSlow] = useState(false);

  // render counter
  const renders = useRef(0);
  renders.current += 1;

  // 11) simulate slow render
  if (simulateSlow) busyWait(18);

  // 6/7) memoize expensive calculation
  const calcResult = useMemo(() => expensiveCalculation(calcInput), [calcInput]);

  // 7) memoize derived total (items)
  const totalPrice = useMemo(() => items.reduce((sum, it) => sum + it.price, 0), [items]);

  // 8) useCallback basic
  const increment = useCallback(() => setCount((c) => c + 1), []);

  // 9) useCallback with dependency
  const incrementByStep = useCallback(() => setCount((c) => c + step), [step]);

  // 10) avoid inline functions
  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const addRandomItem = useCallback(() => {
    const names = ["Cheese", "Eggs", "Chicken", "Carrot", "Banana"];
    const pick = names[Math.floor(Math.random() * names.length)];
    const price = Number((Math.random() * 10 + 1).toFixed(2));
    setItems((prev) => [{ id: Date.now(), name: pick, price }, ...prev]);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const changeChildLabel = useCallback(() => {
    setChildLabel((x) => (x === "I stay the same" ? "Now I changed" : "I stay the same"));
  }, []);

  return (
    <div className={`page ${theme}`}>
      <h1>React Performance Optimization Tasks (1–13)</h1>
      <p className="hint">
        Renders: <b>{renders.current}</b> • Open console to see “rendered” logs • Use React DevTools Profiler
      </p>

      {/* 1 */}
      <div className="card">
        <h2>1) Introduction to Performance Optimization</h2>
        <p className="muted">
          Performance optimization is important because unnecessary re-renders and heavy computations
          can slow down the UI, cause lag during typing/clicking, and waste CPU/battery. Using
          React.memo, useMemo, and useCallback helps React reuse previous work when nothing important changes.
        </p>
      </div>

      {/* 2 */}
      <div className="card">
        <h2>2) Install React DevTools</h2>
        <ol className="muted">
          <li>Install React Developer Tools extension (Chrome/Edge/Firefox).</li>
          <li>Open DevTools → you should see “Components” and “Profiler”.</li>
          <li>Use Profiler to record interactions and measure render time.</li>
        </ol>
      </div>

      {/* 3 */}
      <div className="card">
        <h2>3) Identify Performance Issues</h2>
        <p className="muted">
          Watch console logs from MemoChild / MemoButton / MemoList. Use React DevTools Profiler to record
          interactions and confirm which components re-render unnecessarily.
        </p>
        <div className="row">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={simulateSlow}
              onChange={(e) => setSimulateSlow(e.target.checked)}
            />
            Simulate slower renders (better Profiler demo)
          </label>
          <MemoButton onClick={toggleTheme}>Toggle Theme</MemoButton>
        </div>
      </div>

      {/* 4 + 5 */}
      <div className="card">
        <h2>4–5) React.memo Basic Usage + React.memo with Props</h2>
        <p className="muted">
          MemoChild is wrapped with React.memo. It should not re-render when you change theme or count.
          It only re-renders when its prop (label) changes.
        </p>
        <div className="row">
          <MemoChild label={childLabel} />
          <div style={{ display: "grid", gap: 10 }}>
            <MemoButton onClick={increment}>Increment Count</MemoButton>
            <MemoButton onClick={changeChildLabel}>Change Child Prop</MemoButton>
          </div>
        </div>
        <div className="muted">Count: <b>{count}</b></div>
      </div>

      {/* 6 + 7 */}
      <div className="card">
        <h2>6–7) useMemo Example + Dependency Array</h2>
        <p className="muted">
          Expensive calculation is memoized. It recalculates only when calcInput changes. Toggle theme
          and notice it should not re-run the expensive loop.
        </p>
        <div className="row">
          <div className="inputWrap">
            <label className="label">calcInput</label>
            <input
              className="input"
              type="number"
              min="1"
              value={calcInput}
              onChange={(e) => setCalcInput(Number(e.target.value))}
            />
          </div>
          <div className="box">
            <div style={{ fontWeight: 700 }}>Memoized Result</div>
            <div style={{ wordBreak: "break-word" }}>{calcResult}</div>
          </div>
        </div>
      </div>

      {/* 8 + 9 */}
      <div className="card">
        <h2>8–9) useCallback Basic + useCallback with Dependencies</h2>
        <p className="muted">
          increment uses useCallback([]). incrementByStep uses useCallback([step]) so it updates when step changes.
        </p>
        <div className="row">
          <MemoButton onClick={increment}>+1 (useCallback)</MemoButton>
          <MemoButton onClick={incrementByStep}>+step (depends on step)</MemoButton>

          <div className="inputWrap">
            <label className="label">step</label>
            <input
              className="input"
              type="number"
              min="1"
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      {/* 10 */}
      <div className="card">
        <h2>10) Avoid Inline Functions (useCallback)</h2>
        <p className="muted">
          We pass a memoized function removeItem instead of inline functions from parent.
          This keeps props stable and helps React.memo reduce re-renders.
        </p>
        <div className="row">
          <MemoButton onClick={addRandomItem}>Add Random Item</MemoButton>
          <div className="muted">
            Total price (useMemo): <b>{money(totalPrice)}</b>
          </div>
        </div>
        <MemoList items={items} onRemove={removeItem} />
      </div>

      {/* 11 */}
      <div className="card">
        <h2>11) Component Profiling (React DevTools Profiler)</h2>
        <ol className="muted">
          <li>Open DevTools → Profiler → click Record.</li>
          <li>Click: Toggle Theme, Increment, Add/Remove Item.</li>
          <li>Stop recording and compare render time.</li>
          <li>Enable “Simulate slower renders” to see clearer differences.</li>
        </ol>
      </div>

      {/* 12 */}
      <div className="card">
        <h2>12) Optimization with Pure Functions</h2>
        <p className="muted">
          Pure functions (like money() and reduce() inside useMemo) have no side effects and always return the same
          result for the same input. They are easier to memoize and reuse safely.
        </p>
      </div>

      {/* 13 */}
      <div className="card">
        <h2>13) Prevent Unnecessary Re-renders (Combine everything)</h2>
        <p className="muted">
          This project combines:
          <br />• React.memo (MemoChild, MemoButton, MemoList)
          <br />• useMemo (expensive calculation, total price)
          <br />• useCallback (stable event handlers)
          <br />
          Result: fewer re-renders and better performance.
        </p>
      </div>

      <div className="footerNote">
        Tip: Watch console logs to see re-renders, then verify using React DevTools Profiler.
      </div>
    </div>
  );
}
