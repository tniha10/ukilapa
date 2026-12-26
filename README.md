# UkilApa

Women-centric legal aid web app with English and Bangla interfaces. The React client talks to an Express API backed by PostgreSQL; a small FastAPI service answers legal questions by matching keywords against approved resources.

## Features

- **Accounts & safety**: email/password sessions, role-based access, helplines bar (109, 999, 16699), quick exit, and language toggle.
- **Incident reporting** (`client`, `witness`): confidential reports with a private tracking ID, status lookup, and status history; reporter identity is never returned in incident responses.
- **Case summaries** (`client`): private notes with an optional generated summary.
- **Lawyers & consultations**: searchable lawyer directory with profiles and admin verification; consultation requests and messages between clients, lawyers, and admins.
- **Legal assistant**: English/Bangla keyword and synonym matching over approved `legal_resources`, returning exact stored quotes with sources, or a safety fallback. No LLM, embeddings, or external AI API.
- **Community** (`/community`): anonymous posts and comments, "Verified lawyer" labels for verified lawyers' comments, own-content deletion, flagging, and admin hiding. Incident links/tracking IDs are rejected; safety guidance tells users not to share names, phones, or places and to call 999 or 109 in danger.
- **Admin console** (`/admin`): dedicated sidebar layout (Dashboard, Reports, Lawyers, Users, Resources, Community moderation) without the public navbar; admins land here after login.

## Structure

- `client/` — React + Vite frontend, organised by feature under `client/src/features/`
- `server/` — Node + Express (ES modules) backend; `server/schema.sql` and `server/src/scripts/`
- `ai-service/` — FastAPI keyword matcher (`main.py`, `matching.py`)

Server features follow routes → service → repository and enforce role checks with `requireAuth` / `requireRole`.

## Setup

Prerequisites: Node.js (LTS), npm, PostgreSQL, and Python 3.10+ (for the optional assistant service).

1. Copy the example environment files and fill in local values (never commit `.env`):

   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

   `server/.env` needs `DATABASE_URL`, `FRONTEND_ORIGIN` (default `http://localhost:5173`), `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `AI_SERVICE_URL` (default `http://localhost:8000`). `client/.env` needs `VITE_API_URL` (default `http://localhost:3001`).

2. Install dependencies and initialise the database:

   ```bash
   cd server && npm install && npm run db:setup && npm run seed:admin
   cd ../client && npm install
   ```

   `seed:admin` creates the first admin from `ADMIN_*` values and does nothing if that email already exists.

3. Start the API (`http://localhost:3001`, health at `GET /api/health`):

   ```bash
   cd server && npm run dev
   ```

4. Start the client (`http://localhost:5173`):

   ```bash
   cd client && npm run dev
   ```

5. For the legal assistant, start the Python service in a separate terminal:

   ```bash
   cd ai-service
   pip install -r requirements.txt
   uvicorn main:app --host 127.0.0.1 --port 8000
   ```

The server only accepts CORS requests from `FRONTEND_ORIGIN`.

## Roles

| Role | Registration | Access |
| --- | --- | --- |
| `client` | Self-register | Report incidents, private case summaries, consultations, lawyer directory, assistant, community, own dashboard and profile |
| `witness` | Self-register | Report incidents, status lookup, consultations, lawyer directory, assistant, community, own dashboard and profile |
| `lawyer` | Self-register; verification set by admin | Lawyer profile, consultations, assistant, community; verified lawyers' community comments are labelled "Verified lawyer" |
| `admin` | Seed only (`npm run seed:admin`) | Dedicated `/admin` console: dashboard stats, incident reports/notes/status/referrals, lawyer verification, user management, approved resources, community hiding |

Admin routes and actions are role-checked on the server.

## Not tested or finished

- No automated test suite or CI: verification so far is manual API/browser checks, `node --check`, `npm run build`, and ad-hoc mocked service checks.
- The assistant is keyword/synonym matching only, not a legal expert system; coverage depends on the approved resources loaded by admins and the synonym list in `ai-service/matching.py`.
- No email/SMS notifications, file uploads, or production deployment/backup configuration.
- Community flags are counted for review but do not auto-hide content; an admin must hide posts or comments manually.
- No end-to-end browser tests for the admin sidebar, login redirect, or bilingual layouts across screen sizes.
