"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { JOURNEY } from "@/data/journey";
import { usePaperOverlay } from "./usePaperOverlay";
import "./paper-destinations.css";

// Derive the route from the data, so moving or adding a station stays in one file.
const ROUTE = JOURNEY.stops.map((stop, index, stops) => {
  if (index === 0) return `M${stop.x} ${stop.y}`;
  const previous = stops[index - 1];
  const handle = (stop.x - previous.x) * 0.48;
  return `C${previous.x + handle} ${previous.y} ${stop.x - handle} ${stop.y} ${stop.x} ${stop.y}`;
}).join(" ");

export default function JourneyFlightMap({ onClose }: { onClose: () => void }) {
  const { dialogRef, surfaceRef, requestClose, reduceRef } = usePaperOverlay(onClose, "map");
  const [active, setActive] = useState(0);
  const [arrived, setArrived] = useState(0);
  const pathRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const noteRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const waypointRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const travelRef = useRef<gsap.core.Tween | null>(null);
  const progressRef = useRef({ value: 0 });
  const stop = JOURNEY.stops[arrived];

  useLayoutEffect(() => {
    const path = pathRef.current!;
    const length = path.getTotalLength();
    const destinations = JOURNEY.stops.map((station) => {
      let best = 0, distance = Infinity;
      for (let i = 0; i <= 1200; i++) {
        const point = path.getPointAtLength(length * i / 1200);
        const d = Math.hypot(point.x - station.x, point.y - station.y);
        if (d < distance) { distance = d; best = i / 1200; }
      }
      return best;
    });
    const render = () => {
      const at = progressRef.current.value * length;
      const point = path.getPointAtLength(at);
      const before = path.getPointAtLength(Math.max(0, at - 1));
      const after = path.getPointAtLength(Math.min(length, at + 1));
      const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
      planeRef.current?.setAttribute("transform", `translate(${point.x} ${point.y - 12}) rotate(${angle})`);
    };
    travelRef.current?.kill();
    if (reduceRef.current) { progressRef.current.value = destinations[active]; render(); gsap.set(noteRef.current, { clearProps: "opacity,visibility" }); setArrived(active); }
    else {
      gsap.set(noteRef.current, { autoAlpha: 0.4 });
      travelRef.current = gsap.to(progressRef.current, {
        value: destinations[active], duration: Math.max(0.35, Math.abs(destinations[active] - progressRef.current.value) * 1.8), ease: "power2.inOut",
        onUpdate: render,
        onComplete: () => { setArrived(active); gsap.to(noteRef.current, { autoAlpha: 1, duration: 0.15 }); },
      });
    }
    return () => { travelRef.current?.kill(); };
  }, [active, reduceRef]);

  useLayoutEffect(() => {
    if (storyRef.current) storyRef.current.scrollTop = 0;
    if (reduceRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(noteRef.current, { y: 14, rotation: -0.6, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.4, ease: "back.out(1.15)", clearProps: "transform,opacity,visibility" });
    }, dialogRef);
    return () => ctx.revert();
  }, [arrived, reduceRef, dialogRef]);

  function pick(index: number, focus = false) {
    const next = (index + JOURNEY.stops.length) % JOURNEY.stops.length;
    setActive(next);
    if (focus) waypointRefs.current[next]?.focus({ preventScroll: true });
  }
  function waypointKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); pick(index + (event.key === "ArrowRight" ? 1 : -1), true); }
    else if (event.key === "Home" || event.key === "End") { event.preventDefault(); pick(event.key === "Home" ? 0 : JOURNEY.stops.length - 1, true); }
  }

  return <dialog id="cloud-modal" ref={dialogRef} className="paper-overlay flight-map-dialog" aria-labelledby="journey-map-title" onCancel={(event) => { event.preventDefault(); requestClose(); }} onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}>
    <div ref={surfaceRef} className="flight-map-surface">
      <header className="paper-overlay-header"><span>Flight history / chapters in motion</span><button className="paper-overlay-close" onClick={requestClose} autoFocus aria-label="Close Journey">× <kbd>ESC</kbd></button></header>
      <div className="flight-map">
        <div className="flight-map__folds" aria-hidden="true"><span data-map-fold /><span data-map-fold /><span data-map-fold /></div>
        <div className="flight-map__content" data-map-ink>
        <header className="flight-map__heading"><div><p className="paper-eyebrow">A fold-out record / {JOURNEY.stops.length} stations</p><h2 id="journey-map-title">A route still unfolding<span>.</span></h2><p>{JOURNEY.title}</p></div><span className="map-compass" aria-hidden="true">N<i />S</span></header>
        {JOURNEY.isDraft && <p className="paper-draft-note">Draft route · replace the sample stations with your real milestones.</p>}
        <div className="flight-map__route" role="group" aria-label="Choose a journey waypoint">
          <svg viewBox="0 0 900 250" className="flight-map__drawing" aria-hidden="true">
            <path className="map-terrain" d="m10 210 40-28 33 20 42-53 37 24 35-43 46 34M655 35l23-19 29 25 24-12 37 27M696 217q44-49 88-22t88-29" />
            <path className="map-water" d="M451 0q-55 40-21 73t-15 69 22 108" />
            <path ref={pathRef} d={ROUTE} className="map-flight-route" />
            {JOURNEY.stops.map((station, index) => <g key={station.id} transform={`translate(${station.x} ${station.y})`}><circle r="13" className={active === index ? "map-station map-station--active" : "map-station"} /><circle r="3" className="map-station__center" /></g>)}
            <g ref={planeRef} className="map-traveller" transform="translate(65 151)"><path d="m-16-9 34 9-34 9 8-9-8-9Zm8 9h26" /></g>
          </svg>
          {JOURNEY.stops.map((station, index) => <button key={station.id} type="button" ref={(node) => { waypointRefs.current[index] = node; }} className="map-waypoint" style={{ left: `${station.x / 9}%`, top: `${station.y / 2.5}%` }} aria-label={`${station.year}: ${station.title}`} aria-pressed={active === index} onClick={() => pick(index)} onKeyDown={(event) => waypointKeys(event, index)}><span className="map-waypoint__target" /><strong>{station.year}</strong><span>{station.kind}</span></button>)}
        </div>
        <section ref={noteRef} className="flight-note" aria-labelledby="journey-stop-title" aria-live="polite" aria-busy={active !== arrived}>
          <span className="flight-note__pin" aria-hidden="true" /><div className="flight-note__date"><span className="paper-eyebrow">Stop {String(arrived + 1).padStart(2, "0")}</span><strong>{stop.year}</strong><span>{stop.kind}</span></div>
          <div ref={storyRef} className="flight-note__story" tabIndex={0} aria-label="Journey milestone details"><p className="paper-eyebrow">{stop.organization}</p><h3 id="journey-stop-title">{stop.title}</h3><p>{stop.summary}</p><ul>{stop.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>{stop.link && <a className="flight-note__link" href={stop.link.href} target="_blank" rel="noopener noreferrer">{stop.link.label}</a>}</div>
        </section>
        <footer className="flight-map__footer"><span>Select a station to follow the flight.</span><span>← / → to navigate</span></footer>
        </div>
      </div>
    </div>
  </dialog>;
}
