from graph.workflow import run_research


result = run_research("Multi-Agent AI Systems")


print("\n========== RESEARCH FINDINGS ==========\n")
print(result["research"])


print("\n========== ANALYSIS ==========\n")
print(result["analysis"])


print("\n========== FACT CHECKING ==========\n")
print(result["fact_check"])


print("\n========== SUPERVISOR DECISION ==========\n")
print(result["next_agent"])

print("\n========== FINAL RESEARCH REPORT ==========\n")
print(result["final_report"])

print("\n========== PRESERVED SOURCES ==========\n")

for index, source in enumerate(result["sources"], start=1):

    print(f"{index}. {source['title']}")
    print(f"   URL: {source['url']}")
    print()