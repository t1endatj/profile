export interface ProjectItem {
  id: string;
  code: string;
  tabLabel: string;
  title: string;
  role: string;
  year: string;
  statusStamp: "COMPLETED";
  summary: string;
  impactMetric: string;
  previewImage: string;
  screenshots?: { src: string; alt: string; label: string }[];
  previewAlt: string;
  previewKind: "commerce" | "board" | "pending";
  team?: string;
  features?: string[];
  contribution?: string;
  accessNote?: string;
  architectureNote?: string;
  engineeringOnBack?: boolean;
  engineeringLabel?: string;
  liveUnavailableText?: string;
  techStack: string[];
  architectureFlow: string[];
  hardestChallenge: { problem: string; solution: string };
  liveUrl: string;
  githubUrl: string;
  isSample: boolean;
}

// Project details supplied by Dat, in the order shown in the dossier tabs.
// previewImage accepts a path inside public, e.g. /assets/projects/cloudshop.webp.
// Leave URLs empty until a real destination is available.
export const PROJECTS: ProjectItem[] = [
  {
    id: "papercraft-portfolio", code: "PRJ-01", tabLabel: "01 / Portfolio",
    title: "Papercraft Portfolio",
    role: "Design & fullstack development",
    year: "", team: "Personal project",
    statusStamp: "COMPLETED", isSample: false,
    summary: "A personal portfolio built as an interactive papercraft scene.",
    impactMetric: "Interactive scene · Layered paper artwork",
    previewImage: "/assets/projects/portfolio/scene.webp", previewAlt: "Interactive papercraft portfolio scene", previewKind: "pending",
    screenshots: [
      { src: "/assets/projects/portfolio/scene.webp", alt: "Papercraft airplane, swing, clouds and valley in the portfolio’s full scene", label: "Scene" },
      { src: "/assets/projects/portfolio/about.webp", alt: "About passport with Dat’s identity, education and English proficiency", label: "About" },
      { src: "/assets/projects/portfolio/stack.webp", alt: "Passport technology tab with frontend tools and framework icons", label: "Stack" },
      { src: "/assets/projects/portfolio/off-duty.webp", alt: "Personal interests displayed inside the papercraft passport", label: "Off-duty" },
      { src: "/assets/projects/portfolio/journey.webp", alt: "Fold-out journey map showing the RTIC milestone", label: "Journey" },
      { src: "/assets/projects/portfolio/contact.webp", alt: "Air mail envelope with an unfolded contact letter and message form", label: "Contact" },
    ],
    features: [
      "Scroll-driven airplane entrance and zoom-out scene.",
      "Cloud menus with hanging signs and paper-style dialogs.",
      "Contact form with a Resend-ready email API.",
    ],
    techStack: ["Next.js", "React", "TypeScript", "GSAP", "ScrollTrigger", "CSS", "Resend"],
    architectureFlow: ["Next.js / React interface", "GSAP scene & cloud navigation", "Next.js contact API", "Resend email delivery"],
    architectureNote: "Layered WebP artwork · Responsive layouts · Reduced-motion support",
    engineeringOnBack: true,
    engineeringLabel: "Scene animation",
    hardestChallenge: {
      problem: "Coordinate the scroll-driven scene with independent entrance animations.",
      solution: "Separate scrubbed motion from triggered reveals and animate individual image layers.",
    },
    liveUrl: "", liveUnavailableText: "You’re viewing this project",
    githubUrl: "https://github.com/t1endatj/profile",
  },
  {
    id: "quizz-platform", code: "PRJ-02", tabLabel: "02 / Quiz Platform",
    title: "Quiz Platform",
    role: "Entire frontend & lobby backend",
    year: "", team: "Two-person team",
    statusStamp: "COMPLETED", isSample: false,
    summary: "A platform for live quizzes and minigames at university events and club activities.",
    impactMetric: "Live lobby · Realtime scoreboard",
    previewImage: "/assets/projects/quiz-platform/showboard.webp", previewAlt: "Quiz Platform live lobby showboard", previewKind: "pending",
    screenshots: [
      { src: "/assets/projects/quiz-platform/showboard.webp", alt: "Live lobby showboard with room PIN, QR code, participant avatars and messages", label: "Showboard" },
      { src: "/assets/projects/quiz-platform/admin.webp", alt: "Quiz administration screen with session controls and participant list", label: "Admin controls" },
      { src: "/assets/projects/quiz-platform/player.webp", alt: "Mobile player lobby with participant avatar, reactions and chat input", label: "Player view" },
      { src: "/assets/projects/quiz-platform/join.webp", alt: "Quiz landing page where participants enter a quiz code to join", label: "Join quiz" },
      { src: "/assets/projects/quiz-platform/login.webp", alt: "Quiz administrator sign-in page with event management introduction", label: "Admin login" },
    ],
    features: [
      "Interactive lobby for participants to join and wait for a live quiz.",
      "Realtime scoreboard and lobby updates.",
      "Docker deployment with Nginx and health checks.",
    ],
    techStack: ["Next.js", "React", "Tailwind CSS", "NestJS", "TypeScript", "Turborepo", "Docker Compose", "Nginx"],
    architectureFlow: ["Participant browser", "Next.js frontend", "Nginx reverse proxy", "NestJS lobby API"],
    architectureNote: "PostgreSQL and Redis are configured for development; business data integration is planned.",
    engineeringOnBack: true,
    engineeringLabel: "Traffic spikes / next steps",
    hardestChallenge: {
      problem: "A sudden traffic spike caused bottlenecks during an event.",
      solution: "Next: identify the bottleneck and learn how to apply load balancing.",
    },
    liveUrl: "https://minigame.hcmutertic.com/",
    githubUrl: "https://github.com/HCMUTE-RTIC/quizz-platform",
  },
  {
    id: "fit-hcmute-anniversary", code: "PRJ-03", tabLabel: "03 / FIT HCMUTE",
    title: "FIT HCMUTE · 25 Years",
    role: "Frontend & dynamic form backend",
    year: "", team: "RTIC Club · Team project",
    statusStamp: "COMPLETED", isSample: false,
    summary: "An anniversary website for HCMUTE’s Faculty of IT, built with RTIC.",
    impactMetric: "25th anniversary · Faculty of IT, HCMUTE",
    previewImage: "/assets/projects/fit-hcmute/home.webp", previewAlt: "FIT HCMUTE anniversary homepage", previewKind: "pending",
    screenshots: [
      { src: "/assets/projects/fit-hcmute/home.webp", alt: "Anniversary homepage with faculty introduction and welcome message", label: "Homepage" },
      { src: "/assets/projects/fit-hcmute/timeline.webp", alt: "Interactive faculty history timeline showing its recent development", label: "Timeline" },
      { src: "/assets/projects/fit-hcmute/about.webp", alt: "Faculty introduction page with reunion photograph and overview", label: "Faculty profile" },
      { src: "/assets/projects/fit-hcmute/achievements.webp", alt: "Faculty achievements page with competition photo and key milestones", label: "Achievements" },
      { src: "/assets/projects/fit-hcmute/memory-form.webp", alt: "Community memory submission form with name, email, role and photo fields", label: "Memory form" },
      { src: "/assets/projects/fit-hcmute/tribute.webp", alt: "Tribute and community connection page with alumni reunion photograph", label: "Tribute" },
    ],
    features: [
      "Interactive faculty timeline.",
      "CMS-managed registration and greeting forms.",
      "News, event albums and media management.",
    ],
    techStack: ["Next.js", "React", "Tailwind CSS", "Framer Motion", "NestJS", "TypeScript", "Prisma", "PostgreSQL", "Redis", "MinIO", "Docker Compose"],
    architectureFlow: ["Visitors & CMS editors", "Next.js frontend", "NestJS API", "PostgreSQL via Prisma"],
    architectureNote: "Redis cache · MinIO media · Docker Compose",
    engineeringOnBack: true,
    engineeringLabel: "Dynamic forms",
    hardestChallenge: {
      problem: "Let administrators update forms without code changes.",
      solution: "CMS-defined fields, API-driven rendering and backend validation.",
    },
    accessNote: "Private project · Event ended · Hosting retired",
    liveUrl: "", githubUrl: "",
  },
];
