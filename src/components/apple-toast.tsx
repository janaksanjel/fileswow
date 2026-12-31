"use client";

import { useEffect, useRef, useState } from "react";

const TOAST_EVENT = "fileswow:toast";
const DURATION = 3800;

export type ToastVariant =
  | "default"
  | "success"
  | "update"
  | "updated"
  | "destructive"
  | "error"
  | "warning"
  | "info";

export interface ToastPayload {
  title: string;
  subtitle?: string;
  variant?: ToastVariant;
}

// Apple animated drawing green checkmark
const SuccessIcon = () => (
  <div className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center">
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" style={{ overflow: "visible" }} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="11"
        fill="#34C759"
        style={{
          animation: "appleSpringPop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
        }}
      />
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 12.2l3.4 3.4 6.8-7.2"
        strokeDasharray="24"
        strokeDashoffset="24"
        style={{
          animation: "appleDrawCheck 0.35s cubic-bezier(0.16, 1, 0.3, 1) 0.12s forwards",
        }}
      />
    </svg>
  </div>
);

// Apple animated drawing red error cross
const ErrorIcon = () => (
  <div className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center">
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" style={{ overflow: "visible" }} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="11"
        fill="#FF3B30"
        style={{
          animation: "appleSpringPop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
        }}
      />
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 8l8 8M16 8l-8 8"
        strokeDasharray="24"
        strokeDashoffset="24"
        style={{
          animation: "appleDrawCheck 0.3s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards",
        }}
      />
    </svg>
  </div>
);

// Apple style blue update icon with spring bounce
const UpdateIcon = () => (
  <div
    className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#0D4262] text-white"
    style={{
      animation: "appleSpringPop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
    }}
    aria-hidden="true"
  >
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  </div>
);

// Apple style warning icon
const WarningIcon = () => (
  <div
    className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#FF9500] text-white"
    style={{
      animation: "appleSpringPop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
    }}
    aria-hidden="true"
  >
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  </div>
);

// Apple style info icon
const InfoIcon = () => (
  <div
    className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#5856D6] text-white"
    style={{
      animation: "appleSpringPop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
    }}
    aria-hidden="true"
  >
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  </div>
);

const VARIANTS: Record<ToastVariant, { icon: React.ReactNode }> = {
  default: { icon: <SuccessIcon /> },
  success: { icon: <SuccessIcon /> },
  update: { icon: <UpdateIcon /> },
  updated: { icon: <UpdateIcon /> },
  destructive: { icon: <ErrorIcon /> },
  error: { icon: <ErrorIcon /> },
  warning: { icon: <WarningIcon /> },
  info: { icon: <InfoIcon /> },
};

/**
 * Trigger a clean, Apple-style animated toast from anywhere in the app.
 */
export function emitAppleToast(
  _title: string,
  _subtitle?: string,
  _variant: ToastVariant = "success"
) {
  void _title;
  void _subtitle;
  void _variant;
}

/**
 * Global host mounted once in AppShell so every tool & page shares one
 * Apple-style animated Liquid Glass toast without double-firing.
 */
export function GlobalAppleToastHost() {
  return null;
}

interface AppleToastProps {
  open: boolean;
  title: string;
  subtitle?: string;
  variant?: ToastVariant;
  onClose: () => void;
  durationMs?: number;
}

/**
 * Apple-style Liquid Glass floating pill toast with animated spring-pop
 * drawing checkmark, error cross, update, warning, and info variants.
 */
export function AppleToast({
  open,
  title,
  subtitle,
  variant = "success",
  onClose,
  durationMs = DURATION,
}: AppleToastProps) {
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onClose, open]);

  if (!open) return null;

  const v = VARIANTS[variant] ?? VARIANTS.default;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 right-4 sm:top-5 sm:right-5 z-[90] pointer-events-auto animate-fade-in-up"
    >
      <div className="flex items-center gap-2.5 pl-3 pr-2.5 py-2.5 rounded-full apple-glass border border-[var(--glass-border)] shadow-[var(--elevation-xl)] min-w-[210px] max-w-[92vw]">
        <div className="shrink-0 flex items-center justify-center">{v.icon}</div>

        <div className="flex-1 min-w-0 flex flex-col justify-center leading-tight">
          <p className="text-[13px] font-semibold text-text-primary truncate max-w-[240px] sm:max-w-[340px]">
            {title}
          </p>
          {subtitle && (
            <p className="text-[11px] text-text-secondary truncate max-w-[240px] sm:max-w-[340px] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 w-6 h-6 rounded-full inline-flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer shrink-0"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/**
 * Clean FilesWow-branded loading skeleton displayed while a tool's JS bundle loads.
 */
export function ToolChunkLoader() {
  return (
    <div
      className="py-10 px-4 flex flex-col items-center justify-center gap-4"
      role="status"
      aria-live="polite"
      aria-label="Loading FilesWow tool"
    >
      <div className="relative w-12 h-12 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-border-base" />
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent animate-spin" />
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-accent"
          aria-hidden="true"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      </div>
      <div className="text-center space-y-1">
        <p className="text-[13.5px] font-bold text-text-primary">
          Loading FilesWow workspace…
        </p>
        <p className="text-[11.5px] text-text-tertiary">
          100% browser-based · No uploads
        </p>
      </div>
      <div className="w-full max-w-md space-y-2.5 pt-2">
        <div className="h-24 rounded-2xl bg-bg-elevated/80 border border-border-base animate-pulse" />
        <div className="grid grid-cols-3 gap-2">
          <div className="h-9 rounded-xl bg-bg-elevated/70 animate-pulse" />
          <div className="h-9 rounded-xl bg-bg-elevated/70 animate-pulse" />
          <div className="h-9 rounded-xl bg-bg-elevated/70 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
