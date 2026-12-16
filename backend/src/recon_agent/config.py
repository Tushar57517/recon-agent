import asyncio
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from recon_agent.state import ResearchPlan

load_dotenv()

# Planner: High-level strategic decomposition into parallel research tracks
planner_llm = ChatGroq(
    model="openai/gpt-oss-120b",
    temperature=0.2,
    reasoning_effort="medium",
).with_structured_output(ResearchPlan)

# Map Workers: Fast, lightweight extraction across concurrent branches
worker_llm = ChatGroq(
    model="openai/gpt-oss-20b",
    temperature=0.1,
    reasoning_effort="low",
)

# Fact-Checker / Auditor: Strict citation verification & contradiction resolution
auditor_llm = ChatGroq(
    model="qwen/qwen3.8-27b",
    temperature=0.1,
    reasoning_effort="default",
    reasoning_format="hidden",
)

# Report Writer: Executive Markdown synthesis & structured battlecards
writer_llm = ChatGroq(
    model="openai/gpt-oss-120b",
    temperature=0.3,
    reasoning_effort="low",
)

# Throttle concurrent DuckDuckGo requests to prevent 202 rate limits
SEARCH_SEMAPHORE = asyncio.Semaphore(3)