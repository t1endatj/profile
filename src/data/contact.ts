// Public contact details only. Resend credentials belong in .env.local.
export const CONTACT = {
  name: "Dat",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL || "",
  linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  intro: "Send me a message about a project or job opportunity.",
};
