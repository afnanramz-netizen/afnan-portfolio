"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PLAN_EVENT, PLAN_HEADING, PLAN_PROMPT } from "@/data/estimator";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; name: string }
  | { kind: "invalid"; fields: string[] }
  | { kind: "failed"; reason: "not-configured" | "send-failed" | "too-many" | "offline" };

const FIELD_NAMES: Record<string, string> = { name: "your name", email: "a valid email", message: "a message" };

/** The comic burst behind the telephone: a dark jagged star, speed lines and two little lightning bolts. */
function Burst() {
  const spikes = 20;
  const pts = Array.from({ length: spikes * 2 }, (_, i) => {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 150 : 196 + (i % 4 === 0 ? 10 : 0);
    return `${(200 + Math.cos(a) * r).toFixed(1)},${(215 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <svg className="ccontact__burst" viewBox="0 0 400 430" aria-hidden="true">
      <polygon points={pts} fill="#161618" />
      <g stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none">
        <path d="M18 62 L92 92 M8 98 L88 104 M24 138 L94 118" />
        <path d="M382 62 L308 92 M392 98 L312 104 M376 138 L306 118" />
        <path d="M40 214 L70 196 L64 226 L98 206" />
        <path d="M360 214 L330 196 L336 226 L302 206" />
        <path d="M60 300 L92 286 M340 300 L308 286" />
      </g>
    </svg>
  );
}

/**
 * The Contact form: name, email and message, sent to Afnan through the site's own route
 * (/api/contact, which emails it from Afnan's Hostinger mailbox). Nothing is stored. A hidden field and the time taken to fill it in keep
 * simple bots out. If sending is not set up or fails, the visitor is offered the email address instead, so no
 * message is lost without them knowing.
 */
export function ContactForm({ email }: { email: string }) {
  const form = useRef<HTMLFormElement>(null);
  const started = useRef(0);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  useEffect(() => { started.current = Date.now(); }, []);

  const grow = (el: HTMLTextAreaElement) => { el.style.height = "auto"; el.style.height = `${el.scrollHeight}px`; };

  // "Book this flight" (PreflightCheck.tsx): write the chosen plan into the message, keeping what was already typed
  const [plan, setPlan] = useState<{ text: string; n: number } | null>(null);
  const applied = useRef(0);
  useEffect(() => {
    const take = (event: Event) => {
      const text = (event as CustomEvent<string>).detail;
      setStatus((now) => (now.kind === "sending" ? now : { kind: "idle" })); // after "Thanks", show the fields again
      setPlan((before) => ({ text, n: (before?.n ?? 0) + 1 }));
    };
    window.addEventListener(PLAN_EVENT, take);
    return () => window.removeEventListener(PLAN_EVENT, take);
  }, []);
  useEffect(() => {
    const box = form.current?.querySelector<HTMLTextAreaElement>("#cf-message");
    if (!plan || !box || applied.current === plan.n) return;
    applied.current = plan.n;
    // an earlier plan is replaced, not stacked: only what was typed about the project is carried over
    const typed = box.value.startsWith(PLAN_HEADING) ? (box.value.split(PLAN_PROMPT)[1] ?? "") : box.value;
    box.value = plan.text + typed;
    grow(box);
  }, [plan, status.kind]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "sending") return;
    const data = new FormData(event.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const missing = [!get("name") && "name", !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(get("email")) && "email", get("message").length < 2 && "message"].filter(Boolean) as string[];
    if (missing.length) { setStatus({ kind: "invalid", fields: missing }); return; }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: get("name"), email: get("email"), message: get("message"), website: get("website"), startedAt: started.current }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: string[] };
      if (out.ok) { setStatus({ kind: "sent", name: get("name") }); form.current?.reset(); return; }
      if (out.error === "invalid") { setStatus({ kind: "invalid", fields: out.fields ?? [] }); return; }
      setStatus({ kind: "failed", reason: out.error === "not-configured" || out.error === "too-many" ? out.error : "send-failed" });
    } catch {
      setStatus({ kind: "failed", reason: "offline" });
    }
  }

  const bad = (field: string) => status.kind === "invalid" && status.fields.includes(field);

  return (
    <form ref={form} className="ccontact__form" onSubmit={submit} noValidate>
      {status.kind === "sent" ? (
        <p className="ccontact__thanks" role="status">
          Thanks, {status.name}! Your message is on its way to me. I&apos;ll get back to you soon.
        </p>
      ) : (
        <>
          <div className="ccontact__row">
            <div className="ccontact__field" data-bad={bad("name") || undefined}>
              <input id="cf-name" name="name" type="text" required maxLength={100} placeholder=" " autoComplete="name" aria-invalid={bad("name") || undefined} />
              <label htmlFor="cf-name">Name *</label>
            </div>
            <div className="ccontact__field" data-bad={bad("email") || undefined}>
              <input id="cf-email" name="email" type="email" required maxLength={200} placeholder=" " autoComplete="email" aria-invalid={bad("email") || undefined} />
              <label htmlFor="cf-email">Email ID *</label>
            </div>
          </div>
          <div className="ccontact__field ccontact__field--wide" data-bad={bad("message") || undefined}>
            <textarea id="cf-message" name="message" required maxLength={5000} rows={1} placeholder=" " aria-invalid={bad("message") || undefined} onInput={(e) => grow(e.currentTarget)} />
            <label htmlFor="cf-message">Message *</label>
          </div>
          {/* left empty by people; bots fill every field they find */}
          <div className="ccontact__trap" aria-hidden="true">
            <label htmlFor="cf-website">Website</label>
            <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
        </>
      )}

      <p className="ccontact__status" role="status" aria-live="polite">
        {status.kind === "invalid" && <>Please add {status.fields.map((f) => FIELD_NAMES[f] ?? f).join(", ")}.</>}
        {status.kind === "failed" && (
          <>
            {status.reason === "too-many" ? "That's a few messages in a row; please try again in a few minutes, or " : "Sorry, your message couldn't be sent just now. Please "}
            email me at <a href={`mailto:${email}`}>{email}</a>.
          </>
        )}
      </p>

      <div className="ccontact__stage">
        <Burst />
        <Image src="/images/contact/telephone.webp" alt="" width={682} height={637} sizes="(min-width: 768px) 320px, 260px" className="ccontact__phone" />
        {status.kind !== "sent" && (
          <button type="submit" className="ccontact__send" disabled={status.kind === "sending"}>
            {status.kind === "sending" ? "Sending…" : "Let's Talk"}
          </button>
        )}
      </div>
    </form>
  );
}
