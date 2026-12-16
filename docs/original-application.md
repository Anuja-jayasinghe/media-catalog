# The original application (reference)

A record of how MTGL worked, written from the source at tag [`v0.1.0-staging`](https://github.com/Anuja-jayasinghe/media-catalog/releases/tag/v0.1.0-staging). The application only ever ran as a staging deployment, and it has been shut down. The screenshots in this repository show the **archive edition** (fictional data), not the original.

## Interface routes

One page with views chosen by query parameter, plus authentication and sharing pages.

| Route | Purpose |
|---|---|
| `/` | Home: featured title and "Just released" / "On the horizon" rails per media type |
| `/?view=movie`, `?view=tv`, `?view=game` | Browse a media type: Popular, New releases, Coming soon, infinite scroll |
| `/?view=search` | Universal search with a media-type filter, and a "report a missing title" prompt |
| `/?view=library` | Personal library filtered by status, plus account settings |
| `/?title=<id>` | Opens a title detail panel (used to return after sign-in) |
| `/sign-in`, `/sign-up` | Hosted authentication pages |
| `/share/<token>` | Read-only public view of a shared library |

## HTTP API (FastAPI)

| Area | Endpoints |
|---|---|
| Health | `GET /health`, `GET /health/ready` (checks the database) |
| Catalog | `GET /api/search`, `GET /api/discover`, `GET /api/titles/{id}`, `GET /api/titles/{id}/media` |
| Reports | `POST /api/missing-titles` |
| Scheduled jobs (token-protected) | `POST /api/internal/reconcile`, `POST /api/internal/refresh` |
| Profile and sharing | `GET/PUT /api/profile`, `GET/POST /api/shares`, `DELETE /api/shares/{id}`, `GET /api/public/shares/{token}` |
| Library | `GET /api/library`, `PUT/DELETE /api/library/{title_id}`, `GET /api/lists`, `PUT/DELETE /api/lists/{id}` |
| TV progress | `GET /api/library/{id}/seasons`, `GET/PUT/DELETE /api/library/{id}/seasons/{number}` |
| Backup | `GET /api/export/backup`, `GET /api/export/csv`, `POST /api/imports/backup`, `GET /api/imports`, `GET /api/imports/{batch}/changes`, `POST /api/imports/{batch}/revert`, `POST /api/imports/{batch}/changes/{change}/revert` |
| Account | `DELETE /api/account` |

## Behavior worth knowing

- **Metadata sources:** TMDB for movies and TV, IGDB for games, with TVmaze and RAWG as fallbacks. Provider calls were rate-limited per provider and recorded in the database so several API instances shared one budget.
- **Catalog freshness:** a scheduled refresh and a reconcile job were designed to keep recent releases current. Neither was ever configured with its secrets, so neither ran.
- **Library:** statuses Planned, In progress, Completed, Dropped; ratings in half-star steps; completion date at month or day precision; notes, favorites, custom lists, platforms for games, and an edit history.
- **TV progress:** mark a season watched through a chosen episode. Episodes that air later are never auto-marked.
- **Backup:** a native JSON backup restored as a reversible import batch (each change revertible), and a CSV export.
- **Sharing:** expiring read-only links, revocable, showing statuses, ratings and lists but never notes.
- **Privacy:** each signed-in user's library was private. Deleting an account removed the library, lists, share links and the sign-in account.

## What was not captured

Screenshots of the original application were taken privately and are not published, because they contain third-party poster art. The original's export, import, share-link and account-deletion screens were not screenshotted at all (they download files or are destructive). Their behavior is documented here from the code only.
