from langchain_core.messages import HumanMessage, SystemMessage
from recon_agent.config import auditor_llm
from recon_agent.prompts import AUDITOR_SYSTEM_PROMPT
from recon_agent.state import OverallState


async def fact_checker_node(state: OverallState) -> dict:
    combined_briefs = "\n---\n".join(state.get("raw_briefs", []))
    response = await auditor_llm.ainvoke(
        [
            SystemMessage(content=AUDITOR_SYSTEM_PROMPT),
            HumanMessage(content=combined_briefs),
        ]
    )
    return {"verified_facts": response.content}