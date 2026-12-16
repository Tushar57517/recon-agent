import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from recon_agent.graph import build_graph

app = FastAPI(title="ReconAgent API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

recon_graph = build_graph()


class AnalyzeRequest(BaseModel):
    query: str = Field(..., min_length=3, max_length=2000)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze_market(req: AnalyzeRequest):
    async def event_stream():
        try:
            async for event in recon_graph.astream(
                {"target_query": req.query}, stream_mode="updates"
            ):
                for node_name, output in event.items():
                    payload: dict = {"node": node_name}

                    if node_name == "planner":
                        payload["angles"] = [
                            {
                                "topic": a.topic,
                                "query": a.search_query,
                                "goal": a.goal,
                            }
                            for a in output.get("angles", [])
                        ]
                    elif node_name == "research_worker":
                        brief = output.get("raw_briefs", [""])[0]
                        topic = (
                            brief.splitlines()[0].replace("### Track: ", "").strip()
                            if brief
                            else "Research Track"
                        )
                        payload["completed_topic"] = topic
                    elif node_name == "fact_checker":
                        payload["status"] = "Claims verified and contradictions resolved"
                    elif node_name == "report_writer":
                        payload["final_report"] = output.get("final_report", "")

                    yield f"data: {json.dumps(payload)}\n\n"

            yield f"data: {json.dumps({'node': 'done'})}\n\n"
        except Exception as exc:
            yield f"data: {json.dumps({'node': 'error', 'message': str(exc)})}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )