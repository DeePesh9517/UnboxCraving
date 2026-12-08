"use client";

import React from "react";

interface BrandLogoProps {
  storeName?: string;
  logoUrl?: string | null;
  compact?: boolean;
}

export function BrandLogo({
  storeName = "Unbox Craving",
  logoUrl,
  compact = false,
}: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={storeName}
          className="h-10 w-10 rounded-2xl object-cover shadow-md ring-2 ring-white"
        />
      ) : (
        <div
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF3B74] via-[#FF6B6B] to-[#FFB800] p-1.5 shadow-lg shadow-[#FF3B74]/25 ring-2 ring-white"
          title="Placeholder Logo — Easily replaceable in Admin Settings"
        >
          <svg
            viewBox="0 0 48 48"
            className="h-full w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Cupcake frosting popping out of gift box */}
            <path
              d="M15 20C15 14.8 18.8 11 24 11C29.2 11 33 14.8 33 20H15Z"
              fill="#FFFDF9"
            />
            <circle cx="24" cy="9.5" r="3" fill="#FFE066" />
            <circle cx="19" cy="16" r="1.4" fill="#FF3B74" />
            <circle cx="28" cy="15.5" r="1.4" fill="#14B884" />
            <circle cx="24" cy="17.5" r="1.4" fill="#7C5CFF" />
            {/* Open pastel bakery box */}
            <rect
              x="10"
              y="22"
              width="28"
              height="17"
              rx="4.5"
              fill="#FFF5F8"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <rect x="21.5" y="22" width="5" height="17" fill="#FFB800" />
            <path
              d="M8 22.5L13 18H35L40 22.5"
              stroke="#FFE066"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      {!compact && (
        <div className="leading-tight">
          <span className="font-display block text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-[#FF2E6B] via-[#FF6E4A] to-[#F59E0B] bg-clip-text text-transparent">
            {storeName}
          </span>
          <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8E6254]">
            Cakes &amp; Bakery Studio
          </span>
        </div>
      )}
    </div>
  );
}
