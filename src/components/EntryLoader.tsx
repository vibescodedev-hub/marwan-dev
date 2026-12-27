"use client";

import { useEffect, useState } from "react";

const ORB_DELAYS = [0, 110, 220, 330, 440];

/**
 * Full-screen pure pitch-black entry loader featuring five bouncing orbs
 * and a crisp 0%–100% tabular monospace progress counter underneath.
 * Unmounts cleanly once complete so underlying page remains accessible.
 */
export function EntryLoader() {
  const [percent, setPercent] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 320 : 1350;
    const holdMs = reduced ? 80 : 180;
    const exitMs = 420;

    let rafId = 0;
    let holdTimer: number | null = null;
    let doneTimer: number | null = null;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth cubic ease-out-in progression landing cleanly on 100%
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const next = Math.round(eased * 100);
      setPercent(next);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setPercent(100);
        holdTimer = window.setTimeout(() => {
          setExiting(true);
          doneTimer = window.setTimeout(() => {
            setDone(true);
          }, exitMs);
        }, holdMs);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
    };
  }, []);

  if (done) return null;

  return (
    <div
      className="entry-loader"
      data-exiting={exiting ? "true" : undefined}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${percent}%`}
    >
      <div className="loader-orbs" aria-hidden="true">
        {ORB_DELAYS.map((delay) => (
          <span
            key={delay}
            className="loader-orb"
            style={{ ["--orb-delay" as string]: `${delay}ms` }}
          />
        ))}
      </div>
      <div className="font-mono-meta text-sm font-medium tracking-[0.14em] text-[var(--ink)]">
        {percent}%
      </div>
    </div>
  );
}
