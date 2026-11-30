export type StackItem = { name: string; icon: string; daily?: boolean };
export type StackGroup = { title: string; items: StackItem[] };

// These are tools Dat says he has used. Mark daily: true only after he confirms
// which ones he uses regularly; a heavier border must not imply proficiency.
const skill = (name: string, id: string): StackItem => ({ name, icon: `https://skillicons.dev/icons?i=${id}` });
const brand = (name: string, domain: string): StackItem => ({ name, icon: `https://www.google.com/s2/favicons?domain=${domain}&sz=64` });

export const ABOUT_STACK: StackGroup[] = [
  { title: "Frontend", items: [skill("HTML", "html"), skill("CSS", "css"), skill("JavaScript", "js"), skill("TypeScript", "ts"), skill("React", "react"), skill("Next.js", "nextjs")] },
  { title: "UI & motion", items: [skill("Three.js", "threejs"), { name: "GSAP", icon: "https://cdn.simpleicons.org/greensock/88CE02" }, { name: "shadcn/ui", icon: "https://cdn.simpleicons.org/shadcnui/3A3835" }, brand("Magic UI", "magicui.design"), brand("OriginKit", "originkit.dev"), skill("Material UI", "materialui"), brand("Ant Design", "ant.design")] },
  { title: "Backend", items: [skill("NestJS", "nestjs"), skill("Node.js", "nodejs"), skill("Gin (Go)", "go")] },
  { title: "Databases", items: [skill("MySQL", "mysql"), skill("PostgreSQL", "postgres"), brand("SQL Server", "microsoft.com")] },
  { title: "Systems", items: [skill("Linux", "linux"), skill("Windows", "windows")] },
  { title: "Tools & IDE", items: [skill("Git", "git"), skill("GitHub", "github"), skill("VS Code", "vscode"), brand("Antigravity", "antigravity.google"), brand("Codex", "openai.com"), skill("Figma", "figma"), skill("Postman", "postman"), brand("Swagger", "swagger.io"), skill("Docker", "docker"), skill("Nginx", "nginx"), skill("Prisma", "prisma"), skill("Vercel", "vercel"), skill("Vite", "vite")] },
];
