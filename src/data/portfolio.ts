export interface NavSectionItem {
  id: string;
  label: string;
  href: string;
}

export interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  href: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  description: string;
  skills: string[];
}

export interface EducationEntry {
  id: string;
  status: "current" | "completed";
  degree: string;
  field: string;
  institution: string;
  affiliation: string;
  stage: string;
  expectedGraduation: string;
}

export interface AchievementItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  details: Array<{ label: string; value: string }>;
  assetStem: string;
  expectedPathLabel: string;
}

export interface AvailabilityConfig {
  isOpen: boolean;
  badgeText: string;
  heading: string;
  description: string;
  primaryActionLabel: string;
}

export const PORTFOLIO_PROFILE = {
  name: "Avanish Yadav",
  positioning: "Aspiring Software Development Engineer",
  headline: "Building. Learning. Improving.",
  heroIntro:
    "Second-year B.Tech Computer Science and Engineering student at Buddha Institute of Technology, Gorakhpur. Focused on web application development and Data Structures & Algorithms in Java.",
  email: "avanishydvv@gmail.com",
  photoStem: "assets/profile/avanish-yadav",
  photoExpectedPath: "public/assets/profile/avanish-yadav.jpg",
  footerSummary:
    "Second-year B.Tech CSE student focused on web engineering and DSA fundamentals.",
} as const;

export const ABOUT_PARAGRAPHS: readonly string[] = [
  "I'm Avanish Yadav, a second-year Computer Science Engineering student at Buddha Institute of Technology, Gorakhpur.",
  "I enjoy building web applications, exploring new technologies, and solving programming problems. Alongside web development, I'm learning Data Structures and Algorithms using Java to strengthen my problem-solving and programming fundamentals.",
  "I believe in learning by building, and I enjoy working on projects that help me apply what I learn in practice.",
  "Currently focused on improving my development skills and growing towards a career in Software Engineering.",
];

export const NAV_ITEMS: readonly NavSectionItem[] = [
  { id: "home", label: "Home", href: "/#home" },
  { id: "about", label: "About", href: "/#about" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "projects", label: "Projects", href: "/#projects" },
  { id: "education", label: "Education", href: "/#education" },
  { id: "achievements", label: "Achievements", href: "/#achievements" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [
  {
    id: "github",
    label: "GitHub",
    handle: "@avanishydvv",
    href: "https://github.com/avanishydvv",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "in/avanishydvv",
    href: "https://www.linkedin.com/in/avanishydvv/",
  },
  {
    id: "x",
    label: "X",
    handle: "@Avanishydvv",
    href: "https://x.com/Avanishydvv",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@avanishydvv",
    href: "https://instagram.com/avanishydvv",
  },
  {
    id: "leetcode",
    label: "LeetCode",
    handle: "u/avanishydvv",
    href: "https://leetcode.com/u/avanishydvv/",
  },
  {
    id: "hashnode",
    label: "Hashnode",
    handle: "avanishyadav.hashnode.dev",
    href: "https://avanishyadav.hashnode.dev/",
  },
  {
    id: "website",
    label: "Personal Website",
    handle: "avanishyadav.vercel.app",
    href: "https://avanishyadav.vercel.app/",
  },
];

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: "languages",
    category: "Programming Languages",
    description: "Core languages used for coursework, problem-solving, and web scripting.",
    skills: ["C", "C++", "Java", "JavaScript"],
  },
  {
    id: "frontend",
    category: "Frontend",
    description: "Markup, responsive styling, and utility-first UI implementation.",
    skills: ["HTML5", "CSS3", "Tailwind CSS"],
  },
  {
    id: "tools",
    category: "Tools and Platforms",
    description: "Version control and collaborative source code management.",
    skills: ["Git", "GitHub"],
  },
];

export const EDUCATION_RECORDS: readonly EducationEntry[] = [
  {
    id: "btech-cse",
    status: "current",
    degree: "B.Tech",
    field: "Computer Science and Engineering",
    institution: "Buddha Institute of Technology, Gorakhpur",
    affiliation: "Affiliated with AKTU",
    stage: "2nd Year (Currently Pursuing)",
    expectedGraduation: "Expected Graduation: 2029",
  },
];

export const ACHIEVEMENTS: readonly AchievementItem[] = [
  {
    id: "nptel-dsa-java",
    index: "01",
    title: "NPTEL Elite Certification",
    subtitle: "Data Structures and Algorithms Using Java",
    details: [
      { label: "Course", value: "Data Structures and Algorithms Using Java" },
      { label: "Duration", value: "12 Weeks" },
      { label: "Period", value: "July–October 2026" },
    ],
    assetStem: "assets/certificates/nptel-dsa-java",
    expectedPathLabel: "public/assets/certificates/nptel-dsa-java.jpg",
  },
  {
    id: "tech-yuva-11",
    index: "02",
    title: "Tech Yuva 11.0",
    subtitle: "Technical Model Presentation Competition",
    details: [
      { label: "Result", value: "Runner-up / 2nd Position" },
      { label: "Institution", value: "Buddha Institute of Technology, Gorakhpur" },
      { label: "Date", value: "November 2026" },
    ],
    assetStem: "assets/certificates/tech-yuva-11",
    expectedPathLabel: "public/assets/certificates/tech-yuva-11.jpg",
  },
];

export const AVAILABILITY_CTA: AvailabilityConfig = {
  isOpen: true,
  badgeText: "Student · Aspiring SDE",
  heading: "Open to internships, collaborative builds, and engineering conversations.",
  description:
    "As a second-year B.Tech Computer Science student, I am actively strengthening my software development and DSA fundamentals and welcome opportunities to contribute, learn, and build with engineering teams.",
  primaryActionLabel: "Let's Connect",
};
