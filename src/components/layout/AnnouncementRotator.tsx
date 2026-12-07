"use client";

import { useEffect, useState } from "react";

/**
 * Announcement bar messages (the announcement text split on " · ") shown one
 * at a time: each slides up and away as the next rises in. Pauses on hover
 * and focus; with reduced motion the messages swap without movement.
 */
export function AnnouncementRotator({ text, interval = 4500 }: { text: string; interval?: number }) {
  const messages = text.split(" · ").map((m) => m.trim()).filter(Boolean);
  const [{ i, prev }, setState] = useState<{ i: number; prev: number | null }>({ i: 0, prev: null });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (messages.length < 2 || paused) return;
    const t = window.setInterval(() => setState((s) => ({ i: (s.i + 1) % messages.length, prev: s.i })), interval);
    return () => window.clearInterval(t);
  }, [messages.length, paused, interval]);

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-live="off"
    >
      {/* The full text for assistive technology; the animated lines are decorative. */}
      <p className="sr-only">{messages.join(". ")}</p>
      {prev !== null && (
        <p key={`out-${prev}-${i}`} aria-hidden="true" className="ann-out absolute inset-0 flex items-center justify-center truncate px-4">
          {messages[prev]}
        </p>
      )}
      <p key={`in-${i}`} aria-hidden="true" className={`absolute inset-0 flex items-center justify-center truncate px-4 ${prev !== null ? "ann-in" : ""}`}>
        {messages[i]}
      </p>
    </div>
  );
}
