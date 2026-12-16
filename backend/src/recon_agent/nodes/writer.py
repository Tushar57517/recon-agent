from langchain_core.messages import HumanMessage, SystemMessage
from recon_agent.config import writer_llm
from recon_agent.prompts import WRITER_SYSTEM_PROMPT
from recon_agent.state import OverallState


async def report_writer_node(state: OverallState) -> dict:
    user_content = (
        f"Original Target Query: {state['target_query']}\n\n"
        f"Verified Fact Sheet:\n{state['verified_facts']}"
    )
    response = await writer_llm.ainvoke(
        [
            SystemMessage(content=WRITER_SYSTEM_PROMPT),
            HumanMessage(content=user_content),
        ]
    )
    return {"final_report": response.content}