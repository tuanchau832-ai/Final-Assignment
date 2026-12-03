# Deploy HanoiWaterWatch with Vercel and Supabase

Use the `main` branch of `tuanchau832-ai/Final-Assignment` for both deployments. **Vercel** serves the website and forwards `/api` requests to **FastAPI**. FastAPI runs on a Docker host and stores app data in **Supabase Postgres**. The team’s Render Free service can sleep when idle.

**Already have a running FastAPI service?** Check that `https://YOUR-API-HOST/api/v1/health` returns HTTP 200 and `"db": "ok"`, then skip to [step 3](#3-connect-vercel-to-fastapi).

## Before you start

- Get access to the GitHub repo, Supabase, Vercel and an always-on Docker host. Use Python 3.12 and the PostgreSQL `psql` client on your migration machine.
- If your team already created the services, ask for the Vercel site URL, the FastAPI HTTPS URL and the Supabase project reference. Use your team’s secret store for credentials.
- Use a separate database and API for staging. Confirm the Supabase project reference before running migrations. Back up an existing database first. Existing SQLite records require a separate import into Supabase.
- Check the release branch for tracked env files with `git ls-tree -r --name-only main -- .env .env.local HanoiWaterWatch/.env HanoiWaterWatch/.env.local`. Expect no output. Rotate any real credentials previously committed.

## 1. Prepare Supabase

1. Create or open the dedicated Supabase project. Turn off **Enable Data API** under **Integrations → Data API**. FastAPI connects to PostgreSQL and handles staff sign-in. [Supabase Data API settings](https://supabase.com/docs/guides/api/securing-your-api#disable-the-data-api)
2. Open **Connect** and copy the PostgreSQL URL. Choose **Session pooler** on port `5432` if the migration machine or Docker host is IPv4-only. Use **Direct connection** if both can reach the direct endpoint. [Supabase connection options](https://supabase.com/docs/guides/database/connecting-to-postgres)
3. Download the CA certificate from **Database → Settings → SSL Configuration**. Add `?sslmode=verify-full&sslrootcert=PATH_TO_CERT` to the URL. Use an absolute path on the machine running the command. Percent-encode reserved characters in the password, for example `@` becomes `%40`. [Supabase certificate instructions](https://supabase.com/docs/guides/database/psql)

Example session pooler URL for the database owner on Windows. Replace the placeholders with your project’s values.

```text
postgresql://postgres.PROJECT_REF:ENCODED_PASSWORD@POOLER_HOST:5432/postgres?sslmode=verify-full&sslrootcert=C:/certs/supabase-root.crt
```

### Create the tables and seed the app

Open a private PowerShell session at the repo root on `main`. Use the database owner’s URL for this step. To create a staff login, set `DEMO_ADMIN_USERNAME` and `DEMO_ADMIN_PASSWORD` in this session before running the seed command. The seed creates missing accounts and preserves existing passwords. The equivalent `DEMO_OPERATOR_*` and `DEMO_REVIEWER_*` variables create other staff roles.

```powershell
& {
    Set-Location HanoiWaterWatch/backend -ErrorAction Stop
    $env:DATABASE_URL = Read-Host 'Paste the Supabase migration URL'
    if ($env:DATABASE_URL -notmatch '^postgresql://' -or $env:DATABASE_URL -notmatch '[?&]sslmode=verify-full(&|$)') {
        throw 'Use the Supabase PostgreSQL URL with sslmode=verify-full.'
    }
    python -m pip install -r requirements.txt
    if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed.' }
    python -m alembic upgrade head
    if ($LASTEXITCODE -ne 0) { throw 'Database migration failed.' }
    python -m alembic current
    if ($LASTEXITCODE -ne 0) { throw 'Could not check the migration revision.' }
    python -m app.cli seed
}
```

**Check:** Alembic shows `(head)` and the seed reports that the registry and rules were seeded. Stop and resolve any error before running the next command. Close the migration shell after provisioning.

### Create the API’s database login

In the dedicated project’s **SQL Editor**, run the following as the database owner. Run `CREATE ROLE` once. Repeat the grants after migrations add tables or sequences. If the database contains unrelated data, grant access to the app’s tables and sequences individually.

```sql
CREATE ROLE hww_runtime LOGIN;
GRANT CONNECT ON DATABASE postgres TO hww_runtime;
GRANT USAGE ON SCHEMA public TO hww_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO hww_runtime;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO hww_runtime;
REVOKE INSERT, UPDATE, DELETE ON public.alembic_version FROM hww_runtime;
```

Connect with `psql` as the database owner and use `\password hww_runtime` to set its password at a private prompt. For the API’s `DATABASE_URL`, use the new password and the username `hww_runtime.PROJECT_REF` with the session pooler or `hww_runtime` with the direct connection.

## 2. Deploy FastAPI

Create a Docker web service from `main`. Set the build context to `HanoiWaterWatch` and select the `Dockerfile` inside it. Use **one instance**, public HTTPS and the health check path `/api/v1/health`. The container uses the host’s `PORT` or defaults to `8000`. [Dockerfile on `main`](https://github.com/tuanchau832-ai/Final-Assignment/blob/main/HanoiWaterWatch/Dockerfile)

Set these variables on the **Docker host**. The image includes the [Supabase Root 2021 CA](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt) at `/app/.local/supabase-root.crt`. If your project uses a different CA, mount that certificate and set `sslrootcert` to its path.

| Variable | Value |
| --- | --- |
| `APP_ENV` | `production` |
| `DATABASE_URL` | The `hww_runtime` URL with `sslmode=verify-full` and `sslrootcert` pointing to the CA file **inside the container** |
| `JWT_SECRET` | A new secret of at least 32 characters. Generate one privately with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. |
| `PUBLIC_BASE_URL` | The Vercel site’s HTTPS URL. If it’s pending, return here after step 3. |
| `COOKIE_SECURE` | `true` |
| `DEMO_MODE` | `false` |
| `REPLAY_TLH_ENABLED` | `false` |
| `INGEST_ENABLED` | `false` until a simulated device and its scoped key are ready |

The backend checks that migrations are current at startup. `RETENTION_DAYS` defaults to `7` and controls how long raw readings are kept. [Production environment template on `main`](https://github.com/tuanchau832-ai/Final-Assignment/blob/main/HanoiWaterWatch/.env.production.example)

**Check:** On the API’s public HTTPS URL, open `/api/v1/health`. Expect HTTP 200 with `"status": "ok"` and `"db": "ok"`. Then open `/api/v1/stations` and confirm `items` contains the seeded stations.

## 3. Connect Vercel to FastAPI

In Vercel, select **Add New → Project** and import `tuanchau832-ai/Final-Assignment`. Use `main` as the production branch. [Vercel Git deployment guide](https://vercel.com/docs/git)

| Setting | Value |
| --- | --- |
| Root Directory | `HanoiWaterWatch/frontend` |
| Include source files outside the Root Directory | Enabled so the frontend can import `HanoiWaterWatch/shared` |
| Framework Preset | Vite |
| Node.js Version | `22.x` |
| Install / Build / Output | `npm ci` / `npm run build` / `dist`, already set in `vercel.json` |
| API origin | The `/api/:path*` rewrite in `frontend/vercel.json` points to the team's Render service. Update its destination if you change API hosts. |

The production project builds `main`. For staging, use a separate Vercel project and branch with a rewrite to the staging API. Leave `VITE_DEMO_MODE` unset. Click **Deploy**, then set `PUBLIC_BASE_URL` on the Docker host to the final Vercel site URL. [Shared monorepo files](https://vercel.com/docs/monorepos/monorepo-faq)

## 4. Verify and hand over

- Open `/api/v1/health` on the **Vercel domain**. Expect HTTP 200 with `"status": "ok"` and `"db": "ok"`. An unknown `/api/v1/` path should return HTTP 404.
- Open and refresh `/map`, `/alerts` and a station dashboard. Check that the pages and 3D station model load.
- Sign in on the Vercel site. In browser developer tools, confirm that the site’s `hww_session` cookie has `Secure` and `HttpOnly` set. Refresh to check that you’re still signed in, then sign out. Open `/api/v1/admin/stations` in a private window and expect HTTP 401. A signed-in non-admin should get HTTP 403.
- If you’re handing over a simulated device, verify on staging that a frame reaches station history and survives an API restart. Use staging for alert and recovery checks and any admin writes. [Simulated device setup on `main`](https://github.com/tuanchau832-ai/Final-Assignment/tree/main/HanoiWaterWatch#connect-a-simulated-device)
- Share the Vercel URL, API URL, Supabase project reference and the results of these checks. Share any credentials through the team’s secret store.

Run the same read-only checks on the production domain after release. If a release needs to be rolled back, restore the previous compatible frontend and API versions. Plan a database restore separately so you can account for records written since the backup.

### If a check fails

| Symptom | First thing to check |
| --- | --- |
| Supabase connection times out | Confirm your host can reach the database. Use the Session pooler on port `5432` for IPv4-only networking. |
| Database TLS verification fails | Confirm `sslrootcert` points to the downloaded CA file in the environment making the connection. |
| FastAPI fails at startup | Check the container logs and production variables. Use the migration account to confirm `alembic current` shows `(head)` on the same database. |
| Direct API works and the Vercel API URL fails | Check the API rewrite destination in `frontend/vercel.json` and redeploy. |
| Vercel can’t resolve files under `shared` | Check the Root Directory and enable **Include source files outside the Root Directory**. |
| Station history is empty | A fresh database collects history as it receives frames. Check ingestion and the simulated device connection. |
