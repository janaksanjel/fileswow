"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { GlassSelect } from "@/components/ui/glass-select";

type CertLayout =
  | "ornate-gold"
  | "royal-ribbon"
  | "modern-left"
  | "tech-gradient"
  | "minimal-swiss"
  | "academic-crest";

type CertOrientation = "landscape" | "portrait";
type SealStyle = "gold-ribbon" | "verified-stamp" | "minimal-crest" | "none";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface CertTemplate {
  id: string;
  name: string;
  category:
    | "Classic & Academic"
    | "Corporate & Executive"
    | "Modern & Tech"
    | "Training & Workshop"
    | "Luxury & Gold"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  isDark?: boolean;
  layout: CertLayout;
  defaultHeading: string;
  defaultCourse: string;
  defaultReason: string;
}

const CERT_TEMPLATES: CertTemplate[] = [
  // Classic & Academic (5)
  {
    id: "acad-ivory-gold",
    name: "Academic Ivory & Gold",
    category: "Classic & Academic",
    bg: "#fcfaf3",
    primary: "#1e3a8a",
    accent: "#c59b27",
    text: "#1e293b",
    muted: "#475569",
    layout: "ornate-gold",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Advanced Full-Stack Web Engineering",
    defaultReason: "for successfully completing all coursework, practical assessments, and capstone project requirements with distinction.",
  },
  {
    id: "acad-oxford-navy",
    name: "Oxford Crest Navy",
    category: "Classic & Academic",
    bg: "#ffffff",
    primary: "#0f172a",
    accent: "#b45309",
    text: "#0f172a",
    muted: "#475569",
    layout: "academic-crest",
    defaultHeading: "CERTIFICATE OF GRADUATION",
    defaultCourse: "Executive Leadership & Strategy Program",
    defaultReason: "in recognition of dedicated academic participation and successful completion of all program modules.",
  },
  {
    id: "acad-burgundy",
    name: "University Burgundy",
    category: "Classic & Academic",
    bg: "#fffdf9",
    primary: "#7f1d1d",
    accent: "#d4af37",
    text: "#291414",
    muted: "#57534e",
    layout: "ornate-gold",
    defaultHeading: "CERTIFICATE OF ACHIEVEMENT",
    defaultCourse: "Applied Data Science & Analytics",
    defaultReason: "having fulfilled all prescribed requirements, examinations, and research evaluations.",
  },
  {
    id: "acad-emerald",
    name: "Heritage Emerald Scholar",
    category: "Classic & Academic",
    bg: "#f8fbf9",
    primary: "#064e3b",
    accent: "#ca8a04",
    text: "#022c22",
    muted: "#475569",
    layout: "academic-crest",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Clinical Research & Healthcare Management",
    defaultReason: "for demonstrating outstanding proficiency and completing all required training hours.",
  },
  {
    id: "acad-parchment",
    name: "Warm Parchment Diploma",
    category: "Classic & Academic",
    bg: "#f7f2e7",
    primary: "#78350f",
    accent: "#b45309",
    text: "#291808",
    muted: "#6b4f35",
    layout: "ornate-gold",
    defaultHeading: "DIPLOMA OF COMPLETION",
    defaultCourse: "Architectural Design & Urban Planning",
    defaultReason: "in testimony of successful mastery of the curriculum and final studio review.",
  },

  // Corporate & Executive (5)
  {
    id: "corp-royal-blue",
    name: "Corporate Royal Ribbon",
    category: "Corporate & Executive",
    bg: "#ffffff",
    primary: "#101A30",
    accent: "#087CF5",
    text: "#0f172a",
    muted: "#475569",
    layout: "royal-ribbon",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Enterprise Cloud & Security Compliance",
    defaultReason: "for successfully completing the corporate training program and passing the certification assessment.",
  },
  {
    id: "corp-slate-exec",
    name: "Executive Slate Pro",
    category: "Corporate & Executive",
    bg: "#ffffff",
    primary: "#1e293b",
    accent: "#0284c7",
    text: "#0f172a",
    muted: "#64748b",
    layout: "modern-left",
    defaultHeading: "CERTIFICATE OF SERVICE",
    defaultCourse: "Annual Project Delivery & Leadership",
    defaultReason: "awarded in appreciation of exemplary service, project ownership, and milestone completion.",
  },
  {
    id: "corp-cobalt-gold",
    name: "Boardroom Cobalt & Gold",
    category: "Corporate & Executive",
    bg: "#ffffff",
    primary: "#1e3a8a",
    accent: "#d4af37",
    text: "#0f172a",
    muted: "#475569",
    layout: "royal-ribbon",
    defaultHeading: "CERTIFICATE OF EXCELLENCE",
    defaultCourse: "Financial Modeling & Risk Governance",
    defaultReason: "for achieving top-tier performance and completing all executive workshops.",
  },
  {
    id: "corp-teal-trust",
    name: "Enterprise Teal Trust",
    category: "Corporate & Executive",
    bg: "#f8fcfb",
    primary: "#0f766e",
    accent: "#14b8a6",
    text: "#042f2e",
    muted: "#475569",
    layout: "academic-crest",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "ISO Quality & Operations Management",
    defaultReason: "in recognition of completing the certified practitioner curriculum and audit simulation.",
  },
  {
    id: "corp-charcoal",
    name: "Charcoal Minimal Exec",
    category: "Corporate & Executive",
    bg: "#fafafa",
    primary: "#18181b",
    accent: "#52525b",
    text: "#18181b",
    muted: "#52525b",
    layout: "minimal-swiss",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Strategic Product Management",
    defaultReason: "for successfully completing the intensive executive cohort and product strategy review.",
  },

  // Modern & Tech (5)
  {
    id: "tech-obsidian",
    name: "Obsidian Cyber Neon",
    category: "Modern & Tech",
    bg: "#090e1a",
    primary: "#087CF5",
    accent: "#36B9FF",
    text: "#f8fafc",
    muted: "#94a3b8",
    isDark: true,
    layout: "tech-gradient",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "AI Engineering & LLM Systems",
    defaultReason: "for building and deploying production-grade AI applications and completing all lab evaluations.",
  },
  {
    id: "tech-indigo-saas",
    name: "Indigo Cloud Gradient",
    category: "Modern & Tech",
    bg: "#ffffff",
    primary: "#4f46e5",
    accent: "#06b6d4",
    text: "#0f172a",
    muted: "#475569",
    layout: "modern-left",
    defaultHeading: "CERTIFIED DEVELOPER",
    defaultCourse: "Kubernetes & DevOps Automation",
    defaultReason: "for demonstrating proficiency in container orchestration, CI/CD pipelines, and cloud infrastructure.",
  },
  {
    id: "tech-violet-lab",
    name: "Violet Product Lab",
    category: "Modern & Tech",
    bg: "#ffffff",
    primary: "#713BFA",
    accent: "#20B7FF",
    text: "#1e1b4b",
    muted: "#475569",
    layout: "tech-gradient",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "UI/UX Design Systems Bootcamp",
    defaultReason: "for completing 120 hours of hands-on interface design, prototyping, and usability testing.",
  },
  {
    id: "tech-midnight-emerald",
    name: "Midnight Fintech Green",
    category: "Modern & Tech",
    bg: "#061c16",
    primary: "#10b981",
    accent: "#34d399",
    text: "#ecfdf5",
    muted: "#99c2b2",
    isDark: true,
    layout: "tech-gradient",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Cybersecurity & Ethical Hacking",
    defaultReason: "for successfully passing all penetration testing labs and security architecture challenges.",
  },
  {
    id: "tech-cyan-clean",
    name: "Cyan Modern Studio",
    category: "Modern & Tech",
    bg: "#f4f9ff",
    primary: "#0284c7",
    accent: "#713BFA",
    text: "#0c4a6e",
    muted: "#475569",
    layout: "modern-left",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "TypeScript & Next.js Mastery",
    defaultReason: "for completing all modules and shipping a full-stack production web application.",
  },

  // Training & Workshop (5)
  {
    id: "train-orange-energy",
    name: "Workshop Vibrant Amber",
    category: "Training & Workshop",
    bg: "#fffaf5",
    primary: "#ea580c",
    accent: "#f59e0b",
    text: "#431407",
    muted: "#7c2d12",
    layout: "royal-ribbon",
    defaultHeading: "TRAINING CERTIFICATE",
    defaultCourse: "Agile Scrum & Team Facilitation Workshop",
    defaultReason: "for active participation and successful completion of the intensive hands-on training.",
  },
  {
    id: "train-coral-creative",
    name: "Creative Studio Coral",
    category: "Training & Workshop",
    bg: "#ffffff",
    primary: "#e11d48",
    accent: "#fb7185",
    text: "#18181b",
    muted: "#52525b",
    layout: "modern-left",
    defaultHeading: "CERTIFICATE OF PARTICIPATION",
    defaultCourse: "Brand Storytelling & Digital Media",
    defaultReason: "for completing the creative workshop series and presenting a final campaign portfolio.",
  },
  {
    id: "train-forest-skill",
    name: "Vocational Forest Green",
    category: "Training & Workshop",
    bg: "#ffffff",
    primary: "#15803d",
    accent: "#65a30d",
    text: "#14532d",
    muted: "#4d6b3c",
    layout: "academic-crest",
    defaultHeading: "CERTIFICATE OF TRAINING",
    defaultCourse: "Workplace Safety & First Aid Certification",
    defaultReason: "for completing practical emergency response drills and passing the competency exam.",
  },
  {
    id: "train-sky-bootcamp",
    name: "Bootcamp Sky Blue",
    category: "Training & Workshop",
    bg: "#ffffff",
    primary: "#0284c7",
    accent: "#38bdf8",
    text: "#0f172a",
    muted: "#475569",
    layout: "tech-gradient",
    defaultHeading: "BOOTCAMP COMPLETION",
    defaultCourse: "Digital Marketing & Growth Analytics",
    defaultReason: "for completing all live sprints, campaign audits, and performance marketing assessments.",
  },
  {
    id: "train-magenta-summit",
    name: "Summit Magenta Ribbon",
    category: "Training & Workshop",
    bg: "#ffffff",
    primary: "#be185d",
    accent: "#713BFA",
    text: "#18181b",
    muted: "#52525b",
    layout: "royal-ribbon",
    defaultHeading: "WORKSHOP COMPLETION",
    defaultCourse: "Public Speaking & Executive Presence",
    defaultReason: "in recognition of completing all coaching sessions and keynote delivery evaluations.",
  },

  // Luxury & Gold (5)
  {
    id: "lux-black-gold",
    name: "Obsidian & Gold Foil",
    category: "Luxury & Gold",
    bg: "#0e0e11",
    primary: "#d4af37",
    accent: "#f3d58d",
    text: "#fefce8",
    muted: "#a1a1aa",
    isDark: true,
    layout: "ornate-gold",
    defaultHeading: "CERTIFICATE OF HONOUR",
    defaultCourse: "Global Executive Fellowship",
    defaultReason: "conferred in recognition of distinguished achievement and exemplary completion of the program.",
  },
  {
    id: "lux-royal-navy-gold",
    name: "Royal Navy & Gold",
    category: "Luxury & Gold",
    bg: "#0c1427",
    primary: "#e5c158",
    accent: "#f5d77f",
    text: "#ffffff",
    muted: "#cbd5e1",
    isDark: true,
    layout: "royal-ribbon",
    defaultHeading: "CERTIFICATE OF DISTINCTION",
    defaultCourse: "Private Wealth & Portfolio Advisory",
    defaultReason: "awarded for achieving highest honors across all fellowship modules and evaluations.",
  },
  {
    id: "lux-velvet-burgundy",
    name: "Velvet Burgundy & Gold",
    category: "Luxury & Gold",
    bg: "#26080f",
    primary: "#f3d58d",
    accent: "#d4af37",
    text: "#fff1f2",
    muted: "#e2b6be",
    isDark: true,
    layout: "ornate-gold",
    defaultHeading: "CERTIFICATE OF MERIT",
    defaultCourse: "Hospitality & Culinary Arts Mastery",
    defaultReason: "for demonstrating exceptional craft, precision, and mastery throughout the residency.",
  },
  {
    id: "lux-champagne-ivory",
    name: "Champagne & Bronze",
    category: "Luxury & Gold",
    bg: "#fdfaf3",
    primary: "#78350f",
    accent: "#c59b27",
    text: "#291808",
    muted: "#78532a",
    layout: "ornate-gold",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Luxury Brand Management",
    defaultReason: "presented upon successful completion of all executive seminars and brand strategy projects.",
  },
  {
    id: "lux-emerald-gold",
    name: "Emerald Velvet & Gold",
    category: "Luxury & Gold",
    bg: "#052018",
    primary: "#e5c158",
    accent: "#34d399",
    text: "#ecfdf5",
    muted: "#99c2b2",
    isDark: true,
    layout: "academic-crest",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Sustainable Architecture & Design",
    defaultReason: "in recognition of completing the masterclass series with distinction.",
  },

  // Minimalist & Clean (5)
  {
    id: "min-swiss-white",
    name: "Swiss Architectural White",
    category: "Minimalist & Clean",
    bg: "#ffffff",
    primary: "#0f172a",
    accent: "#087CF5",
    text: "#0f172a",
    muted: "#64748b",
    layout: "minimal-swiss",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Modern Product Design & Research",
    defaultReason: "for successfully completing all required coursework and practical design reviews.",
  },
  {
    id: "min-nordic-ice",
    name: "Nordic Ice Minimal",
    category: "Minimalist & Clean",
    bg: "#f4f8fc",
    primary: "#1e3a8a",
    accent: "#38bdf8",
    text: "#0f172a",
    muted: "#475569",
    layout: "minimal-swiss",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Nordic Clean Energy Systems",
    defaultReason: "awarded for completing all technical modules and final project assessment.",
  },
  {
    id: "min-botanical-sage",
    name: "Botanical Sage Minimal",
    category: "Minimalist & Clean",
    bg: "#f4f7f2",
    primary: "#365314",
    accent: "#65a30d",
    text: "#1a2e05",
    muted: "#4d6b3c",
    layout: "minimal-swiss",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Holistic Wellness & Nutrition Coaching",
    defaultReason: "for completing 100 hours of accredited training and client practicum.",
  },
  {
    id: "min-warm-stone",
    name: "Warm Stone Editorial",
    category: "Minimalist & Clean",
    bg: "#f9f8f6",
    primary: "#292524",
    accent: "#a88b4a",
    text: "#1c1917",
    muted: "#57534e",
    layout: "modern-left",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Editorial Writing & Content Strategy",
    defaultReason: "for completing all writing workshops and publishing the capstone portfolio.",
  },
  {
    id: "min-monochrome",
    name: "Monochrome Ink",
    category: "Minimalist & Clean",
    bg: "#ffffff",
    primary: "#18181b",
    accent: "#71717a",
    text: "#18181b",
    muted: "#52525b",
    layout: "minimal-swiss",
    defaultHeading: "CERTIFICATE OF COMPLETION",
    defaultCourse: "Software Architecture Fundamentals",
    defaultReason: "for successfully completing all system design exercises and peer evaluations.",
  },
];

interface AwardPreset {
  id: string;
  group: "Certificates" | "Other Awards";
  label: string;
  heading: string;
  subtitle: string;
  defaultCourse: string;
  defaultReason: string;
  recommendedTemplateId: string;
}

const AWARD_PRESETS: AwardPreset[] = [
  // Certificates (1–20)
  {
    id: "cert-appreciation",
    group: "Certificates",
    label: "1. Certificate of Appreciation",
    heading: "CERTIFICATE OF APPRECIATION",
    subtitle: "THIS CERTIFICATE IS GRATEFULLY PRESENTED TO",
    defaultCourse: "Valued Partnership & Dedicated Support",
    defaultReason: "in sincere appreciation of your invaluable contributions, generosity, and unwavering commitment to excellence.",
    recommendedTemplateId: "lux-champagne-ivory",
  },
  {
    id: "cert-achievement",
    group: "Certificates",
    label: "2. Certificate of Achievement",
    heading: "CERTIFICATE OF ACHIEVEMENT",
    subtitle: "THIS CERTIFICATE IS PROUDLY PRESENTED TO",
    defaultCourse: "Outstanding Milestone & Goal Attainment",
    defaultReason: "in recognition of your remarkable dedication, perseverance, and successful attainment of excellence.",
    recommendedTemplateId: "acad-burgundy",
  },
  {
    id: "cert-excellence",
    group: "Certificates",
    label: "3. Certificate of Excellence",
    heading: "CERTIFICATE OF EXCELLENCE",
    subtitle: "PROUDLY AWARDED TO",
    defaultCourse: "Superior Quality & Exemplary Standards",
    defaultReason: "for consistently demonstrating extraordinary skill, professionalism, and highest standards of excellence.",
    recommendedTemplateId: "corp-cobalt-gold",
  },
  {
    id: "cert-participation",
    group: "Certificates",
    label: "4. Certificate of Participation",
    heading: "CERTIFICATE OF PARTICIPATION",
    subtitle: "THIS CERTIFICATE IS PRESENTED TO",
    defaultCourse: "Annual Innovation & Leadership Summit",
    defaultReason: "for active participation, engagement, and valuable contributions throughout the event.",
    recommendedTemplateId: "train-coral-creative",
  },
  {
    id: "cert-recognition",
    group: "Certificates",
    label: "5. Certificate of Recognition",
    heading: "CERTIFICATE OF RECOGNITION",
    subtitle: "PRESENTED IN PROUD RECOGNITION TO",
    defaultCourse: "Notable Impact & Community Service",
    defaultReason: "in formal recognition of your meaningful impact, integrity, and positive influence.",
    recommendedTemplateId: "corp-royal-blue",
  },
  {
    id: "cert-merit",
    group: "Certificates",
    label: "6. Certificate of Merit",
    heading: "CERTIFICATE OF MERIT",
    subtitle: "AWARDED WITH DISTINCTION TO",
    defaultCourse: "Distinguished Merit & Scholarly Attainment",
    defaultReason: "for demonstrating exceptional merit, discipline, and high achievement across all evaluations.",
    recommendedTemplateId: "lux-velvet-burgundy",
  },
  {
    id: "cert-completion",
    group: "Certificates",
    label: "7. Certificate of Completion",
    heading: "CERTIFICATE OF COMPLETION",
    subtitle: "THIS CERTIFICATE IS PROUDLY PRESENTED TO",
    defaultCourse: "Advanced Full-Stack Web Engineering",
    defaultReason: "for successfully completing all coursework, practical assessments, and capstone project requirements with distinction.",
    recommendedTemplateId: "acad-ivory-gold",
  },
  {
    id: "cert-attendance",
    group: "Certificates",
    label: "8. Certificate of Attendance",
    heading: "CERTIFICATE OF ATTENDANCE",
    subtitle: "THIS CERTIFIES THAT",
    defaultCourse: "Executive Workshop & Training Seminar",
    defaultReason: "attended and completed all scheduled sessions, discussions, and practical demonstrations.",
    recommendedTemplateId: "min-swiss-white",
  },
  {
    id: "cert-contribution",
    group: "Certificates",
    label: "9. Certificate of Contribution",
    heading: "CERTIFICATE OF CONTRIBUTION",
    subtitle: "PROUDLY PRESENTED TO",
    defaultCourse: "Strategic Project & Team Collaboration",
    defaultReason: "in recognition of your vital ideas, effort, and dedicated contributions toward team success.",
    recommendedTemplateId: "corp-teal-trust",
  },
  {
    id: "cert-dedication",
    group: "Certificates",
    label: "10. Certificate of Dedication",
    heading: "CERTIFICATE OF DEDICATION",
    subtitle: "PRESENTED WITH GRATITUDE TO",
    defaultCourse: "Years of Steadfast Commitment",
    defaultReason: "for unwavering dedication, loyalty, and consistent devotion to our shared mission.",
    recommendedTemplateId: "acad-parchment",
  },
  {
    id: "cert-honour",
    group: "Certificates",
    label: "11. Certificate of Honour",
    heading: "CERTIFICATE OF HONOUR",
    subtitle: "CONFERRED WITH HIGHEST HONOUR UPON",
    defaultCourse: "Distinguished Honour & Integrity",
    defaultReason: "conferred in recognition of distinguished achievement, character, and exemplary service.",
    recommendedTemplateId: "lux-black-gold",
  },
  {
    id: "cert-leadership",
    group: "Certificates",
    label: "12. Certificate of Leadership",
    heading: "CERTIFICATE OF LEADERSHIP",
    subtitle: "PROUDLY PRESENTED TO",
    defaultCourse: "Exemplary Team Leadership & Vision",
    defaultReason: "for inspiring others, guiding teams with clarity, and demonstrating outstanding leadership.",
    recommendedTemplateId: "acad-oxford-navy",
  },
  {
    id: "cert-best-performance",
    group: "Certificates",
    label: "13. Certificate of Best Performance",
    heading: "CERTIFICATE OF BEST PERFORMANCE",
    subtitle: "PROUDLY AWARDED TO",
    defaultCourse: "Top Performance & Results Excellence",
    defaultReason: "for delivering the highest level of performance, accuracy, and measurable results.",
    recommendedTemplateId: "tech-indigo-saas",
  },
  {
    id: "cert-outstanding-performance",
    group: "Certificates",
    label: "14. Certificate of Outstanding Performance",
    heading: "CERTIFICATE OF OUTSTANDING PERFORMANCE",
    subtitle: "PRESENTED IN RECOGNITION TO",
    defaultCourse: "Exceptional Annual Performance",
    defaultReason: "for consistently exceeding expectations and setting a benchmark of excellence.",
    recommendedTemplateId: "lux-royal-navy-gold",
  },
  {
    id: "cert-teachers",
    group: "Certificates",
    label: "15. Certificate of Appreciation for Teachers",
    heading: "CERTIFICATE OF APPRECIATION",
    subtitle: "GRATEFULLY PRESENTED TO OUR ESTEEMED EDUCATOR",
    defaultCourse: "Excellence in Teaching & Mentorship",
    defaultReason: "in heartfelt appreciation of your patience, wisdom, and dedication to shaping bright futures.",
    recommendedTemplateId: "acad-emerald",
  },
  {
    id: "cert-students",
    group: "Certificates",
    label: "16. Certificate of Appreciation for Students",
    heading: "CERTIFICATE OF APPRECIATION",
    subtitle: "PROUDLY PRESENTED TO OUR OUTSTANDING STUDENT",
    defaultCourse: "Positive Spirit, Effort & School Pride",
    defaultReason: "in appreciation of your curiosity, kindness, hard work, and positive example to peers.",
    recommendedTemplateId: "train-sky-bootcamp",
  },
  {
    id: "cert-volunteer",
    group: "Certificates",
    label: "17. Certificate of Volunteer Service",
    heading: "CERTIFICATE OF VOLUNTEER SERVICE",
    subtitle: "PRESENTED WITH HEARTFELT THANKS TO",
    defaultCourse: "Community Outreach & Humanitarian Service",
    defaultReason: "in recognition of selfless volunteer hours, compassion, and service to the community.",
    recommendedTemplateId: "min-botanical-sage",
  },
  {
    id: "cert-academic",
    group: "Certificates",
    label: "18. Certificate of Academic Excellence",
    heading: "CERTIFICATE OF ACADEMIC EXCELLENCE",
    subtitle: "PROUDLY CONFERRED UPON",
    defaultCourse: "First-Class Academic Honours",
    defaultReason: "for achieving top academic standing, scholarly rigor, and outstanding examination results.",
    recommendedTemplateId: "acad-ivory-gold",
  },
  {
    id: "cert-sports",
    group: "Certificates",
    label: "19. Certificate of Sports Achievement",
    heading: "CERTIFICATE OF SPORTS ACHIEVEMENT",
    subtitle: "PROUDLY AWARDED TO",
    defaultCourse: "Championship Athletics & Fair Play",
    defaultReason: "for exemplary sportsmanship, athletic skill, teamwork, and victory in competition.",
    recommendedTemplateId: "train-orange-energy",
  },
  {
    id: "cert-special-recognition",
    group: "Certificates",
    label: "20. Certificate of Special Recognition",
    heading: "CERTIFICATE OF SPECIAL RECOGNITION",
    subtitle: "PRESENTED WITH SPECIAL RECOGNITION TO",
    defaultCourse: "Extraordinary Initiative & Impact",
    defaultReason: "in special recognition of your unique initiative, creativity, and lasting contribution.",
    recommendedTemplateId: "tech-violet-lab",
  },

  // Other Awards (21–30)
  {
    id: "award-best-student",
    group: "Other Awards",
    label: "21. Best Student Award",
    heading: "BEST STUDENT AWARD",
    subtitle: "PROUDLY PRESENTED TO",
    defaultCourse: "Academic Excellence & All-Round Leadership",
    defaultReason: "awarded for achieving top academic honours, exemplary conduct, and active campus leadership.",
    recommendedTemplateId: "acad-oxford-navy",
  },
  {
    id: "award-best-teacher",
    group: "Other Awards",
    label: "22. Best Teacher Award",
    heading: "BEST TEACHER AWARD",
    subtitle: "PROUDLY HONOURING",
    defaultCourse: "Inspirational Teaching & Student Mentorship",
    defaultReason: "in recognition of extraordinary dedication to education, innovation in teaching, and student success.",
    recommendedTemplateId: "acad-emerald",
  },
  {
    id: "award-best-performer",
    group: "Other Awards",
    label: "23. Best Performer Award",
    heading: "BEST PERFORMER AWARD",
    subtitle: "PROUDLY AWARDED TO",
    defaultCourse: "Peak Performance & Results Achievement",
    defaultReason: "for delivering unmatched performance, professionalism, and consistent excellence throughout the year.",
    recommendedTemplateId: "tech-obsidian",
  },
  {
    id: "award-best-volunteer",
    group: "Other Awards",
    label: "24. Best Volunteer Award",
    heading: "BEST VOLUNTEER AWARD",
    subtitle: "GRATEFULLY AWARDED TO",
    defaultCourse: "Selfless Community Impact & Service",
    defaultReason: "in recognition of extraordinary generosity, time, and compassion in serving the community.",
    recommendedTemplateId: "train-forest-skill",
  },
  {
    id: "award-employee-year",
    group: "Other Awards",
    label: "25. Employee of the Year Award",
    heading: "EMPLOYEE OF THE YEAR AWARD",
    subtitle: "PROUDLY PRESENTED TO",
    defaultCourse: "Annual Excellence, Ownership & Teamwork",
    defaultReason: "awarded for exceptional dedication, leadership, and outstanding impact across the entire organization.",
    recommendedTemplateId: "lux-royal-navy-gold",
  },
  {
    id: "award-outstanding-contribution",
    group: "Other Awards",
    label: "26. Outstanding Contribution Award",
    heading: "OUTSTANDING CONTRIBUTION AWARD",
    subtitle: "PRESENTED IN GRATITUDE TO",
    defaultCourse: "Transformational Impact & Initiative",
    defaultReason: "in recognition of landmark contributions that elevated our team, product, and community.",
    recommendedTemplateId: "corp-slate-exec",
  },
  {
    id: "award-leadership",
    group: "Other Awards",
    label: "27. Leadership Award",
    heading: "LEADERSHIP AWARD",
    subtitle: "PROUDLY CONFERRED UPON",
    defaultCourse: "Visionary Leadership & Mentorship",
    defaultReason: "for demonstrating courage, strategic vision, and the ability to inspire greatness in others.",
    recommendedTemplateId: "corp-cobalt-gold",
  },
  {
    id: "award-excellence",
    group: "Other Awards",
    label: "28. Excellence Award",
    heading: "EXCELLENCE AWARD",
    subtitle: "AWARDED WITH DISTINCTION TO",
    defaultCourse: "Distinguished Craft & Quality Excellence",
    defaultReason: "for achieving extraordinary quality and setting the highest standard of professional mastery.",
    recommendedTemplateId: "lux-emerald-gold",
  },
  {
    id: "award-special-achievement",
    group: "Other Awards",
    label: "29. Special Achievement Award",
    heading: "SPECIAL ACHIEVEMENT AWARD",
    subtitle: "PROUDLY PRESENTED TO",
    defaultCourse: "Landmark Breakthrough & Accomplishment",
    defaultReason: "in celebration of a remarkable milestone achieved through creativity, grit, and determination.",
    recommendedTemplateId: "train-magenta-summit",
  },
  {
    id: "award-lifetime-achievement",
    group: "Other Awards",
    label: "30. Lifetime Achievement Award",
    heading: "LIFETIME ACHIEVEMENT AWARD",
    subtitle: "HONOURING A LEGACY OF EXCELLENCE",
    defaultCourse: "Decades of Service, Impact & Inspiration",
    defaultReason: "conferred in profound gratitude for a lifetime of visionary leadership, integrity, and lasting legacy.",
    recommendedTemplateId: "lux-black-gold",
  },
];

const DRAFT_KEY = "fileswow-certificate-completion-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const paras = text.split("\n");
  const lines: string[] = [];
  for (const p of paras) {
    const words = p.trim().split(/\s+/);
    if (!words[0]) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxW) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function CertMiniPreview({ tpl }: { tpl: CertTemplate }) {
  return (
    <div
      className="relative w-[176px] h-[124px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2.5 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      {tpl.layout === "ornate-gold" && (
        <>
          <div className="absolute inset-1.5 border-2 pointer-events-none" style={{ borderColor: tpl.accent }} />
          <div className="absolute inset-2.5 border pointer-events-none opacity-60" style={{ borderColor: tpl.primary }} />
        </>
      )}
      {tpl.layout === "royal-ribbon" && (
        <>
          <div className="absolute top-0 inset-x-0 h-3" style={{ backgroundColor: tpl.primary }} />
          <div className="absolute bottom-0 inset-x-0 h-2" style={{ backgroundColor: tpl.accent }} />
        </>
      )}
      {tpl.layout === "modern-left" && (
        <div
          className="absolute inset-y-0 left-0 w-3.5"
          style={{ background: `linear-gradient(180deg, ${tpl.primary}, ${tpl.accent})` }}
        />
      )}
      {tpl.layout === "tech-gradient" && (
        <>
          <div
            className="absolute top-0 right-0 w-14 h-14 opacity-85"
            style={{
              background: `linear-gradient(135deg, ${tpl.primary}, ${tpl.accent})`,
              clipPath: "polygon(0 0, 100% 0, 100% 100%)",
            }}
          />
          <div
            className="absolute bottom-0 left-0 w-10 h-10 opacity-75"
            style={{
              background: tpl.accent,
              clipPath: "polygon(0 0, 0 100%, 100% 100%)",
            }}
          />
        </>
      )}
      {tpl.layout === "minimal-swiss" && (
        <div className="absolute inset-2 border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}
      {tpl.layout === "academic-crest" && (
        <>
          <div className="absolute top-0 inset-x-0 h-4" style={{ backgroundColor: tpl.primary }} />
          <div className="absolute inset-1.5 border pointer-events-none" style={{ borderColor: tpl.accent }} />
        </>
      )}

      <div className={`relative z-10 text-center mt-2 ${tpl.layout === "modern-left" ? "pl-3 text-left" : ""}`}>
        <div className="text-[7px] font-extrabold tracking-widest uppercase" style={{ color: tpl.primary }}>
          CERTIFICATE
        </div>
        <div className="text-[5px] uppercase tracking-wider opacity-70 mt-0.5">OF COMPLETION</div>
        <div className="text-[9px] font-bold mt-2 truncate" style={{ color: tpl.text }}>
          Recipient Name
        </div>
        <div className="h-[1px] w-16 mx-auto my-1 opacity-40" style={{ backgroundColor: tpl.accent }} />
        <div className="text-[5.5px] opacity-75 truncate">{tpl.defaultCourse}</div>
      </div>

      <div className="relative z-10 flex items-center justify-between px-2 pb-1">
        <div className="w-7 h-[1px] opacity-50" style={{ backgroundColor: tpl.muted }} />
        <div
          className="w-4 h-4 rounded-full border flex items-center justify-center text-[6px] font-bold"
          style={{ borderColor: tpl.accent, backgroundColor: tpl.primary, color: "#fff" }}
        >
          ★
        </div>
        <div className="w-7 h-[1px] opacity-50" style={{ backgroundColor: tpl.muted }} />
      </div>
    </div>
  );
}

export default function CertificateOfCompletionTool({ onProcessing, onError }: ToolUIProps) {
  const [awardPresetId, setAwardPresetId] = useState<string>("cert-completion");
  const [templateId, setTemplateId] = useState<string>(CERT_TEMPLATES[0].id);
  const [orientation, setOrientation] = useState<CertOrientation>("landscape");
  const [sealStyle, setSealStyle] = useState<SealStyle>("gold-ribbon");

  const [issuerName, setIssuerName] = useState("Acme Academy & Training Institute");
  const [heading, setHeading] = useState(CERT_TEMPLATES[0].defaultHeading);
  const [subtitle, setSubtitle] = useState("THIS CERTIFICATE IS PROUDLY PRESENTED TO");
  const [recipientName, setRecipientName] = useState("Aarav Sharma");
  const [courseName, setCourseName] = useState(CERT_TEMPLATES[0].defaultCourse);
  const [reasonText, setReasonText] = useState(CERT_TEMPLATES[0].defaultReason);

  const [completionDate, setCompletionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [duration, setDuration] = useState("120 Hours");
  const [gradeScore, setGradeScore] = useState("98% • Distinction");
  const [certId, setCertId] = useState("CERT-2026-8492");

  const [sig1Name, setSig1Name] = useState("Dr. Elena Vance");
  const [sig1Title, setSig1Title] = useState("Program Director");
  const [sig2Name, setSig2Name] = useState("Marcus Sterling");
  const [sig2Title, setSig2Title] = useState("Chief Executive Officer");
  const [showSecondSig, setShowSecondSig] = useState(true);

  const [showQr, setShowQr] = useState(true);
  const [verifyUrl, setVerifyUrl] = useState("https://acmeacademy.org/verify/CERT-2026-8492");
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [sig1Src, setSig1Src] = useState<string | null>(null);

  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");
  const [quality, setQuality] = useState<QualityScale>(2);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [modalCategory, setModalCategory] = useState<string>("All");
  const [modalSearch, setModalSearch] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hydratedRef = useRef(false);

  const activeTemplate = useMemo(
    () => CERT_TEMPLATES.find((t) => t.id === templateId) || CERT_TEMPLATES[0],
    [templateId]
  );

  // Hydrate draft from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.awardPresetId) setAwardPresetId(parsed.awardPresetId);
        if (parsed.templateId) setTemplateId(parsed.templateId);
        if (parsed.orientation) setOrientation(parsed.orientation);
        if (parsed.sealStyle) setSealStyle(parsed.sealStyle);
        if (typeof parsed.issuerName === "string") setIssuerName(parsed.issuerName);
        if (typeof parsed.heading === "string") setHeading(parsed.heading);
        if (typeof parsed.subtitle === "string") setSubtitle(parsed.subtitle);
        if (typeof parsed.recipientName === "string") setRecipientName(parsed.recipientName);
        if (typeof parsed.courseName === "string") setCourseName(parsed.courseName);
        if (typeof parsed.reasonText === "string") setReasonText(parsed.reasonText);
        if (typeof parsed.completionDate === "string") setCompletionDate(parsed.completionDate);
        if (typeof parsed.duration === "string") setDuration(parsed.duration);
        if (typeof parsed.gradeScore === "string") setGradeScore(parsed.gradeScore);
        if (typeof parsed.certId === "string") setCertId(parsed.certId);
        if (typeof parsed.sig1Name === "string") setSig1Name(parsed.sig1Name);
        if (typeof parsed.sig1Title === "string") setSig1Title(parsed.sig1Title);
        if (typeof parsed.sig2Name === "string") setSig2Name(parsed.sig2Name);
        if (typeof parsed.sig2Title === "string") setSig2Title(parsed.sig2Title);
        if (typeof parsed.showSecondSig === "boolean") setShowSecondSig(parsed.showSecondSig);
        if (typeof parsed.showQr === "boolean") setShowQr(parsed.showQr);
        if (typeof parsed.verifyUrl === "string") setVerifyUrl(parsed.verifyUrl);
        if (typeof parsed.logoSrc === "string") setLogoSrc(parsed.logoSrc);
        if (typeof parsed.sig1Src === "string") setSig1Src(parsed.sig1Src);
        setSavedAt("Restored");
      }
    } catch {
      // ignore
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  // Auto-save draft to localStorage
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            awardPresetId,
            templateId,
            orientation,
            sealStyle,
            issuerName,
            heading,
            subtitle,
            recipientName,
            courseName,
            reasonText,
            completionDate,
            duration,
            gradeScore,
            certId,
            sig1Name,
            sig1Title,
            sig2Name,
            sig2Title,
            showSecondSig,
            showQr,
            verifyUrl,
            logoSrc,
            sig1Src,
          })
        );
        setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {
        // ignore quota errors
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [
    awardPresetId,
    templateId,
    orientation,
    sealStyle,
    issuerName,
    heading,
    subtitle,
    recipientName,
    courseName,
    reasonText,
    completionDate,
    duration,
    gradeScore,
    certId,
    sig1Name,
    sig1Title,
    sig2Name,
    sig2Title,
    showSecondSig,
    showQr,
    verifyUrl,
    logoSrc,
    sig1Src,
  ]);

  const activeAward = useMemo(
    () => AWARD_PRESETS.find((a) => a.id === awardPresetId) || AWARD_PRESETS[6],
    [awardPresetId]
  );

  const handleSelectAwardPreset = (id: string) => {
    setAwardPresetId(id);
    const preset = AWARD_PRESETS.find((a) => a.id === id);
    if (!preset) return;
    setHeading(preset.heading);
    setSubtitle(preset.subtitle);
    setCourseName(preset.defaultCourse);
    setReasonText(preset.defaultReason);
    if (CERT_TEMPLATES.some((t) => t.id === preset.recommendedTemplateId)) {
      setTemplateId(preset.recommendedTemplateId);
    }
  };

  const applyTemplate = (tpl: CertTemplate) => {
    setTemplateId(tpl.id);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = CERT_TEMPLATES[0];
    setAwardPresetId("cert-completion");
    setTemplateId(def.id);
    setOrientation("landscape");
    setSealStyle("gold-ribbon");
    setIssuerName("Acme Academy & Training Institute");
    setHeading(def.defaultHeading);
    setSubtitle("THIS CERTIFICATE IS PROUDLY PRESENTED TO");
    setRecipientName("Aarav Sharma");
    setCourseName(def.defaultCourse);
    setReasonText(def.defaultReason);
    setCompletionDate(new Date().toISOString().slice(0, 10));
    setDuration("120 Hours");
    setGradeScore("98% • Distinction");
    setCertId("CERT-2026-8492");
    setSig1Name("Dr. Elena Vance");
    setSig1Title("Program Director");
    setSig2Name("Marcus Sterling");
    setSig2Title("Chief Executive Officer");
    setShowSecondSig(true);
    setShowQr(true);
    setVerifyUrl("https://acmeacademy.org/verify/CERT-2026-8492");
    setLogoSrc(null);
    setSig1Src(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const generateNewCertId = () => {
    const yr = new Date().getFullYear();
    const num = Math.floor(1000 + Math.random() * 9000);
    const id = `CERT-${yr}-${num}`;
    setCertId(id);
    setVerifyUrl(`https://acmeacademy.org/verify/${id}`);
  };

  const handleImageUpload = (
    file: File | null,
    setter: (val: string | null) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawCertificate = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const isLand = orientation === "landscape";
      const W = isLand ? 1400 : 990;
      const H = isLand ? 990 : 1400;

      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = tpl.bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle watermark pattern
      ctx.save();
      ctx.globalAlpha = tpl.isDark ? 0.035 : 0.03;
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 72px Georgia, serif";
      ctx.textAlign = "center";
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.35);
      ctx.fillText(issuerName || "CERTIFIED", 0, 0);
      ctx.restore();

      // Layout Frames & Accents
      if (tpl.layout === "ornate-gold") {
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 6;
        ctx.strokeRect(28, 28, W - 56, H - 56);

        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(42, 42, W - 84, H - 84);

        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(50, 50, W - 100, H - 100);

        // Decorative corner squares
        const corners = [
          [42, 42],
          [W - 42, 42],
          [42, H - 42],
          [W - 42, H - 42],
        ];
        ctx.fillStyle = tpl.accent;
        for (const [cx, cy] of corners) {
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (tpl.layout === "royal-ribbon") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 38);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 38, W, 8);

        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, H - 30, W, 6);
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 24, W, 24);

        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(36, 72, W - 72, H - 128);
      } else if (tpl.layout === "modern-left") {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 56, H);

        ctx.fillStyle = tpl.accent;
        ctx.globalAlpha = 0.25;
        ctx.fillRect(56, 0, 12, H);
        ctx.globalAlpha = 1;

        ctx.strokeStyle = tpl.isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.08)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(96, 36, W - 132, H - 72);
      } else if (tpl.layout === "tech-gradient") {
        // Top-right geometric triangle
        const g1 = ctx.createLinearGradient(W - 320, 0, W, 320);
        g1.addColorStop(0, tpl.primary);
        g1.addColorStop(1, tpl.accent);
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.moveTo(W - 280, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, 280);
        ctx.closePath();
        ctx.fill();

        // Bottom-left geometric triangle
        ctx.fillStyle = tpl.accent;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(0, H - 200);
        ctx.lineTo(0, H);
        ctx.lineTo(200, H);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(34, 34, W - 68, H - 68);
      } else if (tpl.layout === "academic-crest") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(36, 36, W - 72, 110);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(36, 36, W - 72, H - 72);
        ctx.lineWidth = 1;
        ctx.strokeRect(46, 46, W - 92, H - 92);
      } else {
        // minimal-swiss
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(40, 40, W - 80, H - 80);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(52, 52, W - 104, H - 104);
      }

      // Load optional images + QR
      let logoImg: HTMLImageElement | null = null;
      if (logoSrc) {
        try {
          logoImg = await loadImage(logoSrc);
        } catch {
          logoImg = null;
        }
      }

      let sig1Img: HTMLImageElement | null = null;
      if (sig1Src) {
        try {
          sig1Img = await loadImage(sig1Src);
        } catch {
          sig1Img = null;
        }
      }

      let qrCanvas: HTMLCanvasElement | null = null;
      if (showQr && (verifyUrl.trim() || certId.trim())) {
        try {
          const QRCode = (await import("qrcode")).default;
          qrCanvas = document.createElement("canvas");
          await QRCode.toCanvas(qrCanvas, verifyUrl.trim() || certId.trim(), {
            width: 112,
            margin: 1,
            color: {
              dark: tpl.isDark ? "#ffffff" : "#0f172a",
              light: "#00000000",
            },
          });
        } catch {
          qrCanvas = null;
        }
      }

      const cx = tpl.layout === "modern-left" ? W / 2 + 28 : W / 2;
      const contentMaxW = isLand ? 1040 : 760;

      // Top Issuer Header
      let y = tpl.layout === "academic-crest" ? 90 : isLand ? 105 : 130;

      if (logoImg) {
        const maxLogoH = 58;
        const ratio = Math.min(maxLogoH / logoImg.height, 180 / logoImg.width);
        const lw = logoImg.width * ratio;
        const lh = logoImg.height * ratio;
        ctx.drawImage(logoImg, cx - lw / 2, y - 34, lw, lh);
        y += lh + 12;
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle =
        tpl.layout === "academic-crest" ? "#ffffff" : tpl.primary;
      ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
      ctx.fillText((issuerName || "ORGANIZATION NAME").toUpperCase(), cx, y, contentMaxW);

      y += tpl.layout === "academic-crest" ? 84 : isLand ? 68 : 88;

      // Certificate Heading
      ctx.fillStyle = tpl.layout === "ornate-gold" || tpl.layout === "academic-crest" ? tpl.primary : tpl.text;
      ctx.font = isLand
        ? "bold 52px Georgia, 'Times New Roman', serif"
        : "bold 46px Georgia, 'Times New Roman', serif";
      ctx.fillText(heading || "CERTIFICATE OF COMPLETION", cx, y, contentMaxW);

      // Decorative rule under heading
      y += 38;
      ctx.fillStyle = tpl.accent;
      ctx.fillRect(cx - 110, y, 220, 3);

      // Subtitle
      y += 40;
      ctx.fillStyle = tpl.muted;
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.fillText((subtitle || "THIS CERTIFICATE IS PROUDLY PRESENTED TO").toUpperCase(), cx, y, contentMaxW);

      // Recipient Name
      y += isLand ? 78 : 96;
      ctx.fillStyle = tpl.text;
      ctx.font = isLand
        ? "italic bold 66px Georgia, 'Times New Roman', serif"
        : "italic bold 58px Georgia, 'Times New Roman', serif";
      ctx.fillText(recipientName || "Recipient Name", cx, y, contentMaxW);

      // Underline under recipient name
      const nameW = Math.min(ctx.measureText(recipientName || "Recipient Name").width + 80, contentMaxW * 0.78);
      y += 44;
      ctx.strokeStyle = tpl.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - nameW / 2, y);
      ctx.lineTo(cx + nameW / 2, y);
      ctx.stroke();

      // Course / Project Title
      y += isLand ? 50 : 62;
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
      ctx.fillText(courseName || "Course / Program Name", cx, y, contentMaxW);

      // Reason / Citation paragraph
      y += 44;
      ctx.fillStyle = tpl.muted;
      ctx.font = "400 19px system-ui, -apple-system, sans-serif";
      const reasonLines = wrapText(ctx, reasonText || "", contentMaxW * 0.85);
      for (const line of reasonLines.slice(0, 3)) {
        ctx.fillText(line, cx, y);
        y += 28;
      }

      // Metadata Pill Row (Date, Duration, Grade, Cert ID)
      const metaItems: string[] = [];
      if (completionDate.trim()) metaItems.push(`Date: ${completionDate.trim()}`);
      if (duration.trim()) metaItems.push(`Duration: ${duration.trim()}`);
      if (gradeScore.trim()) metaItems.push(`Grade: ${gradeScore.trim()}`);
      if (certId.trim()) metaItems.push(`ID: ${certId.trim()}`);

      if (metaItems.length > 0) {
        const metaY = isLand ? H - 245 : H - 300;
        const metaStr = metaItems.join("   •   ");
        ctx.font = "600 15px system-ui, sans-serif";
        const pillW = Math.min(ctx.measureText(metaStr).width + 54, contentMaxW);
        ctx.fillStyle = tpl.isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.05)";
        ctx.beginPath();
        ctx.roundRect(cx - pillW / 2, metaY - 20, pillW, 40, 20);
        ctx.fill();
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = tpl.text;
        ctx.fillText(metaStr, cx, metaY + 1, pillW - 24);
      }

      // Footer: Signatures + Seal + QR
      const footerY = isLand ? H - 125 : H - 155;
      const sigWidth = 230;
      const leftSigX = showSecondSig ? cx - (isLand ? 310 : 215) : cx - (isLand ? 240 : 160);
      const rightSigX = cx + (isLand ? 310 : 215);

      // Signatory 1
      if (sig1Img) {
        const maxSigH = 44;
        const sr = Math.min(maxSigH / sig1Img.height, 140 / sig1Img.width);
        const sw = sig1Img.width * sr;
        const sh = sig1Img.height * sr;
        ctx.drawImage(sig1Img, leftSigX - sw / 2, footerY - sh - 8, sw, sh);
      }
      ctx.strokeStyle = tpl.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leftSigX - sigWidth / 2, footerY);
      ctx.lineTo(leftSigX + sigWidth / 2, footerY);
      ctx.stroke();

      ctx.fillStyle = tpl.text;
      ctx.font = "bold 17px system-ui, sans-serif";
      ctx.fillText(sig1Name || "Authorized Signatory", leftSigX, footerY + 22, sigWidth);
      ctx.fillStyle = tpl.muted;
      ctx.font = "500 13px system-ui, sans-serif";
      ctx.fillText(sig1Title || "Director", leftSigX, footerY + 42, sigWidth);

      // Signatory 2 (optional)
      if (showSecondSig) {
        ctx.strokeStyle = tpl.muted;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rightSigX - sigWidth / 2, footerY);
        ctx.lineTo(rightSigX + sigWidth / 2, footerY);
        ctx.stroke();

        ctx.fillStyle = tpl.text;
        ctx.font = "bold 17px system-ui, sans-serif";
        ctx.fillText(sig2Name || "Co-Signatory", rightSigX, footerY + 22, sigWidth);
        ctx.fillStyle = tpl.muted;
        ctx.font = "500 13px system-ui, sans-serif";
        ctx.fillText(sig2Title || "Chief Executive Officer", rightSigX, footerY + 42, sigWidth);
      }

      // Center Seal
      if (sealStyle !== "none") {
        const sx = cx;
        const sy = footerY + 6;
        if (sealStyle === "gold-ribbon") {
          // Ribbons
          ctx.fillStyle = tpl.primary;
          ctx.beginPath();
          ctx.moveTo(sx - 18, sy + 20);
          ctx.lineTo(sx - 32, sy + 68);
          ctx.lineTo(sx - 14, sy + 56);
          ctx.lineTo(sx - 2, sy + 68);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(sx + 18, sy + 20);
          ctx.lineTo(sx + 2, sy + 68);
          ctx.lineTo(sx + 14, sy + 56);
          ctx.lineTo(sx + 32, sy + 68);
          ctx.closePath();
          ctx.fill();

          // Outer scalloped/gold circle
          const sg = ctx.createRadialGradient(sx - 10, sy - 10, 6, sx, sy, 46);
          sg.addColorStop(0, "#fde68a");
          sg.addColorStop(0.55, "#d4af37");
          sg.addColorStop(1, "#92400e");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, 44, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#fef3c7";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 36, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = "#451a03";
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.fillText("OFFICIAL", sx, sy - 10);
          ctx.font = "bold 14px Georgia, serif";
          ctx.fillText("CERTIFIED", sx, sy + 7);
        } else if (sealStyle === "verified-stamp") {
          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(sx, sy, 40, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sx, sy, 32, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = tpl.primary;
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.fillText("VERIFIED", sx, sy - 6);
          ctx.font = "bold 10px system-ui, sans-serif";
          ctx.fillText("AWARD", sx, sy + 10);
        } else {
          // minimal-crest
          ctx.strokeStyle = tpl.primary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = tpl.accent;
          ctx.font = "bold 26px Georgia, serif";
          ctx.fillText("★", sx, sy + 2);
        }
      }

      // Verification QR Code
      if (qrCanvas) {
        const qx = W - 144;
        const qy = isLand ? 68 : 88;
        ctx.drawImage(qrCanvas, qx, qy, 82, 82);
        ctx.fillStyle = tpl.muted;
        ctx.font = "600 9px system-ui, sans-serif";
        ctx.fillText("VERIFY", qx + 41, qy + 92);
      }

      ctx.restore();
    },
    [
      activeTemplate,
      orientation,
      sealStyle,
      issuerName,
      heading,
      subtitle,
      recipientName,
      courseName,
      reasonText,
      completionDate,
      duration,
      gradeScore,
      certId,
      sig1Name,
      sig1Title,
      sig2Name,
      sig2Title,
      showSecondSig,
      showQr,
      verifyUrl,
      logoSrc,
      sig1Src,
    ]
  );

  // Live Canvas Redraw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) await drawCertificate(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawCertificate]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawCertificate(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `certificate-${certId || "completion"}-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        mime,
        0.96
      );
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export image");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      await drawCertificate(off, quality);
      const imgData = off.toDataURL("image/png");
      const isLand = orientation === "landscape";
      const doc = new jsPDF({
        orientation: isLand ? "landscape" : "portrait",
        unit: "mm",
        format: "a4",
      });
      const pdfW = isLand ? 297 : 210;
      const pdfH = isLand ? 210 : 297;
      doc.addImage(imgData, "PNG", 0, 0, pdfW, pdfH, undefined, "FAST");
      doc.save(`certificate-${certId || "completion"}-${quality}x.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Classic & Academic",
    "Corporate & Executive",
    "Modern & Tech",
    "Training & Workshop",
    "Luxury & Gold",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return CERT_TEMPLATES.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.defaultCourse.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [modalCategory, modalSearch]);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.bg }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">
              Active Certificate Template ·{" "}
              <span className="text-success font-semibold">
                {savedAt ? "Auto-saved locally ✓" : "Auto-save ready"}
              </span>
            </div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name}{" "}
              <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            Reset Draft
          </button>
          <button
            type="button"
            onClick={() => setShowTemplateModal(true)}
            className="btn-primary px-4 py-2 text-xs shrink-0 cursor-pointer"
          >
            Choose Template ({CERT_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Certificates & Awards 30-Type Selector */}
          <div className="p-4 rounded-xl bg-bg-surface border border-accent/30 tool-card-glow-1 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="award-preset-select" className="text-sm font-bold text-text-primary">
                🏆 Certificates &amp; Awards (30 Types)
              </label>
              <span className="px-2 py-0.5 rounded-full bg-accent-subtle text-[10.5px] font-semibold text-accent-ink">
                {activeAward.group}
              </span>
            </div>
            <GlassSelect
              id="award-preset-select"
              value={awardPresetId}
              onChange={handleSelectAwardPreset}
              searchPlaceholder="Search 30 certificates & awards…"
              options={AWARD_PRESETS.map((a) => ({
                id: a.id,
                label: a.label,
                group: a.group,
                description: a.defaultCourse,
              }))}
            />
            <p className="text-[11.5px] text-text-secondary leading-snug">
              Selecting any certificate or award automatically sets its heading, citation, and a matching design template — or pick any of the {CERT_TEMPLATES.length} templates above.
            </p>
          </div>

          {/* Quick Style & Orientation */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Layout & Seal Style</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Orientation</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["landscape", "portrait"] as CertOrientation[]).map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setOrientation(o)}
                      className={`py-2 px-2.5 rounded-lg text-xs font-semibold border capitalize cursor-pointer transition-colors ${
                        orientation === o
                          ? "bg-[#087CF5] text-white border-[#087CF5]"
                          : "bg-bg-base text-text-secondary border-border-base hover:text-text-primary"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Award Seal</label>
                <select
                  value={sealStyle}
                  onChange={(e) => setSealStyle(e.target.value as SealStyle)}
                  className="w-full px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                >
                  <option value="gold-ribbon">Gold Ribbon Seal</option>
                  <option value="verified-stamp">Verified Stamp</option>
                  <option value="minimal-crest">Minimal Crest</option>
                  <option value="none">No Seal</option>
                </select>
              </div>
            </div>
          </div>

          {/* Organization & Header */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Organization & Title</h3>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Issued By (Organization / Academy)</label>
              <input
                type="text"
                value={issuerName}
                onChange={(e) => setIssuerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Certificate Heading</label>
                <input
                  type="text"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Presentation Subtitle</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Organization Logo (Optional)</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setLogoSrc)}
                  className="text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] hover:file:bg-[#087CF5]/20 cursor-pointer"
                />
                {logoSrc && (
                  <button
                    type="button"
                    onClick={() => setLogoSrc(null)}
                    className="text-xs text-danger font-semibold hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Recipient & Program */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Recipient & Program Details</h3>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Recipient Full Name</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm font-semibold text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Course / Project / Training Name</label>
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Citation / Description</label>
              <textarea
                rows={3}
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Completion Date</label>
                <input
                  type="date"
                  value={completionDate}
                  onChange={(e) => setCompletionDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Duration / Hours</label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g. 120 Hours"
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Grade / Score (Optional)</label>
                <input
                  type="text"
                  value={gradeScore}
                  onChange={(e) => setGradeScore(e.target.value)}
                  placeholder="e.g. 98% • Distinction"
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-text-secondary">Certificate ID</label>
                  <button
                    type="button"
                    onClick={generateNewCertId}
                    className="text-[11px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={certId}
                  onChange={(e) => setCertId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
          </div>

          {/* Signatures & Verification */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Signatures & Verification QR</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Signatory 1 Name</label>
                <input
                  type="text"
                  value={sig1Name}
                  onChange={(e) => setSig1Name(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Signatory 1 Title</label>
                <input
                  type="text"
                  value={sig1Title}
                  onChange={(e) => setSig1Title(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Signatory 1 Image (Optional)</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setSig1Src)}
                  className="text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] hover:file:bg-[#087CF5]/20 cursor-pointer"
                />
                {sig1Src && (
                  <button
                    type="button"
                    onClick={() => setSig1Src(null)}
                    className="text-xs text-danger font-semibold hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={showSecondSig}
                onChange={(e) => setShowSecondSig(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Second Signatory
            </label>

            {showSecondSig && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Signatory 2 Name</label>
                  <input
                    type="text"
                    value={sig2Name}
                    onChange={(e) => setSig2Name(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Signatory 2 Title</label>
                  <input
                    type="text"
                    value={sig2Title}
                    onChange={(e) => setSig2Title(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                  />
                </div>
              </div>
            )}

            <div className="pt-1 space-y-2">
              <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={showQr}
                  onChange={(e) => setShowQr(e.target.checked)}
                  className="rounded border-border-base accent-[#087CF5]"
                />
                Include Verification QR Code
              </label>
              {showQr && (
                <input
                  type="text"
                  value={verifyUrl}
                  onChange={(e) => setVerifyUrl(e.target.value)}
                  placeholder="https://example.com/verify/CERT-2026"
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              )}
            </div>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Certificate Preview ({orientation === "landscape" ? "A4 Landscape" : "A4 Portrait"})
              </span>
              <span className="text-xs text-text-tertiary">
                {orientation === "landscape" ? "297 × 210 mm" : "210 × 297 mm"}
              </span>
            </div>

            <div className="w-full bg-bg-base rounded-lg border border-border-base p-3 flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                className={`rounded shadow-md max-w-full h-auto ${
                  orientation === "portrait" ? "max-h-[540px] w-auto" : "w-full"
                }`}
              />
            </div>

            {/* Export Controls */}
            <div className="pt-2 border-t border-border-base flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <select
                  value={imageFormat}
                  onChange={(e) => setImageFormat(e.target.value as ExportImageFormat)}
                  className="px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary"
                >
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG</option>
                  <option value="webp">WebP</option>
                </select>
                <select
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value) as QualityScale)}
                  className="px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary"
                >
                  <option value={1}>1× Standard</option>
                  <option value={2}>2× Print HD</option>
                  <option value={3}>3× Ultra HD</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportImage}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Download {imageFormat.toUpperCase()}
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPdf}
                  className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  {exporting ? "Generating..." : "Download A4 PDF"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Template Picker Portal Modal */}
      {showTemplateModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-bg-surface border border-border-base shadow-2xl flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border-base flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-text-primary">
                    Choose Certificate Template ({CERT_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Select any template to apply its layout, colors, and default phrasing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTemplateModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:bg-bg-surface cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              <div className="p-3 border-b border-border-base flex flex-wrap items-center justify-between gap-3 bg-bg-base/50">
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setModalCategory(cat)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        modalCategory === cat
                          ? "bg-[#087CF5] text-white"
                          : "bg-bg-surface text-text-secondary border border-border-base hover:text-text-primary"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  placeholder="Search templates..."
                  className="px-3 py-1.5 rounded-lg bg-bg-surface border border-border-base text-xs text-text-primary w-full sm:w-52 focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>

              <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredModalTemplates.map((tpl) => {
                  const isActive = tpl.id === templateId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer hover:shadow-md ${
                        isActive
                          ? "border-[#087CF5] ring-2 ring-[#087CF5]/25 bg-[#087CF5]/5"
                          : "border-border-base bg-bg-base hover:border-[#087CF5]/50"
                      }`}
                    >
                      <CertMiniPreview tpl={tpl} />
                      <div className="mt-2.5">
                        <div className="text-xs font-bold text-text-primary truncate">{tpl.name}</div>
                        <div className="text-[11px] text-text-tertiary truncate">{tpl.category}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
