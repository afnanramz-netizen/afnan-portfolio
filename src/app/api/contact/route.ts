import nodemailer from "nodemailer";
import { contactEmail } from "@/data/social-links";

/**
 * The Contact form's sending route: checks the message and emails it to Afnan from Afnan's own Hostinger mailbox
 * (SMTP, with the nodemailer package). Nothing is stored: the details go into one email and nowhere else.
 *
 * Settings (Vercel → Settings → Environment Variables, and .env.local to try it on this computer):
 *   SMTP_PASSWORD     the mailbox's password (required; without it the route answers "not-configured" and the form
 *                     offers the email address instead). Never commit it.
 *   SMTP_USER         the mailbox that sends (default: the address shown on the site)
 *   CONTACT_TO_EMAIL  where messages go (default: the address shown on the site)
 *   SMTP_HOST, SMTP_PORT   the mail server (default: Hostinger, smtp.hostinger.com, port 465, encrypted)
 */

const LIMITS = { name: 100, email: 200, message: 5000 } as const;
const MIN_FILL_MS = 2500;              // a person needs a few seconds to fill the form; a bot does not
const WINDOW_MS = 10 * 60 * 1000;      // at most 5 messages per address per 10 minutes (best effort, per server)
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const oneLine = (value: string) => value.replace(/[\r\n\t]+/g, " ");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }

  // a hidden field people never see: if it is filled, a bot filled it (answer as if sent, send nothing)
  if (clean(body.website, 200)) return Response.json({ ok: true });
  const started = typeof body.startedAt === "number" ? body.startedAt : 0;
  if (!started || Date.now() - started < MIN_FILL_MS) return Response.json({ ok: true });

  const name = oneLine(clean(body.name, LIMITS.name));
  const email = oneLine(clean(body.email, LIMITS.email));
  const message = clean(body.message, LIMITS.message);
  const problems: string[] = [];
  if (!name) problems.push("name");
  if (!EMAIL.test(email)) problems.push("email");
  if (message.length < 2) problems.push("message");
  if (problems.length) return Response.json({ ok: false, error: "invalid", fields: problems }, { status: 400 });

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return Response.json({ ok: false, error: "too-many" }, { status: 429 });
  times.push(now);
  recent.set(ip, times);

  const password = process.env.SMTP_PASSWORD;
  if (!password) return Response.json({ ok: false, error: "not-configured" }, { status: 503 });

  const user = process.env.SMTP_USER || contactEmail;
  const to = process.env.CONTACT_TO_EMAIL || contactEmail;
  const port = Number(process.env.SMTP_PORT) || 465;
  const text = [`Name: ${name}`, `Email: ${email}`, "", message, "", "Sent from the Contact form on the portfolio."].join("\n");

  try {
    const mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.hostinger.com",
      port,
      secure: port === 465, // encrypted from the first byte
      auth: { user, pass: password },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    // the mailbox sends to itself; "reply" in the mail app answers the visitor (names are passed as data, never
    // pasted into an address line)
    await mailer.sendMail({
      from: { name: "Portfolio contact", address: user },
      to,
      replyTo: { name, address: email },
      subject: `Portfolio message from ${name}`,
      text,
    });
  } catch (error) {
    // the reason, for Vercel's logs: codes only, never the password or the visitor's details
    const { code, responseCode } = (error ?? {}) as { code?: string; responseCode?: number };
    console.error("contact form: sending failed", code ?? "unknown", responseCode ?? "");
    return Response.json({ ok: false, error: "send-failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
