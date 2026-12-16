export interface ResearchTrack {
  topic: string;
  query: string;
  goal: string;
  done: boolean;
}

export type StreamPayload =
  | {
      node: "planner";
      angles: { topic: string; query: string; goal: string }[];
    }
  | {
      node: "research_worker";
      completed_topic: string;
    }
  | {
      node: "fact_checker";
      status: string;
    }
  | {
      node: "report_writer";
      final_report: string;
    }
  | {
      node: "done";
    }
  | {
      node: "error";
      message: string;
    };