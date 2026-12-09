"use client";

import { useId, useLayoutEffect, useRef } from "react";
import type { SkyMode } from "@/lib/skyMode";
import { createSignState, pullSign, ropePath, SIGN, signRopes, stepSign } from "./hangingSignPhysics";

const STEP = 1 / 120;
const SKY_TOP = 36;
const BODY_RADIUS = 36;

function createDrop() {
  return { ...createSignState(), x: SIGN.centerX - 6, y: SKY_TOP - BODY_RADIUS - 6, vx: 20 };
}

export default function HangingCelestial({ mode, onDrop }: {
  mode: SkyMode;
  onDrop: (mode: SkyMode) => void;
}) {
  const artRef = useRef<SVGGElement>(null);
  const sunRef = useRef<SVGGElement>(null);
  const moonRef = useRef<SVGGElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const displayed = useRef<SkyMode | null>(null);
  const stateRef = useRef(createDrop());
  const id = useId();

  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const art = artRef.current!;
    const rope = ropeRef.current!;
    let state = stateRef.current;
    let previous = 0;
    let elapsed = 0;
    let accumulator = 0;
    let frame = 0;

    function show(next: SkyMode) {
      sunRef.current?.setAttribute("visibility", next === "day" ? "visible" : "hidden");
      moonRef.current?.setAttribute("visibility", next === "night" ? "visible" : "hidden");
      displayed.current = next;
      onDrop(next);
    }

    function paint(length: number) {
      const [end] = signRopes(state, 1);
      art.setAttribute("transform", "translate(" + state.x + " " + state.y + ") rotate(" + state.angle * 180 / Math.PI + ")");
      rope.setAttribute("d", ropePath(end, -1, length));
    }

    function drop() {
      state = stateRef.current = createDrop();
      elapsed = 0;
      show(mode);
    }

    function settle() {
      show(mode);
      state = stateRef.current = { x: SIGN.centerX, y: SIGN.restY, vx: 0, vy: 0, angle: 0, omega: 0 };
      paint(SIGN.ropeLength);
    }

    function tick(now: number) {
      const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
      previous = now;
      elapsed += dt;
      accumulator += dt;
      while (accumulator >= STEP) {
        if (displayed.current !== mode) {
          pullSign(state, STEP, elapsed);
          if (state.y + BODY_RADIUS < SKY_TOP) drop();
        } else {
          stepSign(state, 1, STEP);
        }
        accumulator -= STEP;
      }
      const [end] = signRopes(state, 1);
      const length = displayed.current === mode ? SIGN.ropeLength : Math.hypot(end.x - end.ax, end.y - end.ay);
      paint(length);
      if (displayed.current !== mode || elapsed < 4) frame = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (motion.matches) { settle(); return; }
      if (displayed.current === null) drop();
      paint(SIGN.ropeLength);
      frame = requestAnimationFrame(tick);
    }

    start();
    motion.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", start);
    };
  }, [mode, onDrop]);

  return <svg className="hanging-celestial" viewBox="0 36 220 124" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id + "-sun"} x1="0" x2=".75" y2="1">
        <stop stopColor="#fbde9a" /><stop offset="1" stopColor="#d7a15f" />
      </linearGradient>
      <linearGradient id={id + "-moon"} x1="0" x2=".75" y2="1">
        <stop stopColor="#f7efd9" /><stop offset="1" stopColor="#c7cbd0" />
      </linearGradient>
      <path id={id + "-crescent"} d="M-3-29C-22-29-32-13-29 4c2 17 19 29 36 25 9-2 17-8 22-17-8 3-17 2-24-3C-8 1-11-15-3-29Z" />
      <path ref={ropeRef} id={id + "-rope"} />
    </defs>
    <use href={"#" + id + "-rope"} className="wood-sign__rope-outline" />
    <use href={"#" + id + "-rope"} className="wood-sign__rope-core" />
    <use href={"#" + id + "-rope"} className="wood-sign__rope-fibers" />
    <g ref={artRef} className="hanging-celestial__art">
      <g ref={sunRef} visibility="hidden" stroke="#896847" strokeLinejoin="round">
        <path d="m0-34 7 9 11-4 2 12 12 3-5 11 8 9-10 7 1 12-12-1-6 11-9-8-10 7-5-11-12 1 2-12-9-7 8-9-4-11 11-3 3-12 10 5Z" fill={"url(#" + id + "-sun)"} strokeWidth="1.15" />
        <path d="M-19-6c4-12 19-18 30-11 12 7 13 23 3 32-10 9-27 6-33-6-2-4-2-10 0-15Z" fill="#f5ce84" strokeWidth=".85" />
        <path d="M-14-8q6-8 14-8M-14 10l5 3m-2-1 5 3m0-2 4 3M13 9l4-5" stroke="#9c774d" strokeWidth=".7" opacity=".66" />
        <path d="M-3-30q3-6 6 0" stroke="#827258" strokeWidth="1.5" />
      </g>
      <g ref={moonRef} visibility="hidden" stroke="#747484" strokeLinejoin="round">
        <use href={"#" + id + "-crescent"} fill={"url(#" + id + "-moon)"} strokeWidth="1.15" />
        <path d="M-22-15c-9 15-2 34 14 39m-6-4 4 4m0-3 4 4M-19 2l4 2m-6 2 5 3M6 24l5-2" strokeWidth=".8" opacity=".64" />
        <path d="M-1-33Q-6-36-12-28" stroke="#827258" strokeWidth="1.5" />
      </g>
    </g>
  </svg>;
}
