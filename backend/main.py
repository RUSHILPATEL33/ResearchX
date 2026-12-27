import logging
import os
import sys
from pathlib import Path
from threading import Lock
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

def _find_project_root(
    entrypoint_path: Path | None = None,
    working_directory: Path | None = None,
) -> Path:
    entrypoint_directory = (entrypoint_path or Path(__file__)).resolve().parent
    working_directory = (working_directory or Path.cwd()).resolve()
    candidates = [
        entrypoint_directory,
        *entrypoint_directory.parents,
        working_directory,
        *working_directory.parents,
    ]
    searched: set[Path] = set()

    for candidate in candidates:
        if candidate in searched:
            continue
        searched.add(candidate)
        if (candidate / "graph" / "workflow.py").is_file():
            return candidate

    raise ModuleNotFoundError(
        "Could not locate graph/workflow.py from the Vercel entrypoint or "
        "working directory. Ensure graph/ is included in the deployment bundle."
    )


PROJECT_ROOT = str(_find_project_root())
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from graph.workflow import run_research
from backend.schemas import ResearchRequest, ResearchResponse


logger = logging.getLogger(__name__)
_research_lock = Lock()

app = FastAPI(title="ResearchX API")


def _frontend_origins() -> list[str]:
    origins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    configured_origins = os.getenv("FRONTEND_ORIGIN", "")
    origins.extend(
        origin.strip().rstrip("/")
        for origin in configured_origins.split(",")
        if origin.strip()
    )
    return origins


app.add_middleware(
    CORSMiddleware,
    allow_origins=_frontend_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def handle_request_validation_error(
    _request: Request,
    _error: RequestValidationError,
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"detail": "Invalid request. Provide a non-empty topic."},
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


def _exception_chain(error: Exception) -> list[Exception]:
    chain = []
    current: Exception | None = error
    seen: set[int] = set()

    while current is not None and id(current) not in seen:
        chain.append(current)
        seen.add(id(current))
        current = current.__cause__ or current.__context__

    return chain


def _safe_error_response(error: Exception) -> tuple[int, str]:
    chain = _exception_chain(error)

    if any(
        "ratelimit" in type(item).__name__.lower()
        or getattr(item, "status_code", None) == 429
        for item in chain
    ):
        return 429, "The AI provider is rate-limiting requests. Please try again later."

    if any(
        "tavily" in type(item).__module__.lower()
        or "search" in type(item).__name__.lower()
        for item in chain
    ):
        return 502, "The web search provider could not complete the research request."

    if any(
        type(item).__module__.split(".")[0] == "groq"
        or "apierror" in type(item).__name__.lower()
        or "apiconnection" in type(item).__name__.lower()
        for item in chain
    ):
        return 502, "The AI provider could not complete the research request."

    return 500, "Research could not be completed due to an unexpected server error."


@app.post("/research", response_model=ResearchResponse)
def research(request: ResearchRequest) -> ResearchResponse:
    try:
        with _research_lock:
            result: dict[str, Any] = run_research(request.topic)

        return ResearchResponse(
            topic=result["topic"],
            research=result["research"],
            analysis=result["analysis"],
            fact_check=result["fact_check"],
            final_report=result["final_report"],
            sources=result["sources"],
        )
    except Exception as error:
        status_code, detail = _safe_error_response(error)
        logger.error("Research request failed (%s)", type(error).__name__)
        raise HTTPException(status_code=status_code, detail=detail) from None
