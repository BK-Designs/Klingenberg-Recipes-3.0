"use client";

import { useEffect, useRef, useState } from "react";
import { SunIcon } from "./Icons";

const KEY = "keepScreenOn";

// Keeps the screen from dimming or sleeping while the site is open (Screen Wake Lock API).
// On by default; the sun button turns it off and remembers the choice on this device.
export default function WakeLock() {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(true);
  const lock = useRef(null);

  useEffect(() => {
    setSupported("wakeLock" in navigator);
    try { if (localStorage.getItem(KEY) === "off") setOn(false); } catch { /* storage blocked */ }
  }, []);

  useEffect(() => {
    if (!supported || !on) return;
    let cancelled = false;

    async function acquire() {
      if (document.visibilityState !== "visible" || lock.current) return;
      try {
        const sentinel = await navigator.wakeLock.request("screen");
        if (cancelled) { sentinel.release().catch(() => {}); return; }
        lock.current = sentinel;
        sentinel.addEventListener("release", () => { if (lock.current === sentinel) lock.current = null; });
      } catch {
        /* refused, e.g. low battery; we'll try again on the next tap or when the tab is shown */
      }
    }

    acquire();
    const onVisible = () => { if (document.visibilityState === "visible") acquire(); };
    document.addEventListener("visibilitychange", onVisible); // the browser drops the lock when the tab is hidden
    window.addEventListener("pointerdown", acquire);          // some browsers want a tap first

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pointerdown", acquire);
      lock.current?.release().catch(() => {});
      lock.current = null;
    };
  }, [supported, on]);

  function toggle() {
    const next = !on;
    setOn(next);
    try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* ignore */ }
  }

  if (!supported) return null;
  return (
    <button
      type="button"
      className="wake"
      aria-pressed={on}
      aria-label="Keep screen on"
      title={on ? "Screen stays on while this site is open. Tap to turn off." : "Keep screen on"}
      onClick={toggle}
    >
      <SunIcon off={!on} />
    </button>
  );
}
