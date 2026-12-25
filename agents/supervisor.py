from state import ResearchState
from config import llm


def supervisor_agent(state: ResearchState):

    research = state["research"]
    analysis = state["analysis"]
    fact_check = state["fact_check"]
    final_report = state["final_report"]

    prompt = f"""
    You are the Supervisor of a multi-agent research system.

    Research completed: {bool(research)}
    Analysis completed: {bool(analysis)}
    Fact checking completed: {bool(fact_check)}
    Final report completed: {bool(final_report)}

    Rules:
    - If research is incomplete, choose researcher.
    - If research, analysis and fact checking are complete
      but final report is incomplete, choose writer.
    - If final report is complete, choose finish.

    Return ONLY one word:
    researcher, writer, or finish.
    """

    response = llm.invoke(prompt)

    decision = response.content.strip().lower()

    if decision not in ["researcher", "writer", "finish"]:
        raise ValueError(
            f"Invalid supervisor decision: {response.content}"
        )

    print(f"[Supervisor] Decision: {decision}")

    return {
        "next_agent": decision
    }