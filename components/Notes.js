"use client";

import { useState } from "react";
import { fractions } from "@/lib/fractions";

// One note per line; each line shows as a bullet. A leading "-", "*" or "•" is optional.
const toBullets = (text) =>
  text.split("\n").map((l) => l.replace(/^\s*[-*•]\s+/, "").trim()).filter(Boolean);

// Notes under the instructions. Click "Edit notes", type, save.
export default function Notes({ id, initial }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function startEditing() {
    setDraft(saved);
    setError("");
    setEditing(true);
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/recipes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-admin-password": password },
        body: JSON.stringify({ notes: draft }),
      });
      const json = await res.json();
      if (res.status === 401) {
        setNeedsPassword(true);
        setError("Enter the edit password to save your notes.");
      } else if (!res.ok) {
        setError(json.error || "Could not save notes.");
      } else {
        setSaved(json.notes);
        setDraft(json.notes);
        setEditing(false);
      }
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  return (
    <section className="notes" aria-labelledby="notes-title">
      <div className="notes-head">
        <h2 id="notes-title" className="headline-md">Notes</h2>
        {!editing && (
          <button type="button" className="link-btn" onClick={startEditing}>
            {saved ? "Edit notes" : "Add notes"}
          </button>
        )}
      </div>

      {editing ? (
        <div className="notes-fields">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="One note per line: substitutions, timing tweaks, who loved it…"
            aria-label="Notes"
            autoFocus
          />
          {needsPassword && (
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Edit password" aria-label="Edit password" autoComplete="off" />
          )}
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions">
            <button type="button" className="btn solid small" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save notes"}</button>
            <button type="button" className="btn outline small" onClick={() => setEditing(false)} disabled={busy}>Cancel</button>
          </div>
        </div>
      ) : saved ? (
        <ul className="notes-list">
          {toBullets(saved).map((line, i) => <li key={i}>{fractions(line)}</li>)}
        </ul>
      ) : (
        <p className="muted">No notes yet.</p>
      )}
    </section>
  );
}
