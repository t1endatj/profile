"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

export function usePaperOverlay(onClose: () => void, kind: "airmail" | "map") {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const reduceRef = useRef(false);
  const callbackRef = useRef(onClose);
  const motionRef = useRef<gsap.core.Timeline | null>(null);
  const [isOpening, setIsOpening] = useState(true);
  useLayoutEffect(() => { callbackRef.current = onClose; }, [onClose]);
  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.documentElement.style.overflowY;
    const bodyOverflow = document.body.style.overflow;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceRef.current = media.matches;
    closingRef.current = false;
    setIsOpening(true);
    dialog.showModal();
    document.documentElement.style.overflowY = "hidden";
    document.body.style.overflow = "hidden";
    const ctx = gsap.context(() => {
      if (reduceRef.current) { setIsOpening(false); return; }
      const tl = gsap.timeline({ onComplete: () => setIsOpening(false) });
      motionRef.current = tl;
      if (kind === "airmail") {
        const envelope = dialog.querySelector<HTMLElement>("[data-airmail-envelope]")!;
        const port = dialog.querySelector<HTMLElement>("[data-letter-port]")!;
        const pocket = dialog.querySelector<HTMLElement>("[data-envelope-pocket]")!;
        const restingPocketHeight = pocket.offsetHeight;
        // Keep the closed envelope substantial, then lower its front edge while
        // the sheet comes out so the complete form stays visible for writing.
        const closedPocketHeight = Math.max(restingPocketHeight, Math.min(260, window.innerHeight * 0.36));
        gsap.set(surfaceRef.current, { "--envelope-pocket-height": `${closedPocketHeight}px` });
        const tuckedY = Math.max(0, pocket.offsetTop - port.offsetTop + 24);
        // Start with a closed envelope in view, including on tall mobile forms.
        const restingTop = pocket.getBoundingClientRect().top;
        const closedTop = Math.max(110, (window.innerHeight - pocket.offsetHeight) / 2);
        const lift = Math.max(0, restingTop - closedTop);
        // Apply the tucked pose before paint; it must not depend on the first RAF.
        gsap.set("[data-airmail-letter]", { y: tuckedY, rotation: -0.35, transformOrigin: "50% 100%", boxShadow: "1px 2px 0 #d7cdbb, 0 2px 5px #5e584116" });
        gsap.set(envelope, { y: -lift });
        gsap.set("[data-envelope-flap]", { rotationX: 0, zIndex: 4 });
        tl.fromTo(surfaceRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "power1.out", clearProps: "opacity,visibility" })
          .to("[data-envelope-flap]", { rotationX: 90, duration: 0.3, ease: "power2.in" }, 0.2)
          .set("[data-envelope-flap]", { zIndex: 0 }, 0.5)
          .to("[data-envelope-flap]", { rotationX: 180, duration: 0.35, ease: "power2.out" }, 0.5)
          .to("[data-mouth-shadow]", { opacity: 0.6, duration: 0.25 }, 0.73)
          .to(surfaceRef.current, { "--envelope-pocket-height": `${restingPocketHeight}px`, duration: 1.15, ease: "power2.inOut", clearProps: "--envelope-pocket-height" }, 0.78)
          .to("[data-airmail-letter]", { y: -5, rotation: 0.18, duration: 1.15, ease: "power2.inOut" }, 0.78)
          .to(envelope, { y: 0, duration: 1.15, ease: "power2.inOut", clearProps: "transform" }, 0.78)
          .to("[data-airmail-letter]", { y: 0, rotation: 0, boxShadow: "2px 4px 0 #d7cdbb, 0 5px 22px #5e584122", duration: 0.25, ease: "sine.out", clearProps: "transform,transformOrigin,boxShadow" }, 1.93)
          .to("[data-mouth-shadow]", { opacity: 0.2, duration: 0.4 }, 1.68);
      } else if (kind === "map") {
        tl.fromTo(surfaceRef.current, { scaleX: 0.82, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.5, ease: "power2.out", clearProps: "transform,opacity,visibility" })
          .fromTo("[data-map-fold]", { rotationY: (i: number) => i % 2 ? -68 : 68, autoAlpha: 0.3 }, { rotationY: 0, autoAlpha: 1, stagger: 0.1, duration: 0.7, ease: "back.out(1.05)", clearProps: "transform,opacity,visibility" }, 0.08);
        tl.fromTo("[data-map-ink]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "power2.inOut", clearProps: "clipPath" }, 0.1);
      }
    }, dialog);
    const onChange = () => { reduceRef.current = media.matches; if (media.matches) motionRef.current?.progress(1); };
    media.addEventListener("change", onChange);
    return () => {
      motionRef.current?.kill(); ctx.revert();
      media.removeEventListener("change", onChange);
      dialog.close();
      document.documentElement.style.overflowY = overflow;
      document.body.style.overflow = bodyOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [kind]);

  function requestClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    motionRef.current?.kill();
    if (reduceRef.current) { callbackRef.current(); return; }
    motionRef.current = gsap.timeline({ onComplete: () => callbackRef.current() }).to(surfaceRef.current, {
      autoAlpha: 0, x: 0, y: kind === "airmail" ? 18 : 0,
      scale: kind === "map" ? 0.97 : 1, duration: 0.24, ease: "power2.in",
    });
  }
  return { dialogRef, surfaceRef, requestClose, reduceRef, closingRef, isOpening };
}
