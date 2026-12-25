
from state import ResearchState
from config import llm, search_tool


def researcher_agent(state: ResearchState):

    topic = state["topic"]

    # Search the web with error handling
    try:
        search_results = search_tool.invoke({
            "query": topic
        })

        sources = search_results.get("results", [])

        if not sources:
            raise ValueError("No search results found.")

    except Exception as error:
        raise RuntimeError(
            f"Researcher failed during web search: {error}"
        ) from error

    # Prepare source information for the LLM
    source_context = ""

    for index, source in enumerate(sources, start=1):

        source_context += f"""
        Source {index}
        Title: {source['title']}
        URL: {source['url']}
        Content: {source['content'][:1200]}

        """

    prompt = f"""
    You are a professional Research Agent.

    Research Topic: {topic}

    Information retrieved from the web:

    {source_context}

    Your responsibilities:
    1. Explain the topic using retrieved information.
    2. Identify important concepts.
    3. Explain real-world applications.
    4. Identify important technologies.
    5. Use the provided sources as evidence.
    6. Do not invent facts or statistics.

    Provide structured and informative findings.
    Do not write the final report.
    """

    # Generate research with error handling
    try:
        response = llm.invoke(prompt)

        if not response.content:
            raise ValueError("LLM returned an empty response.")

    except Exception as error:
        raise RuntimeError(
            f"Researcher failed during LLM generation: {error}"
        ) from error

    return {
        "research": response.content,
        "sources": sources
    }
