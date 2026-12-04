"use client";

import { useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { emitAppleToast } from "@/components/apple-toast";

interface EmailTemplate {
  id: string;
  title: string;
  category:
    | "Job Application"
    | "HR & Job Offers"
    | "Leave & WFH"
    | "Daily Office"
    | "Client & Billing";
  subject: string;
  body: string;
}

const EMAIL_TEMPLATES: EmailTemplate[] = [
  // ── 1. Job Application & Career (10) ─────────────────────────
  {
    id: "job-apply-standard",
    title: "Job Application (Standard)",
    category: "Job Application",
    subject: "Application for {{Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am writing to express my strong interest in the {{Role}} position at {{Company}}. With my background in {{Key Skill}}, I am confident I can contribute immediately to your team.

Please find my resume attached for your review. I would welcome the opportunity to discuss how my experience aligns with {{Company}}'s goals.

Thank you for your time and consideration.

Best regards,
{{Your Name}}
{{Your Phone}}`,
  },
  {
    id: "job-apply-referral",
    title: "Job Application via Referral",
    category: "Job Application",
    subject: "{{Role}} Application — Referred by {{Referrer Name}}",
    body: `Dear {{Hiring Manager}},

{{Referrer Name}} suggested I reach out regarding the open {{Role}} position at {{Company}}. Having followed {{Company}}'s recent work in {{Key Skill}}, I am excited about the chance to join your team.

I have attached my resume and portfolio for your review and would love to schedule a brief conversation.

Warm regards,
{{Your Name}}
{{Your Phone}}`,
  },
  {
    id: "job-apply-internship",
    title: "Internship Application",
    category: "Job Application",
    subject: "Internship Application: {{Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am a {{Major / Field}} student eager to apply for the {{Role}} internship at {{Company}} starting {{Start Date}}. Through coursework and hands-on projects in {{Key Skill}}, I have built a solid foundation and am eager to learn from your team.

My resume is attached. Thank you for considering my application.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "job-followup",
    title: "Follow-Up After Job Application",
    category: "Job Application",
    subject: "Following Up: {{Role}} Application — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I hope you are doing well. I applied for the {{Role}} position at {{Company}} on {{Date}} and wanted to reiterate my strong interest in the role.

Please let me know if any additional information would be helpful. I look forward to hearing from you.

Best regards,
{{Your Name}}`,
  },
  {
    id: "interview-confirm",
    title: "Confirm Interview Schedule",
    category: "Job Application",
    subject: "Interview Confirmation: {{Role}} on {{Date}}",
    body: `Dear {{Hiring Manager}},

Thank you for the invitation to interview for the {{Role}} position at {{Company}}. I am happy to confirm my availability on {{Date}} at {{Time}}.

Please let me know if there is anything I should prepare ahead of our conversation.

Best regards,
{{Your Name}}`,
  },
  {
    id: "interview-thank-you",
    title: "Thank You After Interview",
    category: "Job Application",
    subject: "Thank You — {{Role}} Interview",
    body: `Dear {{Hiring Manager}},

Thank you for taking the time to speak with me today about the {{Role}} role at {{Company}}. I enjoyed learning more about {{Project / Team}} and am even more excited about the opportunity to contribute with my experience in {{Key Skill}}.

Please feel free to reach out if you need anything further from my end.

Warm regards,
{{Your Name}}`,
  },
  {
    id: "offer-accept",
    title: "Accept Job Offer",
    category: "Job Application",
    subject: "Job Offer Acceptance: {{Role}} — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

I am thrilled to formally accept the offer for the {{Role}} position at {{Company}} at the agreed compensation of {{Salary}} and start date of {{Start Date}}.

Thank you for this wonderful opportunity. Please let me know the next steps for onboarding.

Best regards,
{{Your Name}}`,
  },
  {
    id: "offer-negotiate",
    title: "Negotiate Job Offer Salary",
    category: "Job Application",
    subject: "{{Role}} Offer — Compensation Discussion",
    body: `Dear {{Hiring Manager}},

Thank you so much for offering me the {{Role}} position at {{Company}}. I am very excited about joining the team.

After reviewing the offer details and considering my experience in {{Key Skill}}, I would like to discuss adjusting the base salary to {{Target Salary}}. I am confident I will deliver strong value from day one and hope we can find a mutually agreeable package.

Best regards,
{{Your Name}}`,
  },
  {
    id: "offer-decline",
    title: "Politely Decline Job Offer",
    category: "Job Application",
    subject: "{{Role}} Offer — {{Your Name}}",
    body: `Dear {{Hiring Manager}},

Thank you very much for offering me the {{Role}} position at {{Company}}. After careful consideration, I have decided to pursue another opportunity at this time.

I truly appreciate your time and wish you and {{Company}} continued success.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "resignation-letter",
    title: "Professional Resignation Email",
    category: "Job Application",
    subject: "Resignation — {{Your Name}} (Last Day: {{Last Day}})",
    body: `Dear {{Manager Name}},

Please accept this email as formal notification that I am resigning from my position as {{Role}} at {{Company}}. My final day will be {{Last Day}}.

Thank you for the opportunities and support during my time here. I will do everything I can over the next two weeks to ensure a smooth handover of my responsibilities.

Warm regards,
{{Your Name}}`,
  },

  // ── 2. HR & Job Offers (6) ────────────────────────────────────
  {
    id: "hr-job-offer",
    title: "Send Official Job Offer",
    category: "HR & Job Offers",
    subject: "Job Offer from {{Company}}: {{Role}}",
    body: `Dear {{Candidate Name}},

We are delighted to offer you the position of {{Role}} at {{Company}}, reporting to {{Manager Name}}.

• Start Date: {{Start Date}}
• Compensation: {{Salary}}
• Work Mode: {{Work Mode}}

Please review the attached offer letter and confirm your acceptance by {{Deadline}}. We look forward to welcoming you to the team!

Best regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "hr-interview-invite",
    title: "Invite Candidate to Interview",
    category: "HR & Job Offers",
    subject: "Interview Invitation: {{Role}} at {{Company}}",
    body: `Dear {{Candidate Name}},

Thank you for applying for the {{Role}} role at {{Company}}. We were impressed by your background and would like to invite you for a {{Duration}} interview on {{Date}} at {{Time}}.

Meeting Link / Location: {{Meeting Link}}

Please reply to confirm if this time works for you.

Best regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "hr-rejection-polite",
    title: "Polite Candidate Rejection",
    category: "HR & Job Offers",
    subject: "Update on Your {{Role}} Application at {{Company}}",
    body: `Dear {{Candidate Name}},

Thank you for taking the time to apply and speak with us about the {{Role}} position at {{Company}}. While we were impressed with your skills, we have decided to move forward with another candidate whose experience more closely matches our current needs.

We will keep your profile on file for future openings and wish you every success ahead.

Warm regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "hr-onboarding-welcome",
    title: "New Hire Onboarding Welcome",
    category: "HR & Job Offers",
    subject: "Welcome to {{Company}}, {{Candidate Name}}!",
    body: `Dear {{Candidate Name}},

Welcome aboard! We are excited for you to join {{Company}} as our new {{Role}} starting {{Start Date}}.

On your first day, please join our onboarding call at {{Time}} using {{Meeting Link}}. Your laptop/account details and first-week schedule are attached.

See you soon!

Best regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "hr-probation-complete",
    title: "Probation Period Confirmation",
    category: "HR & Job Offers",
    subject: "Confirmation of Employment — {{Employee Name}}",
    body: `Dear {{Employee Name}},

Congratulations! Following the successful completion of your probation period, we are pleased to confirm your permanent role as {{Role}} at {{Company}}, effective {{Date}}.

Thank you for your contributions so far, and we look forward to your continued growth with us.

Best regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "hr-promotion",
    title: "Promotion Announcement",
    category: "HR & Job Offers",
    subject: "Congratulations on Your Promotion to {{New Role}}!",
    body: `Dear {{Employee Name}},

We are thrilled to announce your promotion to {{New Role}}, effective {{Date}}. Your dedication, leadership, and impact on {{Team / Project}} have been outstanding.

Congratulations on this well-deserved milestone!

Warm regards,
{{Your Name}}
{{Company}}`,
  },

  // ── 3. Leave & WFH (8) ────────────────────────────────────────
  {
    id: "leave-sick-today",
    title: "Sick Leave Today",
    category: "Leave & WFH",
    subject: "Sick Leave Today ({{Date}}) — {{Your Name}}",
    body: `Hi {{Manager Name}},

I am feeling unwell today ({{Date}}) and need to take a sick day to rest and recover. I expect to be back online on {{Return Date}}.

For anything urgent today, {{Backup Person}} can assist, or you can reach me by phone for emergencies.

Thanks for understanding,
{{Your Name}}`,
  },
  {
    id: "leave-vacation",
    title: "Planned Vacation / PTO Request",
    category: "Leave & WFH",
    subject: "Leave Request: {{Start Date}} to {{End Date}} — {{Your Name}}",
    body: `Hi {{Manager Name}},

I would like to request paid time off from {{Start Date}} through {{End Date}}, returning to work on {{Return Date}}.

I will complete my current deliverables before leaving and hand over ongoing items to {{Backup Person}}. Please let me know if this is approved.

Best regards,
{{Your Name}}`,
  },
  {
    id: "leave-emergency",
    title: "Emergency / Family Leave",
    category: "Leave & WFH",
    subject: "Urgent Leave Request ({{Date}}) — {{Your Name}}",
    body: `Hi {{Manager Name}},

Due to an unexpected family emergency, I need to take urgent leave starting {{Date}} through {{End Date}}. I will keep you updated as soon as I know more about my return.

Thank you very much for your understanding.

Best regards,
{{Your Name}}`,
  },
  {
    id: "leave-half-day",
    title: "Half-Day Leave Request",
    category: "Leave & WFH",
    subject: "Half-Day Leave Request on {{Date}} — {{Your Name}}",
    body: `Hi {{Manager Name}},

I would like to request a half-day leave on {{Date}} during the {{Morning / Afternoon}} for a personal appointment. I will be available for the rest of the day as usual.

Please let me know if that works.

Thanks,
{{Your Name}}`,
  },
  {
    id: "wfh-request",
    title: "Work From Home (WFH) Request",
    category: "Leave & WFH",
    subject: "Working From Home on {{Date}} — {{Your Name}}",
    body: `Hi {{Manager Name}},

I am requesting to work from home on {{Date}} due to {{Reason}}. I will be fully available on Slack/Teams and email during regular working hours and attend all scheduled meetings remotely.

Thanks,
{{Your Name}}`,
  },
  {
    id: "late-arrival",
    title: "Late Arrival / Early Departure",
    category: "Leave & WFH",
    subject: "Schedule Update for {{Date}} — {{Your Name}}",
    body: `Hi {{Manager Name}},

Just letting you know that I will be starting around {{Time}} on {{Date}} due to {{Reason}}. I will make up the time later in the day.

Best,
{{Your Name}}`,
  },
  {
    id: "leave-bereavement",
    title: "Bereavement Leave",
    category: "Leave & WFH",
    subject: "Bereavement Leave Request — {{Your Name}}",
    body: `Dear {{Manager Name}},

I am writing to let you know that I have experienced a loss in my family and need to take bereavement leave from {{Start Date}} to {{End Date}}.

I appreciate your support during this difficult time and will coordinate my tasks upon return.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "ooo-autoreply",
    title: "Out-of-Office Auto-Reply",
    category: "Leave & WFH",
    subject: "Out of Office until {{Return Date}}",
    body: `Thank you for your email. I am currently out of the office from {{Start Date}} to {{Return Date}} with limited access to email.

For urgent matters, please contact {{Backup Person}} at {{Backup Email}}. Otherwise, I will respond as soon as I return.

Best regards,
{{Your Name}}`,
  },

  // ── 4. Daily Online Office & Remote Work (10) ─────────────────
  {
    id: "daily-standup",
    title: "Daily Standup Update",
    category: "Daily Office",
    subject: "Daily Standup — {{Date}} | {{Your Name}}",
    body: `Hi Team,

Here is my standup update for {{Date}}:

• Yesterday: {{Yesterday Tasks}}
• Today: {{Today Tasks}}
• Blockers: {{Blockers}}

Best,
{{Your Name}}`,
  },
  {
    id: "eod-summary",
    title: "End-of-Day (EOD) Work Report",
    category: "Daily Office",
    subject: "EOD Summary — {{Date}} | {{Your Name}}",
    body: `Hi {{Manager Name}},

Here is a quick summary of what was completed today ({{Date}}):

• Completed: {{Completed Tasks}}
• In Progress: {{In Progress Tasks}}
• Next Up Tomorrow: {{Tomorrow Plan}}

Have a great evening!
{{Your Name}}`,
  },
  {
    id: "weekly-status",
    title: "Weekly Status Report",
    category: "Daily Office",
    subject: "Weekly Status Report: {{Project Name}} ({{Week Of}})",
    body: `Hi {{Recipient Name}},

Here is the weekly progress update for {{Project Name}}:

1. Key Achievements: {{Achievements}}
2. Upcoming Milestones: {{Next Week Goals}}
3. Risks / Needs: {{Risks}}

Let me know if you have any questions.

Best regards,
{{Your Name}}`,
  },
  {
    id: "meeting-invite",
    title: "Meeting Invite & Agenda",
    category: "Daily Office",
    subject: "Meeting Invite: {{Topic}} — {{Date}} at {{Time}}",
    body: `Hi {{Recipient Name}},

I would like to schedule a {{Duration}} meeting to discuss {{Topic}}.

• Date & Time: {{Date}} at {{Time}}
• Link: {{Meeting Link}}
• Agenda: {{Agenda}}

Please let me know if this slot works for you.

Best,
{{Your Name}}`,
  },
  {
    id: "meeting-notes",
    title: "Meeting Minutes & Action Items",
    category: "Daily Office",
    subject: "Notes & Action Items: {{Topic}} ({{Date}})",
    body: `Hi Team,

Thanks for joining today's {{Topic}} meeting. Below is a quick recap:

• Key Decisions: {{Decisions}}
• Action Items: {{Action Items}}
• Next Check-In: {{Next Date}}

Please reply if anything needs adjustment.

Best,
{{Your Name}}`,
  },
  {
    id: "deadline-extension",
    title: "Request Deadline Extension",
    category: "Daily Office",
    subject: "Timeline Update for {{Project Name}}",
    body: `Hi {{Manager Name}},

I am writing to request a brief extension on {{Project Name}} from {{Old Date}} to {{New Date}}. This extra time will allow us to address {{Reason}} and ensure top quality.

Please let me know if this updated timeline works.

Best regards,
{{Your Name}}`,
  },
  {
    id: "blocker-escalation",
    title: "Escalate Blocker / Need Approval",
    category: "Daily Office",
    subject: "Action Needed: Blocker on {{Project Name}}",
    body: `Hi {{Manager Name}},

I need your input/approval to unblock {{Project Name}}. Specifically, we are waiting on {{Blocker Details}}.

Could you please review by {{Deadline}} so we stay on schedule?

Thanks,
{{Your Name}}`,
  },
  {
    id: "project-handoff",
    title: "Project Handoff to Teammate",
    category: "Daily Office",
    subject: "Handoff: {{Project Name}} — Docs & Next Steps",
    body: `Hi {{Teammate Name}},

As discussed, I am handing over {{Project Name}} to you. Here are the key links and context:

• Repo / Docs: {{Links}}
• Current Status: {{Status}}
• Immediate Next Step: {{Next Step}}

Happy to hop on a quick call if you have questions!

Best,
{{Your Name}}`,
  },
  {
    id: "feedback-request",
    title: "Request Review / Feedback",
    category: "Daily Office",
    subject: "Feedback Request: {{Document / Deliverable}}",
    body: `Hi {{Recipient Name}},

I have finished the draft for {{Document / Deliverable}} and would really appreciate your feedback before {{Deadline}}.

Link: {{Link}}

Thanks in advance!
{{Your Name}}`,
  },
  {
    id: "it-access-request",
    title: "IT / Tool Access Request",
    category: "Daily Office",
    subject: "Access Request: {{Tool / System}} for {{Your Name}}",
    body: `Hi IT Support,

Could you please grant me access to {{Tool / System}}? I need it for {{Reason / Project}}.

• Role / Permission Level: {{Access Level}}
• Manager Approval: {{Manager Name}}

Thank you!
{{Your Name}}`,
  },

  // ── 5. Client, Sales & Billing (8) ────────────────────────────
  {
    id: "client-welcome",
    title: "Client Welcome & Kickoff",
    category: "Client & Billing",
    subject: "Welcome to {{Company}} — {{Project Name}} Kickoff",
    body: `Dear {{Client Name}},

Thank you for partnering with {{Company}} on {{Project Name}}! We are excited to get started.

Our kickoff call is scheduled for {{Date}} at {{Time}} ({{Meeting Link}}). Ahead of the call, please share {{Assets Needed}}.

Best regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "proposal-followup",
    title: "Proposal / Quote Follow-Up",
    category: "Client & Billing",
    subject: "Following Up on Proposal: {{Project Name}}",
    body: `Hi {{Client Name}},

I hope your week is going well. I wanted to follow up on the proposal we sent on {{Date}} for {{Project Name}}.

Please let me know if you have any questions or would like to adjust the scope.

Warm regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "invoice-send",
    title: "Send Invoice to Client",
    category: "Client & Billing",
    subject: "Invoice #{{Invoice Number}} from {{Company}}",
    body: `Dear {{Client Name}},

Please find attached Invoice #{{Invoice Number}} for {{Amount}}, due on {{Due Date}}.

If you have any questions regarding the billing details, feel free to reply to this email.

Thank you for your business!
{{Your Name}}
{{Company}}`,
  },
  {
    id: "invoice-reminder",
    title: "Polite Overdue Invoice Reminder",
    category: "Client & Billing",
    subject: "Friendly Reminder: Invoice #{{Invoice Number}} ({{Amount}})",
    body: `Dear {{Client Name}},

I hope you are well. This is a friendly reminder that Invoice #{{Invoice Number}} for {{Amount}} was due on {{Due Date}}.

Please let me know if payment has already been sent or if you need me to resend the invoice.

Best regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "payment-thank-you",
    title: "Payment Received Thank You",
    category: "Client & Billing",
    subject: "Payment Received — Invoice #{{Invoice Number}}",
    body: `Dear {{Client Name}},

Thank you! We have received your payment of {{Amount}} for Invoice #{{Invoice Number}}. Your receipt is attached for your records.

We appreciate your continued trust in {{Company}}.

Warm regards,
{{Your Name}}`,
  },
  {
    id: "project-delivery",
    title: "Final Project Delivery & Sign-Off",
    category: "Client & Billing",
    subject: "Final Deliverables Ready: {{Project Name}}",
    body: `Dear {{Client Name}},

We are pleased to share the final deliverables for {{Project Name}}:
{{Deliverable Link}}

Please review and let us know if everything looks good for final sign-off. It has been a pleasure working with you!

Best regards,
{{Your Name}}
{{Company}}`,
  },
  {
    id: "apology-delay",
    title: "Apology for Delay",
    category: "Client & Billing",
    subject: "Update & Apology Regarding {{Project Name}}",
    body: `Dear {{Client Name}},

I apologize for the delay on {{Project Name}}. Due to {{Reason}}, we are revising the delivery date to {{New Date}}.

Thank you for your patience — we are committed to delivering great results.

Sincerely,
{{Your Name}}`,
  },
  {
    id: "support-resolved",
    title: "Support Ticket Resolved",
    category: "Client & Billing",
    subject: "Resolved: Ticket #{{Ticket ID}} — {{Topic}}",
    body: `Hi {{Customer Name}},

Good news — the issue reported in Ticket #{{Ticket ID}} ({{Topic}}) has been resolved: {{Resolution}}.

Please let us know if there is anything else we can assist you with!

Best regards,
{{Your Name}}
{{Company}}`,
  },
];

function extractPlaceholders(subject: string, body: string): string[] {
  const found = new Set<string>();
  const re = /\{\{([^}]+)\}\}/g;
  for (const text of [subject, body]) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      found.add(m[1].trim());
    }
  }
  return Array.from(found);
}

function applyPlaceholders(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{([^}]+)\}\}/g, (full, key) => {
    const k = String(key).trim();
    return values[k] && values[k].trim() !== "" ? values[k] : full;
  });
}

export default function EmailTemplatesTool({ onError }: ToolUIProps) {
  const [selectedId, setSelectedId] = useState<string>(EMAIL_TEMPLATES[0].id);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const activeTemplate = useMemo(
    () => EMAIL_TEMPLATES.find((t) => t.id === selectedId) || EMAIL_TEMPLATES[0],
    [selectedId]
  );

  const [values, setValues] = useState<Record<string, string>>({
    "Your Name": "Alex Morgan",
    "Your Phone": "+1 (555) 234-8910",
    Company: "Acme Corp",
  });
  const [customSubject, setCustomSubject] = useState<string | null>(null);
  const [customBody, setCustomBody] = useState<string | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(EMAIL_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EMAIL_TEMPLATES.filter((t) => {
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q) &&
        !t.subject.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [catFilter, search]);

  const placeholders = useMemo(
    () => extractPlaceholders(activeTemplate.subject, activeTemplate.body),
    [activeTemplate]
  );

  const renderedSubject = useMemo(
    () =>
      customSubject !== null
        ? customSubject
        : applyPlaceholders(activeTemplate.subject, values),
    [customSubject, activeTemplate.subject, values]
  );

  const renderedBody = useMemo(
    () =>
      customBody !== null
        ? customBody
        : applyPlaceholders(activeTemplate.body, values),
    [customBody, activeTemplate.body, values]
  );

  const selectTemplate = useCallback((tpl: EmailTemplate) => {
    setSelectedId(tpl.id);
    setCustomSubject(null);
    setCustomBody(null);
    setModalOpen(false);
  }, []);

  const handleCopy = async (includeSubject: boolean) => {
    try {
      const text = includeSubject
        ? `Subject: ${renderedSubject}\n\n${renderedBody}`
        : renderedBody;
      await navigator.clipboard.writeText(text);
      emitAppleToast("Copied to clipboard", includeSubject ? "Subject & body copied" : "Email body copied");
    } catch {
      onError?.("Clipboard access denied — select and copy manually.");
    }
  };

  const handleDownloadTxt = () => {
    const content = `Subject: ${renderedSubject}\n\n${renderedBody}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeTemplate.id}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleOpenMailClient = () => {
    const mailto = `mailto:?subject=${encodeURIComponent(renderedSubject)}&body=${encodeURIComponent(renderedBody)}`;
    window.location.href = mailto;
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Active Template + Choose Template Popup Button */}
      <div className="p-3.5 rounded-xl bg-bg-warm border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-text-tertiary">
            Selected Email Template · {activeTemplate.category}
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
          Choose Template ({EMAIL_TEMPLATES.length} Templates)
        </button>
      </div>

      {/* Quick Category Filter + Template Chips */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1 rounded-md text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                catFilter === cat
                  ? "bg-text-primary text-bg-surface border-border-strong"
                  : "bg-bg-surface text-text-secondary border-border-base hover:text-text-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {filteredTemplates.slice(0, 14).map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => selectTemplate(tpl)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                tpl.id === selectedId
                  ? "bg-accent text-text-on-accent border-accent"
                  : "bg-bg-surface text-text-secondary border-border-base hover:border-border-strong hover:text-text-primary"
              }`}
            >
              {tpl.title}
            </button>
          ))}
          {filteredTemplates.length > 14 && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-dashed border-border-strong text-accent whitespace-nowrap cursor-pointer hover:bg-bg-warm"
            >
              +{filteredTemplates.length - 14} more…
            </button>
          )}
        </div>
      </div>

      {/* Portal Modal for All 42+ Email Templates */}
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
              aria-label="Choose Email Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Email Templates ({EMAIL_TEMPLATES.length} Ready-to-Use)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Job applications, HR offers, leave/WFH, daily standups, and client emails.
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
                  placeholder="Search templates (e.g. job apply, offer, sick leave, standup, invoice)..."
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
                        onClick={() => selectTemplate(tpl)}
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
                          {tpl.subject}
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

      {/* Main Workspace: Placeholders + Live Editable Email */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Smart Placeholder Fields */}
        <div className="lg:col-span-5 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Fill Placeholders ({placeholders.length})
            </h4>
            {(customSubject !== null || customBody !== null) && (
              <button
                type="button"
                onClick={() => {
                  setCustomSubject(null);
                  setCustomBody(null);
                }}
                className="text-xs font-semibold text-accent hover:underline cursor-pointer"
              >
                Reset Edits
              </button>
            )}
          </div>
          <div className="space-y-2.5">
            {placeholders.map((key) => (
              <div key={key}>
                <label className="block text-xs font-medium text-text-secondary mb-1">
                  {key}
                </label>
                <input
                  type="text"
                  value={values[key] ?? ""}
                  placeholder={`Enter ${key}...`}
                  onChange={(e) => {
                    setCustomSubject(null);
                    setCustomBody(null);
                    setValues((prev) => ({ ...prev, [key]: e.target.value }));
                  }}
                  className="input h-9 text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Editable Email Output + Actions */}
        <div className="lg:col-span-7 space-y-3">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                Subject
              </label>
              <input
                type="text"
                value={renderedSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                className="input h-10 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                Email Body
              </label>
              <textarea
                rows={12}
                value={renderedBody}
                onChange={(e) => setCustomBody(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg-input p-3.5 text-sm leading-relaxed text-text-primary outline-none focus:border-accent"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handleCopy(true)}
                className="btn-primary px-4 py-2 text-xs"
              >
                Copy Subject &amp; Body
              </button>
              <button
                type="button"
                onClick={() => void handleCopy(false)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Copy Body Only
              </button>
              <button
                type="button"
                onClick={handleOpenMailClient}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Open in Email App ↗
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="btn-ghost px-3 py-2 text-xs"
              >
                Download .TXT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
