
from state import ResearchState
from config import llm
from agents.claim_filter import (
    filter_verified_claims,
    validate_report
)


def writer_agent(state: ResearchState):

    topic = state["topic"]
    fact_check = state["fact_check"]
    sources = state["sources"]

    if not fact_check:
        raise ValueError("Fact-checking results are empty.")

    # DEBUG: Save actual Fact Checker output
    with open("fact_check_debug.txt", "w", encoding="utf-8") as file:
        file.write(fact_check)

    # Filter claims using Python
    filtered = filter_verified_claims(fact_check)

    verified_context = filtered["verified_context"]
    excluded_context = filtered["excluded_context"]

    # Prepare source context
    source_context = ""

    for index, source in enumerate(sources, start=1):
        source_context += f"""
        Source {index}: {source['title']}
        URL: {source['url']}
        """

    # Display filtering results
    print("\n========== CLAIM FILTER RESULTS ==========")
    print("Supported:", filtered["supported_count"])
    print("Partially Supported:", filtered["partially_supported_count"])
    print("Excluded:", filtered["excluded_claims"])
    print("==========================================\n")

    prompt = f"""
    You are an Evidence-Based Research Report Writer.

    TOPIC:
    {topic}

    VERIFIED CLAIMS:
    {verified_context}

    AVAILABLE SOURCES:
    {source_context}

    STRICT EVIDENCE RULES:

    1. Use ONLY the claims provided in VERIFIED CLAIMS.

    2. SUPPORTED CLAIMS:
       You may include these in the main report.

    3. PARTIALLY SUPPORTED CLAIMS:
       Include only the explicitly supported portion.
       Clearly mention the evidence limitation.
       Never present the entire claim as established fact.

    4. EXCLUDED CLAIMS:

    {excluded_context}

       Never include these claims in the main report.
       Mention them only in Section 7.

    5. Do not introduce outside knowledge or new factual claims.
    6. CLAIM ID CITATION REQUIREMENTS:

   - Every factual sentence MUST include one or more claim IDs.
   - Place claim IDs immediately at the end of each sentence.
   - Use this exact format: [R1] or [R1, R2].
   - Executive Summary is NOT exempt.
   - Conclusion is NOT exempt.
   - Tables must include claim IDs in their evidence column.
   - Never write an uncited factual sentence.
   - Do not invent claim IDs.
   - Use only IDs present in VERIFIED CLAIMS.

   CORRECT EXAMPLE:
   Multi-agent systems consist of autonomous agents
   operating in a shared environment. [R1]

   INCORRECT EXAMPLE:
   Multi-agent systems consist of autonomous agents
   operating in a shared environment.
   7. Do not invent evidence, source numbers, or URLs.
   8. Do not present partially supported claims as fully verified.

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

    Section 7 should explain the excluded claims.

    References must contain only the original supplied sources.

    Produce a professional, concise and informative report.
    FINAL CHECK BEFORE RESPONDING:

    Review every sentence in Sections 1 through 8.
    Ensure every factual sentence has a valid claim ID.
    If a statement cannot be supported by an approved claim,
    remove it instead of presenting it as fact.
    Accuracy is more important than length.
    """

    # Generate final report
    try:
        response = llm.invoke(prompt)

        if not response.content:
            raise ValueError("Writer returned an empty report.")

    except Exception as error:
        raise RuntimeError(
            f"Writer failed during report generation: {error}"
        ) from error

    # DEBUG: Save generated report for inspection
    with open("report_debug.txt", "w", encoding="utf-8") as file:
        file.write(response.content)

    # Validate generated report
    validation = validate_report(
        response.content,
        filtered
    )

    print("\n========== REPORT VALIDATION ==========")

    if validation["valid"]:
        print("Status: PASSED")
        print("All report lines passed the claim-reference checks.")

    else:
        print("Status: FAILED")

        for violation in validation["violations"]:
            print("-", violation)

    print("=======================================\n")

    if not validation["valid"]:
        raise ValueError(
            "Report validation failed. "
            "Review the violations before accepting the report."
        )

    return {
        "final_report": response.content
    }
