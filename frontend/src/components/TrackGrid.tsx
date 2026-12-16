import { CheckCircle2, Loader2 } from "lucide-react";
import { ResearchTrack } from "@/types/events";

interface TrackGridProps {
  tracks: ResearchTrack[];
  stageLabel: string;
}

export function TrackGrid({ tracks, stageLabel }: TrackGridProps) {
  if (!stageLabel && tracks.length === 0) return null;

  return (
    <section className="mb-8 rounded-lg border border-slate-200 bg-slate-50/70 p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Map-Reduce Execution Pipeline
        </span>
        <span className="text-xs font-medium text-slate-700">{stageLabel}</span>
      </div>

      {tracks.length > 0 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {tracks.map((track) => (
            <div
              key={track.topic}
              className="flex flex-col justify-between rounded-md border border-slate-200 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  {track.topic}
                </h3>
                {track.done ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Done
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Searching
                  </span>
                )}
              </div>
              <p className="mt-1.5 line-clamp-1 font-mono text-xs text-slate-500">
                {track.query}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}