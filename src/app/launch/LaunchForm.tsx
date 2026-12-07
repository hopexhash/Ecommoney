"use client";

import { useState } from "react";
import { ArrowRight } from "@/components/ui/Icons";

export function LaunchForm() {
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false });
  return (
    <form
      className="text-left"
      onSubmit={async (e) => {
        e.preventDefault();
        const password = String(new FormData(e.currentTarget).get("password") ?? "");
        setState({ busy: true });
        try {
          const next = new URLSearchParams(window.location.search).get("next") ?? "/";
          const res = await fetch("/api/unlock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password, next }) });
          const data = (await res.json()) as { ok?: boolean; next?: string; error?: string };
          if (res.ok && data.ok) {
            window.location.assign(data.next ?? "/");
            return;
          }
          setState({ busy: false, error: data.error ?? "Something went wrong. Please try again." });
        } catch {
          setState({ busy: false, error: "Something went wrong. Please try again." });
        }
      }}
    >
      <label htmlFor="launch-password" className="eyebrow mb-3 block text-white/75">
        Enter password
      </label>
      <div className="flex items-center border-b border-white/60 transition-colors focus-within:border-white">
        <input
          id="launch-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          autoFocus
          className="h-12 w-full bg-transparent text-[15px] tracking-[0.08em] text-white placeholder:text-white/55 focus:outline-none focus-visible:outline-none"
          placeholder="Password"
          aria-invalid={!!state.error}
          aria-describedby={state.error ? "launch-error" : undefined}
        />
        <button type="submit" disabled={state.busy} className="label flex shrink-0 items-center gap-2 py-3 pl-4 text-white disabled:opacity-50" aria-label="Enter the website">
          {state.busy ? "…" : "Enter"} <ArrowRight size={14} />
        </button>
      </div>
      <p id="launch-error" role="alert" className="mt-3 min-h-[1.25rem] text-[12.5px] text-[#F1C9BC]">
        {state.error}
      </p>
    </form>
  );
}
