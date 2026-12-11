import { PROFILE_SOCIALS } from "@/data/contact";

const profiles = [
  { name: "Facebook", href: PROFILE_SOCIALS.facebook, path: "M14 21v-8h2.8l.5-3.3H14V7.6c0-1 .3-1.6 1.7-1.6h1.8V3a22 22 0 0 0-2.6-.2c-2.7 0-4.5 1.6-4.5 4.6v2.3h-3V13h3v8Z" },
  { name: "GitHub", href: PROFILE_SOCIALS.github, path: "M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.3-1.1-1.3-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .8 1.4 2.3 1 2.9.8.1-.6.3-1 .6-1.3-2.2-.3-4.6-1.1-4.6-4.8 0-1.1.4-2 1-2.6-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.6 1 .8-.2 1.7-.3 2.6-.3s1.8.1 2.6.3c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.5 1 2.6 0 3.7-2.4 4.5-4.6 4.8.4.3.7.9.7 1.7v2.7c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5Z" },
  { name: "LinkedIn", href: PROFILE_SOCIALS.linkedin, path: "M5.5 3.8a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.8 9.6h3.4v10.6H3.8zm5.6 0h3.2V11h.1c.5-.9 1.5-1.7 3.2-1.7 3.4 0 4.3 2.1 4.3 4.8v6.1h-3.4v-5.4c0-1.3-.3-2.4-1.8-2.4s-2.1 1.1-2.1 2.4v5.4H9.4Z" },
];

export default function AirplaneSocialLinks({ active }: { active: boolean }) {
  return <nav className="airplane-socials" aria-label="Social profiles" inert={!active}>
    {profiles.map(({ name, href, path }) => (
      <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Dat on ${name} (opens in a new tab)`} title={name}>
        <span className="airplane-socials__stamp">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={path} />
          </svg>
        </span>
      </a>
    ))}
  </nav>;
}
