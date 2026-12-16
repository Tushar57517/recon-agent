from groq import BadRequestError
from langchain_core.messages import HumanMessage
from recon_agent.config import worker_llm
from recon_agent.prompts import WORKER_USER_PROMPT_TEMPLATE
from recon_agent.state import WorkerState
from recon_agent.tools import search_web


async def research_worker_node(state: WorkerState) -> dict:
    angle = state["angle"]
    raw_results = await search_web(angle.search_query)

    prompt = WORKER_USER_PROMPT_TEMPLATE.format(
        topic=angle.topic,
        goal=angle.goal,
        results=raw_results,
    )

    try:
        response = await worker_llm.ainvoke([HumanMessage(content=prompt)])
        content = response.content
    except BadRequestError:
        # Fallback if gpt-oss-20b attempts a built-in browser tool call
        retry_prompt = (
            "CRITICAL: Respond ONLY in plain Markdown text. Do NOT emit any tool or function call.\n\n"
            + prompt
        )
        try:
            response = await worker_llm.ainvoke([HumanMessage(content=retry_prompt)])
            content = response.content
        except Exception as exc:
            content = f"Worker extraction skipped due to model formatting error: {exc}"

    brief = f"### Track: {angle.topic}\n{content}\n"
    return {"raw_briefs": [brief]}