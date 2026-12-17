# TaskBoard + AutoReview — MERN Platform

Full-stack **TaskBoard (Kanban)** and **AutoReview (AI Code Review)** platform built with **MongoDB, Express.js, React 19, and Node.js (MERN)**.

> **Security Note:** If any MongoDB Atlas password was previously exposed in `.env.example`, rotate that database user's password immediately in MongoDB Atlas.

## Environment Variables

### `server/.env` (see `server/.env.example`)
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/taskboard`
- `JWT_SECRET` (required; must be at least 32 characters in production)
- `JWT_EXPIRES_IN=7d`
- `CLIENT_ORIGIN=http://localhost:5173`
- `OLLAMA_URL` (optional, e.g. `http://127.0.0.1:11434`)
- `OLLAMA_MODEL` (optional, e.g. `qwen2.5-coder:7b`)
- `ALLOW_SEED=true` (optional; required to run `npm run seed` against non-local or production databases)

### `client/.env` (see `client/.env.example`)
- `VITE_USE_MOCK_AUTH=false` — set to `true` to preview the frontend with `localStorage` mock data without running the Express + MongoDB backend.

## Setup & Running Locally

1. **Backend (`server/`)**:
   ```bash
   cd server
   npm install
   npm run seed   # WARNING: wipes all existing users, boards, tasks, and comments
   npm run dev
   ```
2. **Frontend (`client/`)**:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

## AutoReview Modules (8 Pages)
1. **Dashboard** (`/dashboard`) — KPI cards, Live 6-Agent Pipeline, severity/language/accuracy charts, and recent reviews.
2. **Reviews** (`/reviews`) — Search & filter PR reviews, inspect code diffs, and accept/reject AI-suggested fixes.
3. **Repositories** (`/repositories`) — Import GitHub repositories (`owner/repo` via GitHub REST API) and view branches/PRs.
4. **Agent Pipeline** (`/pipeline`) — Execute the 6-agent workflow (Planner, Security, Logic, Performance, Quality, Final Review) on custom code.
5. **Evaluation** (`/evaluation`) — Track precision, recall, F1 score, accuracy, and false-positive rate.
6. **Ablation Studies** (`/ablation`) — Compare individual agents and combinations across accuracy and latency.
7. **Webhooks** (`/webhooks`) — Create, toggle, delete, and retry GitHub PR/push webhook deliveries.
8. **Settings** (`/settings`) — Profile, password, GitHub PAT (masked), Ollama config, notifications, and API key (masked).

## `/api/autoreview/*` REST Routes
- `GET /api/autoreview/dashboard`
- `GET /api/autoreview/reviews`, `PATCH /api/autoreview/reviews/:id/findings/:findingId`
- `GET /api/autoreview/repositories`, `POST /api/autoreview/repositories/import`, `GET /api/autoreview/repositories/:id`
- `POST /api/autoreview/pipeline/run`
- `GET /api/autoreview/evaluation`, `POST /api/autoreview/evaluation/run`
- `GET /api/autoreview/ablation`, `POST /api/autoreview/ablation/run`
- `GET /api/autoreview/settings`, `PUT /api/autoreview/settings`
- `GET /api/autoreview/webhooks`, `POST /api/autoreview/webhooks`, `PUT /api/autoreview/webhooks/:id`, `DELETE /api/autoreview/webhooks/:id`, `POST /api/autoreview/webhooks/:id/retry`
