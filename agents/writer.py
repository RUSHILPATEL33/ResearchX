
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

    Research Topic:
    {topic}

      Research Findings:
      {research}

      Analysis:
      {analysis}

      Fact Checking Results:
      {fact_check}

      Available Sources:
      {source_context}

      STRICT EVIDENCE RULES:

      1. SUPPORTED:
         - You may present these claims as established facts.
         - Use only the source numbers identified by the Fact Checker.

      2. PARTIALLY SUPPORTED:
         - You must clearly qualify these claims.
         - Explain which part is supported and which part
         requires additional evidence.
         - Never present them as fully verified facts.

      3. NOT SUPPORTED BY PROVIDED SOURCES:
         - Do not include these claims as established facts.
         - You may mention them only under
         "Areas Requiring Further Research".
         - Clearly state that the supplied sources do not
         provide sufficient evidence.

      4. SOURCE RULES:
         - Never invent source numbers, titles, or URLs.
         - Never attach a source to a claim unless the
         Fact Checker identifies it as supporting that claim.
         - Use only the supplied sources.

      5. CONSISTENCY RULES:
         - The Fact Checking Results have priority over
         unsupported statements in the Research and Analysis.
         - Never upgrade a claim's classification.
         - Do not introduce new factual claims.
         - Do not contradict the Fact Checker.

      REPORT STRUCTURE:

      1. Executive Summary
      2. Core Concepts
      3. Types of Multi-Agent Systems
      4. Real-World Applications
      5. Key Insights
      6. Benefits and Limitations
      7. Areas Requiring Further Research
      8. Conclusion
      9. References

      Write a professional, structured, informative report.

      Accuracy and evidence consistency are more important
      than report length.
"""

    response = llm.invoke(prompt)

    return {
        "final_report": response.content
    }
