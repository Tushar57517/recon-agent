import hashlib
import os
import redis.asyncio as redis

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
SEARCH_CACHE_TTL = 60 * 60 * 24  # 24 hours

redis_client = redis.from_url(REDIS_URL, decode_responses=True)


def _make_key(prefix: str, raw_text: str) -> str:
    normalized = " ".join(raw_text.lower().strip().split())
    digest = hashlib.sha256(normalized.encode("utf-8")).hexdigest()[:24]
    return f"recon:{prefix}:{digest}"


async def get_cached_search(query: str) -> str | None:
    try:
        return await redis_client.get(_make_key("ddg", query))
    except Exception:
        return None  # Fail-open if Redis is down


async def set_cached_search(query: str, results: str) -> None:
    try:
        await redis_client.setex(_make_key("ddg", query), SEARCH_CACHE_TTL, results)
    except Exception:
        pass