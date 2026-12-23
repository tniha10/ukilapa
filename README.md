# UkilApa

UkilApa is a women-centric legal aid web app. This repository currently contains the project skeleton only (no login, database, or features yet).

## Structure

- `client/` — React + Vite (JavaScript) frontend
- `server/` — Node + Express (ES modules) backend
- `ai-service/` — Placeholder for a future AI service

## Prerequisites

- Node.js (LTS recommended)
- npm

## Setup

1. Install dependencies:

   ```bash
   cd server
   npm install

   cd ../client
   npm install
   ```

2. Environment files:

   - `server/.env` and `client/.env` are provided for local development.
   - See `server/.env.example` and `client/.env.example` for the required variables.

## Run (development)

Start the server:

```bash
cd server
npm run dev
```

The server runs on `http://localhost:3001` by default and exposes a health check at `GET /api/health`.

Start the client (in a separate terminal):

```bash
cd client
npm run dev
```

The client runs on the Vite dev server URL (usually `http://localhost:5173`) and shows whether the API is reachable.

## Notes

- The server only allows CORS requests from `FRONTEND_ORIGIN`.
- Do not commit `.env` files.
