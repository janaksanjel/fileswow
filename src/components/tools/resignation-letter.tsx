"use client";

import { useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { emitAppleToast } from "@/components/apple-toast";

interface ResignationTemplate {
  id: string;
  title: string;
  category: "Standard & Formal" | "Career & Study" | "Personal & Health" | "Short & Quick" | "Role-Specific";
  subject: string;
  body: string;
}

const RESIGNATION_TEMPLATES: ResignationTemplate[] = [
  // Standard & Formal (6)
  {
    id: "standard-two-weeks",
    title: "Standard Two-Week Notice",
    category: "Standard & Formal",
    subject: "Resignation — {{Your Name}} (Last Day: {{Last Day}})",
    body: `Dear {{Manager Name}},

Please accept this letter as formal notification that I am resigning from my position as {{Your Role}} at {{Company}}. My final working day will be {{Last Day}}, providing two weeks' notice.

I am grateful for the opportunities, guidance, and support I have received during my time here. Over the next two weeks, I will do everything I can to wrap up my projects and ensure a smooth handover.

Thank you again, and I wish you and {{Company}} continued success.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "formal-hr-record",
    title: "Formal HR Record",
    category: "Standard & Formal",
    subject: "Formal Notice of Resignation — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to formally notify you and Human Resources of my resignation from the position of {{Your Role}} at {{Company}}, effective {{Last Day}}.

Please let me know the required offboarding steps, exit interview schedule, and asset return process so everything is completed smoothly before my departure.

Thank you for the professional experience at {{Company}}.

Yours sincerely,
{{Your Name}}`,
  },
  {
    id: "grateful-long-tenure",
    title: "Grateful (Long Tenure)",
    category: "Standard & Formal",
    subject: "Resignation and Gratitude — {{Your Name}}",
    body: `Dear {{Manager Name}},

With mixed emotions, I am writing to tender my resignation as {{Your Role}} at {{Company}}, with my final day on {{Last Day}}.

Working alongside you and this incredible team has been a defining chapter of my career. I deeply appreciate the mentorship, trust, and friendships built here. I am committed to documenting all workflows and training my successor before I leave.

Wishing {{Company}} every continued success.

Warmest regards,
{{Your Name}}`,
  },
  {
    id: "one-month-notice",
    title: "One-Month Notice",
    category: "Standard & Formal",
    subject: "Notice of Resignation (1 Month) — {{Your Name}}",
    body: `Dear {{Manager Name}},

Please accept this as my formal one-month notice of resignation from my role as {{Your Role}} at {{Company}}. My last working day will be {{Last Day}}.

I wanted to provide ample notice so we can plan a seamless transition of my responsibilities. Thank you for all the support during my tenure.

Best regards,
{{Your Name}}`,
  },
  {
    id: "executive-handover",
    title: "Executive / Manager Handover",
    category: "Standard & Formal",
    subject: "Leadership Transition & Resignation — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to inform you of my decision to step down from my role as {{Your Role}} at {{Company}}, effective {{Last Day}}.

I am proud of what our team has accomplished together. Between now and {{Last Day}}, my top priority is preparing a comprehensive handover plan for our active initiatives and team members.

Thank you for your partnership and leadership.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "probation-exit",
    title: "During Probation Period",
    category: "Standard & Formal",
    subject: "Resignation Notice — {{Your Name}}",
    body: `Dear {{Manager Name}},

Please accept this letter as notice of my resignation from the {{Your Role}} position at {{Company}}, effective {{Last Day}} per my probation terms.

Thank you for welcoming me to the team and for your time during my onboarding. I will complete my current tasks before my final day.

Best regards,
{{Your Name}}`,
  },

  // Career & Study (5)
  {
    id: "new-opportunity",
    title: "New Career Opportunity",
    category: "Career & Study",
    subject: "Resignation — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to let you know that I have accepted a new career opportunity and will be resigning from my position as {{Your Role}} at {{Company}}. My last day will be {{Last Day}}.

I truly appreciate everything I have learned here and will work closely with the team to ensure a smooth transition over the coming days.

Best regards,
{{Your Name}}`,
  },
  {
    id: "career-change",
    title: "Switching Career Path",
    category: "Career & Study",
    subject: "Resignation & Career Transition — {{Your Name}}",
    body: `Dear {{Manager Name}},

After careful thought, I have decided to transition into a new career path and am resigning from my role as {{Your Role}} at {{Company}}, effective {{Last Day}}.

Thank you for your support and the skills I developed during my time on the team. I will make sure all my deliverables are properly handed over.

Warm regards,
{{Your Name}}`,
  },
  {
    id: "further-education",
    title: "Returning to University / Study",
    category: "Career & Study",
    subject: "Resignation to Pursue Further Studies — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to formally resign from my position as {{Your Role}} at {{Company}}, with my final day on {{Last Day}}, as I will be returning to school full-time to pursue further studies.

I am very thankful for the experience and encouragement you have given me. I hope our paths cross again in the future.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "own-venture",
    title: "Starting Own Business",
    category: "Career & Study",
    subject: "Resignation — {{Your Name}} (Last Day: {{Last Day}})",
    body: `Dear {{Manager Name}},

Please accept my resignation as {{Your Role}} at {{Company}}, effective {{Last Day}}. I am stepping away to launch my own entrepreneurial venture.

I am deeply grateful for the experience I gained here and will ensure a thorough handover of all ongoing work before I leave.

Best wishes,
{{Your Name}}`,
  },
  {
    id: "returning-previous-employer",
    title: "Relocating / Role Alignment",
    category: "Career & Study",
    subject: "Resignation Notice — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to inform you that I am resigning from my position as {{Your Role}} at {{Company}}. My final day will be {{Last Day}}.

Thank you for the opportunity to contribute to {{Company}}. I will ensure all documentation and tasks are cleanly transitioned prior to my departure.

Kind regards,
{{Your Name}}`,
  },

  // Personal & Health (5)
  {
    id: "immediate-resignation",
    title: "Immediate Resignation",
    category: "Personal & Health",
    subject: "Immediate Resignation — {{Your Name}}",
    body: `Dear {{Manager Name}},

Please accept this letter as formal notification of my immediate resignation from my position as {{Your Role}} at {{Company}}, effective {{Last Day}}.

Due to urgent personal circumstances, I am unable to continue working a standard notice period. I apologize for the suddenness and will share notes on my active tasks to help the team transition.

Thank you for your understanding.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "health-medical",
    title: "Health / Medical Reasons",
    category: "Personal & Health",
    subject: "Resignation Due to Health Reasons — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to resign from my position as {{Your Role}} at {{Company}}, effective {{Last Day}}, to focus on my health and recovery.

Thank you for your kindness and support during my time here. Please let me know how I can assist with a smooth handover before my final day.

Warm regards,
{{Your Name}}`,
  },
  {
    id: "family-reasons",
    title: "Family Responsibilities",
    category: "Personal & Health",
    subject: "Resignation Due to Family Reasons — {{Your Name}}",
    body: `Dear {{Manager Name}},

Due to important family commitments requiring my full attention, I must resign from my position as {{Your Role}} at {{Company}}. My last working day will be {{Last Day}}.

I appreciate the understanding and support I have always received from you and the team.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "relocation",
    title: "Moving / Relocation",
    category: "Personal & Health",
    subject: "Resignation Due to Relocation — {{Your Name}}",
    body: `Dear {{Manager Name}},

Because I am relocating to a new city, please accept this letter as my resignation from my role as {{Your Role}} at {{Company}}, effective {{Last Day}}.

I have truly enjoyed working with everyone here and will ensure my projects are wrapped up cleanly before I move.

Best regards,
{{Your Name}}`,
  },
  {
    id: "retirement",
    title: "Retirement Announcement",
    category: "Personal & Health",
    subject: "Notice of Retirement — {{Your Name}}",
    body: `Dear {{Manager Name}},

After a rewarding career, I am writing to announce my retirement from {{Company}}, with my final working day on {{Last Day}}.

Working with you and this team has been a privilege. I will work closely with everyone over the coming weeks to hand over my responsibilities smoothly.

With gratitude,
{{Your Name}}`,
  },

  // Short & Quick (4)
  {
    id: "short-and-sweet",
    title: "Short & Direct",
    category: "Short & Quick",
    subject: "Resignation — {{Your Name}}",
    body: `Dear {{Manager Name}},

Please accept this as formal notice of my resignation from {{Company}} as {{Your Role}}. My last day will be {{Last Day}}.

Thank you for the opportunities during my time here. I will ensure a smooth handover before I leave.

Best regards,
{{Your Name}}`,
  },
  {
    id: "minimal-two-lines",
    title: "Ultra-Brief / Minimal",
    category: "Short & Quick",
    subject: "Resignation Notice: {{Your Name}}",
    body: `Hi {{Manager Name}},

I am resigning from my position as {{Your Role}} at {{Company}}, effective {{Last Day}}.

Thank you for everything, and please let me know how I can best support the transition.

Best,
{{Your Name}}`,
  },
  {
    id: "casual-startup",
    title: "Friendly Startup Tone",
    category: "Short & Quick",
    subject: "Moving on — {{Your Name}} (Last Day: {{Last Day}})",
    body: `Hi {{Manager Name}},

I wanted to let you know directly that I'm resigning from my role as {{Your Role}} at {{Company}}, with my last day on {{Last Day}}.

Thanks so much for the ride and for all your support. I'll make sure everything on my plate is documented and handed off cleanly.

Best,
{{Your Name}}`,
  },
  {
    id: "schedule-conflict",
    title: "Work-Life / Schedule Fit",
    category: "Short & Quick",
    subject: "Resignation — {{Your Name}}",
    body: `Dear {{Manager Name}},

Please accept my resignation from the {{Your Role}} role at {{Company}}, effective {{Last Day}}. Changes in my personal schedule make it difficult for me to continue in this capacity.

Thank you for your understanding and support.

Sincerely,
{{Your Name}}`,
  },

  // Role-Specific (4)
  {
    id: "software-engineer",
    title: "Software / Tech Handover",
    category: "Role-Specific",
    subject: "Resignation & Code Handover — {{Your Name}}",
    body: `Dear {{Manager Name}},

Please accept this as my formal resignation from my position as {{Your Role}} at {{Company}}, with my final day on {{Last Day}}.

I will spend my remaining time closing open PRs, updating system documentation, and walking teammates through active repositories and deployment workflows.

Thank you for the great engineering culture and support.

Best regards,
{{Your Name}}`,
  },
  {
    id: "contract-end",
    title: "Contract / Freelance Exit",
    category: "Role-Specific",
    subject: "Conclusion of Contract — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to give notice that I will be concluding my contract as {{Your Role}} with {{Company}}, with my final day on {{Last Day}}.

All deliverables and final invoices will be submitted ahead of schedule. Thank you for the opportunity to collaborate with your team.

Best regards,
{{Your Name}}`,
  },
  {
    id: "internship-end",
    title: "Internship Completion / Exit",
    category: "Role-Specific",
    subject: "Resignation / Internship Wrap-Up — {{Your Name}}",
    body: `Dear {{Manager Name}},

Thank you for the wonderful internship experience as {{Your Role}} at {{Company}}. Please accept this notice that my final day will be {{Last Day}}.

I have learned a great deal from you and the team and will make sure all my notes and tasks are handed over cleanly.

Warm regards,
{{Your Name}}`,
  },
  {
    id: "teacher-academic",
    title: "Teacher / Academic Staff",
    category: "Role-Specific",
    subject: "Resignation — {{Your Name}} ({{Your Role}})",
    body: `Dear {{Manager Name}},

Please accept my resignation from my position as {{Your Role}} at {{Company}}, effective {{Last Day}}.

Teaching and mentoring our students has been deeply rewarding. I will ensure all grades, lesson plans, and student records are fully updated before my departure.

Sincerely,
{{Your Name}}`,
  },
];

export default function ResignationLetterTool({ onProcessing, onError }: ToolUIProps) {
  const [selectedId, setSelectedId] = useState<string>(RESIGNATION_TEMPLATES[0].id);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [yourName, setYourName] = useState("Alex Morgan");
  const [yourRole, setYourRole] = useState("Senior Product Designer");
  const [company, setCompany] = useState("Acme Technologies");
  const [managerName, setManagerName] = useState("Priya Sharma");
  const [letterDate, setLetterDate] = useState("December 4, 2026");
  const [lastDay, setLastDay] = useState("December 18, 2026");
  const [customSubject, setCustomSubject] = useState<string | null>(null);
  const [customBody, setCustomBody] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const activeTemplate = useMemo(
    () => RESIGNATION_TEMPLATES.find((t) => t.id === selectedId) || RESIGNATION_TEMPLATES[0],
    [selectedId]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(RESIGNATION_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESIGNATION_TEMPLATES.filter((t) => {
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
        .replace(/\{\{Your Role\}\}/g, yourRole || "Your Role")
        .replace(/\{\{Company\}\}/g, company || "Company")
        .replace(/\{\{Manager Name\}\}/g, managerName || "Manager")
        .replace(/\{\{Last Day\}\}/g, lastDay || "Last Working Day"),
    [yourName, yourRole, company, managerName, lastDay]
  );

  const subject = customSubject !== null ? customSubject : fill(activeTemplate.subject);
  const body = customBody !== null ? customBody : fill(activeTemplate.body);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      emitAppleToast("Copied to clipboard", "Resignation letter copied");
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
      doc.setFont("times", "normal");
      doc.setFontSize(11.5);
      doc.text(letterDate, 20, 26);
      doc.text(`${managerName}\n${company}`, 20, 38);
      doc.setFont("times", "bold");
      doc.text(`Subject: ${subject}`, 20, 56, { maxWidth: 170 });
      doc.setFont("times", "normal");
      const lines = doc.splitTextToSize(body, 170);
      doc.text(lines, 20, 70);
      doc.save(`resignation-letter-${yourName.toLowerCase().replace(/\s+/g, "-")}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([`${letterDate}\n\nSubject: ${subject}\n\n${body}`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resignation-letter.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="p-3.5 rounded-xl bg-bg-warm border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-text-tertiary">
            Active Resignation Template · {activeTemplate.category}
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
          Choose Template ({RESIGNATION_TEMPLATES.length} Designs)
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
              aria-label="Choose Resignation Letter Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Resignation Letter Templates ({RESIGNATION_TEMPLATES.length} Ready-to-Use)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Two-week notice, immediate, career growth, personal/health, and role-specific letters.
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
                  placeholder="Search templates (e.g. Two-Week, Immediate, Health, Relocation, Tech)..."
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
            Your Details
          </h4>
          <div className="space-y-2.5">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Your Name</label>
              <input type="text" value={yourName} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setYourName(e.target.value); }} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Your Role / Title</label>
              <input type="text" value={yourRole} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setYourRole(e.target.value); }} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Name</label>
              <input type="text" value={company} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setCompany(e.target.value); }} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Manager / HR Name</label>
              <input type="text" value={managerName} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setManagerName(e.target.value); }} className="input h-9 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Letter Date</label>
                <input type="text" value={letterDate} onChange={(e) => setLetterDate(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Last Working Day</label>
                <input type="text" value={lastDay} onChange={(e) => { setCustomSubject(null); setCustomBody(null); setLastDay(e.target.value); }} className="input h-9 text-sm" />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
              Email Subject / Letter Heading
            </label>
            <input type="text" value={subject} onChange={(e) => setCustomSubject(e.target.value)} className="input h-10 text-sm font-semibold" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
              Resignation Letter Body
            </label>
            <textarea
              rows={11}
              value={body}
              onChange={(e) => setCustomBody(e.target.value)}
              className="w-full rounded-lg border border-border-strong bg-bg-input p-3.5 text-sm leading-relaxed text-text-primary outline-none focus:border-accent"
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => void handleCopy()} className="btn-primary px-4 py-2 text-xs">
              Copy Letter
            </button>
            <button type="button" disabled={exporting} onClick={() => void handleDownloadPdf()} className="btn-secondary px-4 py-2 text-xs">
              {exporting ? "Generating..." : "Download PDF"}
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
