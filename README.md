# Campus Booking Web

- **Live site:** https://campus-booking-iabasraza.vercel.app
- **Live health check:** https://campus-booking-iabasraza.vercel.app/api/health
- **API:** https://campus-booking-api-three.vercel.app/api/v1/resources

Next.js frontend for the Campus Resource Booking Service (CSC337 lab final, variant 1:
students reserve seats for campus events; a full event answers 409 "No seats left").

- `src/` – the Next.js 15 app (App Router, TypeScript, Tailwind)
- `mock-api/` – a small Express API that implements the exam's API contract

## Setup

Needs Node.js 20 or newer. The tests and screenshots use the installed Google Chrome.

```bash
npm install            # also installs mock-api/ (see "postinstall")
cp .env.example .env.local
```

Put a random value in `NEXTAUTH_SECRET` in `.env.local` (`openssl rand -base64 32`), then run
the API and the app in two terminals:

```bash
npm run dev:api        # http://localhost:4000
npm run dev            # http://localhost:3000
```

## Environment variables

| Variable | Used by | Meaning |
|---|---|---|
| `API_BASE_URL` | app (server only) | Address of the API, without `/api/v1` |
| `NEXTAUTH_URL` | app | Address the app is served from |
| `NEXTAUTH_SECRET` | app | Encrypts the session cookie |
| `JWT_SECRET` | API | Signs API tokens. Required when `NODE_ENV=production` |
| `PORT` | API | Local port, default 4000 |

`.env.local` is never committed.

## Test users

| Username | Password | Role |
|---|---|---|
| `student1` | `pass1234` | student |
| `staff1` | `pass1234` | staff |

## Commands

| Command | What it does |
|---|---|
| `npm run dev` / `npm run dev:api` | Development servers |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm test` | Jest, then Playwright; fails if either fails |
| `npm run test:unit` | Jest + React Testing Library only |
| `npm run test:e2e` | Playwright only |
| `bash scripts/evidence.sh` | Regenerates `evidence/`, except `tests.png`, `health-down.txt` and the live screenshots |

`npm test` needs no `.env.local`. `playwright.config.ts` starts its own API (port 4100) and a
fresh production build of the app (port 3100, in `.next-e2e/`) with test-only values.

## Routes

| Route | Who | Notes |
|---|---|---|
| `/` | everyone | Landing page (SSG) |
| `/resources` | everyone | Events with search and pagination (SSR) |
| `/resources/[id]` | everyone | Event details (ISR, 60 s); unknown id gives a 404 page |
| `/login` | everyone | NextAuth credentials login |
| `/dashboard` | logged in | Own reservations and the reservation form |
| `/staff` | staff | All reservations; confirm, complete or cancel |
| `/forbidden` | – | Shown to a student who opens `/staff` |
| `/api/health` | everyone | `200` when the API is reachable, `503` when not |
| `/api/resources` | everyone | Event list for the reservation form |
| `/api/bookings` | logged in | List and create own reservations |
| `/api/staff/bookings` | staff | List all reservations |
| `/api/staff/bookings/[id]` | staff | Change a status (`PATCH`) |

Why each page is rendered the way it is: [DECISIONS.md](DECISIONS.md).

## How it works

**Backend for frontend.** The browser only talks to the Next.js app. Route handlers under
`src/app/api/` call the API and attach the user's token on the server, then pass the API's status
and message back. The token never reaches browser JavaScript.

**Login.** NextAuth's Credentials provider calls `POST /api/v1/auth/login`. The API token and role
are kept in an encrypted, HTTP-only cookie that lasts 8 hours, like the API token. The session
given to the browser has only id, name and role. `src/middleware.ts` protects `/dashboard` and
`/staff`, and the staff page and staff handlers check the role again themselves.

**Optimistic updates.** A new reservation appears at once as "Saving…". If the API refuses it, the
list is rolled back and the API's message is shown beside the form.

**Logging.** The middleware keeps the caller's `x-correlation-id` (or creates one), returns it in
the response and passes it on. Route handlers log JSON lines with pino, and the API logs the same
id, so one request can be followed through both.

## Extension to the API contract

`GET /api/v1/bookings` (staff only) returns `{ "data": Booking[] }`, newest first. The contract
lets staff change a status but has no way to list the reservations to change.

## Evidence

| File | Content |
|---|---|
| [evidence/tests.txt](evidence/tests.txt) | Output of `npm test` |
| [evidence/tests.png](evidence/tests.png) | Terminal screenshot of a passing `npm test` run |
| [evidence/logs.txt](evidence/logs.txt) | `curl` with a correlation id and the matching log lines |
| [evidence/health-down.txt](evidence/health-down.txt) | `/api/health` answering 503 with the API stopped |
| [evidence/screenshots/](evidence/screenshots/) | Screenshots of the running app |

`bash scripts/evidence.sh` creates all of them except `tests.png`, `health-down.txt` and the live-site screenshots (12–14), which were taken separately. It needs ports 3000, 3100, 4000 and 4100 to be
free, and it replaces `.next/`.

## Deployment (Vercel)

Deploy the API first, because the app needs its address.

**1. API.** Create a Vercel project from this repository with **Root Directory** `mock-api`. Vercel
detects the Express app from the default export in `app.js`. Add the environment variable
`JWT_SECRET` (a long random value) before deploying. Check
`https://<api-project>.vercel.app/api/v1/resources`.

**2. App.** Create a second project from the same repository with the root directory left at the
repository root. Add these environment variables, then deploy:

| Variable | Value |
|---|---|
| `API_BASE_URL` | The API's production URL, without `/api/v1` and without a trailing slash |
| `NEXTAUTH_URL` | The app's own production URL |
| `NEXTAUTH_SECRET` | A new random value |

If the app's URL is only known after the first deployment, set `NEXTAUTH_URL` and redeploy. Use
public production URLs: a protected preview URL of the API would refuse the app's requests. Then
check the footer on the live site and open `/api/health`.

## Limitation: the API keeps data in memory

Reservations and seat counts are not stored in a database. They reset when the API restarts. On
serverless hosting such as Vercel this can happen at any time, and separate instances do not share
data, so a reservation may seem to disappear between two requests. That is acceptable for this
demonstration, not for real use.
