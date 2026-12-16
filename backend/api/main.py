import json
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
from psycopg_pool import AsyncConnectionPool
from pydantic import BaseModel, Field

from recon_agent.cache import redis_client
from recon_agent.db import DATABASE_URL, close_db, get_report_by_id, init_db, list_reports, save_report
from recon_agent.graph import build_graph


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    async with AsyncConnectionPool(
        conninfo=DATABASE_URL,
        max_size=10,
        kwargs={"autocommit": True, "prepare_threshold": 0},
    ) as pg_pool:
        checkpointer = AsyncPostgresSaver(pg_pool)
        await checkpointer.setup()
        app.state.recon_graph = build_graph(checkpointer=checkpointer)
        yield
    await redis_client.aclose()
    await close_db()


app = FastAPI(title="ReconAgent API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    query: str = Field(..., min_length=3, max_length=2000)


@app.get("/health")
async def health():
    redis_ok = False
    try:
        redis_ok = bool(await redis_client.ping())
    except Exception:
        pass
    return {"status": "ok", "postgres": True, "redis": redis_ok}


@app.get("/api/reports")
async def get_reports(limit: int = 20):
    return {"reports": await list_reports(limit=limit)}


@app.get("/api/reports/{report_id}")
async def get_report(report_id: str):
    report = await get_report_by_id(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@app.post("/api/analyze")
async def analyze_market(req: AnalyzeRequest):
    thread_id = str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}}

    async def event_stream():
        start_ts = time.perf_counter()
        collected_angles: list[dict] = []
        verified_facts = ""
        final_report = ""

        try:
            async for event in app.state.recon_graph.astream(
                {"target_query": req.query},
                config=config,
                stream_mode="updates",
            ):
                for node_name, output in event.items():
                    payload: dict = {"node": node_name, "thread_id": thread_id}

                    if node_name == "planner":
                        collected_angles = [
                            {
                                "topic": a.topic,
                                "query": a.search_query,
                                "goal": a.goal,
                            }
                            for a in output.get("angles", [])
                        ]
                        payload["angles"] = collected_angles
                    elif node_name == "research_worker":
                        brief = output.get("raw_briefs", [""])[0]
                        topic = (
                            brief.splitlines()[0].replace("### Track: ", "").strip()
                            if brief
                            else "Research Track"
                        )
                        payload["completed_topic"] = topic
                    elif node_name == "fact_checker":
                        verified_facts = output.get("verified_facts", "")
                        payload["status"] = "Claims verified and contradictions resolved"
                    elif node_name == "report_writer":
                        final_report = output.get("final_report", "")
                        payload["final_report"] = final_report

                    yield f"data: {json.dumps(payload)}\n\n"

            duration_ms = int((time.perf_counter() - start_ts) * 1000)
            report_id = await save_report(
                thread_id=thread_id,
                target_query=req.query,
                angles=collected_angles,
                verified_facts=verified_facts,
                final_report=final_report,
                duration_ms=duration_ms,
            )

            yield f"data: {json.dumps({'node': 'done', 'report_id': report_id, 'duration_ms': duration_ms})}\n\n"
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