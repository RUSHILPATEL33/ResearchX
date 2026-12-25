from langgraph.graph import StateGraph, START, END

from state import ResearchState

from agents.researcher import researcher_agent
from agents.analyst import analyst_agent
from agents.supervisor import supervisor_agent
from agents.fact_checker import fact_checker_agent
from agents.writer import writer_agent

from graph.router import router


workflow = StateGraph(ResearchState)


# Register agents
workflow.add_node("supervisor", supervisor_agent)
workflow.add_node("researcher", researcher_agent)
workflow.add_node("analyst", analyst_agent)
workflow.add_node("fact_checker", fact_checker_agent)
workflow.add_node("writer", writer_agent)


# Starting point
workflow.add_edge(START, "supervisor")


# Supervisor routing
workflow.add_conditional_edges(
    "supervisor",
    router,
    {
        "researcher": "researcher",
        "writer": "writer",
        "END": END
    }
)


# Researcher launches both agents
workflow.add_edge("researcher", "analyst")
workflow.add_edge("researcher", "fact_checker")


# Wait for both agents
workflow.add_edge(
    ["analyst", "fact_checker"],
    "supervisor"
)


# Writer returns the report to Supervisor
workflow.add_edge("writer", "supervisor")


# Compile graph
app = workflow.compile()


def run_research(topic: str):

    initial_state: ResearchState = {
        "topic": topic,
        "research": "",
        "analysis": "",
        "fact_check": "",
        "final_report": "",
        "next_agent": "",
        "sources":[]
    }

    result = app.invoke(initial_state)

    return result