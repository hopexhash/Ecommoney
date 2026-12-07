"use client";

import { useState } from "react";

const TOPICS = ["Order", "Sizing & fit", "Returns", "Press", "Wholesale", "Other"];

export function ContactForm() {
  const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });
  if (state.status === "sent") {
    return (
      <div role="status" className="border border-line p-10">
        <p className="font-display text-[2rem]">Thank you.</p>
        <p className="mt-3 text-[14px] text-muted">Your message has been received. We will reply within one business day.</p>
      </div>
    );
  }
  return (
    <form
      noValidate={false}
      className="grid gap-6 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        setState({ status: "sending" });
        try {
          const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
          const json = (await res.json()) as { error?: string };
          setState(res.ok ? { status: "sent" } : { status: "error", message: json.error });
        } catch {
          setState({ status: "error", message: "Your message could not be sent. Please try again." });
        }
      }}
    >
      <div>
        <label htmlFor="c-name" className="label mb-2 block">Name</label>
        <input id="c-name" name="name" required autoComplete="name" maxLength={120} className="field" />
      </div>
      <div>
        <label htmlFor="c-email" className="label mb-2 block">Email</label>
        <input id="c-email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="c-topic" className="label mb-2 block">Topic</label>
        <select id="c-topic" name="topic" className="field" defaultValue="Order">
          {TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="c-order" className="label mb-2 block">Order number <span className="font-normal normal-case tracking-normal text-muted">(optional)</span></label>
        <input id="c-order" name="order" maxLength={40} className="field" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-message" className="label mb-2 block">Message</label>
        <textarea id="c-message" name="message" required minLength={10} rows={6} maxLength={5000} className="field min-h-40 py-3" />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={state.status === "sending"}>
          {state.status === "sending" ? "Sending…" : "Send message"}
        </button>
        {state.status === "error" && <p role="alert" className="mt-4 text-[13px] text-error">{state.message ?? "Something went wrong."}</p>}
        <p className="mt-4 text-[12px] text-muted">We use your details only to answer your message. See our privacy policy.</p>
      </div>
    </form>
  );
}
