// Public contact details only. Resend credentials belong in .env.local.
export const CONTACT = {
  name: "Dat",
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL || "",
  linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  intro: "Send me a message about a project or job opportunity.",
};

export const PROFILE_SOCIALS = {
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/t1ensdatdj/",
  github: CONTACT.githubUrl || "https://github.com/t1endatj",
  linkedin: CONTACT.linkedinUrl || "https://www.linkedin.com/in/tien-dat-9a5a55342/",
};
