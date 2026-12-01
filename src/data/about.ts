import type { PaperImage } from "./sceneAssets";

export interface AboutProfile {
  fullName: string;
  passportNo: string;
  role: string;
  location: string;
  avatarUrl: string;
  avatarCrop?: Omit<Exclude<PaperImage, string>, "src">;
  cvFileUrl: string;
  cvDownloadName: string;
  mrzLine1: string;
  mrzLine2: string;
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
  avatarUrl: "/assets/characters/window-boy-greeting.png",
  avatarCrop: { width: 1024, height: 1536, bounds: [136, 103, 766, 1180] },
  cvFileUrl: "",
  cvDownloadName: "Dat-CV.pdf",
  mrzLine1: "P<WEB<DAT<<DEVELOPER<<<<<<<<<<<<<<<<<<<<",
  mrzLine2: "PAPERCRAFT<<PORTFOLIO<<DAT<<<<<<<<<<01",
  offDutyTraits: [
    { icon: "gaming", label: "Gaming", note: "Soulslikes, Valorant and Minecraft." },
    { icon: "music", label: "Music", note: "Listening to music in my free time." },
    { icon: "ui", label: "UI/UX libraries", note: "Exploring libraries and trying them in web projects." },
  ],
};
