from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints


ResearchTopic = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=500),
]


class ResearchRequest(BaseModel):
    topic: ResearchTopic


class Source(BaseModel):
    model_config = ConfigDict(extra="allow")

    title: str
    url: str
    content: str | None = None


class ResearchResponse(BaseModel):
    topic: str
    research: str
    analysis: str
    fact_check: str
    final_report: str
    sources: list[Source]
