# Hanoi WaterWatch

A simulated water-monitoring platform for the CITP final assignment. React presents the station map, monitoring dashboards, digital station models, Overview with alerts and staff review, and an administration workspace. FastAPI validates device frames, stores measurements, evaluates rules, and records confirmed station water-quality transitions.

**Monitoring simulation.** The monitoring views use Wokwi simulation or a recorded demo, and their station locations are illustrative. Signed-in users can separately explore imported Hanoi river evidence in Historical archive and Historical replay.

## Run locally on Windows

Requires Python 3.10+ and Node.js 22+. Python 3.12 is used in the container.

```powershell
powershell -ExecutionPolicy Bypass -File scripts/dev.ps1 -Python "C:/path/to/python.exe"
```

The launcher creates a project virtual environment, installs dependencies, builds the frontend, migrates and seeds a local SQLite database, and starts the app at **http://127.0.0.1:8000**. It generates random local account passwords in the ignored `.env.local` file. Read that file privately to sign in; credentials are never included in source or shown in the application. Subsequent launches can use `-SkipInstall -SkipBuild` when dependencies and frontend source have not changed.

SQLite supports local development without Docker. PostgreSQL 16 is the deployment database; PostgreSQL-specific deployment checks require a running database.

## Run with PostgreSQL

1. Start Docker Desktop.
2. Copy `.env.example` to `.env`. Supply a random `POSTGRES_PASSWORD` and `JWT_SECRET`, and set staff usernames and passwords.
3. For HTTP localhost development, set `COOKIE_SECURE=false`. Keep it `true` behind HTTPS in deployment.
4. Run `docker compose up --build` and open **http://localhost:8000**.

The image builds the React app and serves it from FastAPI. The API runs one worker to keep the freshness and replay tasks coordinated. The database volume persists across restarts. The app binds to loopback locally; production requires an HTTPS container host and a separately configured database.

## Development

For a hosted deployment, use the [Vercel and Supabase guide](docs/deployment/vercel-supabase.md) to set up the website, FastAPI container, database migrations and staging checks.

```powershell
# API (with environment variables loaded and backend dependencies installed)
cd backend
python -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8000

# In another terminal
cd frontend
npm ci
npm run dev
```

Vite proxies `/api` to port 8000. Visitors start at sign-in and can choose **Explore the map** for public monitoring. Staff sign-in opens `/map` or restores a supported deep link. The bottom dock opens Map Home, Overview, Digital Model and Dashboard. Overview includes Alerts & Review. Admins also have an Admin destination for station lifecycle, announcements, audit history and monitoring statistics. The bell shows confirmed water-quality changes and addressed announcements for signed-in staff.

The public entry uses a local eight-second underwater MP4 loop, a matching static poster and an independent WebGL discharge. Move across debris to disturb it, or tap a magnified microorganism to disperse it. The scene is illustrative. The film and current pause while the page is hidden. Reduced motion, constrained devices, data saving and playback failures select the poster. An optional VITE_LOGIN_VIDEO_URL replaces the local film and disables the pipe-specific overlay. The entry component lives in frontend/src/underwater/.

## Synthetic demonstration mode

Use the explicitly enabled, local-only demo provider to explore sample histories, alert reviews and Admin workflows. The demo uses the existing sign-in service and stores demonstration actions in browser memory. [Demo setup and removal](frontend/src/demo/README.md).

## Historical river evidence

In **Notifications** as an administrator, choose **Import historical evidence**, select
`backend/data/du_lieu_nuoc_song_ha_noi.csv`, and run **Dry run**. Review the hash,
row counts, source-status disagreements and unresolved labels, then choose
**Commit reviewed import**. Publishing the same byte-for-byte file returns its
existing revision. The CSV remains the source of record.

Signed-in staff can choose **Historical archive** or **Historical replay** from the
workspace. Replay offers the three reviewed Tô Lịch campaigns and the two site
labels, with the source window and playback time shown separately. The main-reach
and NT3 summaries are context in the archive. April 2026 remains archive-only and
its TDS is flagged as background. Map pins show illustrative station registry
references. They do not establish sampling coordinates.

Apply Alembic head against the deployment database before starting the new API.
Migration `0008_historical` enables PostgreSQL row-level security on the archive
tables. It authorizes the documented FastAPI runtime role, which also needs
the table grants in the deployment guide. An alternate non-owner runtime role
needs equivalent archive policies. Archive and replay use authenticated, session-scoped
polling with a snapshot fallback when a revision cursor expires. Demo alerts
remain available for diagnostics. Operational inboxes, notification delivery,
freshness and review queues exclude simulated and historical evidence.

## Verify

```powershell
python -m pytest backend/tests -q
python -m unittest discover -s tools/tests
python scripts/test_contracts.py
python scripts/generate_contracts.py --check
cd frontend
npm test
npm run build
```

To run the browser checks, install Chromium with `npx playwright install chromium` in `frontend/`. Run `npm run test:e2e` after building. The test runner starts a separate API with a temporary database and fresh test credentials. Set `HWW_PYTHON` to the Python executable with the backend dependencies installed if `python` is unavailable. The CI workflow runs these browser checks with PostgreSQL 16 and builds the Docker image.

Run `python scripts/smoke.py` from the repository root against a running production build. See the [local demonstration runbook](docs/demo/runbook.md) for the complete replay and review exercise.

## Connect a simulated device

Use the seed/key CLI in `backend/` to create a scoped key for `wokwi-esp32-01`:

```powershell
python -m app.cli devices rotate-key wokwi-esp32-01
```

Store the returned key privately. Follow [firmware setup](firmware/README.md) to configure the firmware or use the software-device CLI in [tools/sim_device.py](tools/sim_device.py). Wokwi needs a reachable HTTPS endpoint and a trusted root CA. Set `WOKWI_PROJECT_URL` when the hosted simulation exists. The application links to Wokwi; it does not embed it.

The internal replay API supports operator-controlled replay takeover. The local configuration can start a looping replay for Tô Lịch. Nhuệ is a planned station and has no current readings.

The team’s earlier standalone simulator remains available in `Simulation.html`. Its five-input threshold experiment is documented in [the simulator guide](SIMULATOR_GUIDE.md). The platform’s station snapshots use the four-sensor API contract in the implementation blueprint.

## Add the station model

The supplied model belongs at `frontend/public/models/station-v1.glb`. See [model preparation](blender/README.md) for OBJ/MTL conversion and required node names. Until the model is supplied, the model page displays the functional 2D station schematic with the same readings and sensor selection.

## Project documentation

- [Implementation blueprint](docs/blueprint/README.md)
- [Implementation plan](docs/superpowers/plans/2026-11-18-platform.md)
- [Reviewed source documents](docs/reports/document-review.md)
- [GitHub team workflow](GITHUB_TEAM_WORKFLOW.md)
- [Verification and remaining external checks](docs/reports/verification.md)

This build must be verified with the uploaded model, a published Wokwi project, and the chosen HTTPS deployment before claiming the blueprint's live-demo acceptance criteria.
