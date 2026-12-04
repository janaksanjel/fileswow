"use client";

import { useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { emitAppleToast } from "@/components/apple-toast";

interface CoverLetterTemplate {
  id: string;
  title: string;
  category:
    | "ATS & Recruiter Top"
    | "Tech & Product"
    | "Entry & Career Change"
    | "Business & Marketing"
    | "Referral & Outreach";
  subject: string;
  body: string;
}

const COVER_LETTER_TEMPLATES: CoverLetterTemplate[] = [
  // ATS & Recruiter Top (4)
  {
    id: "ats-classic-proven",
    title: "Classic ATS Recruiter Favorite",
    category: "ATS & Recruiter Top",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am excited to apply for the {{Target Role}} position at {{Company}}. With a proven track record in {{Key Skills}}, I am eager to bring my expertise to help your team achieve its goals.

In my most recent role, I {{Key Achievement}}. This experience sharpened my ability to collaborate across teams, solve complex problems under tight timelines, and deliver measurable results.

I admire {{Company}}'s commitment to innovation and would welcome the chance to discuss how my background aligns with your needs. Thank you for your time and consideration.

Sincerely,
{{Your Name}}
{{Your Email}} | {{Your Phone}}`,
  },
  {
    id: "impact-metrics",
    title: "Results & Metrics-Focused",
    category: "ATS & Recruiter Top",
    subject: "{{Target Role}} Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

When looking for a {{Target Role}}, you need someone who delivers measurable impact from day one. Over my career specializing in {{Key Skills}}, I have consistently turned complex challenges into tangible business outcomes.

Most recently, I {{Key Achievement}}. Beyond the numbers, I pride myself on clear communication, ownership, and mentoring teammates to raise the bar across the organization.

I would love to bring this same results-oriented mindset to {{Company}}. Thank you for reviewing my application.

Best regards,
{{Your Name}}
{{Your Email}} | {{Your Phone}}`,
  },
  {
    id: "short-punchy",
    title: "Short & High-Impact (3-Paragraph)",
    category: "ATS & Recruiter Top",
    subject: "{{Target Role}} at {{Company}} — {{Your Name}}",
    body: `Hi {{Hiring Manager}},

I am applying for the {{Target Role}} role at {{Company}} because I specialize in {{Key Skills}} and love building high-impact solutions.

Highlights from my background:
• Achievement: {{Key Achievement}}
• Core Strengths: {{Key Skills}}
• Why {{Company}}: I have been following your recent growth and want to contribute directly to your next milestone.

I have attached my resume and would appreciate the opportunity to speak further.

Best,
{{Your Name}}`,
  },
  {
    id: "bullet-highlights",
    title: "Executive Summary + Bullet Points",
    category: "ATS & Recruiter Top",
    subject: "Application: {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

Please accept my application for the {{Target Role}} position at {{Company}}. My background combines deep hands-on execution in {{Key Skills}} with strategic problem-solving.

Why I am a strong fit for {{Company}}:
• Proven Impact: {{Key Achievement}}
• Technical & Domain Depth: Proficient in {{Key Skills}}
• Cross-Functional Leadership: Track record of aligning stakeholders and shipping on schedule.

I look forward to discussing how I can contribute to {{Company}}'s continued success.

Warm regards,
{{Your Name}}`,
  },

  // Tech & Product (6)
  {
    id: "software-engineer",
    title: "Software / Full-Stack Engineer",
    category: "Tech & Product",
    subject: "Software Engineer Application ({{Target Role}}) — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am excited to apply for the {{Target Role}} role at {{Company}}. As an engineer experienced in {{Key Skills}}, I enjoy architecting reliable, maintainable systems that scale cleanly.

Recently, I {{Key Achievement}}. Working closely with product and design partners, I focus on clean code, automated testing, and fast iteration without sacrificing stability.

I would be thrilled to bring my engineering craftsmanship to {{Company}}. My resume and portfolio links are attached.

Best regards,
{{Your Name}}`,
  },
  {
    id: "frontend-ui-engineer",
    title: "Frontend / UI Engineer",
    category: "Tech & Product",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

Great user experiences are built where engineering precision meets thoughtful design. I am applying for the {{Target Role}} position at {{Company}} with deep experience in {{Key Skills}}.

In my recent work, I {{Key Achievement}}. I care deeply about web performance, accessibility, and crafting responsive interfaces that users genuinely enjoy.

I would love to chat about how I can help elevate {{Company}}'s product experience.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "product-manager",
    title: "Product Manager",
    category: "Tech & Product",
    subject: "Product Manager Application: {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am writing to express my enthusiasm for the {{Target Role}} role at {{Company}}. With a background spanning user research, roadmap strategy, and {{Key Skills}}, I thrive at turning customer insights into shipped products.

Most notably, I {{Key Achievement}}. I partner closely with engineering, design, and go-to-market teams to prioritize ruthlessly and deliver measurable user value.

Thank you for considering my application — I look forward to speaking with you.

Best regards,
{{Your Name}}`,
  },
  {
    id: "data-analyst-scientist",
    title: "Data Analyst / Data Scientist",
    category: "Tech & Product",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am excited to apply for the {{Target Role}} opening at {{Company}}. My expertise in {{Key Skills}} enables me to turn raw datasets into clear, actionable decisions for leadership.

In my current role, I {{Key Achievement}}. I am passionate about data integrity, clear visualization, and partnering with business teams to uncover growth opportunities.

Thank you for your time and consideration.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "ui-ux-designer",
    title: "UI / UX & Product Designer",
    category: "Tech & Product",
    subject: "{{Target Role}} Portfolio & Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am thrilled to apply for the {{Target Role}} position at {{Company}}. As a designer skilled in {{Key Skills}}, I focus on simplifying complex workflows into intuitive, human-centered experiences.

In my recent project, I {{Key Achievement}}. I enjoy running user interviews, building scalable design systems, and collaborating tightly with developers from wireframe to launch.

I would love to walk you through my portfolio and discuss {{Company}}'s upcoming design goals.

Warm regards,
{{Your Name}}`,
  },
  {
    id: "devops-cloud",
    title: "DevOps / Cloud / SRE Engineer",
    category: "Tech & Product",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am applying for the {{Target Role}} position at {{Company}}. With hands-on experience in {{Key Skills}}, I specialize in building resilient cloud infrastructure, automating CI/CD pipelines, and improving system observability.

Recently, I {{Key Achievement}}. I take pride in proactive reliability engineering and empowering development teams to ship faster and safer.

Thank you for considering my application.

Best regards,
{{Your Name}}`,
  },

  // Entry & Career Change (4)
  {
    id: "recent-graduate",
    title: "Recent Graduate / Entry-Level",
    category: "Entry & Career Change",
    subject: "Entry-Level {{Target Role}} Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

As a recent graduate with a strong foundation in {{Key Skills}}, I am eager to launch my career with {{Company}} as a {{Target Role}}.

Through academic projects and internships, I {{Key Achievement}}. I am a fast learner, highly adaptable, and excited to contribute fresh energy while learning from an experienced team.

Thank you for considering my application — I would welcome an opportunity to interview.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "internship-application",
    title: "Internship Cover Letter",
    category: "Entry & Career Change",
    subject: "{{Target Role}} Internship Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am writing to apply for the {{Target Role}} internship at {{Company}}. I am passionate about {{Key Skills}} and admire how {{Company}} approaches real-world challenges in this space.

Recently, I {{Key Achievement}}, which strengthened my problem-solving and teamwork skills. I am eager to bring curiosity, reliability, and a strong work ethic to your team this term.

Thank you for your consideration!

Best regards,
{{Your Name}}`,
  },
  {
    id: "career-changer",
    title: "Career Changer (Transferable Skills)",
    category: "Entry & Career Change",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

While my earlier career focused on a complementary field, I have intentionally transitioned into {{Target Role}} by mastering {{Key Skills}}. I am excited to bring both fresh perspective and proven professional maturity to {{Company}}.

In my work, I {{Key Achievement}}. My background taught me how to communicate clearly, manage priorities, and adapt quickly — skills that translate directly to this role.

I would appreciate the chance to discuss how my unique background can add value to your team.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "returning-workforce",
    title: "Returning to Workforce",
    category: "Entry & Career Change",
    subject: "{{Target Role}} Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am excited to apply for the {{Target Role}} position at {{Company}} as I return to the workforce full-time. Before my career break, I built strong expertise in {{Key Skills}}, and I have stayed current with industry best practices.

Previously, I {{Key Achievement}}. I am energized, focused, and ready to make an immediate contribution to {{Company}}.

Thank you for your time and consideration.

Warm regards,
{{Your Name}}`,
  },

  // Business & Marketing (6)
  {
    id: "digital-marketing",
    title: "Digital Marketing / Growth",
    category: "Business & Marketing",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am excited to apply for the {{Target Role}} role at {{Company}}. With hands-on experience across {{Key Skills}}, I specialize in building campaigns that drive qualified traffic and measurable revenue growth.

In my previous role, I {{Key Achievement}}. I love combining creative storytelling with rigorous A/B testing and analytics to maximize ROI.

I would love to share a few growth ideas tailored to {{Company}} during an interview.

Best regards,
{{Your Name}}`,
  },
  {
    id: "sales-account-exec",
    title: "Sales / Account Executive",
    category: "Business & Marketing",
    subject: "{{Target Role}} Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am writing to apply for the {{Target Role}} position at {{Company}}. I thrive on building consultative client relationships, uncovering customer pain points, and consistently exceeding quota.

Most recently, I {{Key Achievement}}. With strengths in {{Key Skills}}, I am confident I can help expand {{Company}}'s revenue pipeline quickly.

Thank you for your time — I look forward to connecting.

Best regards,
{{Your Name}}`,
  },
  {
    id: "finance-accounting",
    title: "Finance / Accounting Analyst",
    category: "Business & Marketing",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

Please accept my application for the {{Target Role}} position at {{Company}}. With a solid background in {{Key Skills}}, I bring precision, analytical rigor, and clear financial reporting to every team I join.

In my current role, I {{Key Achievement}}. I take pride in maintaining audit-ready accuracy while translating financial data into strategic insights.

Thank you for considering my candidacy.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "project-manager",
    title: "Project / Operations Manager",
    category: "Business & Marketing",
    subject: "Application: {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am excited to apply for the {{Target Role}} role at {{Company}}. Experienced in {{Key Skills}}, I excel at keeping complex projects on budget, on schedule, and aligned across departments.

Recently, I {{Key Achievement}}. I believe great project management removes friction so teams can do their best work.

I would welcome the opportunity to discuss how I can support {{Company}}'s upcoming initiatives.

Best regards,
{{Your Name}}`,
  },
  {
    id: "hr-talent",
    title: "HR / Talent Acquisition",
    category: "Business & Marketing",
    subject: "{{Target Role}} Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am thrilled to apply for the {{Target Role}} position at {{Company}}. With experience in {{Key Skills}}, I am passionate about building inclusive, high-performing teams and delivering a standout candidate experience.

In my recent role, I {{Key Achievement}}. I would love to help {{Company}} attract and retain top talent as you continue to grow.

Warm regards,
{{Your Name}}`,
  },
  {
    id: "customer-success",
    title: "Customer Success / Support Lead",
    category: "Business & Marketing",
    subject: "Application for {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am applying for the {{Target Role}} opening at {{Company}}. I specialize in {{Key Skills}} and am passionate about turning new customers into long-term advocates.

Recently, I {{Key Achievement}}. By listening closely to customer feedback and partnering with product teams, I help reduce churn and drive expansion.

Thank you for your time and consideration.

Best regards,
{{Your Name}}`,
  },

  // Referral & Outreach (4)
  {
    id: "employee-referral",
    title: "Referred by Employee",
    category: "Referral & Outreach",
    subject: "{{Target Role}} Application (Referred) — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I was encouraged to apply for the {{Target Role}} position at {{Company}} after speaking with a member of your team about the exciting work you are doing.

With my background in {{Key Skills}}, I recently {{Key Achievement}}. I would be thrilled to bring this experience to {{Company}} and contribute to your team's momentum.

Thank you for considering my application.

Best regards,
{{Your Name}}`,
  },
  {
    id: "cold-outreach",
    title: "Cold Outreach / Speculative",
    category: "Referral & Outreach",
    subject: "Adding Value to {{Company}} as {{Target Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I have been following {{Company}}'s work closely and am reaching out to express my interest in contributing as a {{Target Role}}.

I specialize in {{Key Skills}}, and recently I {{Key Achievement}}. Even if an opening isn't currently listed, I would love to connect briefly and share how I could support your team's goals.

Thank you for your time!

Warm regards,
{{Your Name}}`,
  },
  {
    id: "remote-first",
    title: "Remote-First Role",
    category: "Referral & Outreach",
    subject: "Remote {{Target Role}} Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am excited to apply for the remote {{Target Role}} position at {{Company}}. Having worked in distributed teams, I excel at asynchronous communication, self-direction, and {{Key Skills}}.

Most recently, I {{Key Achievement}}. I thrive in high-trust remote environments where clarity, documentation, and consistent delivery matter most.

I look forward to speaking with you!

Best regards,
{{Your Name}}`,
  },
  {
    id: "relocation-cover",
    title: "Relocating to Company City",
    category: "Referral & Outreach",
    subject: "{{Target Role}} Application (Relocating) — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am writing to apply for the {{Target Role}} role at {{Company}}. I am currently in the process of relocating to your area and am eager to join a forward-thinking local team.

With expertise in {{Key Skills}}, I recently {{Key Achievement}}. I am available for interviews immediately and would be excited to contribute in person.

Sincerely,
{{Your Name}}`,
  },
];

export default function CoverLetterTool({ onProcessing, onError }: ToolUIProps) {
  const [selectedId, setSelectedId] = useState<string>(COVER_LETTER_TEMPLATES[0].id);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [yourName, setYourName] = useState("Alex Morgan");
  const [yourEmail, setYourEmail] = useState("alex.morgan@email.com");
  const [yourPhone, setYourPhone] = useState("+1 (555) 234-8910");
  const [company, setCompany] = useState("Acme Technologies");
  const [hiringManager, setHiringManager] = useState("Hiring Team");
  const [targetRole, setTargetRole] = useState("Senior Product Designer");
  const [keySkills, setKeySkills] = useState("UI/UX design, design systems, and user research");
  const [keyAchievement, setKeyAchievement] = useState(
    "redesigned the core onboarding flow, increasing user activation by 34%"
  );
  const [letterDate, setLetterDate] = useState("December 4, 2026");

  const [customSubject, setCustomSubject] = useState<string | null>(null);
  const [customBody, setCustomBody] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const activeTemplate = useMemo(
    () => COVER_LETTER_TEMPLATES.find((t) => t.id === selectedId) || COVER_LETTER_TEMPLATES[0],
    [selectedId]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(COVER_LETTER_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COVER_LETTER_TEMPLATES.filter((t) => {
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, search]);

  const fill = useCallback(
    (text: string) =>
      text
        .replace(/\{\{Your Name\}\}/g, yourName || "Your Name")
        .replace(/\{\{Your Email\}\}/g, yourEmail || "email@example.com")
        .replace(/\{\{Your Phone\}\}/g, yourPhone || "+1 555-0100")
        .replace(/\{\{Company\}\}/g, company || "Company")
        .replace(/\{\{Hiring Manager\}\}/g, hiringManager || "Hiring Manager")
        .replace(/\{\{Target Role\}\}/g, targetRole || "Target Role")
        .replace(/\{\{Key Skills\}\}/g, keySkills || "your key skills")
        .replace(/\{\{Key Achievement\}\}/g, keyAchievement || "achieved a key milestone"),
    [yourName, yourEmail, yourPhone, company, hiringManager, targetRole, keySkills, keyAchievement]
  );

  const subject = customSubject !== null ? customSubject : fill(activeTemplate.subject);
  const body = customBody !== null ? customBody : fill(activeTemplate.body);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      emitAppleToast("Copied to clipboard", "Cover letter copied");
    } catch {
      onError?.("Clipboard access denied.");
    }
  };

  const handleDownloadPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(yourName, 20, 22);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(90);
      doc.text(`${yourEmail}  |  ${yourPhone}  |  ${letterDate}`, 20, 29);

      doc.setDrawColor(8, 124, 245);
      doc.setLineWidth(0.6);
      doc.line(20, 34, 190, 34);

      doc.setTextColor(20);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`Re: ${subject}`, 20, 44, { maxWidth: 170 });

      doc.setFont("times", "normal");
      doc.setFontSize(11.5);
      const lines = doc.splitTextToSize(body, 170);
      doc.text(lines, 20, 56);
      doc.save(`cover-letter-${yourName.toLowerCase().replace(/\s+/g, "-")}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([`${yourName}\n${yourEmail} | ${yourPhone}\n${letterDate}\n\nSubject: ${subject}\n\n${body}`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cover-letter.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="p-3.5 rounded-xl bg-bg-warm border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-text-tertiary">
            Active Cover Letter · {activeTemplate.category}
          </div>
          <div className="text-sm sm:text-base font-bold text-text-primary truncate">
            {activeTemplate.title}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-primary px-4 py-2 text-xs shrink-0"
        >
          Choose Template ({COVER_LETTER_TEMPLATES.length} Designs)
        </button>
      </div>

      {/* Portal Modal */}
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
              aria-label="Choose Cover Letter Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Proven Cover Letter Templates ({COVER_LETTER_TEMPLATES.length} Ready-to-Use)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Recruiter-verified ATS, Tech, Entry-Level, Business, and Outreach cover letters.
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
                  placeholder="Search templates (e.g. ATS, Software Engineer, Graduate, Marketing, Referral)..."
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredTemplates.map((tpl) => {
                    const active = tpl.id === selectedId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(tpl.id);
                          setCustomSubject(null);
                          setCustomBody(null);
                          setModalOpen(false);
                        }}
                        className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-1 ${
                          active
                            ? "border-accent bg-accent/[0.06]"
                            : "border-border-base bg-bg-warm/40 hover:border-border-strong hover:bg-bg-warm"
                        }`}
                      >
                        <span className="text-[10.5px] font-mono font-bold uppercase text-accent">
                          {tpl.category}
                        </span>
                        <span className="text-sm font-bold text-text-primary">
                          {tpl.title}
                        </span>
                        <span className="text-xs text-text-tertiary line-clamp-2">
                          {tpl.body}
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

      {/* Main Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Job &amp; Applicant Details
          </h4>
          <div className="space-y-2.5">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Your Name</label>
              <input type="text" value={yourName} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setYourName(e.target.value); }} className="input h-9 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Email</label>
                <input type="text" value={yourEmail} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setYourEmail(e.target.value); }} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Phone</label>
                <input type="text" value={yourPhone} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setYourPhone(e.target.value); }} className="input h-9 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Target Role</label>
                <input type="text" value={targetRole} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setTargetRole(e.target.value); }} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Company</label>
                <input type="text" value={company} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setCompany(e.target.value); }} className="input h-9 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Hiring Manager</label>
                <input type="text" value={hiringManager} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setHiringManager(e.target.value); }} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Date</label>
                <input type="text" value={letterDate} onChange={(e) => setLetterDate(e.target.value)} className="input h-9 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Key Skills</label>
              <input type="text" value={keySkills} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setKeySkills(e.target.value); }} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Key Achievement (verb + metric)</label>
              <textarea rows={2} value={keyAchievement} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setKeyAchievement(e.target.value); }} className="w-full rounded-lg border border-border-strong bg-bg-input p-2.5 text-xs text-text-primary outline-none focus:border-accent" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
              Email Subject / Heading
            </label>
            <input type="text" value={subject} onChange={(e) => setCustomSubject(e.target.value)} className="input h-10 text-sm font-semibold" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
              Cover Letter Body
            </label>
            <textarea
              rows={13}
              value={body}
              onChange={(e) => setCustomBody(e.target.value)}
              className="w-full rounded-lg border border-border-strong bg-bg-input p-3.5 text-sm leading-relaxed text-text-primary outline-none focus:border-accent"
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => void handleCopy()} className="btn-primary px-4 py-2 text-xs">
              Copy Cover Letter
            </button>
            <button type="button" disabled={exporting} onClick={() => void handleDownloadPdf()} className="btn-secondary px-4 py-2 text-xs">
              {exporting ? "Generating..." : "Download PDF (A4)"}
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              }}
              className="btn-secondary px-4 py-2 text-xs"
            >
              Open in Email App ↗
            </button>
            <button type="button" onClick={handleDownloadTxt} className="btn-ghost px-3 py-2 text-xs">
              Download .TXT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
