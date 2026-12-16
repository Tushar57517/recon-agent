import json
import os
import asyncpg

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://recon:reconpass@localhost:5432/recon_db"
)

_pool: asyncpg.Pool | None = None

INIT_SQL = """
CREATE TABLE IF NOT EXISTS recon_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id TEXT UNIQUE NOT NULL,
    target_query TEXT NOT NULL,
    angles JSONB NOT NULL DEFAULT '[]'::jsonb,
    verified_facts TEXT,
    final_report TEXT NOT NULL,
    duration_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recon_reports_created_at
    ON recon_reports (created_at DESC);
"""


async def init_db() -> asyncpg.Pool:
    global _pool
    if _pool is None:
        _pool = await asyncpg.create_pool(dsn=DATABASE_URL, min_size=2, max_size=10)
        async with _pool.acquire() as conn:
            await conn.execute(INIT_SQL)
    return _pool


async def close_db() -> None:
    global _pool
    if _pool is not None:
        await _pool.close()
        _pool = None


async def save_report(
    thread_id: str,
    target_query: str,
    angles: list[dict],
    verified_facts: str,
    final_report: str,
    duration_ms: int,
) -> str:
    pool = await init_db()
    row = await pool.fetchrow(
        """
        INSERT INTO recon_reports (thread_id, target_query, angles, verified_facts, final_report, duration_ms)
        VALUES ($1, $2, $3::jsonb, $4, $5, $6)
        ON CONFLICT (thread_id) DO UPDATE SET
            final_report = EXCLUDED.final_report,
            verified_facts = EXCLUDED.verified_facts,
            duration_ms = EXCLUDED.duration_ms
        RETURNING id::text
        """,
        thread_id,
        target_query,
        json.dumps(angles),
        verified_facts,
        final_report,
        duration_ms,
    )
    return row["id"]


async def list_reports(limit: int = 20) -> list[dict]:
    pool = await init_db()
    rows = await pool.fetch(
        """
        SELECT id::text, thread_id, target_query, angles, duration_ms, created_at
        FROM recon_reports
        ORDER BY created_at DESC
        LIMIT $1
        """,
        limit,
    )
    return [
        {
            "id": r["id"],
            "thread_id": r["thread_id"],
            "target_query": r["target_query"],
            "angles": json.loads(r["angles"]) if isinstance(r["angles"], str) else r["angles"],
            "duration_ms": r["duration_ms"],
            "created_at": r["created_at"].isoformat(),
        }
        for r in rows
    ]


async def get_report_by_id(report_id: str) -> dict | None:
    pool = await init_db()
    row = await pool.fetchrow(
        """
        SELECT id::text, thread_id, target_query, angles, verified_facts, final_report, duration_ms, created_at
        FROM recon_reports
        WHERE id = $1::uuid
        """,
        report_id,
    )
    if not row:
        return None
    return {
        "id": row["id"],
        "thread_id": row["thread_id"],
        "target_query": row["target_query"],
        "angles": json.loads(row["angles"]) if isinstance(row["angles"], str) else row["angles"],
        "verified_facts": row["verified_facts"],
        "final_report": row["final_report"],
        "duration_ms": row["duration_ms"],
        "created_at": row["created_at"].isoformat(),
    }