"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { ABOUT_PROFILE as profile } from "@/data/about";
import { ABOUT_STACK } from "@/data/aboutStack";
import PaperAsset from "@/components/scene/PaperAsset";
import "./about-passport.css";

const TABS = ["background", "stack", "off-duty"] as const;
type Duty = typeof TABS[number];
type TicketStatus = "idle" | "checking" | "tearing" | "started" | "error";

function TraitIcon({ kind }: { kind: "gaming" | "music" | "ui" }) {
  return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
    {kind === "gaming" ? <><path d="M10 11h12a5 5 0 0 1 4.8 3.6l2 7a2.5 2.5 0 0 1-4 2.6l-4-3.2h-7.6l-4 3.2a2.5 2.5 0 0 1-4-2.6l2-7A5 5 0 0 1 10 11Z" /><path d="M10 15v6m-3-3h6m8-1h.1m3 3h.1" /></> : kind === "music" ? <><path d="M12 23V9l14-4v15M12 14l14-4" /><ellipse cx="8" cy="24" rx="4" ry="3" /><ellipse cx="22" cy="21" rx="4" ry="3" /></> : <><rect x="4" y="5" width="24" height="17" rx="2" /><path d="M12 27h8m-4-5v5M10 11l-3 3 3 3m12-6 3 3-3 3m-5-5-2 4" /></>}
  </svg>;
}

export default function AboutPassport({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<Duty>("background");
  const [visitedDate, setVisitedDate] = useState("");
  const [ticketStatus, setTicketStatus] = useState<TicketStatus>("idle");
  const [downloadError, setDownloadError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLElement>(null);
  const rightRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const ticketRef = useRef<HTMLButtonElement>(null);
  const ticketStampRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openingRef = useRef<gsap.core.Timeline | null>(null);
  const modeTweenRef = useRef<gsap.core.Timeline | null>(null);
  const ticketTweenRef = useRef<gsap.core.Timeline | null>(null);
  const closeTweenRef = useRef<gsap.core.Timeline | null>(null);
  const pendingModeRef = useRef<Duty | null>(null);
  const aliveRef = useRef(false);
  const closingRef = useRef(false);
  const ticketBusyRef = useRef(false);
  const reduceRef = useRef(false);
  const fetchRef = useRef<AbortController | null>(null);
  const closeCallback = useRef(onClose);
  useLayoutEffect(() => { closeCallback.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    const overflow = root.style.overflowY;
    const bodyOverflow = document.body.style.overflow;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    aliveRef.current = true;
    closingRef.current = false;
    reduceRef.current = media.matches;
    root.style.overflowY = "hidden";
    document.body.style.overflow = "hidden";
    dialog.showModal();
    const ctx = gsap.context(() => {
      if (reduceRef.current) return;
      openingRef.current = gsap.timeline()
        .fromTo(bookRef.current, { y: -28, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.45, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0)
        .fromTo(leftRef.current, { rotationY: 66, transformOrigin: "100% 50%" }, { rotationY: 0, duration: 0.85, ease: "back.out(1.08)", clearProps: "transform" }, 0.12)
        .fromTo(rightRef.current, { rotationY: -66, transformOrigin: "0% 50%" }, { rotationY: 0, duration: 0.85, ease: "back.out(1.08)", clearProps: "transform" }, 0.12);
    }, dialog);
    const onMotionChange = () => {
      reduceRef.current = media.matches;
      if (!media.matches) return;
      openingRef.current?.progress(1);
      modeTweenRef.current?.progress(1);
      ticketTweenRef.current?.progress(1);
      closeTweenRef.current?.progress(1);
    };
    media.addEventListener("change", onMotionChange);
    return () => {
      aliveRef.current = false;
      fetchRef.current?.abort();
      media.removeEventListener("change", onMotionChange);
      modeTweenRef.current?.kill();
      ticketTweenRef.current?.kill();
      closeTweenRef.current?.kill();
      gsap.killTweensOf(stampRef.current);
      ctx.revert();
      dialog.close();
      root.style.overflowY = overflow;
      document.body.style.overflow = bodyOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (reduceRef.current) return;
    const ctx = gsap.context(() => {
      modeTweenRef.current = gsap.timeline().fromTo(contentRef.current, { y: 10, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.3, ease: "power2.out", clearProps: "transform,opacity,visibility",
      });
    }, rightRef);
    return () => ctx.revert();
  }, [mode]);

  function changeMode(next: Duty, focus = false) {
    if (closingRef.current) return;
    if (focus) tabRefs.current[TABS.indexOf(next)]?.focus({ preventScroll: true });
    if (pendingModeRef.current) { pendingModeRef.current = next; return; }
    if (mode === next) return;
    modeTweenRef.current?.kill();
    if (reduceRef.current) { setMode(next); return; }
    pendingModeRef.current = next;
    modeTweenRef.current = gsap.timeline({ onComplete: () => {
      const pending = pendingModeRef.current;
      pendingModeRef.current = null;
      if (pending && pending !== mode) setMode(pending);
      else gsap.to(contentRef.current, { y: 0, autoAlpha: 1, duration: 0.2 });
    } }).to(contentRef.current, { y: -7, autoAlpha: 0, duration: 0.16, ease: "power1.in" });
  }

  function modeKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const current = pendingModeRef.current ?? mode;
    const index = TABS.indexOf(current);
    changeMode(event.key === "Home" ? TABS[0] : event.key === "End" ? TABS[TABS.length - 1] : TABS[(index + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length], true);
  }

  function stampVisit() {
    if (closingRef.current) return;
    // The date is created only on interaction, never during SSR/hydration.
    setVisitedDate(new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Bangkok" }).format(new Date()));
    gsap.killTweensOf(stampRef.current);
    if (reduceRef.current) { gsap.set(stampRef.current, { autoAlpha: 0.9, scale: 1, rotation: -11 }); return; }
    gsap.fromTo(stampRef.current, { scale: 1.9, rotation: -24, autoAlpha: 0 }, { scale: 1, rotation: -11, autoAlpha: 0.9, duration: 0.4, ease: "back.out(1.8)" });
  }

  function requestClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    fetchRef.current?.abort();
    openingRef.current?.kill();
    modeTweenRef.current?.kill();
    ticketTweenRef.current?.kill();
    if (reduceRef.current) { closeCallback.current(); return; }
    closeTweenRef.current = gsap.timeline({ onComplete: () => closeCallback.current() })
      .to(leftRef.current, { rotationY: 48, transformOrigin: "100% 50%", duration: 0.28, ease: "power2.in" }, 0)
      .to(rightRef.current, { rotationY: -48, transformOrigin: "0% 50%", duration: 0.28, ease: "power2.in" }, 0)
      .to(bookRef.current, { autoAlpha: 0, scale: 0.96, duration: 0.2 }, 0.12);
  }

  async function tearAndDownload() {
    if (!profile.cvFileUrl || ticketBusyRef.current || closingRef.current) return;
    ticketBusyRef.current = true;
    setDownloadError("");
    setTicketStatus("checking");
    const controller = new AbortController();
    fetchRef.current = controller;
    try {
      // Validate the actual file first, so an HTML 404 cannot be saved as a PDF.
      const response = await fetch(profile.cvFileUrl, { signal: controller.signal });
      if (!response.ok) throw new Error("The resume is unavailable. Please try again later.");
      const bytes = await response.arrayBuffer();
      const header = new TextDecoder().decode(bytes.slice(0, 1024));
      if (!header.includes("%PDF-")) throw new Error("The resume file is not a valid PDF yet.");
      if (!aliveRef.current || closingRef.current) return;
      const download = () => {
        if (!aliveRef.current || closingRef.current) return;
        const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = profile.cvDownloadName;
        link.style.display = "none";
        dialogRef.current!.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
        setTicketStatus("started");
      };
      setTicketStatus("tearing");
      if (reduceRef.current) {
        gsap.set(ticketStampRef.current, { autoAlpha: 1 });
        download();
        ticketBusyRef.current = false;
        return;
      }
      ticketTweenRef.current?.kill();
      gsap.set(ticketStampRef.current, { autoAlpha: 0 });
      ticketTweenRef.current = gsap.timeline({ onComplete: () => { ticketBusyRef.current = false; } })
        .to(ticketRef.current, { y: 5, rotation: 1.7, transformOrigin: "0% 0%", duration: 0.14, ease: "power1.in" })
        .to(ticketRef.current, { x: 13, y: 27, rotation: 6, duration: 0.35, ease: "power2.in" })
        .fromTo(ticketStampRef.current, { scale: 1.8, autoAlpha: 0, rotation: -16 }, { scale: 1, autoAlpha: 1, rotation: -9, duration: 0.28, ease: "back.out(1.7)" }, "-=0.12")
        .call(download)
        .to(ticketRef.current, { x: 22, y: 45, autoAlpha: 0, duration: 0.25, ease: "power1.in", delay: 0.4 })
        .to(ticketRef.current, { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(1.1)", delay: 1.3, clearProps: "transform,opacity,visibility" })
        .set(ticketStampRef.current, { autoAlpha: 0 });
    } catch (error) {
      if (controller.signal.aborted || !aliveRef.current) return;
      ticketBusyRef.current = false;
      setTicketStatus("error");
      setDownloadError(error instanceof Error ? error.message : "The download could not start. Please try again.");
    }
  }

  const busy = ticketStatus === "checking" || ticketStatus === "tearing";
  return <dialog id="cloud-modal" ref={dialogRef} className="passport-dialog" aria-labelledby="about-passport-title"
    onCancel={(event) => { event.preventDefault(); requestClose(); }} onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}>
    <div className="passport-wrap">
      <header className="passport-outside-heading"><span>A person behind the pixels.</span><button type="button" className="passport-close" onClick={requestClose} autoFocus aria-label="Close About passport">× <kbd>ESC</kbd></button></header>
      <div className="passport-book" ref={bookRef}>
        <div className="passport-spread">
          <section className="passport-page passport-page--identity" ref={leftRef} aria-label="Crew identity">
            <div className="passport-page__header"><span>Creative crew / passport</span><span>No. {profile.passportNo}</span></div>
            <div className="passport-title-row"><svg viewBox="0 0 60 40" fill="none" aria-hidden="true"><path d="m6 26 46-20-18 30-8-13-20 3Zm20-3L52 6m-26 17-4 11 9-5" /></svg><h2 id="about-passport-title">Meet the pilot<span>.</span></h2></div>
            <div className="passport-identity">
              <button type="button" className="passport-photo-button" onClick={stampVisit} aria-label="Stamp a visit on Dat’s passport">
                <span className="passport-photo"><PaperAsset src={profile.avatarCrop ? { src: profile.avatarUrl, ...profile.avatarCrop } : profile.avatarUrl} sizes="160px" /></span>
                <span className="passport-photo-stamp" aria-hidden="true">WEB<br />CREW</span>
              </button>
              <dl className="passport-details"><div><dt>Passenger / name</dt><dd className="passport-name">{profile.fullName}</dd></div><div><dt>Occupation</dt><dd>{profile.role}</dd></div><div><dt>Home base</dt><dd>{profile.location}</dd></div></dl>
            </div>
            <p className="passport-availability"><span aria-hidden="true" />{profile.availability}</p>
            <div className="passport-visit-area"><span className="passport-visit-label">A little souvenir of your visit.</span><button type="button" className="passport-stamp-button" onClick={stampVisit}>{visitedDate ? "Stamp again ↻" : "Leave a stamp ↘"}</button>
              <span ref={stampRef} className="passport-visa-stamp" aria-hidden={!visitedDate}><span>ADMITTED</span><time>{visitedDate}</time><small>to a curious corner of the web</small></span>
              <span className="sr-only" role="status">{visitedDate ? `Visit stamped on ${visitedDate}.` : ""}</span>
            </div>
            <div className="passport-mrz" aria-label="Decorative developer passport code"><p>{profile.mrzLine1}</p><p>{profile.mrzLine2}</p></div>
            <div className="passport-page-number" aria-hidden="true">01 / Identity</div>
          </section>
          <section className="passport-page passport-page--story" ref={rightRef} aria-label="Flight log and profile">
            <div className="passport-page__header"><span>Field notes / personal record</span><span>02</span></div>
            <div className="passport-mode-tabs" role="tablist" aria-label="Profile perspective" onKeyDown={modeKeys}>
              {TABS.map((item, index) => <button type="button" key={item} role="tab" id={`passport-tab-${item}`} aria-selected={mode === item} aria-controls="passport-mode-panel" tabIndex={mode === item ? 0 : -1} ref={(node) => { tabRefs.current[index] = node; }} onClick={() => changeMode(item)}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{item === "background" ? "Background" : item === "stack" ? "Stack" : "Off-duty"}</button>)}
            </div>
            <div ref={contentRef} className="passport-mode-content" id="passport-mode-panel" role="tabpanel" aria-labelledby={`passport-tab-${mode}`} tabIndex={0}>
              {mode === "background" && <><p className="passport-kicker">Education / direction</p><h3>Learning to build for the web.</h3><dl className="passport-background"><div><dt>University</dt><dd>Ho Chi Minh City University of Technology and Engineering - HCMUTE</dd></div><div><dt>Major</dt><dd>Software Engineering · Year 3</dd></div><div><dt>Semester GPA</dt><dd>3.71 / 4.0</dd></div><div><dt>English</dt><dd>TOEIC 795 / 990 · Listening 455<br />Comfortable communicating in English.</dd></div><div><dt>Future plan</dt><dd>Planning to learn DevOps.</dd></div></dl></>}
              {mode === "stack" && <><p className="passport-kicker">Tools I have used</p><h3>My working kit.</h3><p className="passport-stack-intro">A quick inventory of tools I have worked with.</p><div className="passport-stack-groups">{ABOUT_STACK.map((group) => <section key={group.title} className="passport-stack-group" aria-label={group.title}><h4>{group.title}</h4><ul>{group.items.map((item) => <li key={item.name} className={item.daily ? "passport-stack-item passport-stack-item--daily" : "passport-stack-item"}><img src={item.icon} alt="" width={30} height={30} loading="lazy" /><span>{item.name}</span></li>)}</ul></section>)}</div></>}
              {mode === "off-duty" && <><p className="passport-kicker">Outside of work</p><ul className="passport-traits">{profile.offDutyTraits.map((trait) => <li key={trait.label}><TraitIcon kind={trait.icon} /><div><h4>{trait.label}</h4><p>{trait.note}</p></div></li>)}</ul></>}
            </div>
            <div className="passport-ticket-area">
              <p className="passport-ticket-caption"><span aria-hidden="true">✂</span><span>{profile.cvFileUrl ? "Tear along the line / take my résumé" : "A résumé, ready for its next flight."}</span></p>
              <button ref={ticketRef} type="button" className="passport-ticket" disabled={!profile.cvFileUrl || busy} onClick={tearAndDownload} aria-label={profile.cvFileUrl ? "Tear off the boarding pass and download Dat’s CV as a PDF" : "CV PDF coming soon"} aria-busy={busy}>
                <span className="passport-ticket__main"><span className="passport-ticket__eyebrow">Boarding pass / résumé</span><strong>{profile.cvFileUrl ? ticketStatus === "checking" ? "Preparing your boarding pass…" : "Take a little piece of the journey." : "CV coming soon."}</strong><span className="passport-ticket__route"><span>DAT</span><svg viewBox="0 0 75 16" aria-hidden="true"><path d="M0 8h64m-5-5 6 5-6 5" /></svg><span>YOUR TEAM</span></span></span>
                <span className="passport-ticket__stub"><span>PDF</span><span className="passport-barcode" aria-hidden="true" /><span aria-hidden="true">↓</span></span>
                <span ref={ticketStampRef} className="passport-ticket__stamp" aria-hidden="true">BOARDING<small>download started</small></span>
              </button>
              <p className={`passport-download-status${downloadError ? " passport-download-status--error" : ""}`} role="status" aria-live="polite">{downloadError || (ticketStatus === "started" ? "PDF download started. Safe travels." : ticketStatus === "checking" ? "Preparing the PDF…" : ticketStatus === "tearing" ? "Detaching your boarding pass…" : profile.cvFileUrl ? "One ticket. A closer look at my work." : "The PDF will be available here soon.")}</p>
            </div>
            <div className="passport-page-number" aria-hidden="true">02 / Flight notes</div>
          </section>
        </div>
      </div>
      <p className="passport-outside-note">Made of paper. Filled with possibility.</p>
    </div>
  </dialog>;
}
