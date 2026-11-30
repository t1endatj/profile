// Public contact details only. Resend credentials belong in .env.local.
export const CONTACT = {
  name: "Dat",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL || "",
  linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  headline: "A good conversation can go a long way.",
  intro: "Have a project in mind, a role to share, or simply something to say? Leave a little note. I’d love to hear it.",
};
