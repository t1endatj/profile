import { createHash } from "node:crypto";
import { connection } from "next/server";
import { CONTACT_COOLDOWN_MS, isValidContactEmail } from "@/lib/contactValidation";

const WINDOW = 10 * 60_000;
type ContactBucket = { count: number; reset: number; cooldownUntil: number; inFlight: boolean };
const attempts = new Map<string, ContactBucket>();
const MAX_BYTES = 20_000;
const configured = () => ["RESEND_API_KEY", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL", "TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"].every((name) => Boolean(process.env[name]?.trim()));
const json = (body: object, status = 200, extra: Record<string, string> = {}) => Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });

export async function GET() {
  // Read deployment configuration at request time, including with Cache Components.
  await connection();
  return json({ available: configured(), turnstileSiteKey: process.env.TURNSTILE_SITE_KEY?.trim() || null });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  let allowedOrigin = new URL(request.url).origin;
  if (process.env.SITE_URL) {
    try { allowedOrigin = new URL(process.env.SITE_URL).origin; }
    catch { return json({ error: "Message sending is temporarily unavailable." }, 503); }
  }
  if (!origin || origin !== allowedOrigin) return json({ error: "Please send your message from this website." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "Invalid message format." }, 415);
  if (!configured()) return json({ error: "Message sending is currently unavailable." }, 503);
  const now = Date.now();
  // A bounded per-process throttle. Use a shared limiter for multiple instances.
  for (const [key, value] of attempts) if (value.reset <= now && !value.inFlight) attempts.delete(key);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
  const key = createHash("sha256").update(ip).digest("hex");
  const bucket = attempts.get(key) ?? { count: 0, reset: now + WINDOW, cooldownUntil: 0, inFlight: false };
  const cooldownResponse = () => json({ error: "Please wait before sending another message.", retryAt: bucket.cooldownUntil }, 429, { "Retry-After": String(Math.max(1, Math.ceil((bucket.cooldownUntil - Date.now()) / 1000))) });
  if (bucket.cooldownUntil > now) return cooldownResponse();
  if (bucket.inFlight) return json({ error: "A message is already being sent. Please wait.", retryAt: now + 2_000 }, 429, { "Retry-After": "2" });
  if (bucket.count >= 5) return json({ error: "Too many messages. Please try again later." }, 429, { "Retry-After": String(Math.ceil((bucket.reset - now) / 1000)) });
  if (attempts.size >= 5000 && !attempts.has(key)) return json({ error: "The service is busy. Please try again shortly." }, 429, { "Retry-After": "60" });
  bucket.count++; attempts.set(key, bucket);
  let body: Record<string, unknown>;
  try {
    if (Number(request.headers.get("content-length") || 0) > MAX_BYTES) return json({ error: "Your letter is too long." }, 413);
    const reader = request.body?.getReader();
    if (!reader) return json({ error: "Your letter is empty." }, 400);
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); return json({ error: "Your letter is too long." }, 413); }
      chunks.push(value);
    }
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body");
    body = parsed as Record<string, unknown>;
  } catch { return json({ error: "Please check your letter and try again." }, 400); }
  const text = (name: string) => { const value = body[name]; return typeof value === "string" ? value.trim() : ""; };
  const name = text("name"), email = text("email"), subject = text("subject"), message = text("message"), submissionId = text("submissionId");
  if (text("website")) return json({ error: "This letter could not be accepted." }, 400);
  if (name.length < 2 || name.length > 80 || /[\r\n\x00]/.test(name)) return json({ error: "Please enter a name between 2 and 80 characters." }, 400);
  if (!isValidContactEmail(email)) return json({ error: "Please enter a valid reply email." }, 400);
  if (subject.length < 3 || subject.length > 120 || /[\r\n\x00]/.test(subject)) return json({ error: "Please enter a subject between 3 and 120 characters." }, 400);
  if (message.length < 20 || message.length > 5000 || message.includes("\x00")) return json({ error: "Your note should be between 20 and 5,000 characters." }, 400);
  if (!/^[a-f0-9-]{36}$/i.test(submissionId)) return json({ error: "Please refresh the page and try again." }, 400);
  const token = text("turnstileToken");
  if (!token || token.length > 2048) return json({ error: "Complete the spam check before sending." }, 400);
  try {
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(8_000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY?.trim(), response: token }),
    });
    if (!verification.ok) return json({ error: "Verification is unavailable. Please try again." }, 503);
    const check: unknown = await verification.json();
    if (!check || typeof check !== "object" || !("success" in check) || check.success !== true
      || !("hostname" in check) || check.hostname !== new URL(allowedOrigin).hostname
      || !("action" in check) || check.action !== "contact") {
      return json({ error: "Verification failed or expired. Please verify again." }, 403);
    }
  } catch { return json({ error: "Verification is unavailable. Please try again." }, 503); }
  // Recheck after asynchronous verification so concurrent requests cannot send
  // twice before the first delivery starts its cooldown.
  if (bucket.cooldownUntil > Date.now()) return cooldownResponse();
  if (bucket.inFlight) return json({ error: "A message is already being sent. Please wait.", retryAt: Date.now() + 2_000 }, 429, { "Retry-After": "2" });
  bucket.inFlight = true;
  try {
    const idempotency = createHash("sha256").update(JSON.stringify({ submissionId, name, email, subject, message })).digest("hex");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { "Authorization": `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "User-Agent": "Dat-Papercraft-Portfolio/1.0", "Idempotency-Key": `portfolio-contact-${idempotency}` },
      body: JSON.stringify({ from: process.env.CONTACT_FROM_EMAIL, to: [process.env.CONTACT_TO_EMAIL], reply_to: email, subject: `[Portfolio] ${subject}`, text: `A letter from ${name}\nReply to: ${email}\n\n${message}` }),
    });
    if (!response.ok) return json({ error: "Your message could not be sent. Please try again." }, response.status === 429 ? 429 : 502);
    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("id" in data) || typeof data.id !== "string") return json({ error: "Delivery could not be confirmed. Please retry the same letter." }, 502);
    bucket.cooldownUntil = Date.now() + CONTACT_COOLDOWN_MS;
    bucket.reset = Math.max(bucket.reset, bucket.cooldownUntil);
    return json({ success: true, retryAt: bucket.cooldownUntil });
  } catch { return json({ error: "The request timed out. Your message is still here; please try again." }, 504); }
  finally { bucket.inFlight = false; }
}
