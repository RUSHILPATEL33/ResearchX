
from state import ResearchState
from config import llm


def analyst_agent(state: ResearchState):

    research = state["research"]

    if not research:
        raise ValueError(
            "Analyst cannot run because research findings are empty."
        )

    prompt = f"""
    You are a professional AI Research Analyst.

    Here are the research findings:

    {research}

    Your responsibilities:
    1. Identify the most important insights.
    2. Explain the benefits and limitations.
    3. Identify opportunities and potential risks.
    4. Provide meaningful conclusions.

    Focus on analyzing the research.
    Do not repeat the entire research.
    """

    try:
        response = llm.invoke(prompt)

        if not response.content:
            raise ValueError("LLM returned an empty response.")

    except Exception as error:
        raise RuntimeError(
            f"Analyst failed during analysis: {error}"
        ) from error

    return {
        "analysis": response.content
    }
