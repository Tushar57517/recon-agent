from typing import List
from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Send

from recon_agent.nodes import (
    fact_checker_node,
    planner_node,
    report_writer_node,
    research_worker_node,
)
from recon_agent.state import OverallState


def route_to_workers(state: OverallState) -> List[Send]:
    """Dynamic Map Fan-Out: spawns one parallel worker per research angle."""
    return [Send("research_worker", {"angle": angle}) for angle in state["angles"]]


def build_graph(checkpointer: BaseCheckpointSaver | None = None):
    builder = StateGraph(OverallState)

    builder.add_node("planner", planner_node)
    builder.add_node("research_worker", research_worker_node)
    builder.add_node("fact_checker", fact_checker_node)
    builder.add_node("report_writer", report_writer_node)

    builder.add_edge(START, "planner")
    builder.add_conditional_edges("planner", route_to_workers, ["research_worker"])
    builder.add_edge("research_worker", "fact_checker")
    builder.add_edge("fact_checker", "report_writer")
    builder.add_edge("report_writer", END)

    return builder.compile(checkpointer=checkpointer)