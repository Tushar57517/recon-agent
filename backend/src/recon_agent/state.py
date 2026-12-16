import operator
from typing import Annotated, List, TypedDict
from pydantic import BaseModel, Field


class ResearchAngle(BaseModel):
    topic: str = Field(
        description="Short, distinct label for this research dimension (e.g., 'Pricing & Licensing', 'Core Tech Moat')"
    )
    search_query: str = Field(
        description="Targeted keyword search query for DuckDuckGo (no boolean operators)"
    )
    goal: str = Field(
        description="Specific facts, numbers, or comparisons this worker must uncover"
    )


class ResearchPlan(BaseModel):
    angles: List[ResearchAngle] = Field(
        min_length=3,
        max_length=5,
        description="3 to 5 mutually exclusive research angles covering the user's request",
    )


class OverallState(TypedDict):
    target_query: str
    angles: List[ResearchAngle]
    # operator.add safely merges outputs from concurrent Send() workers
    raw_briefs: Annotated[List[str], operator.add]
    verified_facts: str
    final_report: str


class WorkerState(TypedDict):
    angle: ResearchAngle