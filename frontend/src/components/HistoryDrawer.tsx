"use client";

import { AnimatePresence, motion } from "motion/react";
import { Clock, FileText, Loader2, RefreshCw, X } from "lucide-react";
import { SavedReportSummary } from "@/types/events";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  reports: SavedReportSummary[];
  loading: boolean;
  activeReportId: string | null;
  onSelectReport: (id: string) => void;
  onRefresh: () => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  reports,
  loading,
  activeReportId,
  onSelectReport,
  onRefresh,
}: HistoryDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-black/10 bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-black/[0.08] px-6 py-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[#111111]">
                  Intelligence Archive
                </h2>
                <p className="mt-0.5 text-xs text-[#71717A]">
                  Persisted PostgreSQL briefs &amp; LangGraph runs
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onRefresh}
                  title="Refresh reports"
                  className="rounded-full border border-black/10 p-2 text-[#52525B] transition hover:bg-neutral-100 hover:text-[#111111]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  title="Close drawer"
                  className="rounded-full border border-black/10 p-2 text-[#52525B] transition hover:bg-neutral-100 hover:text-[#111111]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Report List */}
            <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
              {loading && reports.length === 0 ? (
                <div className="flex h-40 items-center justify-center gap-2 text-xs text-[#71717A]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading saved reports...
                </div>
              ) : reports.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/15 p-8 text-center">
                  <FileText className="mx-auto h-6 w-6 text-[#A1A1AA]" />
                  <p className="mt-2 text-sm font-medium text-[#111111]">
                    No saved reports yet
                  </p>
                  <p className="mt-1 text-xs text-[#71717A]">
                    Run a reconnaissance query to store your first verified memo.
                  </p>
                </div>
              ) : (
                reports.map((item) => {
                  const isSelected = activeReportId === item.id;
                  const formattedDate = new Date(item.created_at).toLocaleDateString(
                    undefined,
                    { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
                  );

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectReport(item.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-black/[0.08] bg-white text-[#111111] hover:border-black/25 hover:bg-neutral-50"
                      }`}
                    >
                      <p className="line-clamp-2 text-sm font-medium leading-snug">
                        {item.target_query}
                      </p>
                      <div
                        className={`mt-2.5 flex items-center justify-between text-[11px] ${
                          isSelected ? "text-neutral-300" : "text-[#71717A]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formattedDate}
                        </span>
                        <span className="font-mono">
                          {item.angles?.length || 4} tracks
                          {item.duration_ms ? ` · ${(item.duration_ms / 1000).toFixed(1)}s` : ""}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}