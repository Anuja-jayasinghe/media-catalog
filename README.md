# MTGL — Media Catalog (retired)

MTGL was a personal catalog for movies, TV series and games: discovery, a private library, and a look back at what you watched or played. It is a **discontinued project**. Its catalog-first approach was less suitable for everyday personal logging, so a different tool replaces it. The original source and full history are preserved here.

[Try the static demo](https://anuja-jayasinghe.github.io/media-catalog/) · [Releases](https://github.com/Anuja-jayasinghe/media-catalog/releases) · [Source and history](https://github.com/Anuja-jayasinghe/media-catalog/commits/main)

## Two preserved versions

MTGL never had a production release. It ran only as a **staging deployment**, which has been shut down (see the status note below). Nothing here is, or should be described as, a stable product release.

| Version | What it is |
|---|---|
| [`v0.1.0-staging`](https://github.com/Anuja-jayasinghe/media-catalog/releases/tag/v0.1.0-staging) (pre-release) | The final functional implementation, exactly as it ran on staging: Next.js frontend, FastAPI backend, PostgreSQL, sign-in provider, TMDB and IGDB metadata. Running it needs your own provider accounts. Its own README has the full setup. |
| [`v0.2.0-archive`](https://github.com/Anuja-jayasinghe/media-catalog/releases/tag/v0.2.0-archive) | The archive edition on `main`: a static demonstration with **fictional sample data** and no server. This is what the demo link above shows. |

## The archive edition (this branch)

- Browse fictional Movies, TV series and Games, search them, and open a title.
- "Sign in (demo)" starts a local session. The demo library, ratings, notes and TV season progress are saved **only in your browser** (localStorage) and can be cleared.
- Not available in the demo, by design: share links, export, import, missing-title reports, trailers and real provider data.
- No request leaves your browser: there is no backend, no sign-in provider and no analytics.
- All titles, descriptions and artwork are invented or generated for this demo. Any resemblance to a real work is coincidental.

Run it locally:

```sh
cd frontend
npm ci
npm run dev        # http://localhost:3000
```

Build the static export exactly as GitHub Pages does:

```sh
cd frontend
NEXT_PUBLIC_BASE_PATH=/media-catalog npm run build   # output in frontend/out
```

## Screenshots (archive edition, fictional data)

| | |
|---|---|
| ![Home](docs/screenshots/01-home.jpg) | ![Games](docs/screenshots/02-games.jpg) |
| ![Library](docs/screenshots/03-library.jpg) | ![TV progress](docs/screenshots/04-tv-progress.jpg) |

All titles and artwork are invented and generated for this demo. The original application's routes and API are recorded in [docs/original-application.md](docs/original-application.md).

## What the original application did

- Browse and search Movies, TV series and Games, with trailers and external links.
- A private library with statuses, ratings, notes, custom lists and edit history.
- TV progress by season and episode, without auto-marking later releases.
- Import an MTGL JSON backup with reversible changes; export a JSON backup or portable CSV.
- Expiring read-only share links and account deletion.
- Missing-title reports with a provider re-check.

The `backend/` source, tests and docs remain in this repository as a record of how it worked. The archive edition does not use them. Architecture and service decisions are in [docs](docs/architecture.md); the deployment, authentication, hosting and email documents are historical records.

## Status

Retired and not maintained. The hosted staging deployment was shut down in December 2026 and every link to it has been removed. The static demo above has no server and is unaffected. This repository will be archived (read-only) as the final preservation step.

## Attribution, license and data

Repository code is MIT licensed. The original application used data and artwork from [TMDB](https://www.themoviedb.org/), [IGDB](https://www.igdb.com/), [TVmaze](https://www.tvmaze.com/) and [RAWG](https://rawg.io/). This product uses the TMDB API but is not endorsed or certified by TMDB. The archive edition ships none of that data.

## Historical notes

### Missing-title reports and scheduled jobs

`POST /api/missing-titles` accepts a title, media type, and optional reporter email. The API checks the local catalog, refreshes current releases, searches configured providers, and only then records an unresolved report. Email addresses are not included in public GitHub issues.

Issue creation and email notifications require backend configuration for GitHub and Resend. Reporter notifications are sent once a title is publicly available. Catalog refresh and missing-title reconciliation workflows also require GitHub Actions secrets; without them, the related automation will not run. See [staging deployment](docs/staging-deployment.md) and the workflow files under `.github/workflows/` for configuration.

### Source research tools

The repository includes scripts for testing provider connectivity, search coverage, freshness, and bounded API load. Copy `.env.example` to `.env`, then run:

```sh
python3 scripts/source_probe.py validate
python3 scripts/source_probe.py search
python3 scripts/source_probe.py browse --window-days 30
python3 scripts/source_probe.py soak --provider tmdb --duration 60 --rps 1
python3 -m unittest discover -s tests
```

Soak tests are intentionally limited to two requests per second and one hour. For app load testing, use local fixtures rather than placing load on public metadata APIs. The [catalog decision](docs/catalog-decision.md) and [initial live results](docs/live-api-results-2026-10-12.md) explain the current evidence and limits.

The local API explorer can be started with `python3 scripts/web_ui.py`; it listens only on `127.0.0.1:8765` and displays parsed results and JSON requests/responses.

