export interface Profile {
  name: string;
  avatarSeed: string; // Used for generated avatar
  title: { en: string; vi: string };
  bio: { en: string; vi: string };
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  location: { en: string; vi: string };
}

export interface Skill {
  name: string;
  level: number; // 0-100
  category: "it" | "design" | "language";
}

export interface Project {
  title: string;
  role: { en: string; vi: string };
  description: { en: string; vi: string };
  tech: string[];
  github?: string;
  demo?: string;
  highlights: { en: string[]; vi: string[] };
}

export interface Education {
  school: { en: string; vi: string };
  major: { en: string; vi: string };
  duration: string;
  gpa?: string;
}

export interface Experience {
  role: { en: string; vi: string };
  company: { en: string; vi: string };
  duration: string;
  details: { en: string[]; vi: string[] };
}

export interface PortfolioData {
  profile: Profile;
  skills: Skill[];
  projects: Project[];
  education: Education[];
  experience: Experience[];
}

export const defaultPortfolioData: PortfolioData = {
  profile: {
    name: "Phan Anh",
    avatarSeed: "it-intern-modern",
    title: {
      en: "IT Intern & Frontend Developer",
      vi: "Thực Tập Sinh IT & Lập Trình Viên Frontend",
    },
    bio: {
      en: "A passionate IT student specialized in Modern Frontend Web Development and Mobile App prototype designs. Fluent in English communication, with practical experience building responsive web solutions, leveraging contactless NFC protocols, and crafting interactive EMV payment scan modules.",
      vi: "Sinh viên ngành Công nghệ Thông tin đam mê Phát triển Web Frontend Hiện đại và thiết kế nguyên mẫu Ứng dụng Di động. Giao tiếp tự tin bằng Tiếng Anh, có kinh nghiệm xây dựng ứng dụng web phản hồi tốt, ứng dụng công nghệ kết nối NFC không tiếp xúc và giải pháp quét thẻ EMV trực quan.",
    },
    email: "phananh270104@gmail.com",
    phone: "0386 062 358 ",
    github: "github.com/PhanQuocAnhVLU",
    linkedin: "https://www.linkedin.com/in/qu%E1%BB%91c-anh-phan-a1a48b412/?skipRedirect=true",
    location: {
      en: "Ho Chi Minh City, Vietnam",
      vi: "TP. Hồ Chí Minh, Việt Nam",
    },
  },
  skills: [
    // IT Skills
    { name: "React / React Native", level: 50, category: "it" },
    { name: "TypeScript / JavaScript", level: 50, category: "it" },
    { name: "Node.js (Express)", level: 55, category: "it" },
    { name: "Tailwind CSS", level: 50, category: "it" },
    { name: "Git / GitHub / DevTools", level: 50, category: "it" },
    { name: "SQL & NoSQL Database", level: 50, category: "it" },

    // Design Skills
    { name: "Figma (Auto Layout, Design Systems)", level: 55, category: "design" },
    { name: "UI/UX Prototyping & Wireframing", level: 50, category: "design" },
    { name: "Creative Asset & Logo Design", level: 55, category: "design" },
    { name: "Responsive Layout Architecture", level: 50, category: "design" },

    // Language & Soft Skills
    { name: "English (Professional / Fluent Speaking)", level: 85, category: "language" },
    { name: "Adaptive Problem Solving & Agility", level: 72, category: "language" },
    { name: "Technical Writing & Presentation", level: 60, category: "language" },
  ],
  projects: [
    {
      title: "Chipped Card Wallet - NFC Visa/Mastercard Reader App",
      role: { en: "Lead Mobile Developer & UI/UX Designer", vi: "Lập trình viên Mobile & Thiết kế UI/UX" },
      description: {
        en: "A high-security hybrid mobile application leveraging NFC (Near Field Communication) technology to securely scan, read, and decrypt public information from EMV-compliant chipped Visa and Mastercard credit cards directly on-device.",
        vi: "Ứng dụng di động lai bảo mật cao sử dụng công nghệ giao tiếp không tiếp xúc NFC (Near Field Communication) để quét, đọc và giải mã các thông tin công khai từ thẻ tín dụng gắn chip Visa và Mastercard chuẩn EMV trực tiếp trên thiết bị.",
      },
      tech: ["React Native", "NFC / ISO-7816", "TypeScript", "EMV Cryptography", "Figma Design System"],
      github: "https://github.com/dannguyen-it/nfc-emv-card-reader",
      demo: "#",
      highlights: {
        en: [
          "Designed comprehensive, interactive high-fidelity user flows and visual assets in Figma.",
          "Implemented native contactless NFC transceive protocols in React Native to establish stable handshakes with ISO-7816 secure credit card chips.",
          "Parsed EMV Tag-Length-Value (TLV) directories to securely extract masked primary account numbers (PAN), cardholder names, and expiry logs without server transmission (100% offline).",
          "Supported dual-language interfaces natively with smooth micro-interactions to deliver a frictionless experience for recruiters."
        ],
        vi: [
          "Thiết kế toàn bộ lưu đồ tương tác, màn hình nguyên mẫu độ phân giải cao và bộ nhận diện trên Figma.",
          "Tích hợp giao thức truyền nhận dữ liệu NFC Native để thiết lập phiên kết nối bảo mật mượt mà với chip thẻ chuẩn ISO-7816.",
          "Phân tích cú pháp cây thư mục EMV Tag-Length-Value (TLV) để trích xuất an toàn số thẻ rút gọn (PAN), tên chủ thẻ và hạn dùng mà không truyền tải bất kỳ dữ liệu nào qua mạng (bảo mật offline 100%).",
          "Hỗ trợ song ngữ Anh-Việt tối ưu cùng các chuyển động nhỏ (micro-interaction) mang lại tính công thái học và ấn tượng cao cho nhà tuyển dụng."
        ],
      },
    },
  ],
  education: [
    {
      school: {
        en: "Van Lang Global School ",
        vi: "Trường Đại học Van lang ",
      },
      major: {
        en: "Information Technology (Expected 2027)",
        vi: "Công Nghệ Thông tin (Dự kiến tốt nghiệp 2027)",
      },
      duration: "2026 - Present",
      
    },
  ],
  experience: [
    {
      role: {
        en: "Freelance Junior Designer & Web Developer",
        vi: "Lập trình viên & Thiết kế tự do",
      },
      company: {
        en: "Self-employed / Remote Projects",
        vi: "Dự án Freelance / Remote",
      },
      duration: "2026 - Present",
      details: {
        en: [
          "Translated complex visual designs from clients into pixel-perfect responsive websites.",
          "Communicated effectively in English with international remote clients to draft wireframes.",
          "Customized layouts to ensure excellent mobile display standards.",
        ],
        vi: [
          "Chuyển đổi giao diện đồ họa phức tạp từ khách hàng thành mã nguồn web hoàn thiện.",
          "Trao đổi trực tiếp bằng Tiếng Anh với khách hàng nước ngoài để thống nhất thiết kế wireframe.",
          "Thiết kế linh hoạt giúp tăng hiệu quả hiển thị tối đa trên mọi kích thước màn hình điện thoại.",
        ],
      },
    },
  ],
};
