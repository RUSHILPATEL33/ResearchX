import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.main import _find_project_root, _frontend_origins, app


class ResearchApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_health_returns_ok(self) -> None:
        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_blank_topic_is_rejected_without_running_research(self) -> None:
        with patch("backend.main.run_research") as run_research:
            response = self.client.post("/research", json={"topic": "   "})

        self.assertEqual(response.status_code, 422)
        self.assertEqual(
            response.json()["detail"],
            "Invalid request. Provide a non-empty topic.",
        )
        run_research.assert_not_called()

    def test_research_response_preserves_fields_and_source_metadata(self) -> None:
        result = {
            "topic": "Evidence-grounded research",
            "research": "Findings",
            "analysis": "Analysis",
            "fact_check": "Fact-check",
            "final_report": "# Final report",
            "sources": [
                {
                    "title": "Source title",
                    "url": "https://example.com/research",
                    "content": "Source excerpt",
                    "score": 0.9,
                }
            ],
        }

        with patch("backend.main.run_research", return_value=result) as run_research:
            response = self.client.post(
                "/research",
                json={"topic": "  Evidence-grounded research  "},
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            result,
        )
        run_research.assert_called_once_with("Evidence-grounded research")

    def test_rate_limit_failure_is_sanitized(self) -> None:
        class RateLimitError(Exception):
            pass

        def fail_research(topic: str) -> None:
            try:
                raise RateLimitError("provider-token=do-not-return")
            except RateLimitError as error:
                raise RuntimeError("research failed") from error

        with patch("backend.main.run_research", side_effect=fail_research):
            response = self.client.post(
                "/research",
                json={"topic": "Rate limit test"},
            )

        self.assertEqual(response.status_code, 429)
        self.assertNotIn("provider-token", response.text)
        self.assertNotIn("do-not-return", response.text)

    def test_search_provider_failure_is_sanitized(self) -> None:
        tavily_error = type(
            "TavilyError",
            (Exception,),
            {"__module__": "langchain_tavily.errors"},
        )

        def fail_research(topic: str) -> None:
            raise RuntimeError("search failed") from tavily_error(
                "provider-token=do-not-return"
            )

        with patch("backend.main.run_research", side_effect=fail_research):
            response = self.client.post(
                "/research",
                json={"topic": "Search failure test"},
            )

        self.assertEqual(response.status_code, 502)
        self.assertNotIn("provider-token", response.text)
        self.assertNotIn("do-not-return", response.text)

    def test_unexpected_error_does_not_expose_exception_details(self) -> None:
        with patch(
            "backend.main.run_research",
            side_effect=RuntimeError("GROQ_API_KEY=do-not-return"),
        ):
            response = self.client.post(
                "/research",
                json={"topic": "Error test"},
            )

        self.assertEqual(response.status_code, 500)
        self.assertNotIn("GROQ_API_KEY", response.text)
        self.assertNotIn("do-not-return", response.text)

    def test_frontend_development_origin_is_allowed(self) -> None:
        response = self.client.options(
            "/research",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "http://localhost:5173",
        )

    def test_frontend_production_origins_are_read_from_environment(self) -> None:
        with patch.dict(
            os.environ,
            {
                "FRONTEND_ORIGIN": (
                    "https://researchx.example/, https://preview.example"
                )
            },
        ):
            origins = _frontend_origins()

            self.assertIn("https://researchx.example", origins)
            self.assertIn("https://preview.example", origins)

    def test_project_root_is_discovered_from_local_entrypoint(self) -> None:
        expected_root = Path(__file__).resolve().parents[1]

        self.assertEqual(_find_project_root(), expected_root)

    def test_project_root_is_discovered_from_flattened_vercel_entrypoint(self) -> None:
        with TemporaryDirectory() as temporary_directory:
            deployment_root = Path(temporary_directory)
            graph_directory = deployment_root / "graph"
            graph_directory.mkdir()
            (graph_directory / "workflow.py").touch()

            project_root = _find_project_root(
                deployment_root / "main.py",
                deployment_root,
            )

            self.assertEqual(project_root, deployment_root.resolve())


if __name__ == "__main__":
    unittest.main()
