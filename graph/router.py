from state import ResearchState


def router(state: ResearchState):

    decision = state["next_agent"]

    if decision == "researcher":
        return "researcher"

    elif decision == "writer":
        return "writer"

    elif decision == "finish":
        return "END"

    else:
        raise ValueError(
            f"Invalid supervisor decision: {decision}"
        )