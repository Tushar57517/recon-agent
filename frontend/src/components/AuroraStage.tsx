"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Cpu,
  FileCheck2,
  Flag,
  Globe,
  Loader2,
  Radio,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ResearchTrack } from "@/types/events";

interface AuroraStageProps {
  tracks: ResearchTrack[];
  stageLabel: string;
  durationMs: number | null;
  activeQuery: string;
  isRunning?: boolean;
}

type InspectTarget =
  | { type: "planner" }
  | { type: "worker"; index: number }
  | { type: "auditor" }
  | { type: "writer" };

const DEFAULT_LANES: ResearchTrack[] = [
  {
    topic: "Pricing & Packaging",
    query: "Awaiting planner decomposition...",
    goal: "Compare pricing tiers, seat costs, and usage limits.",
    done: false,
  },
  {
    topic: "Core Tech & Moat",
    query: "Awaiting planner decomposition...",
    goal: "Analyze architecture, performance, and technical differentiation.",
    done: false,
  },
  {
    topic: "Enterprise & Security",
    query: "Awaiting planner decomposition...",
    goal: "Evaluate compliance, SOC2, SSO, and deployment controls.",
    done: false,
  },
  {
    topic: "Sentiment & Positioning",
    query: "Awaiting planner decomposition...",
    goal: "Synthesize developer reviews, switching friction, and market fit.",
    done: false,
  },
];

export function AuroraStage({
  tracks,
  stageLabel,
  durationMs,
  activeQuery,
  isRunning = false,
}: AuroraStageProps) {
  const [selected, setSelected] = useState<InspectTarget | null>(null);
  const [liveElapsedMs, setLiveElapsedMs] = useState<number>(0);

  // Live stopwatch while reconnaissance is running
  useEffect(() => {
    if (!isRunning) {
      setLiveElapsedMs(0);
      return;
    }
    const start = performance.now();
    const timer = setInterval(() => {
      setLiveElapsedMs(Math.floor(performance.now() - start));
    }, 100);
    return () => clearInterval(timer);
  }, [isRunning]);

  const lanes = tracks.length > 0 ? tracks : DEFAULT_LANES;
  const hasRealTracks = tracks.length > 0;
  const completedCount = tracks.filter((t) => t.done).length;
  const allWorkersDone = hasRealTracks && completedCount === tracks.length;

  // Derive pipeline phase states from stageLabel & track progress
  const phase = useMemo(() => {
    const lower = stageLabel.toLowerCase();
    const isComplete =
      lower.includes("complete") || lower.includes("archive") || durationMs !== null;
    const isAuditing =
      !isComplete && (lower.includes("fact-checker") || allWorkersDone);
    const isMapping = !isComplete && !isAuditing && hasRealTracks;
    const isPlanning =
      !isComplete && !isAuditing && !isMapping && (isRunning || lower.includes("planner"));

    return {
      isIdle: !isPlanning && !isMapping && !isAuditing && !isComplete,
      isPlanning,
      isMapping,
      isAuditing,
      isComplete,
    };
  }, [stageLabel, durationMs, allWorkersDone, hasRealTracks, isRunning]);

  // Overall progress percentage for the runner bar
  const progressPercent = useMemo(() => {
    if (phase.isComplete) return 100;
    if (phase.isAuditing) return 84;
    if (phase.isMapping) {
      const workerRatio = tracks.length > 0 ? completedCount / tracks.length : 0;
      return Math.round(22 + workerRatio * 52); // 22% -> 74%
    }
    if (phase.isPlanning) return 14;
    return 0;
  }, [phase, tracks.length, completedCount]);

  const displayedLatency = durationMs
    ? `${(durationMs / 1000).toFixed(1)}s`
    : isRunning
      ? `${(liveElapsedMs / 1000).toFixed(1)}s`
      : "Ready";

  // Build inspector details for whichever node the user clicked
  const inspectorContent = useMemo(() => {
    if (!selected) return null;
    if (selected.type === "planner") {
      return {
        badge: "NODE 01 · PLANNER",
        model: "openai/gpt-oss-120b (reasoning: medium)",
        title: "Strategic Query Decomposition",
        detail: activeQuery
          ? `Decomposed "${activeQuery}" into ${lanes.length} mutually exclusive search vectors.`
          : "Splits any market or competitor thesis into 3–5 non-overlapping research angles via structured Pydantic output.",
      };
    }
    if (selected.type === "worker") {
      const lane = lanes[selected.index] || lanes[0];
      return {
        badge: `WORKER 0${selected.index + 1} · MAP BRANCH`,
        model: "openai/gpt-oss-20b + DuckDuckGo (Semaphore: 3)",
        title: lane.topic,
        detail: `Query: "${lane.query}" — Goal: ${lane.goal}`,
      };
    }
    if (selected.type === "auditor") {
      return {
        badge: "NODE 03 · FACT-CHECKER",
        model: "qwen/qwen3.8-27b (reasoning: hidden)",
        title: "Citation Audit & Contradiction Resolution",
        detail:
          "Strips any claim or pricing figure lacking an explicit source URL and resolves conflicts across parallel worker briefs.",
      };
    }
    return {
      badge: "NODE 04 · FINISH LINE",
      model: "openai/gpt-oss-120b + PostgreSQL 16",
      title: "Executive Memo Synthesis & Persistence",
      detail:
        "Compiles verified facts into a GFM Markdown comparison memo and checkpoints state into PostgreSQL.",
    };
  }, [selected, activeQuery, lanes]);

  // SVG Y coordinates for up to 5 worker lanes (viewBox height 260)
  const laneYCoords = useMemo(() => {
    const count = lanes.length;
    if (count === 3) return [52, 130, 208];
    if (count === 5) return [30, 80, 130, 180, 230];
    return [38, 99, 161, 222]; // default 4 lanes
  }, [lanes.length]);

  return (
    <section id="pipeline" className="mx-auto max-w-6xl px-6">
      {/* Main Iridescent Aurora Container */}
      <div className="aurora-hero relative overflow-hidden rounded-2xl p-5 sm:p-9">
        {/* Top Stage Pill */}
        <div className="mb-5 flex items-center justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-4 py-1 text-xs font-medium text-white backdrop-blur-md">
            <span
              className={`h-2 w-2 rounded-full ${
                isRunning
                  ? "animate-ping bg-amber-300"
                  : phase.isComplete
                    ? "bg-emerald-400"
                    : "bg-white/70"
              }`}
            />
            <span>{stageLabel || "Map-Reduce Reconnaissance Graph"}</span>
          </div>
        </div>

        {/* Dark Glassmorphic Telemetry Frame */}
        <div className="mx-auto max-w-5xl rounded-xl border border-white/10 bg-[#111214]/95 p-5 text-white shadow-2xl backdrop-blur-md sm:p-7">
          {/* Header Metrics Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-neutral-400 uppercase">
                Active Target Thesis
              </p>
              <p className="mt-1 truncate text-base font-semibold tracking-tight text-white sm:text-lg">
                {activeQuery || "Select a sample query or enter a market thesis above"}
              </p>
            </div>

            <div className="flex items-center gap-6">
              <div>
                <p className="text-[10px] tracking-wider text-neutral-400 uppercase">
                  Parallel Tracks
                </p>
                <p className="font-mono text-xl font-semibold text-white">
                  {hasRealTracks ? `${completedCount}/${tracks.length}` : "4x"}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-wider text-neutral-400 uppercase">
                  Latency
                </p>
                <p
                  className={`font-mono text-xl font-semibold ${
                    phase.isComplete
                      ? "text-emerald-400"
                      : isRunning
                        ? "text-amber-300"
                        : "text-neutral-300"
                  }`}
                >
                  {displayedLatency}
                </p>
              </div>
            </div>
          </div>

          {/* Signal Runner Track Bar (Start -> Map Fan-Out -> Audit -> Finish Line) */}
          <div className="mt-5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 text-amber-300" />
                Signal Relay Progress
              </span>
              <span className="font-mono text-xs text-white">{progressPercent}%</span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-400 to-teal-300"
                initial={{ width: "0%" }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 22 }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] font-mono text-neutral-500 uppercase">
              <span className={phase.isPlanning || hasRealTracks ? "text-neutral-200" : ""}>
                01 Plan
              </span>
              <span className={phase.isMapping || allWorkersDone ? "text-neutral-200" : ""}>
                02 Fan-Out ({completedCount}/{lanes.length})
              </span>
              <span className={phase.isAuditing || phase.isComplete ? "text-neutral-200" : ""}>
                03 Audit
              </span>
              <span className={phase.isComplete ? "text-emerald-400 font-semibold" : ""}>
                04 Finish
              </span>
            </div>
          </div>

          {/* Interactive Map-Reduce DAG Stage */}
          <div className="relative mt-6 grid items-center gap-4 lg:grid-cols-12">
            {/* LEFT COLUMN: PLANNER NODE (Cols 1-3) */}
            <div className="lg:col-span-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.99 }}
                onClick={() =>
                  setSelected((prev) =>
                    prev?.type === "planner" ? null : { type: "planner" }
                  )
                }
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selected?.type === "planner"
                    ? "border-amber-300/70 bg-amber-400/10"
                    : phase.isPlanning
                      ? "border-amber-300/50 bg-white/[0.05] shadow-[0_0_25px_rgba(251,191,36,0.15)]"
                      : hasRealTracks || phase.isComplete
                        ? "border-emerald-500/35 bg-white/[0.03]"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  {phase.isPlanning ? (
                    <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                  ) : hasRealTracks || phase.isComplete ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <span className="font-mono text-[10px] text-neutral-500">START</span>
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold text-white">Planner Node</p>
                <p className="mt-0.5 font-mono text-[11px] text-neutral-400">
                  GPT-OSS-120B
                </p>
                <p className="mt-2 text-xs text-neutral-400">
                  {phase.isPlanning
                    ? "Splitting thesis into tracks..."
                    : hasRealTracks
                      ? `Spawned ${lanes.length} parallel branches`
                      : "Decomposes target query"}
                </p>
              </motion.button>
            </div>

            {/* SVG FAN-OUT BEZIER CONNECTORS (Desktop Only - Col 4) */}
            <div className="hidden h-[260px] lg:col-span-1 lg:block">
              <svg
                viewBox="0 0 80 260"
                className="h-full w-full overflow-visible"
                preserveAspectRatio="none"
              >
                {laneYCoords.map((targetY, idx) => {
                  const pathId = `fanout-path-${idx}`;
                  const d = `M 0 130 C 40 130, 40 ${targetY}, 80 ${targetY}`;
                  const laneDone = lanes[idx]?.done || phase.isComplete;
                  const laneActive = phase.isMapping && !laneDone;

                  return (
                    <g key={pathId}>
                      <path
                        id={pathId}
                        d={d}
                        fill="none"
                        stroke={
                          laneDone
                            ? "rgba(52, 211, 153, 0.55)"
                            : laneActive
                              ? "rgba(251, 191, 36, 0.45)"
                              : "rgba(255, 255, 255, 0.12)"
                        }
                        strokeWidth={laneDone || laneActive ? "2" : "1.5"}
                        strokeDasharray={laneActive ? "4 4" : undefined}
                      />
                      {(laneActive || phase.isPlanning) && (
                        <circle r="3.5" fill="#fbbf24">
                          <animateMotion
                            dur={`${1.1 + idx * 0.18}s`}
                            repeatCount="indefinite"
                            path={d}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* CENTER COLUMN: PARALLEL MAP WORKER LANES (Cols 5-8) */}
            <div className="space-y-2.5 lg:col-span-4">
              {lanes.map((lane, idx) => {
                const isSelected =
                  selected?.type === "worker" && selected.index === idx;
                const laneDone = lane.done || phase.isComplete;
                const laneScanning = phase.isMapping && !laneDone;

                return (
                  <motion.button
                    key={`${lane.topic}-${idx}`}
                    type="button"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    whileHover={{ scale: 1.01 }}
                    onClick={() =>
                      setSelected((prev) =>
                        prev?.type === "worker" && prev.index === idx
                          ? null
                          : { type: "worker", index: idx }
                      )
                    }
                    className={`relative w-full overflow-hidden rounded-lg border px-3.5 py-2.5 text-left transition ${
                      isSelected
                        ? "border-amber-300/70 bg-amber-400/10"
                        : laneDone
                          ? "border-emerald-500/35 bg-emerald-500/[0.04]"
                          : laneScanning
                            ? "border-amber-300/40 bg-white/[0.04]"
                            : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    }`}
                  >
                    {/* Animated shimmer runner inside active scanning track */}
                    {laneScanning && (
                      <motion.div
                        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-300/15 to-transparent"
                        animate={{ x: ["-100%", "350%"] }}
                        transition={{
                          duration: 1.4,
                          repeat: Infinity,
                          ease: "linear",
                          delay: idx * 0.2,
                        }}
                      />
                    )}

                    <div className="relative flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Globe
                          className={`h-3.5 w-3.5 shrink-0 ${
                            laneDone
                              ? "text-emerald-400"
                              : laneScanning
                                ? "text-amber-300"
                                : "text-neutral-500"
                          }`}
                        />
                        <span className="truncate text-xs font-semibold text-white">
                          {lane.topic}
                        </span>
                      </div>

                      {laneDone ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Verified
                        </span>
                      ) : laneScanning ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Scanning
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-neutral-500">
                          W0{idx + 1}
                        </span>
                      )}
                    </div>
                    <p className="relative mt-1 truncate font-mono text-[10px] text-neutral-400">
                      {lane.query}
                    </p>
                  </motion.button>
                );
              })}
            </div>

            {/* SVG FAN-IN CONVERGENCE CONNECTORS (Desktop Only - Col 9) */}
            <div className="hidden h-[260px] lg:col-span-1 lg:block">
              <svg
                viewBox="0 0 80 260"
                className="h-full w-full overflow-visible"
                preserveAspectRatio="none"
              >
                {laneYCoords.map((sourceY, idx) => {
                  const d = `M 0 ${sourceY} C 40 ${sourceY}, 40 130, 80 130`;
                  const laneDone = lanes[idx]?.done || phase.isComplete;

                  return (
                    <g key={`fanin-path-${idx}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke={
                          laneDone
                            ? "rgba(52, 211, 153, 0.55)"
                            : "rgba(255, 255, 255, 0.12)"
                        }
                        strokeWidth={laneDone ? "2" : "1.5"}
                      />
                      {laneDone && !phase.isComplete && (
                        <circle r="3.5" fill="#34d399">
                          <animateMotion
                            dur={`${1.0 + idx * 0.15}s`}
                            repeatCount="indefinite"
                            path={d}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* RIGHT COLUMN: AUDITOR -> FINISH LINE WRITER (Cols 10-12) */}
            <div className="space-y-3 lg:col-span-3">
              {/* Node 03: Fact-Checker */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.99 }}
                onClick={() =>
                  setSelected((prev) =>
                    prev?.type === "auditor" ? null : { type: "auditor" }
                  )
                }
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selected?.type === "auditor"
                    ? "border-amber-300/70 bg-amber-400/10"
                    : phase.isAuditing
                      ? "border-rose-400/60 bg-rose-500/10 shadow-[0_0_25px_rgba(244,63,94,0.18)]"
                      : phase.isComplete
                        ? "border-emerald-500/35 bg-white/[0.03]"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-400/15 text-rose-300">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  {phase.isAuditing ? (
                    <Loader2 className="h-4 w-4 animate-spin text-rose-300" />
                  ) : phase.isComplete ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <span className="font-mono text-[10px] text-neutral-500">AUDIT</span>
                  )}
                </div>
                <p className="mt-2.5 text-xs font-semibold text-white">
                  Fact-Checker Auditor
                </p>
                <p className="font-mono text-[10px] text-neutral-400">Qwen-3.8-27B</p>
              </motion.button>

              {/* Node 04: Report Writer (Finish Line) */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.99 }}
                onClick={() =>
                  setSelected((prev) =>
                    prev?.type === "writer" ? null : { type: "writer" }
                  )
                }
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selected?.type === "writer"
                    ? "border-amber-300/70 bg-amber-400/10"
                    : phase.isComplete
                      ? "border-emerald-400/60 bg-emerald-500/10 shadow-[0_0_28px_rgba(52,211,153,0.18)]"
                      : "border-white/10 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                      phase.isComplete
                        ? "bg-emerald-400/20 text-emerald-300"
                        : "bg-white/10 text-neutral-300"
                    }`}
                  >
                    {phase.isComplete ? (
                      <Flag className="h-4 w-4" />
                    ) : (
                      <FileCheck2 className="h-4 w-4" />
                    )}
                  </span>
                  {phase.isComplete ? (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      FINISH
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-neutral-500">MEMO</span>
                  )}
                </div>
                <p className="mt-2.5 text-xs font-semibold text-white">
                  Executive Memo Writer
                </p>
                <p className="font-mono text-[10px] text-neutral-400">
                  GPT-OSS-120B · Postgres
                </p>
              </motion.button>
            </div>
          </div>

          {/* Interactive Node Telemetry Drawer (Appears on Node Click) */}
          <AnimatePresence mode="wait">
            {inspectorContent ? (
              <motion.div
                key={inspectorContent.badge}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mt-5 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-amber-300/30 bg-amber-400/[0.06] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-amber-300/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                      {inspectorContent.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-300">
                      <Cpu className="h-3 w-3 text-neutral-400" />
                      {inspectorContent.model}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {inspectorContent.title}
                  </p>
                  <p className="text-xs leading-relaxed text-neutral-300">
                    {inspectorContent.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-neutral-300 hover:bg-white/10"
                >
                  Close
                </button>
              </motion.div>
            ) : (
              <p className="mt-5 text-center text-[11px] text-neutral-500">
                Click any node or worker lane in the graph to inspect its model, search query, and execution role.
              </p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}