"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AuroraStage } from "@/components/AuroraStage";
import { ReportView } from "@/components/ReportView";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import {
  ResearchTrack,
  SavedReportDetail,
  SavedReportSummary,
  StreamPayload,
} from "@/types/events";

const SAMPLE_QUERIES = [
  "Cursor vs GitHub Copilot for enterprise engineering teams",
  "Supabase vs Neon for serverless Postgres startups",
  "Linear vs Jira pricing, features, and migration friction",
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [stageLabel, setStageLabel] = useState("");
  const [tracks, setTracks] = useState<ResearchTrack[]>([]);
  const [report, setReport] = useState("");
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [error, setError] = useState("");

  // Side Drawer & PostgreSQL History State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedReports, setSavedReports] = useState<SavedReportSummary[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [activeReportId, setActiveReportId] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const fetchReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const res = await fetch(`${apiUrl}/api/reports?limit=25`);
      if (res.ok) {
        const data = await res.json();
        setSavedReports(data.reports || []);
      }
    } catch {
      // Fail silently if backend is still starting up
    } finally {
      setLoadingReports(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  async function handleSelectSavedReport(id: string) {
    try {
      const res = await fetch(`${apiUrl}/api/reports/${id}`);
      if (!res.ok) return;
      const detail: SavedReportDetail = await res.json();

      setActiveReportId(detail.id);
      setActiveQuery(detail.target_query);
      setQuery(detail.target_query);
      setDurationMs(detail.duration_ms);
      setTracks(
        (detail.angles || []).map((a) => ({
          ...a,
          done: true,
        }))
      );
      setReport(detail.final_report);
      setStageLabel("Loaded from PostgreSQL Archive");
      setError("");
      setDrawerOpen(false);
    } catch {
      setError("Could not load archived report.");
    }
  }

  async function runAnalysis(targetQuery: string) {
    if (!targetQuery.trim() || isRunning) return;

    setIsRunning(true);
    setActiveQuery(targetQuery);
    setActiveReportId(null);
    setStageLabel("Planner decomposing research tracks...");
    setTracks([]);
    setReport("");
    setDurationMs(null);
    setError("");

    try {
      const response = await fetch(`${apiUrl}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: targetQuery }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`API error (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const rawEvents = buffer.split("\n\n");
        buffer = rawEvents.pop() || "";

        for (const raw of rawEvents) {
          if (!raw.startsWith("data: ")) continue;
          const payload: StreamPayload = JSON.parse(raw.slice(6));

          if (payload.node === "planner") {
            setTracks(payload.angles.map((a) => ({ ...a, done: false })));
            setStageLabel("Map Phase: Parallel workers scanning web...");
          } else if (payload.node === "research_worker") {
            setTracks((prev) =>
              prev.map((t) =>
                t.topic === payload.completed_topic ? { ...t, done: true } : t
              )
            );
          } else if (payload.node === "fact_checker") {
            setStageLabel("Fact-Checker auditing citations & synthesizing memo...");
          } else if (payload.node === "report_writer") {
            setReport(payload.final_report);
          } else if (payload.node === "done") {
            setStageLabel("Reconnaissance Complete");
            if (payload.duration_ms) setDurationMs(payload.duration_ms);
            if (payload.report_id) setActiveReportId(payload.report_id);
            fetchReports();
          } else if (payload.node === "error") {
            setError(payload.message);
          }
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to connect to API");
    } finally {
      setIsRunning(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runAnalysis(query);
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        reportCount={savedReports.length}
        onOpenDrawer={() => {
          fetchReports();
          setDrawerOpen(true);
        }}
      />

      <HistoryDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        reports={savedReports}
        loading={loadingReports}
        activeReportId={activeReportId}
        onSelectReport={handleSelectSavedReport}
        onRefresh={fetchReports}
      />

      {/* Centered Gilion-Style Hero */}
      <section className="mx-auto max-w-4xl px-6 pt-16 pb-12 text-center sm:pt-24 sm:pb-16">
        <h1 className="text-4xl font-semibold tracking-[-0.035em] text-[#111111] sm:text-6xl leading-[1.06]">
          Accelerating
          <br />
          intelligence
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-[#52525B] sm:text-base">
          Reach high-conviction strategic decisions with parallel AI reconnaissance
          and verified market citations.
        </p>

        {/* Pill Search Bar & Dual Pill Actions */}
        <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-2xl">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-full sm:border sm:border-black/15 sm:bg-white sm:p-1.5 sm:shadow-xs focus-within:border-black">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-3 left-4 h-4 w-4 text-[#8A8A8E]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter a competitor, product comparison, or market thesis..."
                className="w-full rounded-full border border-black/15 bg-white py-2.5 pr-4 pl-10 text-sm text-[#111111] placeholder:text-[#8A8A8E] focus:border-black focus:outline-none sm:border-none"
                required
              />
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="submit"
                disabled={isRunning}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {isRunning ? "Running Recon..." : "Get intelligence"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="rounded-full border border-black/20 bg-white px-4 py-2.5 text-xs font-medium text-[#111111] transition hover:bg-neutral-50"
              >
                Browse archive
              </button>
            </div>
          </div>
        </form>

        {/* Sample Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              disabled={isRunning}
              onClick={() => {
                setQuery(sample);
                runAnalysis(sample);
              }}
              className="rounded-full border border-black/[0.08] bg-neutral-50 px-3.5 py-1 text-xs text-[#52525B] transition hover:border-black/25 hover:text-[#111111] disabled:opacity-50"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="mx-auto mt-6 max-w-xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <strong>Error:</strong> {error}
          </div>
        )}
      </section>

      {/* Iridescent Aurora Showcase Stage */}
      <AuroraStage
        tracks={tracks}
        stageLabel={stageLabel}
        durationMs={durationMs}
        activeQuery={activeQuery}
        isRunning={isRunning}
      />

      {/* Verified Report Section */}
      <ReportView markdown={report} query={activeQuery} />

      {/* Bottom Gilion-Style Dual Feature Cards (Architecture Overview) */}
      <section id="architecture" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 grid gap-6 md:grid-cols-12">
          <div className="md:col-span-6">
            <h2 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl leading-[1.15]">
              Engineered Precision{" "}
              <span className="block text-[#8A8A8E]">
                Multi-agent fan-out rooted in strict source verification
              </span>
            </h2>
          </div>
          <div className="md:col-span-6">
            <p className="text-sm leading-relaxed text-[#52525B]">
              Instead of relying on single-shot LLM hallucinations, ReconAgent decomposes
              every query into concurrent search vectors, caches raw web telemetry in Redis,
              and checkpoints verified briefs into PostgreSQL.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Left Sage-Gold Aurora Card */}
          <div className="aurora-sage flex flex-col justify-between rounded-2xl p-7 text-white">
            <div>
              <h3 className="text-lg font-semibold">Parallel Map-Reduce</h3>
              <p className="text-sm text-white/80">
                4 concurrent research workers on Groq LPU
              </p>
            </div>
            <div className="my-6 rounded-xl border border-white/10 bg-[#111214]/95 p-5 shadow-xl">
              <p className="text-[11px] text-neutral-400 uppercase">Inference Stack</p>
              <p className="mt-1 font-mono text-2xl font-semibold">GPT-OSS 120B / 20B</p>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-xs">
                <div>
                  <span className="block text-[10px] text-neutral-400">Workers</span>
                  <span className="font-mono font-medium">4x Parallel</span>
                </div>
                <div>
                  <span className="block text-[10px] text-neutral-400">Search Cache</span>
                  <span className="font-mono font-medium">Redis 24h</span>
                </div>
                <div>
                  <span className="block text-[10px] text-neutral-400">Auditor</span>
                  <span className="font-mono font-medium">Qwen 3.8</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="rounded-full border border-white/40 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                Run Query
              </button>
            </div>
          </div>

          {/* Right Plum-Emerald Aurora Card */}
          <div className="aurora-plum flex flex-col justify-between rounded-2xl p-7 text-white">
            <div>
              <h3 className="text-lg font-semibold">Persistent Memory</h3>
              <p className="text-sm text-white/80">
                Durable LangGraph state &amp; instant report recall
              </p>
            </div>
            <div className="my-6 rounded-xl border border-white/10 bg-[#111214]/95 p-5 shadow-xl">
              <p className="text-[11px] text-neutral-400 uppercase">Archived Briefs</p>
              <p className="mt-1 font-mono text-2xl font-semibold">
                {savedReports.length} Reports
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-xs">
                <div>
                  <span className="block text-[10px] text-neutral-400">Database</span>
                  <span className="font-mono font-medium">PostgreSQL 16</span>
                </div>
                <div>
                  <span className="block text-[10px] text-neutral-400">Checkpoints</span>
                  <span className="font-mono font-medium">AsyncSaver</span>
                </div>
                <div>
                  <span className="block text-[10px] text-neutral-400">Export</span>
                  <span className="font-mono font-medium">GFM Markdown</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="rounded-full border border-white/40 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                Open Archive
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}