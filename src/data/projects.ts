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
  engineeringNote?: string;
  techStack: string[];
  architectureFlow: string[];
  hardestChallenge?: { problem: string; solution: string };
  website: { status: "live"; url: string } | { status: "offline" | "unavailable"; url?: string };
  repository: { status: "public"; url: string } | { status: "private" | "unavailable" };
  isSample: boolean;
}

// Project details supplied by Dat, in the order shown in the dossier tabs.
// previewImage accepts a path inside public, e.g. /assets/projects/cloudshop.webp.
// Only live websites and public repositories receive clickable links.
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
    techStack: ["Next.js", "TypeScript", "GSAP", "ScrollTrigger", "CSS", "Resend"],
    architectureFlow: ["Next.js interface", "GSAP scene & cloud navigation", "Next.js contact API", "Resend email delivery"],
    architectureNote: "Layered WebP artwork · Responsive layouts · Reduced-motion support",
    engineeringOnBack: true,
    engineeringLabel: "Scene animation",
    hardestChallenge: {
      problem: "Coordinate the scroll-driven scene with independent entrance animations.",
      solution: "Separate scrubbed motion from triggered reveals and animate individual image layers.",
    },
    website: { status: "live", url: "/" },
    repository: { status: "public", url: "https://github.com/t1endatj/profile" },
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
      { src: "/assets/projects/quiz-platform/quiz.webp", alt: "Quiz-taking interface rendered locally with sample questions, selected answer and question progress", label: "Quiz view" },
      { src: "/assets/projects/quiz-platform/join.webp", alt: "Quiz landing page where participants enter a quiz code to join", label: "Join quiz" },
      { src: "/assets/projects/quiz-platform/login.webp", alt: "Quiz administrator sign-in page with event management introduction", label: "Admin login" },
    ],
    features: [
      "Interactive lobby for participants to join and wait for a live quiz.",
      "Realtime scoreboard and lobby updates.",
      "Docker deployment with Nginx and health checks.",
    ],
    techStack: ["Next.js", "Tailwind CSS", "NestJS", "TypeScript", "Turborepo", "Docker Compose", "Nginx"],
    architectureFlow: ["Participant browser", "Next.js frontend", "Nginx reverse proxy", "NestJS lobby API"],
    architectureNote: "PostgreSQL and Redis are configured for development; business data integration is planned.",
    engineeringOnBack: true,
    engineeringLabel: "Traffic spikes / next steps",
    hardestChallenge: {
      problem: "A sudden traffic spike caused bottlenecks during an event.",
      solution: "Next: identify the bottleneck and learn how to apply load balancing.",
    },
    website: { status: "live", url: "https://minigame.hcmutertic.com/" },
    repository: { status: "private" },
  },
  {
    id: "chatbot-fit", code: "PRJ-03", tabLabel: "03 / AI Assistant",
    title: "FIT HCMUTE AI Assistant",
    role: "Entire frontend",
    year: "", team: "RTIC Club · Team project",
    statusStamp: "COMPLETED", isSample: false,
    summary: "An AI assistant for students, lecturers and administrators to look up faculty and academic information.",
    impactMetric: "Faculty knowledge · Streaming AI chat",
    previewImage: "/assets/projects/chatbot-fit/chat.webp", previewAlt: "FIT HCMUTE AI Assistant chat interface", previewKind: "pending",
    screenshots: [
      { src: "/assets/projects/chatbot-fit/chat.webp", alt: "AI assistant chat interface with suggested topics, conversation history and guest access", label: "Chat" },
      { src: "/assets/projects/chatbot-fit/home.webp", alt: "Faculty AI assistant homepage introducing academic support and its main features", label: "Homepage" },
      { src: "/assets/projects/chatbot-fit/guidelines.webp", alt: "Published faculty documents with category filters, search and document summaries", label: "Documents" },
      { src: "/assets/projects/chatbot-fit/features.webp", alt: "Academic support feature cards for regulations, timetables, prerequisites and grades", label: "Features" },
      { src: "/assets/projects/chatbot-fit/faculty.webp", alt: "Faculty information section with degree programs and student support resources", label: "Faculty" },
      { src: "/assets/projects/chatbot-fit/contact.webp", alt: "Faculty contact page with inquiry form and office contact information", label: "Contact" },
    ],
    features: [
      "Streaming AI chat with role-based document access.",
      "Google sign-in, guest quotas and role-based views.",
      "Admin console for document versions, ingestion and publishing.",
    ],
    techStack: ["Next.js", "shadcn/ui"],
    architectureFlow: ["Next.js frontend", "FastAPI · SSE responses", "LangGraph · Hybrid retrieval", "Gemini"],
    architectureNote: "System services: PostgreSQL · Elasticsearch · Redis · RabbitMQ / Celery · MinIO · Ollama embeddings · Voyage reranking",
    engineeringOnBack: true,
    engineeringLabel: "My contribution",
    engineeringNote: "Built the entire frontend: public pages, chat interface and admin console. The diagram shows the overall system architecture.",
    website: { status: "live", url: "https://chatbot.hcmutertic.com/" },
    repository: { status: "private" },
  },
  {
    id: "modern-photobooth", code: "PRJ-04", tabLabel: "04 / Photobooth",
    title: "Modern Photobooth",
    role: "Fullstack development",
    year: "", team: "RTIC Club · Team project",
    statusStamp: "COMPLETED", isSample: false,
    summary: "An event photo booth with a kiosk for taking photos and a mobile gallery for viewing and downloading them.",
    impactMetric: "Photo kiosk · QR-linked albums",
    previewImage: "/assets/projects/photobooth/editor.webp", previewAlt: "Photobooth frame editor shown locally with sample event photographs", previewKind: "pending",
    screenshots: [
      { src: "/assets/projects/photobooth/kiosk.webp", alt: "Photobooth kiosk welcome screen for starting a photo session", label: "Kiosk" },
      { src: "/assets/projects/photobooth/review.webp", alt: "Photo review and retake interface shown locally with sample event photographs", label: "Review" },
      { src: "/assets/projects/photobooth/editor.webp", alt: "Frame selection and photo composition editor shown locally with sample photographs", label: "Frames" },
      { src: "/assets/projects/photobooth/filters.webp", alt: "Color filter controls and framed photo preview using local sample photographs", label: "Filters" },
      { src: "/assets/projects/photobooth/result.webp", alt: "Completed sample photo strip with QR code for accessing the local demo album", label: "QR album" },
      { src: "/assets/projects/photobooth/login.webp", alt: "Photobooth administrator sign-in interface", label: "Admin login" },
    ],
    features: [
      "Camera selection, countdowns and individual or full retakes.",
      "Framed photo layouts with selectable templates and filters.",
      "QR-linked galleries with finished, original and ZIP downloads.",
    ],
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Go", "Gin", "PostgreSQL", "MinIO", "Docker Compose", "Nginx"],
    architectureFlow: ["Kiosk / mobile browser", "Next.js frontend", "Go · Gin API", "PostgreSQL + MinIO"],
    architectureNote: "Nginx reverse proxy · Session metadata in PostgreSQL · Photos stored in MinIO",
    engineeringOnBack: true,
    engineeringLabel: "Streaming ZIP downloads",
    hardestChallenge: {
      problem: "Download session photos without buffering the entire ZIP archive in memory or writing a temporary file.",
      solution: "Stream MinIO objects through Go’s ZIP writer directly into the HTTP response.",
    },
    website: { status: "live", url: "https://photo.hcmutertic.com/" },
    repository: { status: "private" },
  },
  {
    id: "fit-hcmute-anniversary", code: "PRJ-05", tabLabel: "05 / FIT HCMUTE",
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
    techStack: ["Next.js", "Tailwind CSS", "Framer Motion", "NestJS", "TypeScript", "Prisma", "PostgreSQL", "Redis", "MinIO", "Docker Compose"],
    architectureFlow: ["Visitors & CMS editors", "Next.js frontend", "NestJS API", "PostgreSQL via Prisma"],
    architectureNote: "Redis cache · MinIO media · Docker Compose",
    engineeringOnBack: true,
    engineeringLabel: "Dynamic forms",
    hardestChallenge: {
      problem: "Let administrators update forms without code changes.",
      solution: "CMS-defined fields, API-driven rendering and backend validation.",
    },
    accessNote: "The event has ended and the website is no longer hosted.",
    website: { status: "offline" },
    repository: { status: "private" },
  },
];
