"use client";

import { useEffect, useRef, useState } from "react";
import { LOCALES, useI18n } from "@/lib/i18n";

export function CountryFlag({ code, size = 18 }: { code: string; size?: number }) {
  const h = Math.round(size * 0.72);
  return (
    <svg
      width={size}
      height={h}
      viewBox="0 0 24 18"
      className="rounded-[2px] border border-black/15 shrink-0 block"
      aria-hidden="true"
    >
      {code === "US" && (
        <>
          <rect width="24" height="18" fill="#fff" />
          <rect y="0" width="24" height="2.6" fill="#dc2626" />
          <rect y="5.2" width="24" height="2.6" fill="#dc2626" />
          <rect y="10.4" width="24" height="2.6" fill="#dc2626" />
          <rect y="15.4" width="24" height="2.6" fill="#dc2626" />
          <rect width="11" height="10" fill="#1e3a8a" />
          <circle cx="3" cy="3" r="0.8" fill="#fff" />
          <circle cx="6" cy="3" r="0.8" fill="#fff" />
          <circle cx="8.8" cy="3" r="0.8" fill="#fff" />
          <circle cx="4.5" cy="5.5" r="0.8" fill="#fff" />
          <circle cx="7.5" cy="5.5" r="0.8" fill="#fff" />
          <circle cx="3" cy="8" r="0.8" fill="#fff" />
          <circle cx="6" cy="8" r="0.8" fill="#fff" />
          <circle cx="8.8" cy="8" r="0.8" fill="#fff" />
        </>
      )}
      {code === "IN" && (
        <>
          <rect y="0" width="24" height="6" fill="#f97316" />
          <rect y="6" width="24" height="6" fill="#ffffff" />
          <rect y="12" width="24" height="6" fill="#16a34a" />
          <circle cx="12" cy="9" r="2.2" fill="none" stroke="#1e3a8a" strokeWidth="1" />
        </>
      )}
      {code === "NP" && (
        <>
          <rect width="24" height="18" fill="#f8fafc" />
          <polygon points="4,1 18,9 8,9 19,17 4,17" fill="#dc2626" stroke="#1e3a8a" strokeWidth="1.3" />
          <circle cx="8.5" cy="6.2" r="1.3" fill="#fff" />
          <circle cx="9.2" cy="13" r="1.7" fill="#fff" />
        </>
      )}
      {code === "ES" && (
        <>
          <rect y="0" width="24" height="4.5" fill="#dc2626" />
          <rect y="4.5" width="24" height="9" fill="#facc15" />
          <rect y="13.5" width="24" height="4.5" fill="#dc2626" />
        </>
      )}
      {code === "BR" && (
        <>
          <rect width="24" height="18" fill="#16a34a" />
          <polygon points="12,2 22,9 12,16 2,9" fill="#facc15" />
          <circle cx="12" cy="9" r="3.2" fill="#1d4ed8" />
        </>
      )}
      {code === "CN" && (
        <>
          <rect width="24" height="18" fill="#dc2626" />
          <polygon points="5.5,2.5 6.3,4.8 8.7,4.8 6.8,6.2 7.5,8.5 5.5,7.1 3.5,8.5 4.2,6.2 2.3,4.8 4.7,4.8" fill="#facc15" />
        </>
      )}
      {code === "JP" && (
        <>
          <rect width="24" height="18" fill="#ffffff" />
          <circle cx="12" cy="9" r="4.5" fill="#dc2626" />
        </>
      )}
      {code === "KR" && (
        <>
          <rect width="24" height="18" fill="#ffffff" />
          <path d="M12,5 a4,4 0 0,1 0,8 a2,2 0 0,1 0,-4 a2,2 0 0,0 0,-4" fill="#dc2626" />
          <path d="M12,5 a2,2 0 0,0 0,4 a2,2 0 0,1 0,4 a4,4 0 0,1 0,-8" fill="#2563eb" />
          <rect x="3" y="3" width="3.5" height="1" fill="#111827" transform="rotate(-35 4.7 3.5)" />
          <rect x="17.5" y="14" width="3.5" height="1" fill="#111827" transform="rotate(-35 19.2 14.5)" />
        </>
      )}
      {code === "RU" && (
        <>
          <rect y="0" width="24" height="6" fill="#ffffff" />
          <rect y="6" width="24" height="6" fill="#2563eb" />
          <rect y="12" width="24" height="6" fill="#dc2626" />
        </>
      )}
      {code === "FR" && (
        <>
          <rect x="0" width="8" height="18" fill="#1d4ed8" />
          <rect x="8" width="8" height="18" fill="#ffffff" />
          <rect x="16" width="8" height="18" fill="#dc2626" />
        </>
      )}
      {code === "DE" && (
        <>
          <rect y="0" width="24" height="6" fill="#111827" />
          <rect y="6" width="24" height="6" fill="#dc2626" />
          <rect y="12" width="24" height="6" fill="#facc15" />
        </>
      )}
      {code === "SA" && (
        <>
          <rect width="24" height="18" fill="#15803d" />
          <rect x="6" y="7" width="12" height="1.5" rx="0.7" fill="#ffffff" />
          <rect x="5" y="10.5" width="14" height="1.2" rx="0.6" fill="#ffffff" />
        </>
      )}
      {code === "BD" && (
        <>
          <rect width="24" height="18" fill="#006a4e" />
          <circle cx="11" cy="9" r="4.5" fill="#f42a41" />
        </>
      )}
      {code === "PK" && (
        <>
          <rect width="24" height="18" fill="#01411c" />
          <rect width="6" height="18" fill="#ffffff" />
          <circle cx="15" cy="9" r="4" fill="#ffffff" />
          <circle cx="16.3" cy="8.2" r="3.4" fill="#01411c" />
        </>
      )}
      {code === "ID" && (
        <>
          <rect y="0" width="24" height="9" fill="#dc2626" />
          <rect y="9" width="24" height="9" fill="#ffffff" />
        </>
      )}
      {code === "VN" && (
        <>
          <rect width="24" height="18" fill="#da251d" />
          <polygon points="12,4 13.3,7.8 17.2,7.8 14.1,10.1 15.2,13.8 12,11.6 8.8,13.8 9.9,10.1 6.8,7.8 10.7,7.8" fill="#ffff00" />
        </>
      )}
      {code === "TH" && (
        <>
          <rect y="0" width="24" height="3" fill="#dc2626" />
          <rect y="3" width="24" height="3" fill="#ffffff" />
          <rect y="6" width="24" height="6" fill="#1e3a8a" />
          <rect y="12" width="24" height="3" fill="#ffffff" />
          <rect y="15" width="24" height="3" fill="#dc2626" />
        </>
      )}
      {code === "TR" && (
        <>
          <rect width="24" height="18" fill="#e30a17" />
          <circle cx="10" cy="9" r="4.2" fill="#ffffff" />
          <circle cx="11.3" cy="9" r="3.3" fill="#e30a17" />
          <circle cx="14.5" cy="9" r="1.2" fill="#ffffff" />
        </>
      )}
      {code === "IT" && (
        <>
          <rect x="0" width="8" height="18" fill="#16a34a" />
          <rect x="8" width="8" height="18" fill="#ffffff" />
          <rect x="16" width="8" height="18" fill="#dc2626" />
        </>
      )}
      {code === "NL" && (
        <>
          <rect y="0" width="24" height="6" fill="#ae1c28" />
          <rect y="6" width="24" height="6" fill="#ffffff" />
          <rect y="12" width="24" height="6" fill="#21468b" />
        </>
      )}
      {code === "PL" && (
        <>
          <rect y="0" width="24" height="9" fill="#ffffff" />
          <rect y="9" width="24" height="9" fill="#dc143c" />
        </>
      )}
      {code === "UA" && (
        <>
          <rect y="0" width="24" height="9" fill="#0057b7" />
          <rect y="9" width="24" height="9" fill="#ffd700" />
        </>
      )}
      {code === "IR" && (
        <>
          <rect y="0" width="24" height="6" fill="#239f40" />
          <rect y="6" width="24" height="6" fill="#ffffff" />
          <rect y="12" width="24" height="6" fill="#da0000" />
          <circle cx="12" cy="9" r="1.6" fill="#da0000" />
        </>
      )}
      {code === "MY" && (
        <>
          <rect width="24" height="18" fill="#ffffff" />
          <rect y="0" width="24" height="2.6" fill="#cc0001" />
          <rect y="5.2" width="24" height="2.6" fill="#cc0001" />
          <rect y="10.4" width="24" height="2.6" fill="#cc0001" />
          <rect y="15.4" width="24" height="2.6" fill="#cc0001" />
          <rect width="12" height="10" fill="#010066" />
          <circle cx="6" cy="5" r="2.6" fill="#ffcc00" />
        </>
      )}
      {code === "PH" && (
        <>
          <rect y="0" width="24" height="9" fill="#0038a8" />
          <rect y="9" width="24" height="9" fill="#ce1126" />
          <polygon points="0,0 10,9 0,18" fill="#ffffff" />
          <circle cx="3.8" cy="9" r="1.6" fill="#fcd116" />
        </>
      )}
      {code === "SE" && (
        <>
          <rect width="24" height="18" fill="#006aa7" />
          <rect x="7" width="3" height="18" fill="#fecc00" />
          <rect y="7.5" width="24" height="3" fill="#fecc00" />
        </>
      )}
      {code === "NO" && (
        <>
          <rect width="24" height="18" fill="#ba0c2f" />
          <rect x="6" width="5" height="18" fill="#ffffff" />
          <rect y="6.5" width="24" height="5" fill="#ffffff" />
          <rect x="7" width="3" height="18" fill="#00205b" />
          <rect y="7.5" width="24" height="3" fill="#00205b" />
        </>
      )}
      {code === "DK" && (
        <>
          <rect width="24" height="18" fill="#c60c30" />
          <rect x="7" width="3" height="18" fill="#ffffff" />
          <rect y="7.5" width="24" height="3" fill="#ffffff" />
        </>
      )}
      {code === "GR" && (
        <>
          <rect width="24" height="18" fill="#0d5eaf" />
          <rect y="4" width="24" height="2.5" fill="#ffffff" />
          <rect y="9" width="24" height="2.5" fill="#ffffff" />
          <rect y="14" width="24" height="2.5" fill="#ffffff" />
          <rect width="10" height="10" fill="#0d5eaf" />
          <rect x="4" width="2" height="10" fill="#ffffff" />
          <rect y="4" width="10" height="2" fill="#ffffff" />
        </>
      )}
      {code === "IL" && (
        <>
          <rect width="24" height="18" fill="#ffffff" />
          <rect y="2" width="24" height="2.5" fill="#0038b8" />
          <rect y="13.5" width="24" height="2.5" fill="#0038b8" />
          <polygon points="12,5.5 15,11 9,11" fill="none" stroke="#0038b8" strokeWidth="1" />
          <polygon points="12,12.5 15,7 9,7" fill="none" stroke="#0038b8" strokeWidth="1" />
        </>
      )}
    </svg>
  );
}

interface LanguageSwitcherProps {
  direction?: "up" | "down";
  compact?: boolean;
  onGradient?: boolean;
}

export function LanguageSwitcher({ direction = "up", compact = false, onGradient = false }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const menuPos =
    direction === "down"
      ? "top-full right-0 mt-2"
      : "bottom-full left-0 mb-2";

  return (
    <div ref={wrapRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("footer.selectLanguage")}
        className={`inline-flex items-center border transition-colors cursor-pointer ${
          onGradient
            ? "border-white/25 bg-white/15 hover:bg-white/25 text-white"
            : "border-border-base bg-bg-surface hover:border-border-strong hover:bg-bg-elevated"
        } ${
          compact
            ? "gap-1.5 h-9 px-2.5 rounded-lg"
            : "gap-2.5 h-11 px-4 rounded-xl shadow-[var(--elevation-sm)]"
        }`}
      >
        <CountryFlag code={current.badge} size={compact ? 18 : 20} />
        <span
          className={
            compact
              ? `text-[12px] font-semibold uppercase ${onGradient ? "text-white" : "text-text-primary"}`
              : `text-[13px] font-medium ${onGradient ? "text-white" : "text-text-primary"}`
          }
        >
          {compact ? current.code.toUpperCase() : current.label}
        </span>
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`${onGradient ? "text-white/80" : "text-text-tertiary"} transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("footer.selectLanguage")}
          className={`notranslate absolute ${menuPos} w-56 max-h-72 overflow-y-auto rounded-2xl border border-border-base bg-bg-surface shadow-[var(--elevation-xl)] z-50 p-1.5 animate-fade-in-up`}
        >
          {LOCALES.map((l) => {
            const selected = l.code === locale;
            return (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setLocale(l.code);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    selected
                      ? "bg-bg-elevated text-text-primary font-semibold"
                      : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary font-medium"
                  }`}
                >
                  <CountryFlag code={l.badge} size={20} />
                  <span className="text-[13px]">{l.label}</span>
                  {selected && (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="ml-auto text-accent"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
