"use client";

import { useEffect, useRef } from "react";
import type { CloudSection } from "@/data/cloudSections";
import ProjectsDossier from "./ProjectsDossier";
import AboutPassport from "./AboutPassport";
import ContactAirMail from "./ContactAirMail";
import JourneyFlightMap from "./JourneyFlightMap";

export default function CloudModal({ section, onClose }: { section: CloudSection | null; onClose: () => void }) {
  if (section?.id === "about") return <AboutPassport onClose={onClose} />;
  if (section?.id === "projects") return <ProjectsDossier onClose={onClose} />;
  if (section?.id === "contact") return <ContactAirMail onClose={onClose} />;
  if (section?.id === "journey") return <JourneyFlightMap onClose={onClose} />;
  return <StandardCloudModal section={section} onClose={onClose} />;
}

function StandardCloudModal({ section, onClose }: { section: CloudSection | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!section || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [section]);

  // Native dialog handles keyboard focus trapping, Escape and focus restoration.
  return <dialog id="cloud-modal" ref={dialogRef} className="cloud-modal" aria-labelledby="cloud-modal-title"
    onClose={onClose} onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    {section && <>
      <button className="modal-close" aria-label="Đóng nội dung" onClick={onClose} autoFocus>×</button>
      <p className="modal-eyebrow">{section.label}</p><h2 id="cloud-modal-title">{section.title}</h2>
      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </>}
  </dialog>;
}
