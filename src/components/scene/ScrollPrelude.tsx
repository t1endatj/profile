export const OPENING_COPY = {
  name: "Dat",
  role: "web developer",
};

export function ScrollHint() {
  return <div className="scroll-hint" data-scroll-hint aria-hidden="true">
    <svg viewBox="0 0 56 78" fill="none" focusable="false">
      <g className="scroll-hint__arrow">
        <path className="scroll-hint__paper" d="M23.5 8.5Q28 7 32.5 8L31.5 40L43 38.5Q45.5 38 44 40.5L29 61Q27.5 63 26 60.5L11.5 41Q10 39 12.5 39.5L23 40.5Z" />
        <path className="scroll-hint__fold" d="M28 13Q27 32 27.5 56L16 42.5" />
        <path className="scroll-hint__pencil" d="M21 13L20.5 34M34 51L28.5 59" />
      </g>
    </svg>
  </div>;
}

export default function ScrollPrelude() {
  return <div className="intro-copy" data-intro-copy>
    <p className="intro-copy__ink" data-intro-ink lang="en">
      Hi, I’m <em>{OPENING_COPY.name}</em>, <br />
      and I’m a <em>{OPENING_COPY.role}</em>.
    </p>
  </div>;
}
