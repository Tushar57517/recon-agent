from langchain_core.messages import HumanMessage, SystemMessage
from recon_agent.config import planner_llm
from recon_agent.prompts import PLANNER_SYSTEM_PROMPT
from recon_agent.state import OverallState, ResearchPlan


async def planner_node(state: OverallState) -> dict:
    plan: ResearchPlan = await planner_llm.ainvoke(
        [
            SystemMessage(content=PLANNER_SYSTEM_PROMPT),
            HumanMessage(content=state["target_query"]),
        ]
    )
    return {"angles": plan.angles}