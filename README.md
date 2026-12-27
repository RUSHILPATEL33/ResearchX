# ResearchX 🔍
### Evidence-Grounded Multi-Agent AI Research System

**ResearchX** is an AI-powered research platform that uses a multi-agent architecture to investigate topics, analyze findings, verify claims against retrieved sources, and generate structured research reports.

Built with **LangGraph, LangChain, Groq, Tavily, FastAPI, and React**, ResearchX aims to make AI-assisted research more structured, transparent, and evidence-driven.

🌐 **Live Application:** https://research-x-eta.vercel.app/

⚙️ **Backend API:** https://researchx-api.vercel.app/

---

## ✨ Features

- **Multi-Agent Research:** Five specialized agents collaborate through a LangGraph workflow.
- **Web Research:** Retrieves relevant information using Tavily Search.
- **AI-Powered Analysis:** Identifies key insights, benefits, limitations, opportunities, and risks.
- **Evidence-Based Fact Checking:** Evaluates claims against retrieved source material.
- **Claim Filtering:** Separates supported, partially supported, and unsupported claims.
- **Report Validation:** Checks claim references and evidence traceability before accepting the final report.
- **Structured Reports:** Generates organized research reports with claim IDs and source references.
- **Interactive Web Interface:** Explore research findings, analysis, fact-checking results, and sources.
- **Export Options:** Copy reports or download them in Markdown format.

---

## 🧠 Multi-Agent Architecture

ResearchX consists of five specialized agents coordinated by an LLM-powered Supervisor Agent.

| Agent | Responsibility |
|---|---|
| Supervisor | Coordinates workflow execution and decides the next stage. |
| Researcher | Collects information from web sources using Tavily. |
| Analyst | Analyzes research findings and extracts meaningful insights. |
| Fact Checker | Evaluates claims against retrieved evidence. |
| Writer | Produces the final structured research report. |

### Workflow

```text
                 START
                   |
                   v
              SUPERVISOR
                   |
                   v
               RESEARCHER
                   |
                   v
                ANALYST
                   |
                   v
              FACT CHECKER
                   |
                   v
              SUPERVISOR
                   |
                   v
                WRITER
                   |
                   v
              SUPERVISOR
                   |
                   v
                  END
```

The Supervisor coordinates the workflow using shared research state.

The Researcher, Analyst, and Fact Checker execute sequentially so each stage can use the output of the previous stage.

---

## 🛡️ Evidence-Based Verification

ResearchX uses an evidence-based verification process to improve report traceability.

1. The Researcher retrieves information and preserves source details.
2. The Analyst extracts insights from the research.
3. The Fact Checker evaluates individual claims using available evidence.
4. The Claim Filter separates claims into supported, partially supported, and unsupported categories.
5. The Writer generates a report using approved claims.
6. The Report Validator checks claim references and report structure.

Claims are referenced using identifiers such as:

- `R1`, `R2` — Research claims.
- `A1`, `A2` — Analysis claims.

**Important:** Claim-reference validation checks traceability and formatting. It does not independently guarantee that every statement is factually correct.

---

## 🛠️ Tech Stack

### AI & Backend
- Python
- LangChain
- LangGraph
- Groq API
- Tavily Search API
- FastAPI
- Pydantic

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Deployment
- Vercel

---

## 📂 Project Structure

```text
ResearchX/
│
├── agents/
│   ├── supervisor.py
│   ├── researcher.py
│   ├── analyst.py
│   ├── fact_checker.py
│   ├── writer.py
│   └── claim_filter.py
│
├── graph/
│   ├── router.py
│   └── workflow.py
│
├── backend/
│   ├── main.py
│   └── schemas.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vercel.json
│
├── state.py
├── config.py
├── requirements.txt
├── vercel.json
├── pyproject.toml
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Groq API key
- Tavily API key

### 1. Clone the repository

```bash
git clone https://github.com/RUSHILPATEL33/ResearchX.git
cd ResearchX
```

### 2. Create and activate a Python virtual environment

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
```

Get your API keys:

- [Groq Console](https://console.groq.com/)
- [Tavily](https://tavily.com/)

Never commit your `.env` file or expose your API keys.

### 5. Run the backend

From the project root:

```bash
uvicorn backend.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Configure and run the frontend

Open another terminal:

```bash
cd frontend
```

Create a `.env.local` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open the local frontend URL displayed by Vite, usually:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Checks backend health. |
| POST | `/research` | Starts a research investigation. |

### Example Research Request

**POST** `/research`

```json
{
  "topic": "How is Generative AI transforming software development?"
}
```

---

## 🖥️ Application Interface

ResearchX provides an interactive research workspace where users can:

- Start new investigations.
- View previous research sessions.
- Explore generated research reports.
- Switch between research findings, analysis, and fact-checking results.
- Access preserved source references.
- Copy or download completed reports.

### Screenshots

*Coming soon — screenshots of the deployed ResearchX application will be added here.*

---

## 🔮 Future Improvements

- Persistent research history and report storage.
- Improved semantic fact verification.
- More advanced source credibility evaluation.
- Research comparison across multiple investigations.
- Improved error handling and API reliability.
- Automated testing and evaluation of generated reports.

---

## 🎯 Project Objective

The objective of ResearchX is to explore how multiple specialized AI agents can collaborate to perform structured research while maintaining evidence traceability.

Rather than relying on a single LLM response, ResearchX separates research, analysis, verification, and report generation into dedicated stages.

---

## 👨‍💻 Author

**Rushil Patel**

B.Tech Computer Science & Engineering (Artificial Intelligence)

- GitHub: [@RUSHILPATEL33](https://github.com/RUSHILPATEL33)

---

*ResearchX — Research deeper. Verify every claim.*
