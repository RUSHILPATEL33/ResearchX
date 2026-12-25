from typing import TypedDict

class ResearchState(TypedDict):
    topic:str
    research:str
    analysis:str
    next_agent:str
    final_report:str
    fact_check:str
    sources:list