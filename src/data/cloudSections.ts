export type CloudSection = {
  id: string;
  label: string;
  title: string;
  paragraphs: readonly string[];
  position: { x: number; y: number; mobileX: number; mobileY: number };
  side: "left" | "right";
};

// Section content is rendered by the corresponding paper dialog.
export const cloudSections: readonly CloudSection[] = [
  {
    id: "about", label: "About", title: "About Dat",
    paragraphs: [],
    position: { x: 11, y: 43, mobileX: 13, mobileY: 32 }, side: "left",
  },
  {
    id: "projects", label: "Projects", title: "Projects",
    paragraphs: [],
    position: { x: 89, y: 43, mobileX: 87, mobileY: 32 }, side: "right",
  },
  {
    id: "journey", label: "Journey", title: "Education & experience",
    paragraphs: [],
    position: { x: 11, y: 61, mobileX: 13, mobileY: 63 }, side: "left",
  },
  {
    id: "contact", label: "Contact", title: "Contact",
    paragraphs: [],
    position: { x: 90, y: 60, mobileX: 87, mobileY: 63 }, side: "right",
  },
];
