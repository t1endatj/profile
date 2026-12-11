"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CloudSection } from "@/data/cloudSections";
import AirplaneRig from "./AirplaneRig";
import CloudMenuLayer from "./CloudMenuLayer";
import SceneryParallax from "./SceneryParallax";
import HangingCelestial from "./HangingCelestial";
import ScrollPrelude, { ScrollHint } from "./ScrollPrelude";
import CloudModal from "@/components/ui/CloudModal";
import AudioControls from "@/components/ui/AudioControls";
import PaperNavigation from "@/components/ui/PaperNavigation";
import { playSfx } from "@/lib/audio";
import { getServerSkyMode, getSkyMode, saveSkyMode, subscribeSkyMode, type SkyMode } from "@/lib/skyMode";

// Relative timeline units mapped to the full scroll distance.
export const SCENE_TIMING = { retract: 0, zoom: 1, end: 5.6 };

export const INTRO_TIMING = { minimumLoading: 250, maximumLoading: 2500 };
// Scroll units: finish reading, pause briefly, then fly across the lettering.
export const PRELUDE_TIMING = { textDuration: 2.6, flight: 3.15, flightDuration: 3, end: 6.15 };
export const SCROLL_FEEL = { wheelMultiplier: 0.35, scrub: 0.75 };
const AUTO_OPENING_DURATION = 6.5;

// These are real seconds, independent of how fast or how far the user scrolls.
export const REVEAL_TIMING = {
  triggerProgress: 0.95,
  cloudDuration: 1.2,
  cloudStagger: 0.16,
  cloudExitDuration: 0.32,
};

export default function PapercraftStage() {
  const stageRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const playOpeningRef = useRef<(() => void) | null>(null);
  const cancelOpeningRef = useRef<(() => void) | null>(null);
  const introCompleteRef = useRef(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [activeSection, setActiveSection] = useState<CloudSection | null>(null);
  const [showCelestial, setShowCelestial] = useState(false);
  const skyMode = useSyncExternalStore(subscribeSkyMode, getSkyMode, getServerSkyMode);
  const [skyLighting, setSkyLighting] = useState<SkyMode | null>(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = skyLighting ?? getSkyMode();
  }, [skyLighting]);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const stage = stageRef.current;
    const menu = menuRef.current;
    if (!stage || !menu) return;
    const media = gsap.matchMedia();
    media.add({ mobile: "(max-width: 700px)", reduce: "(prefers-reduced-motion: reduce)", desktop: "(min-width: 701px)" }, (context) => {
      const { mobile, reduce } = context.conditions!;
      const select = gsap.utils.selector(stage);
      let disposed = false;
      const timers: number[] = [];
      let unlockScroll = () => {};
      let removeWheelListener = () => {};
      let cancelAutoOpening = () => {};
      let finishAutoOpening = () => {};
      let atFullScene = false;
      const originalMenuDepth = menu.style.zIndex;
      const syncCelestial = (complete: boolean) => {
        if (atFullScene === complete) return;
        atFullScene = complete;
        setShowCelestial(complete);
        if (!complete) setSkyLighting(getSkyMode());
      };
      const cleanup = () => {
        disposed = true;
        timers.forEach(window.clearTimeout);
        cancelAutoOpening();
        unlockScroll();
        removeWheelListener();
        menu.style.zIndex = originalMenuDepth;
        playOpeningRef.current = null;
        cancelOpeningRef.current = null;
        setReady(false);
        syncCelestial(false);
      };
      const setReady = (ready: boolean) => {
        menu.inert = !ready;
        stage.dataset.ready = String(ready);
      };

      setReady(false);
      const skipButton = select(".skip-opening");
      gsap.set(skipButton, { autoAlpha: 1, y: 0 });
      const openingScale = Number.parseFloat(getComputedStyle(stage).getPropertyValue("--opening-plane-scale"));
      gsap.set(select("[data-plane]"), { x: 0, y: 0, scale: openingScale, xPercent: 17.2, yPercent: 23, force3D: false });
      const background = select("[data-scenery-background]");
      if (background.length) gsap.set(background, { scale: 1.55, transformOrigin: "50% 0%", force3D: false });
      gsap.set(select("[data-window-character]"), { yPercent: 0, rotation: 0, autoAlpha: 1 });
      gsap.set(select(".plane-window"), { autoAlpha: 1 });
      gsap.set(select("[data-window-shutter]"), { y: 0, yPercent: -102, force3D: false });
      gsap.set(select("[data-scenery-far], [data-scenery-near], [data-valley], [data-bird]"), { autoAlpha: 0, yPercent: 36 });
      const clouds = select("[data-cloud]") as HTMLElement[];
      // Measure each cloud at its resting position, then move its ENTIRE bounds
      // beyond the actual viewport edge. Entry changes x only: no rise or fade.
      gsap.set(clouds, { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, opacity: 1, visibility: "hidden", force3D: false });
      const cloudEntryX = (index: number) => {
        const cloud = clouds[index];
        const viewport = stage.getBoundingClientRect();
        const bounds = cloud.getBoundingClientRect();
        const currentX = Number(gsap.getProperty(cloud, "x"));
        return cloud.dataset.cloud === "left" ? viewport.left - (bounds.right - currentX) - 24 : viewport.right - (bounds.left - currentX) + 24;
      };
      gsap.set(clouds, { x: cloudEntryX, visibility: "visible" });
      gsap.set(select("[data-swing-drop]"), { autoAlpha: 1, scaleY: 1, y: 0, yPercent: -100, force3D: false });
      const entry = select("[data-plane-entry]");
      const copy = select("[data-intro-copy]");
      const ink = select("[data-intro-ink]");
      const hint = select("[data-scroll-hint]");
      gsap.set(copy, { clipPath: "inset(0 100% 0 0)" });
      gsap.set(ink, { clipPath: "inset(0 0% 0 0)" });
      gsap.set(hint, { autoAlpha: 0 });

      if (reduce) {
        // Immediate final composition: no pinning, scrub or looping movement.
        gsap.set(select("[data-plane]"), { scale: 1, xPercent: 0, yPercent: 0 });
        if (background.length) gsap.set(background, { scale: 1 });
        gsap.set(select("[data-window-character]"), { yPercent: 115, autoAlpha: 0 });
        gsap.set(select(".plane-window"), { autoAlpha: 0 });
        gsap.set(select("[data-window-shutter]"), { yPercent: 0 });
        gsap.set(select("[data-plane-entry]"), { x: 0, autoAlpha: 1 });
        gsap.set(select("[data-scene-loader]"), { autoAlpha: 0 });
        gsap.set(copy, { autoAlpha: 0 });
        gsap.set(select("[data-scenery-far], [data-scenery-near], [data-valley], [data-bird]"), { autoAlpha: 1, yPercent: 0 });
        gsap.set(clouds, { autoAlpha: 1, x: 0 });
        gsap.set(select("[data-swing-drop]"), { autoAlpha: 1, yPercent: 0 });
        gsap.set(skipButton, { autoAlpha: 0 });
        setReady(true);
        stage.setAttribute("aria-busy", "false");
        stage.dataset.phase = "opening";
        introCompleteRef.current = true;
        syncCelestial(true);
        return cleanup;
      }

      // Keep native keyboard/touch scrolling. Only soften wheel/trackpad input
      // over the stage; browser zoom shortcuts and dialog scrolling stay native.
      const onWheel = (event: WheelEvent) => {
        if (event.ctrlKey || event.metaKey || event.defaultPrevented || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        if (stage.dataset.phase !== "opening") return;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
        const next = window.scrollY + event.deltaY * unit * SCROLL_FEEL.wheelMultiplier;
        event.preventDefault();
        window.scrollTo({ top: gsap.utils.clamp(0, ScrollTrigger.maxScroll(window), next), behavior: "instant" });
      };
      stage.addEventListener("wheel", onWheel, { passive: false });
      removeWheelListener = () => stage.removeEventListener("wheel", onWheel);

      const portrait = select("[data-window-portrait]");
      const greeting = portrait.length ? gsap.fromTo(portrait, { rotation: -0.8 }, {
        rotation: 0.8, duration: 2.2, repeat: -1, yoyo: true, paused: true, ease: "sine.inOut", force3D: false,
      }) : null;
      const syncGreeting = (time: number) => {
        if (stage.dataset.phase === "opening" && time >= -PRELUDE_TIMING.flightDuration && time < 0.15) greeting?.resume();
        else greeting?.pause();
      };

      const sway = gsap.fromTo(select("[data-swing-pivot]"), { rotation: -1.8 }, {
        rotation: 1.8, duration: 3, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true, force3D: false,
      });
      const syncSwing = (time: number) => {
        if (time >= 2.0) sway.resume();
        else sway.pause(0);
      };
      const syncReveal = (animation: gsap.core.Animation) => {
        const ready = animation.progress() === 1;
        if (stage.dataset.ready !== String(ready)) setReady(ready);
        if (ready) finishAutoOpening();
      };
      let cloudsVisible = false;
      let cloudsExiting = false;
      // Exit all clouds together: reversing the entrance would first wait
      // through its stagger, then creep along the slow end of power2.out.
      const retreat = gsap.to(clouds, {
        paused: true, x: cloudEntryX, duration: REVEAL_TIMING.cloudExitDuration,
        ease: "power2.out", force3D: false,
      });
      // Both entrances and exits run on their own clock, independent of scrub.
      const reveal = gsap.timeline({
        paused: true,
        onUpdate(this: gsap.core.Timeline) { syncReveal(this); },
        onComplete() {
          retreat.pause();
          cloudsVisible = true;
          cloudsExiting = false;
          menu.style.zIndex = originalMenuDepth;
        },
      });
      reveal
        .addLabel("clouds", 0)
        .to(clouds, {
          x: 0, duration: REVEAL_TIMING.cloudDuration, stagger: REVEAL_TIMING.cloudStagger,
          ease: "power2.out", immediateRender: false, force3D: false,
        }, "clouds");
      const showClouds = () => {
        if (cloudsVisible) return;
        cloudsVisible = true;
        cloudsExiting = false;
        retreat.pause();
        menu.style.zIndex = originalMenuDepth;
        // Resume from the current positions if direction changes mid-exit.
        reveal.invalidate().restart();
      };
      const hideClouds = () => {
        if (cloudsExiting || (!cloudsVisible && reveal.progress() === 0)) return;
        cloudsVisible = false;
        cloudsExiting = true;
        reveal.pause();
        setReady(false);
        // During a fast reverse, keep withdrawing clouds behind the airplane
        // even if the zoom advances before their short exit has finished.
        menu.style.zIndex = "0";
        retreat.invalidate().restart();
      };

      // Keep the existing airplane/zoom sequence relative to its own start.
      const scene = gsap.timeline({ defaults: { ease: "none" } });
      scene
        .addLabel("retract", SCENE_TIMING.retract)
        .to(select("[data-window-character]"), { yPercent: 115, rotation: 0, autoAlpha: 0, duration: 1.2 }, "retract")
        .to(select("[data-window-shutter]"), { yPercent: 0, duration: 0.9, ease: "power1.inOut", force3D: false }, 0.2)
        .to(select(".plane-window"), { autoAlpha: 0, duration: 0.15 }, 1.1)
        .addLabel("swingDrop", 0.6)
        .fromTo(select("[data-swing-drop]"), { yPercent: -100 }, {
          yPercent: 0, duration: 1.6, ease: "power1.out", force3D: false,
        }, "swingDrop")
        .addLabel("zoom", SCENE_TIMING.zoom)
        .to(select("[data-plane]"), { scale: 1, xPercent: 0, yPercent: 0, duration: 4.6, ease: "power1.inOut", force3D: false }, "zoom")
        .to(select("[data-bird]"), { autoAlpha: 1, yPercent: 0, duration: SCENE_TIMING.end - 4 }, 4);

      // The supplied landscape is one composite image. Animate it as one layer
      // until separate mountain/valley artwork is available.
      if (background.length) scene.to(background, { scale: 1, duration: 4.6, ease: "power1.inOut", force3D: false }, "zoom");
      for (const [selector, start, duration] of [
        ["[data-scenery-far]", 1.2, 4.4], ["[data-scenery-near]", 1.8, 3.8], ["[data-valley]", 2.4, 3.2],
      ] as const) {
        const layer = select(selector);
        if (layer.length) scene.to(layer, { autoAlpha: 1, yPercent: 0, duration }, start);
      }

      let planeRestLeft = 0;
      let flightDistance = 0;
      let textLeft = 0;
      let textWidth = 1;
      const measurePrelude = () => {
        const position = select(".airplane-position")[0].getBoundingClientRect();
        // Opening camera transform: translateX(17.2%), originX(32.8%).
        // The untransformed wrapper stays measurable even during the final zoom.
        planeRestLeft = position.left + position.width * (0.172 + 0.328 * (1 - openingScale));
        flightDistance = stage.getBoundingClientRect().right - planeRestLeft + 32;
        const bounds = copy[0].getBoundingClientRect();
        textLeft = bounds.left;
        textWidth = bounds.width;
      };
      measurePrelude();
      // The web font can settle after hydration; keep the wipe aligned to the
      // final text width even when loading reaches its time limit first.
      void document.fonts.ready.then(() => { if (!disposed) ScrollTrigger.refresh(); });
      gsap.set(entry, { x: flightDistance, autoAlpha: 1, force3D: false });
      const wipeInk = gsap.quickSetter(ink[0], "clipPath");
      const syncInkWipe = () => {
        const nose = planeRestLeft + Number(gsap.getProperty(entry[0], "x"));
        const erased = gsap.utils.clamp(0, 100, (1 - (nose - textLeft) / textWidth) * 100);
        wipeInk(`inset(0 ${erased}% 0 0)`);
      };
      // One pinned master keeps each handoff continuous in both scroll directions.
      // Added scroll distance preserves the previous speed of the airplane zoom.
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate(this: gsap.core.Timeline) {
          const sceneTime = this.time() - PRELUDE_TIMING.end;
          syncGreeting(sceneTime);
          syncSwing(sceneTime);
          syncInkWipe();
          const complete = this.progress() === 1;
          syncCelestial(complete);
          if (complete && document.activeElement === skipButton[0]) {
            stage.querySelector<HTMLButtonElement>("[data-audio-trigger]")?.focus({ preventScroll: true });
          }
        },
        scrollTrigger: { trigger: stage, pin: true, start: "top top",
          end: () => `+=${window.innerHeight * (mobile ? 1.35 : 1.15) * (PRELUDE_TIMING.end + SCENE_TIMING.end) / SCENE_TIMING.end}`,
          scrub: SCROLL_FEEL.scrub, invalidateOnRefresh: true,
          onRefreshInit: measurePrelude,
          onRefresh: syncInkWipe,
        },
      });
      timeline
        .addLabel("text", 0)
        .fromTo(hint, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.35, immediateRender: false }, 0)
        .to(copy, { clipPath: "inset(0 0% 0 0)", duration: PRELUDE_TIMING.textDuration }, "text")
        .addLabel("flight", PRELUDE_TIMING.flight)
        .fromTo(entry, { x: () => flightDistance }, {
          x: 0, duration: PRELUDE_TIMING.flightDuration, ease: "power3.out", immediateRender: false, force3D: false,
        }, "flight")
        .addLabel("airplane", PRELUDE_TIMING.end)
        .add(scene, "airplane")
        .to(skipButton, { autoAlpha: 0, y: -4, duration: 1.15, ease: "sine.inOut" }, PRELUDE_TIMING.end + SCENE_TIMING.end - 1.15);

      // Numeric positions are resolved from the pin's refreshed scroll range.
      // No scrub here: stopping the wheel does not pause the entrance.
      ScrollTrigger.create({
        trigger: stage,
        start: () => {
          const pin = timeline.scrollTrigger!;
          const revealTime = PRELUDE_TIMING.end + SCENE_TIMING.end * REVEAL_TIMING.triggerProgress;
          return pin.start + (pin.end - pin.start) * revealTime / timeline.duration();
        },
        end: () => timeline.scrollTrigger!.end + 1,
        onEnter: showClouds,
        onLeaveBack: hideClouds,
        onUpdate: (trigger) => {
          // Start leaving on the FIRST backward movement, without waiting
          // to cross the 95% entrance threshold again.
          if (trigger.direction < 0) hideClouds();
          else if (trigger.isActive) showClouds();
        },
        invalidateOnRefresh: true,
        onRefresh: (trigger) => {
          if (trigger.isActive && trigger.direction > 0) showClouds();
          else if (!trigger.isActive) hideClouds();
        },
      });

      let autoTween: gsap.core.Tween | null = null;
      let autoFinished = false;
      const cancelOnKey = (event: KeyboardEvent) => {
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Escape"].includes(event.key)) cancelAutoOpening();
      };
      const cancelOnScrollInput = () => cancelAutoOpening();
      cancelAutoOpening = () => {
        autoTween?.kill();
        autoTween = null;
        autoFinished = false;
        window.removeEventListener("wheel", cancelOnScrollInput, true);
        window.removeEventListener("touchstart", cancelOnScrollInput, true);
        window.removeEventListener("keydown", cancelOnKey, true);
        setAutoPlaying(false);
      };
      cancelOpeningRef.current = cancelAutoOpening;
      finishAutoOpening = () => {
        if (!autoFinished || stage.dataset.ready !== "true") return;
        cancelAutoOpening();
        menu.querySelector("button")?.focus({ preventScroll: true });
      };
      playOpeningRef.current = () => {
        const pin = timeline.scrollTrigger;
        if (disposed || !pin || autoTween || autoFinished || stage.dataset.phase !== "opening" || stage.dataset.ready === "true") return;
        const playhead = { progress: gsap.utils.clamp(0, 1, (window.scrollY - pin.start) / (pin.end - pin.start)) };
        setAutoPlaying(true);
        window.addEventListener("wheel", cancelOnScrollInput, { capture: true, passive: true });
        window.addEventListener("touchstart", cancelOnScrollInput, { capture: true, passive: true });
        window.addEventListener("keydown", cancelOnKey, true);
        // Drive the existing scroll sequence forward on its own clock. Keeping
        // scroll and animation aligned also allows natural manual scrolling later.
        autoTween = gsap.to(playhead, {
          progress: 1,
          duration: Math.max(0.6, AUTO_OPENING_DURATION * (1 - playhead.progress)),
          ease: "none",
          onUpdate() {
            window.scrollTo({ top: pin.start + playhead.progress * (pin.end - pin.start), behavior: "instant" });
            ScrollTrigger.update();
          },
          onComplete() {
            autoTween = null;
            autoFinished = true;
            showClouds();
            finishAutoOpening();
          },
        });
      };

      const loader = select("[data-scene-loader]");

      if (introCompleteRef.current) {
        gsap.set(loader, { autoAlpha: 0 });
        stage.setAttribute("aria-busy", "false");
        stage.dataset.phase = "opening";
        if (timeline.time() === 0) gsap.set(hint, { autoAlpha: 1 });
        syncGreeting(timeline.time() - PRELUDE_TIMING.end);
      } else {
        const root = document.documentElement;
        const previousOverflow = root.style.overflowY;
        let locked = true;
        root.style.overflowY = "hidden";
        unlockScroll = () => {
          if (!locked) return;
          root.style.overflowY = previousOverflow;
          locked = false;
        };
        stage.setAttribute("aria-busy", "true");
        stage.dataset.phase = "loading";
        gsap.set(loader, { autoAlpha: 1 });
        const intro = gsap.timeline({
          paused: true,
          onComplete() {
            if (disposed) return;
            introCompleteRef.current = true;
            stage.setAttribute("aria-busy", "false");
            stage.dataset.phase = "opening";
            syncGreeting(timeline.time() - PRELUDE_TIMING.end);
            unlockScroll();
            ScrollTrigger.refresh();
          },
        });
        intro.to(loader, { autoAlpha: 0, duration: 0.22 })
          .to(hint, { autoAlpha: 1, duration: 0.3 }, 0.16);

        const delay = (milliseconds: number) => new Promise<void>((resolve) => {
          timers.push(window.setTimeout(resolve, milliseconds));
        });
        const images = stage.querySelectorAll<HTMLImageElement>(".airplane-shell img, .window-character img, [data-scenery-background] img");
        const decoded = Promise.allSettled([...Array.from(images, (image) => image.decode()), document.fonts.ready]);
        void Promise.all([
          delay(INTRO_TIMING.minimumLoading),
          Promise.race([decoded, delay(INTRO_TIMING.maximumLoading)]),
        ]).then(() => {
          if (!disposed && !introCompleteRef.current) intro.play();
        });
      }

      return cleanup;
    }, stage);
    // Includes all scoped tweens, media conditions and ScrollTrigger pin spacers.
    return () => media.revert();
  }, []);

  function openSection(section: CloudSection) {
    cancelOpeningRef.current?.();
    playSfx("bookOpen");
    setActiveSection(section);
  }

  return <>
    <section ref={stageRef} className="papercraft-stage" data-phase="loading" data-scene-complete={showCelestial} aria-busy="true" aria-label="Sân khấu máy bay giấy. Cuộn xuống để khám phá portfolio.">
      <div className="scene-loader" data-scene-loader role="status">
        <span className="sr-only">Đang tải khung cảnh</span>
        <span className="loader-dot" aria-hidden="true" /><span className="loader-dot" aria-hidden="true" /><span className="loader-dot" aria-hidden="true" />
      </div>
      <div className="scene-controls">
      <button className="scene-control-button skip-opening" onClick={() => playOpeningRef.current?.()} disabled={autoPlaying} aria-label={autoPlaying ? "Playing intro automatically" : "Play intro automatically"} title={autoPlaying ? "Playing intro" : "Play intro automatically"}>
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m7 10 7 6-7 6m9-12 7 6-7 6M27 9v14" /></svg>
      </button>
      <AudioControls skyMode={skyMode} onSkyModeChange={(mode) => {
        saveSkyMode(mode);
        if (!showCelestial) setSkyLighting(mode);
      }} />
      <PaperNavigation onSelect={openSection} onOpen={() => cancelOpeningRef.current?.()} />
      </div>
      <SceneryParallax />
      {showCelestial && <HangingCelestial mode={skyMode} onDrop={setSkyLighting} />}
      <div className="scene-canvas">
        <ScrollPrelude />
        <AirplaneRig showSocialLinks={showCelestial} />
      </div>
      <ScrollHint />
      <CloudMenuLayer menuRef={menuRef} onSelectSection={openSection} />
      <div className="paper-grain" aria-hidden="true" />
      <noscript><p className="noscript-message">Bật JavaScript để khám phá sân khấu tương tác.</p></noscript>
    </section>
    <CloudModal section={activeSection} onClose={() => { playSfx("close"); setActiveSection(null); }} />
  </>;
}
