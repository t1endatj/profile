"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { CONTACT } from "@/data/contact";
import { skyDetailAssets } from "@/data/skyDetailAssets";
import PaperAsset from "@/components/scene/PaperAsset";
import ContactTurnstile, { type ContactTurnstileHandle } from "./ContactTurnstile";
import { usePaperOverlay } from "./usePaperOverlay";
import "./paper-destinations.css";

type Status = "idle" | "sending" | "dispatching" | "sent";

export default function ContactAirMail({ onClose }: { onClose: () => void }) {
  const { dialogRef, surfaceRef, requestClose, reduceRef, closingRef, isOpening } = usePaperOverlay(onClose, "airmail");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [turnstileSiteKey, setTurnstileSiteKey] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<ContactTurnstileHandle>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const letterRef = useRef<HTMLDivElement>(null);
  const letterPortRef = useRef<HTMLDivElement>(null);
  const pocketRef = useRef<HTMLDivElement>(null);
  const mouthShadowRef = useRef<HTMLSpanElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const copyStampRef = useRef<HTMLSpanElement>(null);
  const sentStampRef = useRef<HTMLSpanElement>(null);
  const planeRef = useRef<HTMLSpanElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const busyRef = useRef(false);
  const aliveRef = useRef(false);
  const sendRef = useRef<AbortController | null>(null);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const attemptRef = useRef({ payload: "", id: "" });

  useEffect(() => {
    aliveRef.current = true;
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
      aliveRef.current = false;
      controller.abort(); sendRef.current?.abort(); animationRef.current?.kill();
      gsap.killTweensOf([copyStampRef.current, sentStampRef.current, planeRef.current]);
    };
  }, []);

  async function copyEmail() {
    if (!CONTACT.email || closingRef.current) return;
    setCopyMessage("");
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      if (!aliveRef.current || closingRef.current || !copyStampRef.current) return;
      setCopyMessage("Email copied to clipboard.");
      gsap.killTweensOf(copyStampRef.current);
      if (reduceRef.current) gsap.set(copyStampRef.current, { autoAlpha: 1, scale: 1, rotation: -8 });
      else gsap.fromTo(copyStampRef.current, { autoAlpha: 0, scale: 1.7, rotation: -18 }, { autoAlpha: 1, scale: 1, rotation: -8, duration: 0.35, ease: "back.out(1.7)" });
    } catch { if (aliveRef.current) setCopyMessage("Copy is unavailable. You can select the email address instead."); }
  }

  async function sendLetter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current || available !== true || closingRef.current || isOpening) return;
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
      const data: { success?: boolean; error?: string } = await response.json();
      if (!response.ok || data.success !== true) throw new Error(data.error || "Your letter could not be sent. Please try again.");
      if (closingRef.current) return;
      setStatus("dispatching");
      const complete = () => {
        if (closingRef.current) return;
        busyRef.current = false; setStatus("sent");
        requestAnimationFrame(() => successRef.current?.focus({ preventScroll: true }));
      };
      if (reduceRef.current) { complete(); return; }
      animationRef.current = gsap.timeline({ onComplete: complete })
        .fromTo(sentStampRef.current, { scale: 1.8, rotation: -20, autoAlpha: 0 }, { scale: 1, rotation: -9, autoAlpha: 1, duration: 0.35, ease: "back.out(1.6)" })
        .to(mouthShadowRef.current, { opacity: 0.6, duration: 0.2, delay: 0.45 })
        .to(letterRef.current, { y: () => Math.max(0, pocketRef.current!.offsetTop - letterPortRef.current!.offsetTop + 24), rotation: 0.4, duration: 0.85, ease: "power2.inOut" }, "<")
        .to(flapRef.current, { rotationX: 90, duration: 0.25, ease: "power2.in" })
        .set(flapRef.current, { zIndex: 4 })
        .to(flapRef.current, { rotationX: 0, duration: 0.25, ease: "power2.out" })
        .to(mouthShadowRef.current, { opacity: 0, duration: 0.15 }, "<")
        .fromTo(planeRef.current, { x: window.innerWidth * 0.4, y: window.innerHeight * 0.7, rotation: -5, scale: 0.8, autoAlpha: 1 }, { x: window.innerWidth + 100, y: -130, rotation: -28, scale: 1.2, duration: 1.05, ease: "power2.in" }, "-=0.15")
        .set(planeRef.current, { autoAlpha: 0 });
    } catch (failure) {
      if (closingRef.current || !dialogRef.current?.open) return;
      busyRef.current = false; setStatus("idle");
      turnstileRef.current?.reset();
      setError(controller.signal.aborted ? "The request timed out. Your message is still here; please try again." : failure instanceof Error ? failure.message : "Your message could not be sent.");
    } finally { window.clearTimeout(timeout); }
  }

  function writeAgain() {
    setStatus("idle"); setError(""); attemptRef.current = { payload: "", id: "" };
    gsap.set(letterRef.current, { clearProps: "transform,opacity,visibility" });
    gsap.set(flapRef.current, { rotationX: 180, zIndex: 0 });
    gsap.set(mouthShadowRef.current, { opacity: 0.2 });
    gsap.set(sentStampRef.current, { autoAlpha: 0 });
    formRef.current?.reset();
  }

  return <dialog id="cloud-modal" className="paper-overlay airmail-dialog" ref={dialogRef} aria-labelledby="airmail-title" onCancel={(event) => { event.preventDefault(); requestClose(); }} onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}>
    <div ref={surfaceRef} className="airmail-surface">
      <header className="paper-overlay-header"><span>Contact</span><button className="paper-overlay-close" onClick={requestClose} autoFocus aria-label="Close Contact">× <kbd>ESC</kbd></button></header>
      <div className="airmail-envelope" data-airmail-envelope>
        <div className="airmail-envelope__back" aria-hidden="true" />
        <div ref={flapRef} className="airmail-envelope__flap" data-envelope-flap aria-hidden="true"><span className="airmail-envelope__flap-front" /><span className="airmail-envelope__flap-back" /></div>
        <div ref={letterPortRef} className="airmail-letter-port" data-letter-port>
        <div ref={letterRef} className="airmail-letter" data-airmail-letter inert={isOpening || status === "sent"} aria-hidden={status === "sent"}>
          <section className="airmail-contact" aria-label="Contact details">
          <div className="airmail-letter__heading"><div><p className="paper-eyebrow">To / {CONTACT.name}</p><h2 id="airmail-title">Get in touch<span>.</span></h2></div><div className="airmail-postage" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="m6 29 36-17-13 29-7-13-16 1Zm16-1 20-16" /></svg><span>AIR MAIL</span><b>01</b></div></div>
          <p className="airmail-intro">{CONTACT.intro}</p>
          <div className="airmail-direct">
            <div className="airmail-email"><span className="paper-eyebrow">Email</span>{CONTACT.email ? <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> : <span className="airmail-muted">Email not available yet.</span>}</div>
            <button type="button" className="paper-small-button" onClick={copyEmail} disabled={!CONTACT.email}>Copy email<span ref={copyStampRef} className="airmail-copy-stamp" aria-hidden="true">COPIED ✓</span></button>
            <div className="airmail-social">{CONTACT.githubUrl && <a href={CONTACT.githubUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}{CONTACT.linkedinUrl && <a href={CONTACT.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}</div>
          </div>
          <p className="sr-only" role="status">{copyMessage}</p>
          {copyMessage.startsWith("Copy is") && <p className="paper-form-error">{copyMessage}</p>}
          {available && turnstileSiteKey && !isOpening && status !== "sent" && <ContactTurnstile ref={turnstileRef} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />}
          </section>
          <form ref={formRef} className="airmail-form" onSubmit={sendLetter}>
            <fieldset disabled={status !== "idle"}><legend className="sr-only">Write a letter to Dat</legend>
              <div className="airmail-form__row"><label>Your name<input name="name" autoComplete="name" minLength={2} maxLength={80} required placeholder="Your name" /></label><label>Reply email<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@company.com" /></label></div>
              <label>Subject<input name="subject" minLength={3} maxLength={120} required placeholder="Project or job opportunity" /></label>
              <label>Message<textarea name="message" minLength={20} maxLength={5000} rows={4} required placeholder="Write your message…" /></label>
              <div className="airmail-honeypot" aria-hidden="true"><label>Website<input name="website" autoComplete="off" tabIndex={-1} /></label></div>
            </fieldset>
            <div className="airmail-form__footer"><p>{available === null ? "Checking availability…" : available ? "" : "Message sending is currently unavailable."}</p><button className="paper-action" type="submit" disabled={available !== true || !turnstileToken || isOpening || status !== "idle"}>{status === "sending" ? "Sending…" : status === "dispatching" ? "In flight…" : "Send by air mail"}<span aria-hidden="true">↗</span></button></div>
            <p className="paper-form-error" role="alert">{error}</p>
          </form>
          <span ref={sentStampRef} className="airmail-sent-stamp" aria-hidden="true">SENT VIA<br />AIR MAIL<small>accepted for delivery</small></span>
        </div>
        </div>
        <span ref={mouthShadowRef} className="airmail-mouth-shadow" data-mouth-shadow aria-hidden="true" />
        <div ref={pocketRef} className="airmail-envelope__pocket" data-envelope-pocket aria-hidden="true"><span>PAR AVION / DAT</span></div>
        {status === "sent" && <div className="airmail-delivered"><span className="paper-eyebrow">SENT VIA AIR MAIL</span><h3 ref={successRef} tabIndex={-1}>Message sent.</h3><p>Thanks for your message.</p><button type="button" className="paper-small-button" onClick={writeAgain}>Write another message ↗</button></div>}
      </div>
    </div>
    <span className="airmail-flying-plane" ref={planeRef} aria-hidden="true"><PaperAsset src={skyDetailAssets["paper-plane-banking"]} sizes="100px" /></span>
    <span className="sr-only" role="status">{status === "sent" ? "Your message was accepted for delivery." : status === "sending" ? "Sending your letter." : ""}</span>
  </dialog>;
}
