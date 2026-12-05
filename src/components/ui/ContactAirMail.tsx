"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { CONTACT } from "@/data/contact";
import { CONTACT_COOLDOWN_MS, isValidContactEmail } from "@/lib/contactValidation";
import { playSfx } from "@/lib/audio";
import ContactTurnstile, { type ContactTurnstileHandle } from "./ContactTurnstile";
import { usePaperOverlay } from "./usePaperOverlay";
import "./paper-destinations.css";

type Status = "idle" | "sending" | "dispatching" | "sent";
const SENT_UNTIL_KEY = "dat:contact-sent-until:v1";

function closedEnvelopePose(envelope: HTMLElement, openPocketHeight: number) {
  const height = Math.max(openPocketHeight, Math.min(260, Math.max(200, window.innerHeight * 0.36)));
  const top = Math.max(84, (window.innerHeight - height) / 2);
  return { height, y: top - (envelope.getBoundingClientRect().bottom - height) };
}

export default function ContactAirMail({ onClose }: { onClose: () => void }) {
  const { dialogRef, surfaceRef, requestClose, reduceRef, closingRef, isOpening } = usePaperOverlay(onClose, "airmail");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [turnstileSiteKey, setTurnstileSiteKey] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<ContactTurnstileHandle>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const restoredSentUntilRef = useRef(0);
  const cooldownUntilRef = useRef(0);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const letterPortRef = useRef<HTMLDivElement>(null);
  const pocketRef = useRef<HTMLDivElement>(null);
  const mouthShadowRef = useRef<HTMLSpanElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sentStampRef = useRef<HTMLSpanElement>(null);
  const planeRef = useRef<HTMLSpanElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const busyRef = useRef(false);
  const sendRef = useRef<AbortController | null>(null);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const attemptRef = useRef({ payload: "", id: "" });

  useEffect(() => {
    try {
      const until = Number(localStorage.getItem(SENT_UNTIL_KEY));
      if (Number.isFinite(until) && until > Date.now()) {
        restoredSentUntilRef.current = until;
        cooldownUntilRef.current = until;
        setCooldownUntil(until);
      }
    } catch { /* Sending still works when browser storage is unavailable. */ }
  }, []);

  useEffect(() => {
    if (!cooldownUntil) return;
    const tick = () => {
      if (cooldownUntil <= Date.now()) setCooldownUntil(0);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    window.addEventListener("focus", tick);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", tick); };
  }, [cooldownUntil]);

  useEffect(() => {
    if (isOpening || status !== "idle" || restoredSentUntilRef.current <= Date.now()) return;
    restoredSentUntilRef.current = 0;
    const envelope = envelopeRef.current!;
    const closed = closedEnvelopePose(envelope, pocketRef.current!.offsetHeight);
    gsap.set(envelope, { height: envelope.offsetHeight, y: closed.y, "--envelope-pocket-height": `${closed.height}px` });
    gsap.set(flapRef.current, { rotationX: 0, zIndex: 4 });
    gsap.set(mouthShadowRef.current, { opacity: 0 });
    setStatus("sent");
  }, [isOpening, status]);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/contact", { cache: "no-store", signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Unavailable"); return response.json(); })
      .then((data: { available?: boolean; turnstileSiteKey?: string | null }) => {
        if (controller.signal.aborted) return;
        const siteKey = typeof data.turnstileSiteKey === "string" ? data.turnstileSiteKey : "";
        setTurnstileSiteKey(siteKey);
        setAvailable(data.available === true && Boolean(siteKey));
      })
      .catch(() => { if (!controller.signal.aborted) setAvailable(false); });
    return () => {
      controller.abort(); sendRef.current?.abort(); animationRef.current?.kill();
      gsap.killTweensOf([sentStampRef.current, planeRef.current]);
    };
  }, []);

  function validateReplyEmail(input: HTMLInputElement, showError = true) {
    const value = input.value.trim();
    const message = !value ? "Enter your reply email." : isValidContactEmail(value) ? "" : "Enter a valid email, e.g. name@example.com.";
    input.setCustomValidity(message);
    if (showError) setEmailError(message);
    return !message;
  }

  function applyCooldown(until: number, sent: boolean) {
    if (!Number.isFinite(until) || until <= Date.now()) return;
    cooldownUntilRef.current = until;
    setCooldownUntil(until);
    if (sent) {
      try { localStorage.setItem(SENT_UNTIL_KEY, String(until)); } catch { /* The server still enforces the cooldown. */ }
    }
  }

  function playDispatchAnimation() {
    if (closingRef.current || isOpening) return;
    busyRef.current = true;
    setError("");
    setStatus("dispatching");
    const complete = () => {
      if (closingRef.current) return;
      busyRef.current = false; setStatus("sent");
      requestAnimationFrame(() => successRef.current?.focus({ preventScroll: true }));
    };
    const envelope = envelopeRef.current!;
    const port = letterPortRef.current!;
    const openPocketHeight = pocketRef.current!.offsetHeight;
    const envelopeHeight = envelope.offsetHeight;
    const portHeight = port.offsetHeight;
    const tuckedY = Math.max(0, pocketRef.current!.offsetTop - port.offsetTop + 24);
    const closed = closedEnvelopePose(envelope, openPocketHeight);
    // Resolve clamp() before GSAP interpolates this custom property. Mixing its
    // three CSS lengths with a single pixel target distorts the lip mid-tween.
    gsap.set(envelope, { height: envelopeHeight, "--envelope-pocket-height": `${openPocketHeight}px` });
    gsap.set(port, { height: portHeight });
    if (reduceRef.current) {
      gsap.set(envelope, { y: closed.y, "--envelope-pocket-height": `${closed.height}px` });
      gsap.set(flapRef.current, { rotationX: 0, zIndex: 4 });
      gsap.set(mouthShadowRef.current, { opacity: 0 });
      playSfx("send");
      complete(); return;
    }
    const flightDistance = Math.max(window.innerWidth, window.innerHeight * 1.5) + 180;
    const flightDuration = 1.4;
    animationRef.current = gsap.timeline({ onComplete: complete })
      // Prepare the plane below the lip before anything moves. The paper layers
      // stay in front throughout takeoff, so no z-index swap can expose it early.
      .set(planeRef.current, { x: 0, y: 28, rotation: -12, scale: 0.9, autoAlpha: 0, zIndex: 2 })
      .fromTo(sentStampRef.current, { scale: 1.8, rotation: -20, autoAlpha: 0 }, { scale: 1, rotation: -9, autoAlpha: 1, duration: 0.35, ease: "back.out(1.6)" })
      .to(mouthShadowRef.current, { opacity: 0.6, duration: 0.2, delay: 0.45 })
      .to(letterRef.current, { y: tuckedY, rotation: 0, duration: 1, ease: "sine.inOut" }, "<")
      .to(envelope, { y: closed.y, "--envelope-pocket-height": `${closed.height}px`, duration: 1, ease: "sine.inOut" }, "<")
      .to(flapRef.current, { rotationX: 90, duration: 0.25, ease: "power2.in" })
      .set(flapRef.current, { zIndex: 4 })
      .to(flapRef.current, { rotationX: 0, duration: 0.25, ease: "power2.out" })
      .to(mouthShadowRef.current, { opacity: 0, duration: 0.15 }, "<")
      // The pocket and flap mask the plane until its nose clears the mouth.
      // All flight coordinates are relative to that mouth, including on mobile.
      .addLabel("planeLaunch")
      .call(() => playSfx("send"), [], "planeLaunch")
      .to(planeRef.current, { autoAlpha: 1, duration: 0.24, ease: "sine.in" }, "planeLaunch")
      .to(planeRef.current, { x: flightDistance, y: 28 - flightDistance * 0.65, duration: flightDuration, ease: "power2.in" }, "planeLaunch")
      .set(planeRef.current, { autoAlpha: 0 }, `planeLaunch+=${flightDuration}`);
  }

  async function sendLetter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current || available !== true || closingRef.current || isOpening) return;
    if (cooldownUntilRef.current > Date.now()) return;
    const replyInput = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    if (!validateReplyEmail(replyInput)) { replyInput.focus(); return; }
    if (!turnstileToken) { setError("Complete the spam check before sending."); return; }
    const form = new FormData(event.currentTarget);
    const values = { name: String(form.get("name") || "").trim(), email: String(form.get("email") || "").trim(), subject: String(form.get("subject") || "").trim(), message: String(form.get("message") || "").trim(), website: String(form.get("website") || "") };
    const payload = JSON.stringify(values);
    if (attemptRef.current.payload !== payload) attemptRef.current = { payload, id: crypto.randomUUID() };
    busyRef.current = true;
    setTurnstileToken("");
    setError(""); setStatus("sending");
    const controller = new AbortController();
    sendRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, submissionId: attemptRef.current.id, turnstileToken }), signal: controller.signal });
      const data: { success?: boolean; error?: string; retryAt?: number } = await response.json();
      if (typeof data.retryAt === "number") applyCooldown(data.retryAt, response.ok && data.success === true);
      if (!response.ok || data.success !== true) throw new Error(data.error || "Your letter could not be sent. Please try again.");
      if (typeof data.retryAt !== "number") applyCooldown(Date.now() + CONTACT_COOLDOWN_MS, true);
      if (closingRef.current) return;
      playDispatchAnimation();
    } catch (failure) {
      if (closingRef.current || !dialogRef.current?.open) return;
      busyRef.current = false; setStatus("idle");
      turnstileRef.current?.reset();
      setError(controller.signal.aborted ? "The request timed out. Your message is still here; please try again." : failure instanceof Error ? failure.message : "Your message could not be sent.");
    } finally { window.clearTimeout(timeout); }
  }

  function writeAgain() {
    if (cooldownUntilRef.current > Date.now()) return;
    animationRef.current?.kill();
    setStatus("idle"); setError(""); setEmailError(""); attemptRef.current = { payload: "", id: "" };
    gsap.set(envelopeRef.current, { clearProps: "height,transform,--envelope-pocket-height" });
    gsap.set(letterPortRef.current, { clearProps: "height" });
    gsap.set(letterRef.current, { clearProps: "transform,opacity,visibility" });
    gsap.set(flapRef.current, { rotationX: 180, zIndex: 0 });
    gsap.set(mouthShadowRef.current, { opacity: 0.2 });
    gsap.set(sentStampRef.current, { autoAlpha: 0 });
    gsap.set(planeRef.current, { autoAlpha: 0 });
    formRef.current?.reset();
    const replyInput = formRef.current?.elements.namedItem("email") as HTMLInputElement | null;
    replyInput?.setCustomValidity("");
  }

  function closeContact() {
    animationRef.current?.kill();
    requestClose();
  }

  const isCoolingDown = cooldownUntil > 0;

  return <dialog id="cloud-modal" className="paper-overlay airmail-dialog" ref={dialogRef} aria-labelledby={status === "sent" ? "airmail-sent-title" : "airmail-title"} onCancel={(event) => { event.preventDefault(); closeContact(); }} onClick={(event) => { if (event.target === event.currentTarget) closeContact(); }}>
    <div ref={surfaceRef} className="airmail-surface">
      <header className="paper-overlay-header"><span>Contact</span><button className="paper-overlay-close" onClick={closeContact} autoFocus aria-label="Close Contact">× <kbd>ESC</kbd></button></header>
      <div className="airmail-dispatch-stage">
      <div ref={envelopeRef} className="airmail-envelope" data-airmail-envelope data-status={status}>
        <div className="airmail-envelope__back" aria-hidden="true" />
        <div ref={flapRef} className="airmail-envelope__flap" data-envelope-flap aria-hidden="true"><span className="airmail-envelope__flap-front" /><span className="airmail-envelope__flap-back" /></div>
        <div ref={letterPortRef} className="airmail-letter-port" data-letter-port>
        <div ref={letterRef} className="airmail-letter" data-airmail-letter inert={isOpening || status === "sent"} aria-hidden={status === "sent"}>
          <section className="airmail-contact" aria-label="Contact details">
          <div className="airmail-letter__heading"><div><p className="paper-eyebrow">To / {CONTACT.name}</p><h2 id="airmail-title">Get in touch<span>.</span></h2></div><div className="airmail-postage" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="m6 29 36-17-13 29-7-13-16 1Zm16-1 20-16" /></svg><span>AIR MAIL</span><b>01</b></div></div>
          <p className="airmail-intro">{CONTACT.intro}</p>
          {(CONTACT.githubUrl || CONTACT.linkedinUrl) && <div className="airmail-direct airmail-social">{CONTACT.githubUrl && <a href={CONTACT.githubUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}{CONTACT.linkedinUrl && <a href={CONTACT.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}</div>}
          {available && turnstileSiteKey && !isOpening && !isCoolingDown && status !== "sent" && <ContactTurnstile ref={turnstileRef} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />}
          </section>
          <form ref={formRef} className="airmail-form" onSubmit={sendLetter}>
            <fieldset disabled={status !== "idle"}><legend className="sr-only">Write a letter to Dat</legend>
              <div className="airmail-form__row"><label>Your name<input name="name" autoComplete="name" minLength={2} maxLength={80} required placeholder="Your name" /></label><label>Reply email<input name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} required placeholder="you@company.com" aria-invalid={Boolean(emailError)} aria-describedby="airmail-email-error" onBlur={(event) => validateReplyEmail(event.currentTarget)} onInput={(event) => validateReplyEmail(event.currentTarget, Boolean(emailError))} onInvalid={(event) => { event.preventDefault(); validateReplyEmail(event.currentTarget); event.currentTarget.focus(); }} /><span id="airmail-email-error" className="airmail-field-error" aria-live="polite">{emailError}</span></label></div>
              <label>Subject<input name="subject" minLength={3} maxLength={120} required placeholder="Project or job opportunity" /></label>
              <label>Message<textarea name="message" minLength={20} maxLength={5000} rows={4} required placeholder="Write your message…" /></label>
              <div className="airmail-honeypot" aria-hidden="true"><label>Website<input name="website" autoComplete="off" tabIndex={-1} /></label></div>
            </fieldset>
            <div className="airmail-form__footer"><p>{available === null ? "Checking availability…" : ""}</p><button className="paper-action" type="submit" disabled={available !== true || !turnstileToken || isCoolingDown || isOpening || status !== "idle"}>{status === "sending" ? "Sending…" : status === "dispatching" ? "In flight…" : "Send by air mail"}<span aria-hidden="true">↗</span></button></div>
            <p className="paper-form-error" role="alert">{error}</p>
          </form>
          <span ref={sentStampRef} className="airmail-sent-stamp" aria-hidden="true">SENT VIA<br />AIR MAIL<small>accepted for delivery</small></span>
        </div>
        </div>
        <span ref={mouthShadowRef} className="airmail-mouth-shadow" data-mouth-shadow aria-hidden="true" />
    <span className="airmail-flying-plane" ref={planeRef} aria-hidden="true">
      <svg viewBox="0 0 160 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#756c5c" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round">
          <path d="M9 38 149 11 99 83 70 57 43 75 44 50Z" fill="#e3d7bf" />
          <path d="M9 38 149 11 44 50Z" fill="#faf4e7" />
          <path d="m44 50 105-39-79 46-27 18Z" fill="#d2c3a6" />
          <path d="m70 57 79-46-50 72Z" fill="#f5eddd" />
          <path d="m43 75 11-22" stroke="#9d8e74" />
        </g>
        <path d="m80 60 23-13m-16 20 23-16M23 39l31-6" stroke="#b6a78c" strokeWidth=".65" strokeLinecap="round" opacity=".65" />
      </svg>
    </span>
        <div ref={pocketRef} className="airmail-envelope__pocket" data-envelope-pocket aria-hidden="true"><span>PAR AVION / DAT</span></div>
        {status === "sent" && <section className="airmail-confirmation" aria-labelledby="airmail-sent-title">
            <span className="paper-eyebrow">SENT VIA AIR MAIL</span>
            <h3 id="airmail-sent-title" ref={successRef} tabIndex={-1}>Message sent.</h3>
            <p>Thanks for reaching out. I’ll reply to the email you provided.</p>
            <button type="button" className="paper-small-button" onClick={writeAgain} disabled={isCoolingDown}>{isCoolingDown ? "Message sent ✓" : "Write another message ↗"}</button>
        </section>}
      </div>

      </div>
    </div>
    <span className="sr-only" role="status">{status === "sent" ? "Your message was accepted for delivery." : status === "sending" ? "Sending your letter." : ""}</span>
  </dialog>;
}
