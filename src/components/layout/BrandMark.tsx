"use client";

import React from "react";

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d7a5f] to-[#0a5b48] text-white shadow-sm ring-1 ring-white/15"
    >
      <svg
        width={Math.round(size * 0.6)}
        height={Math.round(size * 0.6)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3a9 9 0 0 1 8.48 6" />
        <path d="M21 5v4h-4" />
        <path d="M20.5 14a9 9 0 0 1-14.2 4.6" />
        <path d="M3 15.5v4h4" />
        <path d="M3.5 10A9 9 0 0 1 12 3" />
        <path d="M9.5 13.5c0-2.8 2.2-5 5-5 0 2.8-2.2 5-5 5Z" fill="currentColor" fillOpacity="0.28" />
        <path d="M9.5 13.5l2.8-2.8" />
      </svg>
    </div>
  );
}
