
from state import ResearchState
from config import llm


def writer_agent(state: ResearchState):

    topic = state["topic"]
    research = state["research"][:5000]
    analysis = state["analysis"][:2500]
    fact_check = state["fact_check"][:3500]
    sources = state["sources"]

    source_context = ""

    for index, source in enumerate(sources, start=1):
        source_context += f"""
        Source {index}: {source['title']}
        URL: {source['url']}
        """

    prompt = f"""
    You are a professional Evidence-Based Research Report Writer.

    Research Topic: {topic}

    Research Findings:
    {research}

    Analysis:
    {analysis}

    Fact Checking Results:
    {fact_check}

    Available Sources:
    {source_context}

    IMPORTANT EVIDENCE RULES:

    1. Treat the Fact Checking Results as authoritative
       when deciding which claims can be presented as verified.

    2. Use only claims classified as Supported as established facts.

    3. Partially Supported claims must be presented with
       appropriate qualifications.

    4. Do not present Not Supported claims as verified facts.
       You may mention them under a section called
       "Areas Requiring Further Research".

    5. Never change a claim's fact-checking classification.

    6. Never invent facts, statistics, examples, papers,
       source numbers, or URLs.

    7. Use only the supplied source numbers and URLs.
       Do not attach a source to a claim unless the
       Fact Checker identifies that source as supporting it.

    8. Do not introduce new factual claims that were
       not covered by the research and fact-checking results.

    Your responsibilities:
    - Write a professional, structured research report.
    - Include an executive summary, core concepts,
      applications, key insights, and conclusion.
    - Include relevant limitations and risks only when
      supported by the research or clearly labelled as
      requiring further research.
    - Add a References section containing the supplied
      source titles and URLs.

    Produce a clear, accurate, evidence-grounded report.
    """

    response = llm.invoke(prompt)

    return {
        "final_report": response.content
    }
