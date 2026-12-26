# ResearchX frontend

The ResearchX web client is built with React, TypeScript, Vite, and Tailwind CSS.

## Run locally

From this directory:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set `VITE_API_BASE_URL` in `.env.local` to the FastAPI server URL. The default is
`http://localhost:8000`. Start the backend from the repository root with:

```powershell
.venv\Scripts\python -m uvicorn backend.main:app --reload
```

## Build

```powershell
npm run build
```

## Test

```powershell
npm run test
npm run lint
```
