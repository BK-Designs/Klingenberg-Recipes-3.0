"use client";

import { useRef, useState } from "react";

// "Made [-] 3 [+] times": type a number or use the buttons. Saves to the recipe after a short pause.
export default function MadeCounter({ id, initial }) {
  const [count, setCount] = useState(initial);
  const [text, setText] = useState(String(initial));
  const [error, setError] = useState("");
  const timer = useRef(null);

  function commit(value) {
    const n = Math.floor(Number(value));
    if (String(value).trim() === "" || !Number.isFinite(n)) return setText(String(count));
    const next = Math.min(9999, Math.max(0, n));
    setCount(next);
    setText(String(next));
    setError("");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/recipes/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ madeCount: next }),
        });
        if (!res.ok) throw new Error();
      } catch {
        setError("Couldn't save. Check your connection and try again.");
      }
    }, 400);
  }

  return (
    <span className="made">
      <span className="counter">
        <button type="button" onClick={() => commit(count - 1)} disabled={count <= 0} aria-label="Decrease times made">−</button>
        <input
          type="number"
          min="0"
          max="9999"
          inputMode="numeric"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => commit(text)}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          aria-label="Times made"
        />
        <button type="button" onClick={() => commit(count + 1)} aria-label="Increase times made">+</button>
      </span>
      <span>{count === 1 ? "time" : "times"}</span>
      {error && <span className="error" role="alert">{error}</span>}
    </span>
  );
}
