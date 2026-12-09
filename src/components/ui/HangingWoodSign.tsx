"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { createSignState, pullSign, ropePath, SIGN, signRopes, stepSign, type SignState } from "@/components/scene/hangingSignPhysics";

type SignMotion = "hidden" | "dropping" | "hanging" | "retracting";
type SignModel = {
  state: SignState; motion: SignMotion; opacity: number; plankOpacity: number;
  ropeLength: number; released: boolean;
};

export default function HangingWoodSign({ active, ropes = 2, label, cloudBottom }: {
  active: boolean; ropes?: 1 | 2; label: string;
  cloudBottom?: readonly (readonly [number, number])[];
}) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const modelRef = useRef<SignModel | null>(null);
  const id = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cloudElement = root.closest<HTMLElement>(".cloud-interactive")!;
    if (!modelRef.current) modelRef.current = {
      state: createSignState(), motion: "hidden", opacity: 0, plankOpacity: 0,
      ropeLength: SIGN.ropeLength, released: false,
    };
    const model = modelRef.current;
    const setMotion = (motion: SignMotion) => {
      model.motion = motion;
      root.dataset.motion = motion;
      cloudElement.dataset.signMotion = motion;
    };
    const hide = () => {
      setMotion("hidden");
      model.opacity = 0;
      model.plankOpacity = 0;
      root.style.opacity = "0";
      root.dataset.plankHit = "false";
    };
    // Scene withdrawal remains immediate; ordinary hover leave gets a hoist.
    if (root.closest<HTMLElement>(".papercraft-stage")?.dataset.ready !== "true" || (!active && model.motion === "hidden")) {
      hide();
      return;
    }
    const plank = root.querySelector<SVGGElement>("[data-sign-plank]")!;
    const reveal = root.querySelector<SVGGElement>("[data-sign-reveal]")!;
    const clip = root.querySelector<SVGPathElement>("[data-sign-clearance]")!;
    const paths = root.querySelectorAll<SVGPathElement>("[data-sign-rope]");
    const cloud = cloudElement.getBoundingClientRect();
    const canvas = root.querySelector("svg")!.getBoundingClientRect();
    // Register the actual lower paper contour in the sign's SVG coordinates.
    // Extending the contour at both ends prevents wider planks leaking beside
    // small clouds, while removing the old rectangular transparent padding.
    const scale = canvas.width / 220;
    const points = (cloudBottom ?? [[0, 1], [1, 1]]).map(([x, y]) => [
      (cloud.left + x * cloud.width - canvas.left) / scale,
      (cloud.top + y * cloud.height - canvas.top - 0.75) / scale,
    ] as const);
    const boundary = [[-300, points[0][1]], ...points, [520, points[points.length - 1][1]]] as const;
    clip.setAttribute("d", `M ${boundary.map(([x, y]) => `${x} ${y}`).join(" L ")} L 520 1000 L -300 1000 Z`);
    const at = (x: number) => {
      for (let i = 1; i < boundary.length; i++) {
        const a = boundary[i - 1], b = boundary[i];
        if (x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1);
      }
      return boundary[boundary.length - 1][1];
    };
    const underBoard = [at(0), at(220), ...points.filter(([x]) => x >= 0 && x <= 220).map(([, y]) => y)];
    const clearance = Math.max(...underBoard);
    const fullyCovered = Math.min(...underBoard);
    if (active && model.motion === "hidden") {
      model.state = createSignState();
      model.ropeLength = SIGN.ropeLength;
      model.opacity = 0;
      model.plankOpacity = 0;
      model.released = false;
    }
    const state = model.state;
    setMotion(active ? "dropping" : "retracting");
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let accumulator = 0;
    const paint = () => {
      plank.setAttribute("transform", `translate(${state.x} ${state.y}) rotate(${state.angle * 180 / Math.PI})`);
      reveal.setAttribute("opacity", String(model.plankOpacity));
      root.style.opacity = String(model.opacity);
      root.dataset.plankHit = String(model.opacity > 0.95 && model.plankOpacity > 0.95);
      const ends = signRopes(state, ropes);
      paths.forEach((path) => {
        const index = Number(path.dataset.signRope);
        const end = ends[index];
        const length = model.motion === "retracting" ? Math.hypot(end.x - end.ax, end.y - end.ay) : model.ropeLength;
        path.setAttribute("d", ropePath(end, index === 0 ? -1 : 1, length));
      });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (!active) { hide(); return; }
      Object.assign(state, { x: SIGN.centerX, y: SIGN.restY, angle: 0 });
      model.opacity = model.plankOpacity = 1;
      setMotion("hanging");
      paint();
      return;
    }
    paint();
    const tick = (now: number) => {
      if (root.closest<HTMLElement>(".papercraft-stage")?.dataset.ready !== "true") {
        hide();
        return;
      }
      const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
      previous = now;
      elapsed += dt;
      accumulator += dt;
      while (accumulator >= 1 / 120) {
        if (model.motion === "retracting") {
          pullSign(state, 1 / 120, elapsed);
          // Remember how much cable is reeled in for a smooth mid-hoist return.
          model.ropeLength = Math.min(SIGN.ropeLength, ...signRopes(state, ropes).map((end) => Math.hypot(end.x - end.ax, end.y - end.ay)));
        } else {
          model.ropeLength += (SIGN.ropeLength - model.ropeLength) * (16 / 120);
          stepSign(state, ropes, 1 / 120, model.ropeLength);
        }
        accumulator -= 1 / 120;
      }
      if (model.motion === "retracting") {
        // Keep the plank opaque while it slides behind the cloud mask.
        const bottom = state.y + 92 * Math.abs(Math.sin(state.angle)) + SIGN.halfHeight * Math.abs(Math.cos(state.angle)) + 6;
        if (bottom < fullyCovered || elapsed > 1.1) { hide(); return; }
      } else {
        const top = state.y - 92 * Math.abs(Math.sin(state.angle)) - SIGN.halfHeight * Math.abs(Math.cos(state.angle));
        if (top >= clearance) model.released = true;
        if (model.released) model.plankOpacity = Math.min(1, model.plankOpacity + dt / 0.09);
        model.opacity = Math.min(1, model.opacity + dt / 0.12);
      }
      paint();
      // Gravity, rope impact and pendulum motion settle without an endless loop.
      if (model.motion === "retracting" || elapsed < 7) frame = requestAnimationFrame(tick);
      else setMotion("hanging");
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, ropes, cloudBottom]);

  return <span ref={rootRef} className="hanging-board" data-open={active} data-motion="hidden" aria-hidden="true">
    <svg viewBox="0 0 220 160" fill="none" focusable="false">
      <defs>
        <linearGradient id={`${id}-wood`} x1="20" y1="-34" x2="45" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--sign-wood-light, #ddc39d)" />
          <stop offset=".48" stopColor="var(--sign-wood-mid, #c7a77c)" />
          <stop offset="1" stopColor="var(--sign-wood-dark, #bd9a70)" />
        </linearGradient>
        <pattern id={`${id}-fibers`} width="17" height="13" patternUnits="userSpaceOnUse">
          <path d="M0 3 9 2.4M5 8l12-.5M0 11l4-.3" stroke="var(--sign-grain, #6c5843)" strokeWidth=".45" opacity=".16" />
          <path d="m2 5 11-.4M10 12l7-.3" stroke="var(--sign-rim, #fff7df)" strokeWidth=".7" opacity=".45" />
        </pattern>
        <clipPath id={`${id}-clearance`} clipPathUnits="userSpaceOnUse">
          <path data-sign-clearance d="M -300 40 H 520 V 1000 H -300 Z" />
        </clipPath>
        <clipPath id={`${id}-ropes`} clipPathUnits="userSpaceOnUse">
          <rect x="-300" y={SIGN.anchorY} width="820" height="1000" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-ropes)`}>
      {(ropes === 1 ? [0] : [0, 1]).map((index) => <g key={index}>
        <path data-sign-rope={index} className="wood-sign__rope-outline" />
        <path data-sign-rope={index} className="wood-sign__rope-core" />
        <path data-sign-rope={index} className="wood-sign__rope-fibers" />
      </g>)}
      </g>
      <g data-sign-reveal opacity="0" clipPath={`url(#${id}-clearance)`}>
      <g data-sign-plank transform="translate(110 -8) rotate(-4)">
        <path d="m-90-27 177 1 5 5-1 53-175 3-7-5Z" fill="var(--sign-shadow, #70583f)" opacity=".2" transform="translate(2 3)" />
        <path className="wood-sign__edge" d="m-91-31 57-1 44 1 78-2 4 5-1 56-46 3-79-2-56 2-3-6 1-48Z" fill={`url(#${id}-wood)`} stroke="var(--sign-edge, #6a5945)" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="m-91-31 57-1 44 1 78-2 4 5-1 56-46 3-79-2-56 2-3-6 1-48Z" fill={`url(#${id}-fibers)`} />
        <path d="M-86-27q78 2 171-2M-87 26q88-2 173 0" stroke="var(--sign-rim, #f5e2bd)" strokeWidth="1.1" opacity=".65" />
        <g stroke="var(--sign-grain, #7c6348)" strokeWidth=".65" opacity=".52" strokeLinecap="round">
          <path d="M-84-21c28-4 42 4 65 0s51-4 103-2M-85-15c21-3 36 2 46 0M31-16c20-3 34 3 52-1M-84 18c33 3 46-4 70-1s43 4 98 0M-84 23c43 2 60-3 78-1M37 23c19-1 30 1 46-1" />
          <path d="M-86 2c12-7 29-7 38-2s-3 10-18 8-19-4-14-8 21-3 23 0-8 4-14 2M51 11c11-5 23-6 33-4M58 14c8-3 17-4 27-3" />
          <path d="m-88-7 12-1m-11 19 9-1m94-34 17-1m47 20 8 1" opacity=".55" />
        </g>
        {(ropes === 1 ? [0] : [-50, 50]).map((x) => <g key={x}>
          <ellipse cx={x} cy="-28" rx="3.1" ry="2.4" fill="var(--sign-grain, #7d684e)" stroke="var(--sign-edge, #5b503f)" strokeWidth=".7" />
          <path d={`M ${x - 1.8} -34 q-1 10 2 9`} stroke="var(--sign-rope, #b69d77)" strokeWidth="2" strokeLinecap="round" />
        </g>)}
        <text className="wood-sign__label" y="8" textAnchor="middle">{label}</text>
      </g>
      </g>
    </svg>
  </span>;
}
