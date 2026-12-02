# Deploy HanoiWaterWatch with Vercel and Supabase

Vercel serves the Vite web app and forwards `/api` to an HTTPS FastAPI service. FastAPI uses Supabase Postgres for application users, stations, readings, alerts, reviews, notifications and administrative records. Run the existing FastAPI container as one continuously running instance. The API has a one-second freshness monitor and process-owned replay tasks. Vercel Functions have a maximum execution duration. [Vercel external rewrites](https://vercel.com/docs/routing/rewrites) · [Function duration](https://vercel.com/docs/functions/configuring-functions/duration)

## Before sharing the repository with either host

From the parent Git root, run `git ls-files -- .env .env.local HanoiWaterWatch/.env HanoiWaterWatch/.env.local`. At the preparation checkpoint, the two parent env files were tracked. The root ignore file covers both names. Use `git rm --cached -- .env .env.local` from the Git root to remove them from the tracked release snapshot while retaining the local copies. Rotate any credentials ever stored in Git before using the repository in deployment. Removing a file from the current version leaves earlier Git revisions intact. Keep the Supabase password, app JWT secret, staff passwords and device keys in server-side secret storage. Vercel's web project needs only the public API origin.

## 1. Prepare Supabase Postgres

1. Create a dedicated project for production. Use a separate project or database for staging. Disable the Data API for this app in **Integrations → Data API**, since FastAPI is the only application client of Postgres. Supabase Auth and Storage are optional services outside this application's database connection. [Supabase direct database security](https://supabase.com/docs/guides/database/secure-data)
2. In **Connect**, copy the direct database URL when your machine and container have IPv6 connectivity or you have an IPv4 endpoint. On an IPv4-only network, use the **Session pooler** connection on port `5432`. Use the username and host from Connect, and percent-encode reserved characters in the database password. Download the project's database CA and use `sslmode=verify-full&sslrootcert=<absolute-path-to-ca>` on the database URL. Set the CA path separately for the migration machine and the server container. [Supabase connection modes and TLS](https://supabase.com/docs/guides/database/connecting-to-postgres)
3. Take a backup before changing an existing database. To start with an empty database, run the bundled Alembic migrations and seed the registry and rules. To keep history from an existing PostgreSQL installation, restore its app data into a separate staging database and verify counts, alert/review links, and sequence values before the production migration. Existing SQLite data needs an explicit import and reconciliation. Alembic initializes schema and leaves local records in their original database.

Run these commands from `HanoiWaterWatch/backend`, with the release database owner's `DATABASE_URL` present in the process environment and the CA installed on the migration machine. Check the project reference before running any write command.

```powershell
if ($env:DATABASE_URL -notmatch '^postgresql(\+psycopg)?://') {
    throw 'Set the Supabase migration DATABASE_URL first.'
}
python -m pip install -r requirements.txt
python -m alembic upgrade head
python -m alembic current
python -m app.cli seed
```

For one-time staff provisioning, supply a unique `DEMO_ADMIN_USERNAME` and `DEMO_ADMIN_PASSWORD` only to the seed process. For additional staff, supply the analogous `DEMO_OPERATOR_*` and `DEMO_REVIEWER_*` variables. The CLI hashes and creates missing accounts while preserving existing credentials. Remove those variables from the migration shell afterward. The variable names reflect the existing CLI and are independent of `DEMO_MODE=false`.

Use a separate runtime role after bootstrap. On the dedicated application database, create `hww_runtime` with login and no administrative privileges. Set its password privately, for example with `\password hww_runtime` through authenticated `psql`. Run the following as the database owner after migrations and repeat the grants after migrations that add objects.

```sql
CREATE ROLE hww_runtime LOGIN;
GRANT CONNECT ON DATABASE postgres TO hww_runtime;
GRANT USAGE ON SCHEMA public TO hww_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO hww_runtime;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO hww_runtime;
REVOKE INSERT, UPDATE, DELETE ON public.alembic_version FROM hww_runtime;
```

Run `CREATE ROLE` once. Restrict the grants to the application's tables and sequences if the project already contains unrelated data. For the session pooler, use `hww_runtime.<project-ref>` as the connection username. A direct URL uses `hww_runtime`.

## 2. Deploy the API container

- Set the Docker build context to `HanoiWaterWatch` and use its `Dockerfile`. Select a service that stays running, use one instance, and publish HTTPS with health check path `/api/v1/health`. If the host assigns a `PORT`, the container uses it. Otherwise it listens on port `8000`.
- Keep production settings in `HanoiWaterWatch/.env`. Use the [production environment template](../../.env.production.example) for the required settings. Set `APP_ENV=production`, the runtime `DATABASE_URL`, a random `JWT_SECRET` of at least 32 characters, the final `PUBLIC_BASE_URL`, `COOKIE_SECURE=true`, `DEMO_MODE=false` and `REPLAY_TLH_ENABLED=false`. Generate a new app secret privately with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. Mount the database CA at the location in the URL. The production startup verifies the Alembic revision using the runtime role. Apply migrations and seed with the release database owner before starting this service.
- Keep or adjust `RETENTION_DAYS` deliberately. The current seven-day default purges old raw data. Set `INGEST_ENABLED=true` when the HTTPS device endpoint and scoped key are ready. Provision the key with the existing device-key CLI during release, then install it privately in the device configuration. The repo's supported sources are simulated devices and replays. Keep the data provenance visible.
- Check the API service's direct HTTPS `/api/v1/health` and `/api/v1/stations`. The health response should report database access and the station list should contain the expected registry.

## 3. Import the frontend into Vercel

| Setting | Value |
| --- | --- |
| Root Directory | `HanoiWaterWatch/frontend` from the parent Git repository |
| Include source files outside Root Directory | Enabled for shared registry imports |
| Framework / Node | Vite / Node.js 22.x |
| Install / Build / Output | `npm ci` / `npm run build` / `dist`, set by `vercel.mjs` |
| `HWW_API_ORIGIN` | The HTTPS origin of the deployed FastAPI service, for example `https://waterwatch-api.example.com` |

Set the staging API origin in Preview and the production API origin in Production. Keep `VITE_DEMO_MODE` unset or false so the standard build excludes synthetic frontend fixtures. The rewrite preserves the site's origin for session cookies and opts out of API response caching. [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-ts) · [Shared files in a monorepo](https://vercel.com/docs/monorepos/monorepo-faq)

## 4. Verify staging, then release

- Open the Vercel URL and refresh `/map`, `/alerts` and a station Dashboard directly. Check the requested media and static assets load. Through the Vercel URL, verify `/api/v1/health` returns JSON, and that a missing API path responds as an API error.
- Sign in, refresh, and sign out using the Vercel URL. Verify the session cookie is issued for the site and reports Secure and HttpOnly. An anonymous request to `/api/v1/admin/stations` must return 401. Non-admin staff must get 403 and an admin should see the expected registry and audit state.
- Verify a scoped simulated-device frame reaches the deployed API and appears in Supabase-backed history. Exercise a confirmed alert and recovery, then reload and check notifications. Use staging for admin writes and announcements. Confirm data and account state survive a container restart.
- When staging passes, set the production domain and production API origin. Use HTTPS for the website and ingest endpoint. Test the same public URLs after the switch. For a rollback, restore the previous compatible frontend and API release. Restore a database backup only as a separately planned operation after accounting for writes since the backup.
