"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type LetterType = "experience" | "relieving" | "combined";
type LetterLayout = "top-band" | "left-bar" | "gold-frame" | "minimal-line" | "split-header" | "double-accent";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface ExperienceTemplate {
  id: string;
  name: string;
  category:
    | "Corporate & Exec"
    | "Tech & Engineering"
    | "Finance & HR"
    | "Sales & Marketing"
    | "Medical & Edu"
    | "Internship & Quick";
  primary: string;
  accent: string;
  layout: LetterLayout;
  defaultRole: string;
  defaultDept: string;
  conduct: string;
}

const EXPERIENCE_TEMPLATES: ExperienceTemplate[] = [
  // Corporate & Exec (10)
  { id: "corp-blue", name: "Corporate Blue Standard", category: "Corporate & Exec", primary: "#101A30", accent: "#087CF5", layout: "top-band", defaultRole: "Operations Executive", defaultDept: "Operations", conduct: "During their tenure with us, they demonstrated exceptional professionalism, reliability, and dedication. All company assets and handover responsibilities have been cleared." },
  { id: "exec-navy", name: "Executive Navy Leadership", category: "Corporate & Exec", primary: "#0f172a", accent: "#38bdf8", layout: "split-header", defaultRole: "Director of Operations", defaultDept: "Executive Leadership", conduct: "They led cross-functional initiatives with strategic vision and integrity, leaving a lasting positive impact on the organization." },
  { id: "classic-minimal", name: "Classic Minimal HR", category: "Corporate & Exec", primary: "#1e293b", accent: "#64748b", layout: "minimal-line", defaultRole: "Senior Associate", defaultDept: "Corporate Affairs", conduct: "Their conduct, work ethic, and interpersonal skills were exemplary throughout their employment." },
  { id: "gold-heritage", name: "Executive Gold Heritage", category: "Corporate & Exec", primary: "#78350f", accent: "#c59b27", layout: "gold-frame", defaultRole: "Vice President", defaultDept: "Strategy & Growth", conduct: "We commend their outstanding leadership, sound judgment, and commitment to organizational excellence." },
  { id: "boardroom-burgundy", name: "Boardroom Burgundy", category: "Corporate & Exec", primary: "#7f1d1d", accent: "#b45309", layout: "double-accent", defaultRole: "General Manager", defaultDept: "Management", conduct: "They consistently exceeded expectations and maintained the highest standards of corporate governance." },
  { id: "emerald-enterprise", name: "Emerald Enterprise", category: "Corporate & Exec", primary: "#064e3b", accent: "#10b981", layout: "top-band", defaultRole: "Program Manager", defaultDept: "Enterprise Delivery", conduct: "Their analytical rigor and collaborative approach earned the respect of peers and stakeholders alike." },
  { id: "cobalt-stripe", name: "Cobalt Left Stripe", category: "Corporate & Exec", primary: "#1d4ed8", accent: "#60a5fa", layout: "left-bar", defaultRole: "Regional Manager", defaultDept: "Business Operations", conduct: "They handled key client relationships and internal teams with remarkable poise and accountability." },
  { id: "steel-advisory", name: "Advisory Steel", category: "Corporate & Exec", primary: "#334155", accent: "#0284c7", layout: "double-accent", defaultRole: "Management Consultant", defaultDept: "Advisory", conduct: "Their problem-solving skills and client-first mindset contributed significantly to multiple engagements." },
  { id: "pearl-legal", name: "Legal & Compliance", category: "Corporate & Exec", primary: "#292524", accent: "#a88b4a", layout: "gold-frame", defaultRole: "Legal Counsel", defaultDept: "Legal & Compliance", conduct: "They upheld strict confidentiality, regulatory precision, and ethical standards during their service." },
  { id: "slate-modern", name: "Modern Slate Official", category: "Corporate & Exec", primary: "#090e1a", accent: "#20B7FF", layout: "split-header", defaultRole: "Department Head", defaultDept: "Administration", conduct: "All exit formalities and knowledge transfer were completed smoothly prior to their final working day." },

  // Tech & Engineering (9)
  { id: "tech-swe", name: "Software Engineer", category: "Tech & Engineering", primary: "#2563eb", accent: "#713BFA", layout: "left-bar", defaultRole: "Senior Software Engineer", defaultDept: "Engineering", conduct: "They architected scalable production systems, mentored junior engineers, and consistently delivered high-quality code on schedule." },
  { id: "tech-frontend", name: "Frontend / Full-Stack Dev", category: "Tech & Engineering", primary: "#0284c7", accent: "#20B7FF", layout: "top-band", defaultRole: "Full-Stack Developer", defaultDept: "Product Engineering", conduct: "They built responsive web applications, improved frontend performance, and collaborated seamlessly with design and backend teams." },
  { id: "tech-devops", name: "DevOps & Cloud Engineer", category: "Tech & Engineering", primary: "#0f172a", accent: "#10b981", layout: "split-header", defaultRole: "DevOps Engineer", defaultDept: "Cloud Infrastructure", conduct: "They maintained 99.9% infrastructure uptime, automated CI/CD pipelines, and strengthened cloud security posture." },
  { id: "tech-data", name: "Data Scientist / Analyst", category: "Tech & Engineering", primary: "#4f46e5", accent: "#06b6d4", layout: "double-accent", defaultRole: "Senior Data Analyst", defaultDept: "Data & Analytics", conduct: "They transformed complex datasets into executive insights and predictive models that drove measurable business decisions." },
  { id: "tech-uiux", name: "UI / UX Product Designer", category: "Tech & Engineering", primary: "#be185d", accent: "#713BFA", layout: "left-bar", defaultRole: "Senior Product Designer", defaultDept: "Design", conduct: "They crafted intuitive user experiences, maintained our design system, and elevated product usability across platforms." },
  { id: "tech-qa", name: "QA & Automation Engineer", category: "Tech & Engineering", primary: "#0d9488", accent: "#2dd4bf", layout: "minimal-line", defaultRole: "QA Automation Lead", defaultDept: "Quality Assurance", conduct: "They established robust automated test suites that significantly reduced regression defects across releases." },
  { id: "tech-pm", name: "Technical Product Manager", category: "Tech & Engineering", primary: "#1e3a8a", accent: "#087CF5", layout: "top-band", defaultRole: "Product Manager", defaultDept: "Product Management", conduct: "They owned the product roadmap from discovery to launch, aligning engineering, design, and business stakeholders." },
  { id: "tech-sec", name: "Cybersecurity Specialist", category: "Tech & Engineering", primary: "#18181b", accent: "#dc2626", layout: "double-accent", defaultRole: "Information Security Analyst", defaultDept: "Security", conduct: "They conducted security audits, vulnerability assessments, and incident response with utmost diligence." },
  { id: "tech-ai", name: "AI / ML Engineer", category: "Tech & Engineering", primary: "#312e81", accent: "#a855f7", layout: "left-bar", defaultRole: "Machine Learning Engineer", defaultDept: "AI Research", conduct: "They designed, trained, and deployed production ML models with strong scientific rigor and engineering discipline." },

  // Finance & HR (9)
  { id: "fin-accountant", name: "Chartered Accountant / CPA", category: "Finance & HR", primary: "#064e3b", accent: "#d4af37", layout: "gold-frame", defaultRole: "Senior Accountant", defaultDept: "Finance & Accounts", conduct: "They managed monthly closes, tax filings, and statutory audits with complete accuracy and timeliness." },
  { id: "fin-analyst", name: "Financial Analyst", category: "Finance & HR", primary: "#1e3a8a", accent: "#3b82f6", layout: "top-band", defaultRole: "Financial Analyst", defaultDept: "Corporate Finance", conduct: "They built financial forecasts, variance analyses, and board reporting decks with exceptional analytical precision." },
  { id: "hr-manager", name: "HR Manager / Generalist", category: "Finance & HR", primary: "#6d28d9", accent: "#a78bfa", layout: "left-bar", defaultRole: "Human Resources Manager", defaultDept: "People & Culture", conduct: "They led talent acquisition, employee engagement, and HR compliance with empathy and professionalism." },
  { id: "hr-recruiter", name: "Talent Acquisition Specialist", category: "Finance & HR", primary: "#0369a1", accent: "#38bdf8", layout: "minimal-line", defaultRole: "Technical Recruiter", defaultDept: "Talent Acquisition", conduct: "They successfully closed critical hires across departments while delivering a standout candidate experience." },
  { id: "ops-manager", name: "Operations Manager", category: "Finance & HR", primary: "#1e293b", accent: "#087CF5", layout: "split-header", defaultRole: "Operations Manager", defaultDept: "Operations", conduct: "They streamlined daily workflows, vendor coordination, and SLA compliance across teams." },
  { id: "ops-logistics", name: "Supply Chain & Logistics", category: "Finance & HR", primary: "#78350f", accent: "#d97706", layout: "double-accent", defaultRole: "Logistics Coordinator", defaultDept: "Supply Chain", conduct: "They managed inventory, freight scheduling, and warehouse dispatch with high efficiency and zero compliance issues." },
  { id: "ops-pmo", name: "Project Manager (PMO)", category: "Finance & HR", primary: "#0f766e", accent: "#14b8a6", layout: "top-band", defaultRole: "Project Manager", defaultDept: "PMO", conduct: "They delivered multi-million-dollar client projects on time and within budget while managing risks proactively." },
  { id: "fin-ba", name: "Business Analyst", category: "Finance & HR", primary: "#334155", accent: "#6366f1", layout: "minimal-line", defaultRole: "Business Analyst", defaultDept: "Business Intelligence", conduct: "They bridged business requirements and technical execution through clear documentation and stakeholder workshops." },
  { id: "ops-admin", name: "Executive Assistant / Admin", category: "Finance & HR", primary: "#4c0519", accent: "#e11d48", layout: "gold-frame", defaultRole: "Executive Assistant", defaultDept: "Administration", conduct: "They provided seamless executive support, scheduling, and office coordination with discretion and poise." },

  // Sales & Marketing (8)
  { id: "sales-exec", name: "Sales & Account Executive", category: "Sales & Marketing", primary: "#087CF5", accent: "#101A30", layout: "split-header", defaultRole: "Account Executive", defaultDept: "Enterprise Sales", conduct: "They consistently achieved revenue targets, built strong client pipelines, and represented our brand with integrity." },
  { id: "mkt-digital", name: "Digital Marketing Lead", category: "Sales & Marketing", primary: "#e11d48", accent: "#fb7185", layout: "left-bar", defaultRole: "Digital Marketing Manager", defaultDept: "Growth Marketing", conduct: "They scaled paid acquisition, SEO, and lifecycle campaigns, delivering strong ROI and brand growth." },
  { id: "mkt-content", name: "Content & SEO Strategist", category: "Sales & Marketing", primary: "#ea580c", accent: "#f59e0b", layout: "minimal-line", defaultRole: "Content Strategist", defaultDept: "Marketing", conduct: "They produced high-converting editorial content and grew organic search visibility across core product lines." },
  { id: "sales-cs", name: "Customer Success Manager", category: "Sales & Marketing", primary: "#059669", accent: "#34d399", layout: "top-band", defaultRole: "Customer Success Manager", defaultDept: "Client Success", conduct: "They maintained high account retention, led onboarding, and turned customers into long-term advocates." },
  { id: "sales-support", name: "Customer Support Specialist", category: "Sales & Marketing", primary: "#0284c7", accent: "#38bdf8", layout: "minimal-line", defaultRole: "Senior Support Specialist", defaultDept: "Customer Care", conduct: "They resolved customer inquiries promptly and maintained top-tier CSAT scores throughout their tenure." },
  { id: "mkt-pr", name: "PR & Brand Communications", category: "Sales & Marketing", primary: "#701a75", accent: "#d946ef", layout: "double-accent", defaultRole: "Communications Specialist", defaultDept: "Public Relations", conduct: "They managed media relations, press releases, and executive communications with polish and creativity." },
  { id: "sales-ecom", name: "E-Commerce Store Manager", category: "Sales & Marketing", primary: "#15803d", accent: "#84cc16", layout: "left-bar", defaultRole: "E-Commerce Manager", defaultDept: "Retail & Digital", conduct: "They oversaw catalog merchandising, conversion optimization, and seasonal promotions effectively." },
  { id: "mkt-bdm", name: "Business Development Manager", category: "Sales & Marketing", primary: "#1e3a8a", accent: "#c59b27", layout: "gold-frame", defaultRole: "Business Development Manager", defaultDept: "Partnerships", conduct: "They forged strategic partnerships and expanded our market footprint across key territories." },

  // Medical & Edu (8)
  { id: "med-nurse", name: "Registered Nurse / Healthcare", category: "Medical & Edu", primary: "#0d9488", accent: "#2dd4bf", layout: "top-band", defaultRole: "Registered Nurse", defaultDept: "Clinical Care", conduct: "They provided compassionate patient care, maintained strict clinical protocols, and supported medical teams tirelessly." },
  { id: "med-doctor", name: "Physician / Medical Officer", category: "Medical & Edu", primary: "#0369a1", accent: "#0f766e", layout: "double-accent", defaultRole: "Medical Officer", defaultDept: "Medical Services", conduct: "They upheld the highest standards of medical ethics, patient diagnosis, and clinical leadership." },
  { id: "med-pharma", name: "Pharmacist / Lab Specialist", category: "Medical & Edu", primary: "#166534", accent: "#22c55e", layout: "minimal-line", defaultRole: "Clinical Pharmacist", defaultDept: "Pharmacy", conduct: "They ensured accurate dispensing, regulatory compliance, and patient counseling throughout their service." },
  { id: "edu-teacher", name: "School Teacher / Lecturer", category: "Medical & Edu", primary: "#1e3a8a", accent: "#d97706", layout: "gold-frame", defaultRole: "Senior Lecturer", defaultDept: "Academics", conduct: "They inspired students through dedicated instruction, curriculum planning, and academic mentorship." },
  { id: "edu-research", name: "Academic / Research Fellow", category: "Medical & Edu", primary: "#312e81", accent: "#818cf8", layout: "left-bar", defaultRole: "Research Associate", defaultDept: "Research & Development", conduct: "They contributed rigorous research, published findings, and collaborated effectively with faculty." },
  { id: "eng-civil", name: "Civil / Site Engineer", category: "Medical & Edu", primary: "#ca8a04", accent: "#1c1917", layout: "split-header", defaultRole: "Site Engineer", defaultDept: "Civil Engineering", conduct: "They supervised construction quality, safety compliance, and project schedules on site with diligence." },
  { id: "eng-arch", name: "Architect & Interior Designer", category: "Medical & Edu", primary: "#27272a", accent: "#087CF5", layout: "minimal-line", defaultRole: "Project Architect", defaultDept: "Architecture", conduct: "They delivered thoughtful architectural plans, client presentations, and site coordination." },
  { id: "hosp-hotel", name: "Hospitality & Hotel Manager", category: "Medical & Edu", primary: "#78350f", accent: "#d4af37", layout: "gold-frame", defaultRole: "Front Office Manager", defaultDept: "Hospitality", conduct: "They delivered five-star guest experiences and led front-of-house teams with warmth and efficiency." },

  // Internship & Quick (8)
  { id: "intern-cert", name: "Internship Completion", category: "Internship & Quick", primary: "#087CF5", accent: "#713BFA", layout: "top-band", defaultRole: "Software Engineering Intern", defaultDept: "Engineering", conduct: "During their internship, they demonstrated strong curiosity, fast learning, and completed all assigned projects commendably." },
  { id: "contract-end", name: "Contractor / Consultant Exit", category: "Internship & Quick", primary: "#1e293b", accent: "#0ea5e9", layout: "minimal-line", defaultRole: "Independent Consultant", defaultDept: "Consulting", conduct: "They completed all contracted deliverables professionally and on schedule." },
  { id: "probation-exit", name: "Probation Period Relieving", category: "Internship & Quick", primary: "#475569", accent: "#94a3b8", layout: "minimal-line", defaultRole: "Associate", defaultDept: "Operations", conduct: "Their resignation during the probation period has been accepted and all clearance formalities are complete." },
  { id: "short-direct", name: "Short & Direct HR Notice", category: "Internship & Quick", primary: "#0f172a", accent: "#087CF5", layout: "top-band", defaultRole: "Team Member", defaultDept: "General", conduct: "We confirm their employment tenure and wish them every success in their future endeavors." },
  { id: "high-praise", name: "Outstanding Performance Praise", category: "Internship & Quick", primary: "#713BFA", accent: "#087CF5", layout: "left-bar", defaultRole: "Lead Specialist", defaultDept: "Core Team", conduct: "They were an invaluable asset to our organization, consistently going above and beyond to lift team performance." },
  { id: "remote-emp", name: "Remote Employee Certificate", category: "Internship & Quick", primary: "#0284c7", accent: "#10b981", layout: "split-header", defaultRole: "Remote Specialist", defaultDept: "Distributed Team", conduct: "Working remotely, they proved to be highly self-motivated, communicative, and dependable across time zones." },
  { id: "startup-team", name: "Startup Early Member", category: "Internship & Quick", primary: "#ea580c", accent: "#18181b", layout: "left-bar", defaultRole: "Founding Team Engineer", defaultDept: "Product", conduct: "They wore multiple hats in a fast-paced startup environment and helped shape our core product." },
  { id: "retail-staff", name: "Retail & Store Associate", category: "Internship & Quick", primary: "#15803d", accent: "#4ade80", layout: "top-band", defaultRole: "Store Supervisor", defaultDept: "Retail Operations", conduct: "They handled store operations, inventory, and customer service with honesty and enthusiasm." },
];

const DRAFT_KEY = "fileswow-experience-letter-draft-v1";

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const paras = text.split("\n");
  const out: string[] = [];
  for (const p of paras) {
    if (!p.trim()) {
      out.push("");
      continue;
    }
    const words = p.split(/\s+/);
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        out.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function LetterMiniPreview({ tpl }: { tpl: ExperienceTemplate }) {
  return (
    <div className="relative w-[108px] h-[152px] mx-auto rounded-md border border-black/15 bg-white shadow-xs overflow-hidden p-2.5 flex flex-col justify-between select-none">
      {tpl.layout === "top-band" && (
        <div className="absolute top-0 inset-x-0 h-2.5" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "split-header" && (
        <div className="absolute top-0 inset-x-0 h-7" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "left-bar" && (
        <div className="absolute inset-y-0 left-0 w-2" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "gold-frame" && (
        <div className="absolute inset-1.5 border-2 pointer-events-none" style={{ borderColor: tpl.accent }} />
      )}
      {tpl.layout === "double-accent" && (
        <>
          <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: tpl.primary }} />
          <div className="absolute top-2 inset-x-0 h-0.5" style={{ backgroundColor: tpl.accent }} />
        </>
      )}

      <div className={`relative z-10 pt-2 space-y-1 ${tpl.layout === "left-bar" ? "pl-1.5" : ""}`}>
        <div
          className="h-1.5 w-14 rounded-full"
          style={{ backgroundColor: tpl.layout === "split-header" ? "#ffffff" : tpl.primary }}
        />
        <div className="h-1 w-9 rounded-full opacity-60" style={{ backgroundColor: tpl.accent }} />
      </div>

      <div className={`relative z-10 space-y-1.5 ${tpl.layout === "left-bar" ? "pl-1.5" : ""}`}>
        <div className="h-1.5 w-12 mx-auto rounded-full" style={{ backgroundColor: tpl.primary }} />
        <div className="h-1 w-full rounded-full bg-slate-200" />
        <div className="h-1 w-5/6 rounded-full bg-slate-200" />
        <div className="h-1 w-full rounded-full bg-slate-200" />
        <div className="h-1 w-3/4 rounded-full bg-slate-200" />
      </div>

      <div className={`relative z-10 pt-1 ${tpl.layout === "left-bar" ? "pl-1.5" : ""}`}>
        <div className="h-1 w-10 rounded-full opacity-70" style={{ backgroundColor: tpl.primary }} />
      </div>
    </div>
  );
}

export default function ExperienceLetterTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(EXPERIENCE_TEMPLATES[0].id);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [letterType, setLetterType] = useState<LetterType>("combined");
  const [quality, setQuality] = useState<QualityScale>(2);
  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");

  const [companyName, setCompanyName] = useState("Acme Technologies Pvt. Ltd.");
  const [companyAddress, setCompanyAddress] = useState("Suite 400, Enterprise Tower, Business District");
  const [refNumber, setRefNumber] = useState("HR/EXP/2026/084");
  const [issueDate, setIssueDate] = useState("December 4, 2026");

  const [employeeName, setEmployeeName] = useState("Alex Morgan");
  const [employeeId, setEmployeeId] = useState("EMP-1042");
  const [designation, setDesignation] = useState(EXPERIENCE_TEMPLATES[0].defaultRole);
  const [department, setDepartment] = useState(EXPERIENCE_TEMPLATES[0].defaultDept);
  const [joiningDate, setJoiningDate] = useState("March 1, 2023");
  const [lastWorkingDate, setLastWorkingDate] = useState("November 30, 2026");
  const [conductNote, setConductNote] = useState(EXPERIENCE_TEMPLATES[0].conduct);
  const [signatoryName, setSignatoryName] = useState("Priya Sharma");
  const [signatoryTitle, setSignatoryTitle] = useState("Head of Human Resources");
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTemplate = useMemo(
    () => EXPERIENCE_TEMPLATES.find((t) => t.id === templateId) || EXPERIENCE_TEMPLATES[0],
    [templateId]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(EXPERIENCE_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXPERIENCE_TEMPLATES.filter((t) => {
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, search]);

  // Load saved draft from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.templateId) setTemplateId(d.templateId);
        if (d.letterType) setLetterType(d.letterType);
        if (typeof d.companyName === "string") setCompanyName(d.companyName);
        if (typeof d.companyAddress === "string") setCompanyAddress(d.companyAddress);
        if (typeof d.refNumber === "string") setRefNumber(d.refNumber);
        if (typeof d.issueDate === "string") setIssueDate(d.issueDate);
        if (typeof d.employeeName === "string") setEmployeeName(d.employeeName);
        if (typeof d.employeeId === "string") setEmployeeId(d.employeeId);
        if (typeof d.designation === "string") setDesignation(d.designation);
        if (typeof d.department === "string") setDepartment(d.department);
        if (typeof d.joiningDate === "string") setJoiningDate(d.joiningDate);
        if (typeof d.lastWorkingDate === "string") setLastWorkingDate(d.lastWorkingDate);
        if (typeof d.conductNote === "string") setConductNote(d.conductNote);
        if (typeof d.signatoryName === "string") setSignatoryName(d.signatoryName);
        if (typeof d.signatoryTitle === "string") setSignatoryTitle(d.signatoryTitle);
        if (d.logoSrc !== undefined) setLogoSrc(d.logoSrc);
        if (typeof d.savedAt === "number") setSavedAt(d.savedAt);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      try {
        const now = Date.now();
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            templateId,
            letterType,
            companyName,
            companyAddress,
            refNumber,
            issueDate,
            employeeName,
            employeeId,
            designation,
            department,
            joiningDate,
            lastWorkingDate,
            conductNote,
            signatoryName,
            signatoryTitle,
            logoSrc,
            savedAt: now,
          })
        );
        setSavedAt(now);
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [
    hydrated,
    templateId,
    letterType,
    companyName,
    companyAddress,
    refNumber,
    issueDate,
    employeeName,
    employeeId,
    designation,
    department,
    joiningDate,
    lastWorkingDate,
    conductNote,
    signatoryName,
    signatoryTitle,
    logoSrc,
  ]);

  useEffect(() => {
    if (!logoSrc) {
      setLogoImg(null);
      return;
    }
    loadImage(logoSrc).then(setLogoImg).catch(() => setLogoImg(null));
  }, [logoSrc]);

  const handleReset = () => {
    setTemplateId(EXPERIENCE_TEMPLATES[0].id);
    setLetterType("combined");
    setCompanyName("Acme Technologies Pvt. Ltd.");
    setCompanyAddress("Suite 400, Enterprise Tower, Business District");
    setRefNumber("HR/EXP/2026/084");
    setIssueDate("December 4, 2026");
    setEmployeeName("Alex Morgan");
    setEmployeeId("EMP-1042");
    setDesignation(EXPERIENCE_TEMPLATES[0].defaultRole);
    setDepartment(EXPERIENCE_TEMPLATES[0].defaultDept);
    setJoiningDate("March 1, 2023");
    setLastWorkingDate("November 30, 2026");
    setConductNote(EXPERIENCE_TEMPLATES[0].conduct);
    setSignatoryName("Priya Sharma");
    setSignatoryTitle("Head of Human Resources");
    setLogoSrc(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const buildBodyText = useCallback(() => {
    if (letterType === "experience") {
      return `TO WHOM IT MAY CONCERN\n\nThis is to certify that ${employeeName} (Employee ID: ${employeeId}) was employed with ${companyName} as ${designation} in the ${department} department from ${joiningDate} to ${lastWorkingDate}.\n\n${conductNote}\n\nWe wish them continued success in all future endeavors.`;
    }
    if (letterType === "relieving") {
      return `Dear ${employeeName},\n\nWith reference to your resignation, we hereby accept your resignation and relieve you from your duties as ${designation} (Employee ID: ${employeeId}) in the ${department} department, effective close of business on ${lastWorkingDate}.\n\n${conductNote}\n\nYour full and final settlement has been processed as per company policy. We wish you every success ahead.`;
    }
    return `TO WHOM IT MAY CONCERN\n\nThis is to certify that ${employeeName} (Employee ID: ${employeeId}) worked with ${companyName} as ${designation} in the ${department} department from ${joiningDate} to ${lastWorkingDate}.\n\nFollowing their resignation, they are formally relieved from all duties and responsibilities effective ${lastWorkingDate}. ${conductNote}\n\nWe appreciate their valuable contributions and wish them every success in their future career.`;
  }, [letterType, employeeName, employeeId, companyName, designation, department, joiningDate, lastWorkingDate, conductNote]);

  const drawDocument = useCallback(
    (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const W = 794;
      const H = 1123;
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      const leftX = tpl.layout === "left-bar" ? 68 : 60;
      const rightX = W - 60;
      let headerY = tpl.layout === "gold-frame" ? 56 : 44;
      let onDarkHeader = false;

      if (tpl.layout === "top-band") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 16);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 16, W, 5);
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 14, W, 14);
      } else if (tpl.layout === "split-header") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 126);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 126, W, 5);
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 14, W, 14);
        headerY = 32;
        onDarkHeader = true;
      } else if (tpl.layout === "left-bar") {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 18, H);
      } else if (tpl.layout === "gold-frame") {
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 24, W - 48, H - 48);
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 1;
        ctx.strokeRect(32, 32, W - 64, H - 64);
      } else if (tpl.layout === "double-accent") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 10);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 14, W, 4);
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 10, W, 10);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(leftX, 36, rightX - leftX, 3);
        headerY = 52;
      }

      // Optional Logo
      let textX = leftX;
      if (logoImg) {
        ctx.drawImage(logoImg, leftX, headerY, 56, 56);
        textX = leftX + 70;
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = onDarkHeader ? "#ffffff" : tpl.primary;
      ctx.font = "bold 23px system-ui, sans-serif";
      ctx.fillText(companyName, textX, headerY + 4, rightX - textX);

      ctx.fillStyle = onDarkHeader ? "rgba(255,255,255,0.8)" : "#475569";
      ctx.font = "500 12.5px system-ui, sans-serif";
      ctx.fillText(companyAddress, textX, headerY + 34, rightX - textX);

      if (!onDarkHeader) {
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(leftX, headerY + 72);
        ctx.lineTo(rightX, headerY + 72);
        ctx.stroke();
      }

      const metaY = onDarkHeader ? 150 : headerY + 92;
      ctx.fillStyle = "#334155";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText(`Ref: ${refNumber}`, leftX, metaY);
      ctx.textAlign = "right";
      ctx.fillText(`Date: ${issueDate}`, rightX, metaY);

      const heading =
        letterType === "experience"
          ? "EXPERIENCE CERTIFICATE"
          : letterType === "relieving"
            ? "RELIEVING LETTER"
            : "EXPERIENCE & RELIEVING LETTER";

      const titleY = metaY + 54;
      ctx.textAlign = "center";
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 20px Georgia, serif";
      ctx.fillText(heading, W / 2, titleY);

      ctx.strokeStyle = tpl.accent;
      ctx.lineWidth = 1.5;
      const titleW = ctx.measureText(heading).width;
      ctx.beginPath();
      ctx.moveTo(W / 2 - titleW / 2, titleY + 28);
      ctx.lineTo(W / 2 + titleW / 2, titleY + 28);
      ctx.stroke();

      // Body
      ctx.textAlign = "left";
      ctx.fillStyle = "#1e293b";
      ctx.font = "400 15px Georgia, serif";
      let ly = titleY + 64;
      for (const line of wrapText(ctx, buildBodyText(), rightX - leftX)) {
        if (ly > H - 220) break;
        ctx.fillText(line, leftX, ly);
        ly += line === "" ? 15 : 25;
      }

      // Signature block
      const sigY = Math.max(ly + 50, 770);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 14px system-ui, sans-serif";
      ctx.fillText(`For ${companyName}`, leftX, sigY);

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftX, sigY + 66);
      ctx.lineTo(leftX + 200, sigY + 66);
      ctx.stroke();

      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 14.5px system-ui, sans-serif";
      ctx.fillText(signatoryName, leftX, sigY + 74);

      ctx.fillStyle = "#475569";
      ctx.font = "500 12.5px system-ui, sans-serif";
      ctx.fillText(signatoryTitle, leftX, sigY + 94);

      ctx.restore();
    },
    [activeTemplate, logoImg, companyName, companyAddress, refNumber, issueDate, letterType, buildBodyText, signatoryName, signatoryTitle]
  );

  useEffect(() => {
    if (canvasRef.current) drawDocument(canvasRef.current, 1);
  }, [drawDocument]);

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      drawDocument(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`${letterType}-letter-${employeeName.toLowerCase().replace(/\s+/g, "-")}-${quality}x.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportImage = () => {
    const off = document.createElement("canvas");
    drawDocument(off, quality);
    const mime =
      imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
    off.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${letterType}-letter-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      mime,
      0.96
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Template Picker + Auto-Save + Reset */}
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">
              Active Template ·{" "}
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
            className="px-3 py-2 rounded-lg border border-border-base text-xs font-semibold text-text-secondary hover:text-danger cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary px-4 py-2 text-xs shrink-0"
          >
            Choose Template ({EXPERIENCE_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Letter Type Pills */}
      <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-bg-warm border border-border-base">
        {(
          [
            ["combined", "Combined Experience & Relieving"],
            ["experience", "Experience Certificate Only"],
            ["relieving", "Relieving Letter Only"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setLetterType(id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border-2 transition-colors cursor-pointer ${
              letterType === id
                ? "bg-accent text-text-on-accent border-accent"
                : "bg-bg-surface text-text-secondary border-border-base hover:text-text-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Portal Modal for 52 Templates */}
      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setModalOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Choose Experience Letter Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Experience &amp; Relieving Templates ({EXPERIENCE_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Corporate, Tech, Finance &amp; HR, Sales, Healthcare, Education, and Internship templates.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-9 h-9 rounded-lg border border-border-strong bg-bg-surface hover:bg-bg-elevated flex items-center justify-center text-text-primary font-bold shrink-0 cursor-pointer"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <div className="px-4 sm:px-6 py-3 border-b border-border-base space-y-2.5 bg-bg-surface">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search templates (e.g. Software, HR, Nurse, Teacher, Executive, Intern)..."
                  className="input h-9 text-xs w-full"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                        catFilter === cat
                          ? "bg-text-primary text-bg-surface border-border-strong"
                          : "bg-bg-warm text-text-secondary border-border-base hover:text-text-primary"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {filteredTemplates.map((tpl) => {
                    const active = tpl.id === templateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateId(tpl.id);
                          setDesignation(tpl.defaultRole);
                          setDepartment(tpl.defaultDept);
                          setConductNote(tpl.conduct);
                          setModalOpen(false);
                        }}
                        className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          active
                            ? "border-accent bg-accent/[0.06] shadow-sm"
                            : "border-border-base bg-bg-warm/50 hover:border-border-strong hover:bg-bg-warm"
                        }`}
                      >
                        <LetterMiniPreview tpl={tpl} />
                        <span className="mt-2.5 text-xs font-bold text-text-primary truncate w-full">
                          {tpl.name}
                        </span>
                        <span className="text-[10.5px] font-medium text-text-tertiary">
                          {tpl.category} {active ? "· Selected ✓" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3 lg:max-h-[760px] lg:overflow-y-auto lg:pr-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Employee &amp; Company Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Name</label>
              <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Reference No.</label>
              <input type="text" value={refNumber} onChange={(e) => setRefNumber(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Address</label>
              <input type="text" value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Logo (Optional)</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = () => { if (typeof r.result === "string") setLogoSrc(r.result); };
                    r.readAsDataURL(f);
                  }}
                  className="block w-full text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border-strong file:text-xs file:font-semibold file:bg-bg-elevated cursor-pointer"
                />
                {logoSrc && (
                  <button type="button" onClick={() => setLogoSrc(null)} className="text-xs font-semibold text-danger cursor-pointer">
                    Clear
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Employee Name</label>
              <input type="text" value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Employee ID</label>
              <input type="text" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Designation / Role</label>
              <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Department</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Joining Date</label>
              <input type="text" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Last Working Day</label>
              <input type="text" value={lastWorkingDate} onChange={(e) => setLastWorkingDate(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Issue Date</label>
              <input type="text" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Authorized Signatory</label>
              <input type="text" value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Signatory Title</label>
              <input type="text" value={signatoryTitle} onChange={(e) => setSignatoryTitle(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Conduct &amp; Clearance Remarks</label>
              <textarea
                rows={4}
                value={conductNote}
                onChange={(e) => setConductNote(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg-input p-2.5 text-xs leading-relaxed text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-2">
              Live Letter Preview (A4 × {quality}×)
            </span>
            <canvas ref={canvasRef} className="w-full max-w-[440px] h-auto rounded-md shadow-md border border-black/15" />
          </div>

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                aria-label="Export quality"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value) as QualityScale)}
                className="h-8 rounded-md border border-border-strong bg-bg-input px-2 text-xs font-semibold cursor-pointer"
              >
                <option value={1}>1× Standard</option>
                <option value={2}>2× High-Res (HD)</option>
                <option value={3}>3× Ultra (300+ DPI)</option>
              </select>
              <select
                aria-label="Image format"
                value={imageFormat}
                onChange={(e) => setImageFormat(e.target.value as ExportImageFormat)}
                className="h-8 rounded-md border border-border-strong bg-bg-input px-2 text-xs font-bold uppercase cursor-pointer"
              >
                <option value="png">PNG</option>
                <option value="jpeg">JPG</option>
                <option value="webp">WebP</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button type="button" disabled={exporting} onClick={() => void handleExportPdf()} className="btn-primary w-full py-2.5 text-xs">
                {exporting ? "Generating..." : `Download PDF (${quality}×)`}
              </button>
              <button type="button" disabled={exporting} onClick={handleExportImage} className="btn-secondary w-full py-2.5 text-xs">
                Download {imageFormat === "jpeg" ? "JPG" : imageFormat.toUpperCase()} ({quality}×)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
