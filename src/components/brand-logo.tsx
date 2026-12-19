"use client";

import React, { useState, useSyncExternalStore } from "react";
import {
  subscribeSettings,
  getSettingsSnapshot,
  getEmptySettingsSnapshot,
} from "@/lib/settings";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 32, className = "" }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Back folder */}
      <path
        d="M91 155
           C91 128 112 108 139 108
           H225
           C241 108 253 115 265 130
           L286 153
           H373
           C397 153 416 172 416 196
           V359
           H91 Z"
        fill="#087CF5"
        stroke="#101A30"
        strokeWidth="12"
        strokeLinejoin="round"
      />

      {/* Back folder highlight */}
      <path
        d="M108 166
           C108 146 123 126 145 126
           H222
           C238 126 247 136 260 151"
        stroke="#36B9FF"
        strokeWidth="9"
        strokeLinecap="round"
      />

      {/* Document */}
      <path
        d="M171 177
           H354
           C370 177 381 189 381 205
           V299
           H163
           V188
           C163 182 166 177 171 177 Z"
        fill="#FFFFFF"
        stroke="#101A30"
        strokeWidth="11"
        strokeLinejoin="round"
      />

      {/* Folded document corner */}
      <path
        d="M354 177 V217 H381"
        fill="#DCEBFF"
        stroke="#101A30"
        strokeWidth="9"
        strokeLinejoin="round"
      />

      {/* Document lines */}
      <path
        d="M207 224 H331
           M207 253 H341"
        stroke="#8998B8"
        strokeWidth="11"
        strokeLinecap="round"
      />

      {/* Main folder body */}
      <path
        d="M87 263
           C87 239 106 220 130 220
           H220
           C237 220 248 227 260 240
           L281 260
           H388
           C412 260 431 279 431 303
           V371
           C431 395 412 414 388 414
           H130
           C106 414 87 395 87 371 Z"
        fill="#101A30"
        stroke="#101A30"
        strokeWidth="12"
        strokeLinejoin="round"
      />

      {/* Purple lower accent */}
      <path
        d="M279 407
           H388
           C406 407 424 392 424 371
           V309
           L424 339
           C424 358 414 373 398 382
           L279 407 Z"
        fill="#713BFA"
      />

      {/* Blue edge accent */}
      <path
        d="M101 276
           C110 252 125 239 150 239
           H219"
        stroke="#20B7FF"
        strokeWidth="9"
        strokeLinecap="round"
      />

      {/* Terminal prompt */}
      <path
        d="M170 296 L218 336 L170 376"
        stroke="#FFFFFF"
        strokeWidth="17"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M235 376 H292"
        stroke="#FFFFFF"
        strokeWidth="17"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface BrandLogoProps {
  size?: number;
  iconOnly?: boolean;
  className?: string;
  textClassName?: string;
}

export function BrandLogo({
  size = 34,
  iconOnly = false,
  className = "",
  textClassName = "text-lg",
}: BrandLogoProps) {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getEmptySettingsSnapshot
  );
  const [cracked, setCracked] = useState(false);

  const handleCrack = () => {
    if (!settings.winterSnow || cracked) return;
    setCracked(true);
    setTimeout(() => setCracked(false), 6000);
  };

  return (
    <span
      onPointerDown={handleCrack}
      className={`relative inline-flex items-center gap-2 shrink-0 ${className}`}
    >
      <span className="relative inline-flex shrink-0">
        <BrandMark size={size} className="shrink-0" />
        {/* Winter snow cap resting on top of the logo mark — cracks & drops when clicked */}
        {settings.winterSnow && (
          <svg
            width={Math.round(size * 0.9)}
            height={Math.round(size * 0.34)}
            viewBox="0 0 36 14"
            fill="none"
            aria-hidden="true"
            className={`pointer-events-none absolute -top-1 left-0.5 drop-shadow-[0_1px_1px_rgba(15,23,42,0.18)] transition-all duration-300 ${
              cracked
                ? "translate-y-4 opacity-0 scale-90 rotate-6"
                : "translate-y-0 opacity-100 scale-100"
            }`}
          >
            <path
              d="M2 8.5C2 5 6.5 2 11.5 2.5C14.5 2.8 16.5 4.2 19.5 3.6C23 2.9 26 4.5 27.5 6.8C29 9 27 11.5 24 10.5C21.5 9.6 19.5 11.8 16.5 10.5C14 9.4 11.5 11.5 8.5 10C5.5 8.5 3.5 11 2 8.5Z"
              fill="#F8FAFC"
              stroke="#BAE6FD"
              strokeWidth="1.1"
            />
          </svg>
        )}
      </span>
      {!iconOnly && (
        <span className={`font-bold tracking-tight text-text-primary leading-none ${textClassName}`}>
          Files<span className="text-[#087CF5]">Wow</span>
        </span>
      )}
    </span>
  );
}
