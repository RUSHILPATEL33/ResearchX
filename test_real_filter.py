
from agents.claim_filter import filter_verified_claims

with open("fact_check_output.txt", "r", encoding="utf-8") as file:
    fact_check = file.read()

result = filter_verified_claims(fact_check)

print("========== REAL CLAIM FILTER TEST ==========")
print("Supported:", result["supported_count"])
print("Partially Supported:", result["partially_supported_count"])
print("Excluded:", result["excluded_claims"])

print("\n========== VERIFIED CLAIMS ==========")
print(result["verified_context"])

assert result["excluded_claims"] == ["A5", "A8"]

print("\nReal Fact Checker output passed!")
