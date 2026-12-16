export interface ResearchTrack {
  topic: string;
  query: string;
  goal: string;
  done: boolean;
}

export interface SavedReportSummary {
  id: string;
  thread_id: string;
  target_query: string;
  angles: { topic: string; query: string; goal: string }[];
  duration_ms: number | null;
  created_at: string;
}

export interface SavedReportDetail extends SavedReportSummary {
  verified_facts: string | null;
  final_report: string;
}

export type StreamPayload =
  | {
      node: "planner";
      thread_id?: string;
      angles: { topic: string; query: string; goal: string }[];
    }
  | {
      node: "research_worker";
      thread_id?: string;
      completed_topic: string;
    }
  | {
      node: "fact_checker";
      thread_id?: string;
      status: string;
    }
  | {
      node: "report_writer";
      thread_id?: string;
      final_report: string;
    }
  | {
      node: "done";
      report_id?: string;
      duration_ms?: number;
    }
  | {
      node: "error";
      message: string;
    };