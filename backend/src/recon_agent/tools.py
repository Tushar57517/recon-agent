import asyncio
from langchain_community.tools import DuckDuckGoSearchResults
from recon_agent.cache import get_cached_search, set_cached_search
from recon_agent.config import SEARCH_SEMAPHORE

_ddg = DuckDuckGoSearchResults(output_format="list", num_results=5)


async def search_web(query: str) -> str:
    """Cache-aside DuckDuckGo search backed by Redis + async semaphore."""
    cached = await get_cached_search(query)
    if cached:
        return cached

    async with SEARCH_SEMAPHORE:
        for attempt in range(2):
            try:
                results = await asyncio.to_thread(_ddg.invoke, query)
                await asyncio.sleep(0.35)
                if not results:
                    return "No search results returned."
                serialized = str(results)
                await set_cached_search(query, serialized)
                return serialized
            except Exception as exc:
                if attempt == 0:
                    await asyncio.sleep(1.2)
                else:
                    return f"Search unavailable for query '{query}': {exc}"
    return "No search results returned."