
from state import ResearchState
from config import llm


def fact_checker_agent(state: ResearchState):

    research = state["research"]
    analysis = state["analysis"]
    sources = state["sources"]

    # Validate input
    if not research:
        raise ValueError(
            "Fact Checker cannot run because research findings are empty."
        )
    
    if not analysis:
        raise ValueError(
            "Fact Checker cannot run because analysis is empty."
        )

    if not sources:
        raise ValueError(
            "Fact Checker cannot run because no sources are available."
        )

    # Prepare source context
    source_context = ""

    for index, source in enumerate(sources, start=1):

        source_context += f"""
        Source {index}
        Title: {source['title']}
        URL: {source['url']}
        Content: {source['content'][:1200]}

        """

    prompt = f"""
    You are a professional Evidence-Based Fact Checker.

    Research Findings:
    {research}

    Analyst's Analysis:
    {analysis}

    Original Retrieved Sources:
    {source_context}

    Your responsibilities:

    1. Extract important factual claims from BOTH the Research Findings
    and the Analyst's Analysis.
    2. Compare each factual claim against the supplied source content.
    3. Classify claims as:
    - Supported
    - Partially Supported
    - Not Supported by Provided Sources

    4. Mention the source number and URL supporting each claim.
    5. Identify claims that need additional research.
    6. Never invent sources, papers, URLs, or citations.
    7. Do not use outside knowledge as evidence.
    8. Not supported by provided source content does NOT necessarily
    mean a claim is false.
    9. Be transparent when the supplied source content
    is insufficient to verify a claim.
    10. Do not classify purely analytical opinions as factual claims
        unless they contain verifiable factual assertions.

    Provide structured fact-checking results.
    Clearly distinguish claims originating from Research and Analysis.
    """

    # Generate fact-checking results with error handling
    try:
        response = llm.invoke(prompt)

        if not response.content:
            raise ValueError("LLM returned an empty response.")

    except Exception as error:
        raise RuntimeError(
            f"Fact Checker failed during verification: {error}"
        ) from error

    return {
        "fact_check": response.content
    }
