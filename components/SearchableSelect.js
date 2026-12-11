"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronIcon } from "./Icons";

// A pull-down with a search box at the top. With allowCustom, typing a name that isn't in the list
// offers an "Add …" row, so new values can be created too.
export default function SearchableSelect({
  options,
  value,
  onChange,
  label,
  placeholder = "Select…",
  allOption = null, // label for the empty choice, e.g. "All categories"
  allowCustom = false,
  searchPlaceholder = "Search…",
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const term = q.trim().toLowerCase();
  const filtered = useMemo(() => options.filter((o) => o.toLowerCase().includes(term)), [options, term]);
  const exact = options.find((o) => o.toLowerCase() === term);
  const canAdd = allowCustom && term && !exact;
  const selected = (o) => o.toLowerCase() === (value || "").trim().toLowerCase();

  function pick(v) {
    setOpen(false);
    setQ("");
    onChange(v);
  }

  function onSearchKey(e) {
    if (e.key !== "Enter") return;
    e.preventDefault(); // don't submit the form this sits in
    if (exact) pick(exact);
    else if (filtered.length === 1) pick(filtered[0]);
    else if (canAdd) pick(q.trim());
  }

  const shown = value || allOption || placeholder;

  return (
    <div className="ss" ref={ref}>
      <button
        type="button"
        className="ss-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${shown}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={value || allOption ? "" : "ss-placeholder"}>{shown}</span>
        <ChevronIcon width={18} height={18} />
      </button>

      {open && (
        <div className="ss-panel">
          <input
            type="search"
            className="ss-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onSearchKey}
            placeholder={searchPlaceholder}
            aria-label={`Search ${label.toLowerCase()}`}
            autoComplete="off"
            autoFocus
          />
          <ul className="ss-list" role="listbox" aria-label={label}>
            {allOption && !term && (
              <li role="presentation">
                <button type="button" role="option" aria-selected={!value} className="ss-option" onClick={() => pick("")}>{allOption}</button>
              </li>
            )}
            {filtered.map((o) => (
              <li key={o} role="presentation">
                <button type="button" role="option" aria-selected={selected(o)} className="ss-option" onClick={() => pick(o)}>{o}</button>
              </li>
            ))}
            {canAdd && (
              <li role="presentation">
                <button type="button" role="option" aria-selected="false" className="ss-option ss-add" onClick={() => pick(q.trim())}>Add “{q.trim()}”</button>
              </li>
            )}
            {filtered.length === 0 && !canAdd && <li className="ss-empty">No matches</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
