# UkilApa

A women-centric legal aid and support web app for Bangladesh, available in English and Bangla.

**Live website:** https://ukilapa.vercel.app  
**API health check:** https://ukilapa-api.vercel.app/api/health

## Features

- **Accounts and safety:** email/password and Google sign-in, role-based access, helpline bar (109, 999, 16699), quick exit and language toggle.
- **Incident reporting:** confidential reports with a private tracking ID and status history. Reporter identity is never returned in incident responses.
- **Case summaries:** private notes with an optional generated summary.
- **Lawyers and consultations:** searchable directory, admin verification, consultation requests and messaging.
- **Legal assistant:** English/Bangla keyword and synonym matching over approved legal resources. It returns stored quotes with sources, or a safety fallback. It uses no LLM or external AI API.
- **Community:** anonymous posts and comments, "Verified lawyer" labels, flagging and admin moderation.
- **Admin console:** dashboard, reports, lawyers, users, resources and community moderation.

## Tech Stack

| Part | Technology |
| --- | --- |
| Frontend | React 18, React Router, Vite |
| Backend | Node.js, Express (ES modules) |
| Database | PostgreSQL (Neon in production) |
| Assistant service | Python, FastAPI |
| Hosting | Vercel (website and API) |

## Project Structure

```
ukilapa/
├── client/       React frontend, organised by feature
├── server/       Express API, schema and setup scripts
└── ai-service/   FastAPI keyword matcher
```

Server features follow **routes → service → repository**. Roles are checked on the server.

## Roles

| Role | Registration | Main access |
| --- | --- | --- |
| Client | Self-register | Incident reports, case summaries, consultations, lawyer directory, assistant, community |
| Witness | Self-register | Incident reports, status lookup, consultations, lawyer directory, assistant, community |
| Lawyer | Self-register, verified by admin | Lawyer profile, consultations, assistant, community |
| Admin | Seed script only | `/admin` console |

## Getting Started

### Prerequisites

Node.js (LTS), npm, PostgreSQL, and Python 3.10+ for the assistant.

### 1. Environment files

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Never commit `.env` files.

**`server/.env`**

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `3001`) |
| `FRONTEND_ORIGIN` | Website address allowed by CORS |
| `DATABASE_URL` | PostgreSQL connection string |
| `DB_SSL` | `true` for hosted databases such as Neon |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account |
| `AI_SERVICE_URL` | Assistant address (default `http://localhost:8000`) |
| `GOOGLE_CLIENT_ID` | Google sign-in |

**`client/.env`**

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API address (default `http://localhost:3001`) |
| `VITE_GOOGLE_CLIENT_ID` | Google sign-in |

### 2. Backend

```bash
cd server
npm install
npm run db:setup
npm run seed:admin
npm run dev
```

The API runs at `http://localhost:3001`.

### 3. Frontend (new terminal)

```bash
cd client
npm install
npm run dev
```

The website runs at `http://localhost:5173`.

### 4. Legal assistant (new terminal)

```bash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

## Deployment

The website and API are two separate Vercel projects from this repository.

| Project | Root directory | Preset |
| --- | --- | --- |
| `ukilapa` | `client` | Vite |
| `ukilapa-api` | `server` | Express |

- Add the environment variables above in each Vercel project, then redeploy.
- Set `FRONTEND_ORIGIN` to `https://ukilapa.vercel.app`.
- Set `VITE_API_URL` to `https://ukilapa-api.vercel.app`.
- Add the website address to the Google OAuth client's authorized JavaScript origins.

The assistant service is not included in these two Vercel projects.

## Limitations

- No automated tests or CI.
- The assistant is not a legal expert system. Its coverage depends on the approved resources and synonym list.
- No email/SMS notifications or file uploads.
- No database backup setup is documented.
- Flagged community content is not hidden automatically.

## Team

CSE327 Software Engineering, Section 3, Group 7

- Tahsina Mamun
- Sudipta Karmaker
- Raisa Jarin Islam
- Mekdad Hossain Abir