# SitePlan Studio

A showcase prototype for generating a dimensioned 2D site plan and an interactive 3D building study from the same API-generated layout. This is a geometry-driven starting concept, not a construction-ready architectural drawing.

## Project structure

```text
backend/
  app/
    api/routes.py
    schemas/site.py
    services/design_generator.py
    main.py
  requirements.txt
frontend/
  src/
    components/       # Input form, SVG plan, Three.js model, shared layout
    pages/            # Dashboard and design studio
    services/api.js
  package.json
```

## Run the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
python -m uvicorn backend.app.main:app --reload
```

The API is available at `http://localhost:8000`. Interactive API documentation is at `http://localhost:8000/docs`.

## Run the frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). The frontend expects the API at `http://localhost:8000/api`; set `VITE_API_URL` if the backend is hosted elsewhere.

## Deploy to Vercel

The root `pyproject.toml` configures the FastAPI function entrypoint and a build step that installs/builds the Vite frontend. When the built `frontend/dist` directory exists, FastAPI serves the frontend and API from the same deployment origin. `vercel.json` rewrites the design-studio route to the SPA entrypoint for direct navigation and refreshes.

Install and authenticate the Vercel CLI, then run from the project root:

```powershell
npm install --global vercel
vercel login
vercel deploy
```

The first deployment of a new Vercel project may become its production deployment. To create a temporary deployment without logging in, use `vercel deploy --temporary`; retain the private claim URL if you want to claim that deployment before it expires.

## API

- `GET /api/health` — health check.
- `POST /api/design/generate` — validates site/project fields and returns site dimensions, building dimensions, room rectangles, and openings used by both visualizations.

The SVG plan uses the returned site and room dimensions. The Three.js elevation uses the same building footprint, room layout, floor count, and height values. The model supports orbit and zoom controls.
