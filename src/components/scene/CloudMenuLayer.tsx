"use client";

import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { cloudAssets, type PaperImage } from "@/data/sceneAssets";
import { cloudSections, type CloudSection } from "@/data/cloudSections";
import { cloudContours } from "@/data/cloudContours";
import PaperAsset from "./PaperAsset";
import HangingWoodSign from "@/components/ui/HangingWoodSign";
import { playSfx } from "@/lib/audio";

function InteractiveCloud({ className, asset, section, wires = 2, menuSide, onSelect, active, onReveal, onDismiss, flipped = false }: {
  className: string;
  asset: PaperImage;
  section: CloudSection;
  wires?: 1 | 2;
  menuSide: "left" | "right";
  onSelect: (section: CloudSection) => void;
  active: boolean;
  onReveal: (id: string) => void;
  onDismiss: (id: string) => void;
  flipped?: boolean;
}) {
  const contour = cloudContours[typeof asset === "string" ? asset : asset.src];
  const geometry = useMemo(() => {
    if (!contour) return null;
    const outline = contour.outline.map(([x, y]) => `${(flipped ? 1 - x : x) * 100}% ${y * 100}%`);
    const bottom = flipped ? contour.bottom.map(([x, y]) => [1 - x, y] as const).reverse() : contour.bottom;
    return { clipPath: `polygon(${outline.join(",")})`, bottom };
  }, [contour, flipped]);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reveal = () => {
    clearTimeout(leaveTimer.current);
    if (!active) playSfx("cloudHover");
    onReveal(section.id);
  };
  useEffect(() => () => clearTimeout(leaveTimer.current), []);
  return <button type="button" className={`cloud-art ${className} cloud-interactive cloud-interactive--${menuSide}`}
    data-cloud={menuSide} data-cloud-section={section.id} data-sign-open={active} aria-label={`Mở ${section.label}`} aria-controls="cloud-modal" aria-haspopup="dialog"
    onPointerEnter={(event) => { if (event.pointerType !== "touch") reveal(); }}
    onPointerLeave={(event) => {
      if (event.pointerType === "touch" || event.currentTarget.matches(":focus-visible")) return;
      leaveTimer.current = setTimeout(() => onDismiss(section.id), 160);
    }}
    onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) reveal(); }}
    onBlur={() => onDismiss(section.id)}
    onClick={() => { clearTimeout(leaveTimer.current); onSelect(section); }}>
    <span className="cloud-interactive__art" aria-hidden="true">
      <PaperAsset src={asset} sizes="65vw" />
      <PaperAsset src={asset} sizes="65vw" />
    </span>
    <span className="cloud-interactive__hit" aria-hidden="true" style={{ clipPath: geometry?.clipPath }} />
    <span className="cloud-hint" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" focusable="false">
        <circle className="cloud-hint__echo" cx="16" cy="16" r="9" />
        <path className="cloud-hint__ring" d="M24.3 12.8c2.2 5.2-1.8 11.9-7.8 12.1-5.6.4-10.5-4.3-9.7-10.1.5-4.5 4.9-8.3 9.5-7.9" />
        <circle className="cloud-hint__dot" cx="16" cy="16" r="2.5" />
        <path className="cloud-hint__glint" d="m22 5 .3 4.7L27 10m-2-7 .1 3.1L28 6" />
      </svg>
    </span>
    <HangingWoodSign active={active} ropes={wires} label={section.label} cloudBottom={geometry?.bottom} />
  </button>;
}

export default function CloudMenuLayer({ menuRef, onSelectSection }: {
  menuRef: Ref<HTMLDivElement>;
  onSelectSection: (section: CloudSection) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(menuRef, () => rootRef.current!, []);
  const [openId, setOpenId] = useState<string | null>(null);
  const dismiss = (id: string) => setOpenId((current) => current === id ? null : current);
  useEffect(() => {
    const menu = rootRef.current;
    if (!menu) return;
    // Returning to the opening also cancels any dangling hover/touch selection.
    const observer = new MutationObserver(() => { if (menu.inert) setOpenId(null); });
    observer.observe(menu, { attributes: true, attributeFilter: ["inert"] });
    return () => observer.disconnect();
  }, []);
  const about = cloudSections.find((section) => section.id === "about")!;
  const projects = cloudSections.find((section) => section.id === "projects")!;
  const journey = cloudSections.find((section) => section.id === "journey")!;
  const contact = cloudSections.find((section) => section.id === "contact")!;

  // Four clouds carry the interactive boards; the others stay decorative.
  return <div className="cloud-menu" ref={rootRef}>
    <div className="cloud-art cloud-edge cloud-edge--left" data-cloud="left" aria-hidden="true"><PaperAsset src={cloudAssets.edgeLeft} sizes="65vw" /></div>
    <div className="cloud-art cloud-edge cloud-edge--right" data-cloud="right" aria-hidden="true"><PaperAsset src={cloudAssets.edgeRight} sizes="65vw" /></div>
    <div className="cloud-art cloud-small cloud-small--left" data-cloud="left" aria-hidden="true"><PaperAsset src={cloudAssets.smallLeft} sizes="40vw" /></div>
    <div className="cloud-art cloud-small cloud-small--right" data-cloud="right" aria-hidden="true"><PaperAsset src={cloudAssets.smallRight} sizes="40vw" /></div>
    <InteractiveCloud className="cloud-side cloud-side--left" asset={cloudAssets.sideLeft} section={about} menuSide="left" onSelect={onSelectSection} active={openId === about.id} onReveal={setOpenId} onDismiss={dismiss} />
    <InteractiveCloud className="cloud-side cloud-side--right" asset={cloudAssets.sideRight} section={projects} menuSide="right" flipped onSelect={onSelectSection} active={openId === projects.id} onReveal={setOpenId} onDismiss={dismiss} />
    <InteractiveCloud className="cloud-edge cloud-edge--top-left" asset={cloudAssets.edgeTopLeft} section={journey} wires={1} menuSide="left" onSelect={onSelectSection} active={openId === journey.id} onReveal={setOpenId} onDismiss={dismiss} />
    <InteractiveCloud className="cloud-edge cloud-edge--top-right" asset={cloudAssets.edgeTopRight} section={contact} wires={1} menuSide="right" onSelect={onSelectSection} active={openId === contact.id} onReveal={setOpenId} onDismiss={dismiss} />
    <div className="cloud-art cloud-upper cloud-upper--left" data-cloud="left" aria-hidden="true"><PaperAsset src={cloudAssets.upperSmall} sizes="20vw" /></div>
    <div className="cloud-art cloud-upper cloud-upper--center" data-cloud="right" aria-hidden="true"><PaperAsset src={cloudAssets.smallLeft} sizes="20vw" /></div>
    <div className="cloud-art cloud-upper cloud-upper--right" data-cloud="right" aria-hidden="true"><PaperAsset src={cloudAssets.edgeTopLeft} sizes="20vw" /></div>
  </div>;
}
