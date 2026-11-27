export type SignState = {
  x: number; y: number; vx: number; vy: number; angle: number; omega: number;
};

export const SIGN = { centerX: 110, restY: 108, halfHeight: 34, anchorY: 5, ropeLength: 69 };
const GRAVITY = 1500;
const STIFFNESS = 1500;
const ROPE_DAMPING = 32;
const INERTIA = (184 ** 2 + 68 ** 2) / 12;

export function createSignState(): SignState {
  return { x: 108, y: -8, vx: 13, vy: 0, angle: -0.075, omega: 0.13 };
}

export function signRopes(state: SignState, count: 1 | 2) {
  return (count === 1 ? [0] : [-50, 50]).map((offset) => {
    const rx = offset * Math.cos(state.angle) + SIGN.halfHeight * Math.sin(state.angle);
    const ry = offset * Math.sin(state.angle) - SIGN.halfHeight * Math.cos(state.angle);
    return { ax: SIGN.centerX + offset, ay: SIGN.anchorY, x: state.x + rx, y: state.y + ry, rx, ry };
  });
}

/** Tension-only springs: a loose rope cannot push the board. Fixed 120 Hz steps. */
export function stepSign(state: SignState, count: 1 | 2, dt: number, ropeLength: number = SIGN.ropeLength) {
  let fx = -state.vx * 0.55;
  let fy = GRAVITY - state.vy * 0.55;
  let torque = -state.omega * INERTIA * 1.8;
  for (const rope of signRopes(state, count)) {
    const dx = rope.x - rope.ax;
    const dy = rope.y - rope.ay;
    const distance = Math.hypot(dx, dy);
    if (distance <= ropeLength) continue;
    const nx = dx / distance;
    const ny = dy / distance;
    const velocity = (state.vx - state.omega * rope.ry) * nx + (state.vy + state.omega * rope.rx) * ny;
    const tension = Math.max(0, STIFFNESS * (distance - ropeLength) + ROPE_DAMPING * velocity);
    const tx = -tension * nx;
    const ty = -tension * ny;
    fx += tx;
    fy += ty;
    torque += rope.rx * ty - rope.ry * tx;
  }
  state.vx += fx * dt;
  state.vy += fy * dt;
  state.omega += torque / INERTIA * dt;
  state.x += state.vx * dt;
  state.y += state.vy * dt;
  state.angle += state.omega * dt;
}

/** A winch first takes up tension, then reels the sign into the cloud. */
export function pullSign(state: SignState, dt: number, elapsed: number) {
  const speed = elapsed < 0.08 ? -40 : -400;
  state.vy += (speed - state.vy) * Math.min(1, 14 * dt);
  state.vx += ((SIGN.centerX - state.x) * 70 - state.vx * 16) * dt;
  const lean = elapsed < 0.18 ? -0.04 : 0;
  state.omega += ((lean - state.angle) * 65 - state.omega * 13) * dt;
  state.x += state.vx * dt;
  state.y += state.vy * dt;
  state.angle += state.omega * dt;
}

/** Both ends stay attached; excess length bows out until the rope is taut. */
export function ropePath(rope: ReturnType<typeof signRopes>[number], side: number, ropeLength: number = SIGN.ropeLength) {
  const dx = rope.x - rope.ax;
  const dy = rope.y - rope.ay;
  const slack = Math.max(0, ropeLength - Math.hypot(dx, dy));
  const bow = Math.min(28, Math.sqrt(slack * ropeLength) * 0.5) * side;
  return `M ${rope.ax} ${rope.ay} C ${rope.ax + bow} ${rope.ay + dy * 0.4 + slack * 0.35}, ${rope.x + bow} ${rope.y - dy * 0.25 + slack * 0.35}, ${rope.x} ${rope.y}`;
}
