import asyncio
from recon_agent.graph import build_graph


async def main():
    graph = build_graph()
    query = "Analyze Cursor vs GitHub Copilot for enterprise engineering teams."
    print(f"Running ReconAgent for: {query}\n")

    async for event in graph.astream({"target_query": query}, stream_mode="updates"):
        for node, data in event.items():
            print(f"✔ Completed node: {node}")
            if node == "report_writer":
                print("\n" + "=" * 80 + "\n")
                print(data["final_report"])


if __name__ == "__main__":
    asyncio.run(main())