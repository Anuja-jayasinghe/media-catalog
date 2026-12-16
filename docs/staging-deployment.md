# Staging deployment (historical)

> **Historical record.** The hosted deployment described here is being retired (see the README for current status). This page keeps the shape of the setup without account, project or resource identifiers. MTGL never had a production release; this was its only hosted environment.

## Shape

The staging environment was two serverless projects on one hosting account, each deployed from its own directory with the host's command-line tool (no Git-based automatic deployment):

| Service | Role |
|---|---|
| Web | The Next.js frontend, served on a custom subdomain of an existing domain |
| API | The FastAPI backend on serverless functions. `/health/ready` verified its database connection |

The database was a managed PostgreSQL project on a free plan. Sign-in used a managed authentication provider with a production instance and its own custom domain.

## Configuration (names only)

Values were set in each project's environment settings and are never stored in this repository.

- **API:** the pooled database URL, the authentication provider's secret key, the TMDB read token, the Twitch client ID and secret for IGDB, `FRONTEND_ORIGINS`, `CLERK_AUTHORIZED_PARTIES`, `PUBLIC_CATALOG_URL`, `GITHUB_REPOSITORY`, and `AUTO_CREATE_SCHEMA=0`.
- **Web:** the API base URL, the authentication provider's publishable key and secret key.

## DNS

The custom subdomain pointed at the host with a DNS-only CNAME (not proxied). The authentication provider's production instance required its own CNAME records on the same subdomain (frontend API, accounts portal, email, and two DKIM records), plus a host verification TXT record.

## Schema and deployment

Run the schema setup from `backend/` with the direct (unpooled) database URL before deploying changes that add tables or columns:

```sh
uv run python -m catalog.database
```

Then deploy each service from its directory with the host's CLI. Verify `/health/ready`, a fresh provider search, and the browse and search views after each deployment.

## What was never configured

- Report-notification email and the GitHub credential for report issues.
- The secrets for the scheduled catalog-refresh and reconciliation workflows. Without them the workflow scripts print "not configured; skipping" and exit successfully, so their runs showed success without doing any work.
- Native imports above the host's request-size limit needed a direct upload path that was not built.
