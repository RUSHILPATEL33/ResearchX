
from state import ResearchState
from config import llm


def fact_checker_agent(state: ResearchState):

    research = state["research"]
    analysis = state["analysis"]
    sources = state["sources"]

    # Validate input
    if not research:
        raise ValueError("Research findings are empty.")

    if not analysis:
        raise ValueError("Analysis is empty.")

    if not sources:
        raise ValueError("No sources are available.")

    # Prepare source context
    source_context = ""

    for index, source in enumerate(sources, start=1):

        source_context += f"""
            SOURCE {index}
            Title: {source['title']}
            URL: {source['url']}
            Content: {source['content'][:1200]}

        """

    prompt = f"""
        You are a strict evidence-based Fact Checker.

        Verify factual claims from the Research Findings and Analyst's
        Analysis using ONLY the supplied source content.

        RESEARCH FINDINGS:
        {research}

        ANALYSIS:
        {analysis}

        SOURCES:
        {source_context}


        STEP 1: CLAIM EXTRACTION

        1. Extract a maximum of 20 important distinct factual claims.
        2. Assign Research claims IDs: R1, R2, R3...
        3. Assign Analysis claims IDs: A1, A2, A3...
        4. Preserve these IDs throughout the output.
        5. Combine duplicate claims.
        6. Do not classify purely analytical opinions as factual claims.


        STEP 2: EVIDENCE CLASSIFICATION

        SUPPORTED:
        The supplied source directly supports the complete claim.

        PARTIALLY SUPPORTED:
        The source supports only part of the claim, or evidence
        is incomplete or indirect.

        NOT SUPPORTED:
        No supplied source provides sufficient evidence.

        STRICT RULES:

        - Related information is not proof.
        - Do not infer specific claims from general statements.
        - Do not assume scalability means linear scalability.
        - Do not assume parallelism guarantees lower latency.
        - Do not treat technically reasonable statements as facts.
        - Never use outside knowledge.
        - Not Supported does not necessarily mean false.
        - Do not upgrade classifications to make the report look better.


        STEP 3: SOURCE VERIFICATION

        For each claim:

        - Mention exact source numbers.
        - Include exact source URLs.
        - Briefly explain the evidence.
        - Only cite sources that actually support the claim.
        - For unsupported claims, use Sources: None.
        - Never invent evidence or references.


        STEP 4: OUTPUT FORMAT

        FACT CHECKING RESULTS

        A. RESEARCH CLAIMS

        Claim R1: [Claim]
        Classification: [Classification]
        Evidence: [Brief explanation]
        Sources: [Number and URL, or None]

        B. ANALYSIS CLAIMS

        Claim A1: [Claim]
        Classification: [Classification]
        Evidence: [Brief explanation]
        Sources: [Number and URL, or None]

        C. VERIFICATION DETAILS

        Keep each claim concise.
        Do not calculate summary counts.
        Do not add an introduction or conclusion.

        Accuracy is more important than the number of supported claims.
    """


    # Generate fact-checking results
    try:
        response = llm.invoke(prompt)

        if not response.content:
            raise ValueError(
                "Fact Checker returned an empty response."
            )

    except Exception as error:
        raise RuntimeError(
            f"Fact Checker failed during verification: {error}"
        ) from error

    return {
        "fact_check": response.content
    }
