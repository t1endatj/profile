export interface JourneyStop {
  id: string; year: string; title: string; organization: string; kind: string;
  summary: string; outcomes: string[]; x: number; y: number; link?: { label: string; href: string };
}

export const JOURNEY = {
  isDraft: false,
  title: "Every step leaves a little flight trail.",
  stops: [
    { id: "first-fold", year: "2024", title: "Starting my web journey", organization: "Ho Chi Minh City University of Technology and Engineering · HCMUTE", kind: "Education", summary: "Started studying Software Engineering and began learning how to build for the web, from core frontend foundations to my first React pages.", outcomes: ["Built foundations with HTML, CSS and JavaScript.", "Moved on to React and made my first web pages."], x: 65, y: 163 },
    { id: "first-build", year: "2025", title: "Moving beyond the frontend", organization: "Independent learning & projects", kind: "Backend", summary: "Started exploring how a complete web application works behind the interface, from APIs and authentication to databases and deployment.", outcomes: ["Built REST APIs with Node.js.", "Worked with MySQL and deployed web projects."], x: 320, y: 70 },
    { id: "new-altitude", year: "2025–2026", title: "Building with RTIC", organization: "RTIC Club · HCMUTE", kind: "Club", summary: "Worked with a team on web interfaces and features for projects used by people in the club, and helped new club members get started with the team’s tools.", outcomes: ["Contributed UI and features to club projects and internal systems.", "Trained new club members on Git, GitHub and internal club systems."], x: 570, y: 175, link: { label: "Visit RTIC ↗", href: "https://hcmutertic.com/vi" } },
    { id: "next-horizon", year: "2026", title: "Continuing to build", organization: "HCMUTE · Software Engineering, Year 3", kind: "Now", summary: "Continuing my Software Engineering studies while building my web development skills through hands-on projects.", outcomes: ["Current semester GPA: 3.71 / 4.0.", "Planning to learn DevOps next."], x: 830, y: 80 },
  ] satisfies JourneyStop[],
};
