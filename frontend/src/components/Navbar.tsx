"use client";

import { History } from "lucide-react";

interface NavbarProps {
  reportCount: number;
  onOpenDrawer: () => void;
}

export function Navbar({ reportCount, onOpenDrawer }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        {/* Left: Geometric Radial Logo + Wordmark */}
        <a href="#" className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 text-[#111111]"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M19.07 4.93l-2.83 2.83M7.76 16.24l-2.83 2.83" />
          </svg>
          <span className="text-sm font-bold tracking-[0.16em] text-[#111111] uppercase">
            RECON
          </span>
        </a>

        {/* Center: Minimal Navigation Links */}
        <nav className="hidden items-center gap-8 text-xs font-medium text-[#52525B] md:flex">
          <a href="#pipeline" className="transition hover:text-[#111111]">
            Map-Reduce Pipeline
          </a>
          <a href="#memo" className="transition hover:text-[#111111]">
            Verified Intelligence
          </a>
          <a href="#architecture" className="transition hover:text-[#111111]">
            Architecture
          </a>
        </nav>

        {/* Right: Pill Archive Drawer Trigger */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98]"
          >
            <History className="h-3.5 w-3.5" />
            <span>Past Reports</span>
            {reportCount > 0 && (
              <span className="rounded-full bg-white/15 px-1.5 py-0.2 font-mono text-[10px]">
                {reportCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}