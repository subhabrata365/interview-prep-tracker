## Full-stack interview project (FastAPI + React + SQLite)

This is a small but meaningful project you can build + deploy quickly:

**Interview Prep Tracker**
- Create, edit, complete, and delete interview prep items
- Filter by status
- Notes + tags

Tech:
- **Backend**: FastAPI (Python)
- **DB**: SQLite (SQL) via SQLAlchemy
- **Frontend**: React (Vite)
- **Deploy**: single service (FastAPI serves the built React app)

### Quick start (local)

#### 1) Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs at `http://127.0.0.1:8000` and docs at `http://127.0.0.1:8000/docs`.

#### 2) Frontend (dev mode)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://127.0.0.1:5173` and proxies API calls to the backend.

### Production build (single service)

Build the frontend and run the backend that serves it:

```bash
cd frontend
npm install
npm run build

cd ..\backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
set FRONTEND_DIST=..\frontend\dist
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Open `http://127.0.0.1:8000`.

### Deploy (fast + free)

The easiest “single deploy” path is a Docker-based web service.

1) Push this folder to GitHub
2) Create a free web service on a provider that supports Docker (common choices: Render-like services)
3) Set:
   - **Build**: uses `Dockerfile` at repo root
   - **Port**: `8000`

That’s it — the container builds the React app and runs the FastAPI server.

