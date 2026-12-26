
from agents.claim_filter import (
    filter_verified_claims,
    validate_report
)


sample_fact_check = """
**Claim R1:** Multi-agent systems use multiple agents.
**Classification:** SUPPORTED
**Evidence:** The source directly supports this claim.
**Sources:** Source 1

**Claim R2:** Multi-agent systems always improve performance.
**Classification:** NOT SUPPORTED
**Evidence:** No sufficient evidence.
**Sources:** None

**Claim A1:** Agents can collaborate on tasks.
**Classification:** PARTIALLY SUPPORTED
**Evidence:** The source supports collaboration.
**Sources:** Source 1
"""


filtered = filter_verified_claims(sample_fact_check)

print("Approved IDs:", filtered["approved_claim_ids"])
print("Excluded IDs:", filtered["excluded_claims"])


# Test 1: Valid report
valid_report = """
# Research Report

## 1. Executive Summary
Multi-agent systems use multiple agents (R1).

## 2. Core Concepts
Agents can collaborate on tasks (A1).

## 7. Areas Requiring Further Research
The claim R2 was not verified.
"""

result = validate_report(valid_report, filtered)

print("\nTEST 1 - Valid report")
print(result)


# Test 2: Unsupported claim in main report
invalid_report = """
# Research Report

## 1. Executive Summary
Multi-agent systems always improve performance (R2).
"""

result = validate_report(invalid_report, filtered)

print("\nTEST 2 - Unsupported claim")
print(result)


# Test 3: Missing claim reference
missing_reference_report = """
# Research Report

## 1. Executive Summary
Multi-agent systems improve collaboration.
"""

result = validate_report(missing_reference_report, filtered)

print("\nTEST 3 - Missing claim reference")
print(result)


# TEST 4: Plain-text Fact Checker format

plain_text_fact_check = """
Claim R1: Multi-agent systems use multiple agents.
Classification: SUPPORTED
Evidence: Directly supported by source 1.
Sources: Source 1

Claim A1: Agents collaborate on tasks.
Classification: PARTIALLY SUPPORTED
Evidence: Collaboration is supported.
Sources: Source 1

Claim R2: Multi-agent systems always improve performance.
Classification: NOT SUPPORTED
Evidence: No sufficient evidence.
Sources: None
"""

plain_filtered = filter_verified_claims(plain_text_fact_check)

print("\nTEST 4 - Plain-text claim format")
print("Approved IDs:", plain_filtered["approved_claim_ids"])
print("Excluded IDs:", plain_filtered["excluded_claims"])

assert plain_filtered["supported_count"] == 1
assert plain_filtered["partially_supported_count"] == 1
assert plain_filtered["excluded_claims"] == ["R2"]

print("Plain-text parser test: PASSED")
