import type { PaperImage } from "./sceneAssets";

export interface AboutProfile {
  fullName: string;
  passportNo: string;
  role: string;
  location: string;
  availability: string;
  avatarUrl: string;
  avatarCrop?: Omit<Exclude<PaperImage, string>, "src">;
  cvFileUrl: string;
  cvDownloadName: string;
  mrzLine1: string;
  mrzLine2: string;
  headline: string;
  bio: string;
  engineeringPrinciples: { code: string; title: string; detail: string }[];
  offDutyTraits: { icon: "gaming" | "music" | "ui"; label: string; note: string }[];
}

// Profile information confirmed by Dat.
// Add a real PDF at public/cv/Dat-CV.pdf and set cvFileUrl="/cv/Dat-CV.pdf".
// Until then, the ticket stays unavailable and never downloads a fake file.
export const ABOUT_PROFILE: AboutProfile = {
  fullName: "Dat",
  passportNo: "DAT / DEV-01",
  role: "Web Developer",
  location: "Ho Chi Minh City",
  availability: "Let’s talk about building something.",
  avatarUrl: "/assets/characters/window-boy-greeting.png",
  avatarCrop: { width: 1024, height: 1536, bounds: [136, 103, 766, 1180] },
  cvFileUrl: "",
  cvDownloadName: "Dat-CV.pdf",
  mrzLine1: "P<WEB<DAT<<DEVELOPER<<<<<<<<<<<<<<<<<<<<",
  mrzLine2: "PAPERCRAFT<<CURIOSITY<<CODE<<<<<<<<<<01",
  headline: "Thoughtful code. A little human touch.",
  bio: "I’m Dat, a web developer. I like the idea of bringing careful engineering and expressive interfaces together — making the web feel useful, fluid, and a little more personal.",
  engineeringPrinciples: [
    { code: "01", title: "Make the foundations count.", detail: "Start with clear data flows, accessible interfaces and a performance budget. Let the details grow from there." },
    { code: "02", title: "Give an idea room to move.", detail: "Turn layered designs and small interactions into reusable components that stay understandable as a product grows." },
    { code: "03", title: "Think beyond the screen.", detail: "Follow an interaction through the API and storage layers. Handle failure and validation with the same care as the happy path." },
  ],
  offDutyTraits: [
    { icon: "gaming", label: "Games with different kinds of challenge.", note: "Soulslikes, esports like Valorant, and the open-ended worlds of Minecraft." },
    { icon: "music", label: "Music in the background.", note: "I enjoy listening to music when I want to unwind or settle into a project." },
    { icon: "ui", label: "Trying UI libraries and patterns.", note: "I like exploring UI/UX libraries and experimenting with how their components can work in web projects." },
  ],
};
