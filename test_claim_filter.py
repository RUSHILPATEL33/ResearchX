
from agents.claim_filter import filter_verified_claims

sample = """
**Claim R1:** Agents communicate with each other.
**Classification:** SUPPORTED
**Evidence:** Source 1 supports this.
**Sources:** 1

**Claim R2:** Agents always reduce execution time.
**Classification:** PARTIALLY SUPPORTED
**Evidence:** Sources mention parallelism but not execution time.
**Sources:** 2

**Claim A5:** Adding agents guarantees linear scalability.
**Classification:** NOT SUPPORTED
**Evidence:** No source supports this.
**Sources:** None
"""

result = filter_verified_claims(sample)

print("Supported:", result["supported_count"])
print("Partially Supported:", result["partially_supported_count"])
print("Excluded:", result["excluded_claims"])

assert result["supported_count"] == 1
assert result["partially_supported_count"] == 1
assert result["excluded_claims"] == ["A5"]

print("\nAll tests passed!")
