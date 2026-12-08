"use client";

import React from "react";

interface BrandLogoProps {
  storeName?: string;
  logoUrl?: string | null;
  compact?: boolean;
}

export function BrandLogo({
  storeName = "Unbox Cravings - by Meenu's Kitchen",
  logoUrl = "/images/logo.png",
  compact = false,
}: BrandLogoProps) {
  const effectiveLogo = logoUrl?.trim() || "/images/logo.png";

  // Split "Unbox Cravings - by Meenu's Kitchen" into primary + subtitle cleanly
  const dashSplit = storeName.split(/\s*[-–—]\s*/);
  const primaryTitle = dashSplit[0] || "Unbox Cravings";
  const subtitle =
    dashSplit.length > 1
      ? dashSplit.slice(1).join(" - ")
      : "by Meenu's Kitchen";

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 select-none">
      <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-[#FAF5F0] shadow-md shadow-[#5B2D1B]/15 ring-2 ring-[#FF3B74]/25 overflow-hidden">
        <img
          src={effectiveLogo}
          alt={storeName}
          className="h-full w-full object-contain"
        />
      </div>

      {!compact && (
        <div className="leading-tight">
          <span className="font-display block text-lg sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-[#FF2E6B] via-[#FF6E4A] to-[#D97706] bg-clip-text text-transparent">
            {primaryTitle}
          </span>
          <span className="block text-[11px] sm:text-xs font-bold tracking-wide text-[#6E3B28]">
            {subtitle}
          </span>
        </div>
      )}
    </div>
  );
}
