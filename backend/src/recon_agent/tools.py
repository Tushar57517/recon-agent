import asyncio
from langchain_community.tools import DuckDuckGoSearchResults
from recon_agent.config import SEARCH_SEMAPHORE

_ddg = DuckDuckGoSearchResults(output_format="list", num_results=5)


async def search_web(query: str) -> str:
    """Execute a semaphore-throttled DuckDuckGo search with simple retry backoff."""
    async with SEARCH_SEMAPHORE:
        for attempt in range(2):
            try:
                results = await asyncio.to_thread(_ddg.invoke, query)
                await asyncio.sleep(0.35)  # Gentle stagger to avoid 202 rate limits
                if not results:
                    return "No search results returned."
                return str(results)
            except Exception as exc:
                if attempt == 0:
                    await asyncio.sleep(1.2)
                else:
                    return f"Search unavailable for query '{query}': {exc}"
    return "No search results returned."