export type CloudSection = {
  id: string;
  label: string;
  title: string;
  paragraphs: readonly string[];
  position: { x: number; y: number; mobileX: number; mobileY: number };
  side: "left" | "right";
};

// Placeholder copy: replace with your real portfolio content.
export const cloudSections: readonly CloudSection[] = [
  {
    id: "about", label: "About", title: "Chào bạn, mình là…",
    paragraphs: ["Chỗ này dành cho lời giới thiệu của bạn: bạn là ai, thích xây dựng điều gì và điều gì khiến bạn tò mò."],
    position: { x: 11, y: 43, mobileX: 13, mobileY: 32 }, side: "left",
  },
  {
    id: "projects", label: "Projects", title: "Những thứ mình đã xây",
    paragraphs: ["Thêm các dự án thực tế, vai trò của bạn, bài toán đã giải quyết và liên kết demo hoặc mã nguồn tại đây."],
    position: { x: 89, y: 43, mobileX: 87, mobileY: 32 }, side: "right",
  },
  {
    id: "journey", label: "Journey", title: "Một hành trình còn tiếp",
    paragraphs: ["Kể lại những cột mốc học tập, công việc và trải nghiệm định hình cách bạn làm sản phẩm."],
    position: { x: 11, y: 61, mobileX: 13, mobileY: 63 }, side: "left",
  },
  {
    id: "contact", label: "Contact", title: "Cùng bắt đầu một câu chuyện",
    paragraphs: ["Thêm email, GitHub hoặc các kênh liên hệ của bạn ở đây khi hoàn thiện nội dung."],
    position: { x: 90, y: 60, mobileX: 87, mobileY: 63 }, side: "right",
  },
];
