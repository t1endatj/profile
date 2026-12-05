"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cloudSections, type CloudSection } from "@/data/cloudSections";

function SectionIcon({ section }: { section: string }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {section === "about" && <><path d="m4 4 15-.5 1 16-16 .5Z" /><circle cx="12" cy="9" r="2.3" /><path d="M7.7 16c.4-4 8-4.3 8.6-.2" /></>}
    {section === "projects" && <><path d="m3 6 6-.3 2 2L21 7l-1 13-17 .3Z" /><path d="m5 5 .4-2L18 3l.3 4M7 12l9-.3M7 15l6-.2" /></>}
    {section === "journey" && <><path d="m3 5 6-2 6 2 6-2-.5 16-5.5 2-6-2-5.5 2Z" /><path d="m9 3-.2 16M15 5l-.2 16M6 14c1-7 6 2 11-5" strokeDasharray="1.5 2.5" /><circle cx="17.5" cy="8" r="1.3" /></>}
    {section === "contact" && <><path d="m3 6 18-.5-.4 14-17.2.5Z" /><path d="m3 6 9 8 9-8.5M3.5 20l6-8M20.6 19.5 15 12" /></>}
  </svg>;
}

export default function PaperNavigation({ onSelect, onOpen }: {
  onSelect: (section: CloudSection) => void;
  onOpen: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const panelId = useId();
  const hintId = useId();

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => panelRef.current?.querySelector("button")?.focus({ preventScroll: true }));
    const outside = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault(); event.stopPropagation();
      setOpen(false); triggerRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function select(section: CloudSection) {
    setOpen(false);
    // The native content dialog can restore focus to this persistent trigger.
    triggerRef.current?.focus({ preventScroll: true });
    onSelect(section);
  }

  return <div ref={rootRef} className="paper-navigation">
    <button ref={triggerRef} type="button" className="scene-control-button navigation-trigger" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls={panelId} title="Navigation" onClick={() => { if (!open) onOpen(); setOpen(!open); }}>
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">{open ? <path d="m9 9 14 14M23 9 9 23" /> : <path d="M6 9c6-.6 13 .5 20-.2M6.5 16c7 .5 13-.5 19 .1M6 23c6-.4 13 .4 20-.2" />}</svg>
    </button>
    {open && <nav ref={panelRef} id={panelId} className="paper-navigation__panel" aria-label="Portfolio navigation" aria-describedby={hintId}>
      <p id={hintId} className="paper-navigation__description">Choose a section here, or explore the clouds.</p>
      <ul>{cloudSections.map((section) => <li key={section.id}><button type="button" onClick={() => select(section)} aria-haspopup="dialog" aria-controls="cloud-modal"><SectionIcon section={section.id} /><span>{section.label}</span><span className="paper-navigation__arrow" aria-hidden="true">↗</span></button></li>)}</ul>
    </nav>}
  </div>;
}
