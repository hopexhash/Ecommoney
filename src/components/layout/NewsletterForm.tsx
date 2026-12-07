"use client";

import { useState } from "react";
import { ArrowRight } from "@/components/ui/Icons";

export function NewsletterForm({ tone = "light", id = tone }: { tone?: "light" | "dark"; id?: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const light = tone === "light";
  return (
    <form
      className="w-full"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = new FormData(form).get("email");
        setStatus("loading");
        try {
          const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, consent: true }) });
          const data = (await res.json()) as { message?: string; error?: string };
          if (res.ok) {
            setStatus("done");
            setMessage(data.message ?? "Thank you. Welcome to the BAGDATLI World.");
            form.reset();
          } else {
            setStatus("error");
            setMessage(data.error ?? "Something went wrong. Please try again.");
          }
        } catch {
          setStatus("error");
          setMessage("Something went wrong. Please try again.");
        }
      }}
    >
      <div className={`flex items-center border-b ${light ? "border-ivory/50 focus-within:border-ivory" : "border-espresso/40 focus-within:border-espresso"} transition-colors`}>
        <label htmlFor={`nl-email-${id}`} className="sr-only">Email address</label>
        <input
          id={`nl-email-${id}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email address"
          className={`h-12 w-full bg-transparent text-[14px] focus:outline-none ${light ? "placeholder:text-ivory/50" : "placeholder:text-muted"}`}
        />
        <button type="submit" className="label flex shrink-0 items-center gap-2 py-3 pl-4" disabled={status === "loading"}>
          {status === "loading" ? "…" : "Subscribe"} <ArrowRight size={14} />
        </button>
      </div>
      <p className={`mt-3 text-[11.5px] leading-relaxed ${light ? "text-ivory/55" : "text-muted"}`}>
        By subscribing you agree to receive emails from BAGDATLI and accept our{" "}
        <a href="/privacy" className="underline underline-offset-2">Privacy Policy</a>. Unsubscribe at any time.
      </p>
      {message && (
        <p role="status" className={`mt-3 text-[13px] ${status === "error" ? (light ? "text-[#E7B9A9]" : "text-error") : ""}`}>
          {message}
        </p>
      )}
    </form>
  );
}
