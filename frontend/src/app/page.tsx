"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { TrackGrid } from "@/components/TrackGrid";
import { ReportView } from "@/components/ReportView";
import { ResearchTrack, StreamPayload } from "@/types/events";

const SAMPLE_QUERIES = [
  "Analyze Cursor vs GitHub Copilot for enterprise engineering teams",
  "Evaluate Supabase vs Neon for serverless Postgres startups",
  "Compare Linear vs Jira pricing, features, and migration friction",
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [stageLabel, setStageLabel] = useState("");
  const [tracks, setTracks] = useState<ResearchTrack[]>([]);
  const [report, setReport] = useState("");
  const [error, setError] = useState("");

  async function runAnalysis(targetQuery: string) {
    if (!targetQuery.trim() || isRunning) return;

    setIsRunning(true);
    setActiveQuery(targetQuery);
    setStageLabel("Planner decomposing research tracks...");
    setTracks([]);
    setReport("");
    setError("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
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
            setTracks(
              payload.angles.map((a) => ({
                ...a,
                done: false,
              }))
            );
            setStageLabel("Map Phase: Parallel workers searching...");
          } else if (payload.node === "research_worker") {
            setTracks((prev) =>
              prev.map((t) =>
                t.topic === payload.completed_topic ? { ...t, done: true } : t
              )
            );
          } else if (payload.node === "fact_checker") {
            setStageLabel("Fact-Checker auditing claims & synthesizing memo...");
          } else if (payload.node === "report_writer") {
            setReport(payload.final_report);
          } else if (payload.node === "done") {
            setStageLabel("Complete");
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
    <main className="mx-auto max-w-4xl px-5 py-12 text-slate-900">
      <header className="mb-8">
        <div className="flex items-center gap-2.5">
          <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-white">
            RECON-AGENT
          </span>
          <span className="text-xs text-slate-500">
            LangGraph · Groq · DuckDuckGo
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Competitive Intelligence Engine
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Parallel Map-Reduce reconnaissance with automated citation auditing.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mb-4 flex gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter a competitor, product comparison, or market thesis..."
            className="w-full rounded-md border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-slate-900 focus:outline-none"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isRunning}
          className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isRunning ? "Running..." : "Run Recon"}
        </button>
      </form>

      <div className="mb-8 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400">Try:</span>
        {SAMPLE_QUERIES.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={isRunning}
            onClick={() => {
              setQuery(sample);
              runAnalysis(sample);
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 hover:border-slate-300 hover:bg-slate-100 disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <strong>Error:</strong> {error}
        </div>
      )}

      <TrackGrid tracks={tracks} stageLabel={stageLabel} />
      <ReportView markdown={report} query={activeQuery} />
    </main>
  );
}