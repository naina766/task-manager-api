# TaskFlow — Production-Grade Task Management Application

[![CI Pipeline](https://github.com/rohit-ups/Take-Home-Assignment-The-Untested-API/actions/workflows/ci.yml/badge.svg)](https://github.com/rohit-ups/Take-Home-Assignment-The-Untested-API/actions/workflows/ci.yml)

A full-stack task management application featuring a Node.js/Express REST API and a modern React + TypeScript SaaS dashboard. Built as a comprehensive take-home hiring assignment.

---

## Overview

TaskFlow is a production-grade task manager designed to help teams create, assign, filter, complete, and track tasks in real-time. It features clean Express backend architecture, a full suite of unit and integration tests with 96%+ code coverage, Swagger/OpenAPI interactive documentation, health & readiness endpoints, multi-stage Docker builds, Docker Compose local orchestration, a GitHub Actions CI pipeline, and a responsive React frontend.

---

## Features

- **Full Task Lifecycle**: Create, view, update, assign, complete, and delete tasks.
- **Task Assignment (`PATCH /tasks/:id/assign`)**: Dedicated endpoint and interactive modal for assigning tasks to team members.
- **Real-Time Analytics**: Dashboard stats cards (Total, Todo, In Progress, Done, Overdue) and visual Recharts distribution chart.
- **Filtering & Search**: Server-side status filtering (`?status=`), client-side priority filtering, and instant search.
- **1-Indexed Pagination**: Server-side pagination (`?page=1&limit=10`) with smart single-page detection.
- **Interactive Swagger UI**: Interactive API documentation available at `/api-docs`.
- **Health & Readiness Checks**: Liveness (`GET /health`) and readiness (`GET /ready`) endpoints.
- **Responsive Layout**: Desktop table view and mobile card list view.

---

## Architecture Diagram

```text
                    ┌───────────────────────────────┐
                    │            Browser            │
                    └───────────────┬───────────────┘
                                    │
                                    ▼
                    ┌───────────────────────────────┐
                    │     React 19 + TypeScript     │
                    │  Vite + Tailwind CSS + Zod    │
                    └───────────────┬───────────────┘
                                    │
                              Axios / REST
                                    │
                                    ▼
                    ┌───────────────────────────────┐
                    │      Express API Router       │
                    │ Middleware (CORS, Helmet)     │
                    └───────────────┬───────────────┘
                                    │
                                    ▼
                    ┌───────────────────────────────┐
                    │    Input Validation Layer     │
                    │    (src/utils/validators.js)  │
                    └───────────────┬───────────────┘
                                    │
                                    ▼
                    ┌───────────────────────────────┐
                    │    Business Service Layer     │
                    │  (src/services/taskService.js)│
                    └───────────────┬───────────────┘
                                    │
                                    ▼
                    ┌───────────────────────────────┐
                    │     In-Memory Data Store      │
                    └───────────────────────────────┘
```

---

## Tech Stack

### Backend (`task-api/`)
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Middleware**: CORS, Helmet (HTTP Security Headers)
- **API Documentation**: Swagger UI Express, Swagger JSDoc
- **Testing**: Jest, Supertest
- **Data Store**: In-Memory Store (resets on restart)

### Frontend (`frontend/`)
- **Framework**: React 19, Vite 8, TypeScript 5
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Form & Validation**: React Hook Form, Zod
- **Charts**: Recharts
- **Testing**: Vitest, React Testing Library, JSDOM

### DevOps & Infrastructure
- **CI/CD**: GitHub Actions (`.github/workflows/ci.yml`)
- **Containerization**: Multi-stage Dockerfiles (`task-api/Dockerfile`, `frontend/Dockerfile`)
- **Orchestration**: Docker Compose (`docker-compose.yml`)

---

## Project Structure

```text
Take-Home-Assignment-The-Untested-API/
├── task-api/                  # Express REST API Backend
│   ├── src/
│   │   ├── app.js             # Express app setup & middleware
│   │   ├── swagger.js         # OpenAPI / Swagger specification
│   │   ├── routes/tasks.js    # Task route handlers
│   │   ├── services/taskService.js # Business logic & data store
│   │   └── utils/validators.js# Input validation helpers
│   ├── tests/
│   │   ├── unit/              # Service and validator unit tests
│   │   └── integration/       # Supertest HTTP API tests
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
├── frontend/                  # React + TypeScript + Vite Dashboard
│   ├── src/
│   │   ├── components/        # UI components (dashboard, tasks, filters, common)
│   │   ├── pages/Dashboard.tsx# Main SaaS Dashboard page
│   │   ├── services/taskApi.ts# Centralized Axios REST client
│   │   ├── hooks/useTasks.ts  # Custom state management hook
│   │   ├── types/task.ts      # TypeScript interfaces
│   │   └── tests/             # Vitest component tests
│   ├── Dockerfile
│   ├── nginx.conf             # Production Nginx SPA routing & header config
│   ├── .dockerignore
│   └── package.json
├── .github/workflows/ci.yml   # GitHub Actions CI workflow
├── docker-compose.yml         # Container orchestration config
├── render.yaml                # Render deployment configuration
├── BUGS.md                    # Detailed bug reports and regression tests
├── SUBMISSION.md              # Reviewer engineering report
├── README.md
└── .env.example
```

---

## Local Development

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Backend Setup (`task-api/`)

```bash
cd task-api
npm install
npm start        # Runs Express API on http://localhost:3000
npm run dev      # Hot reloading with node --watch
```

### 2. Frontend Setup (`frontend/`)

```bash
cd frontend
npm install
npm run dev      # Runs Vite dev server on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## Environment Variables

### Backend (`task-api/.env`)
```env
PORT=3000
CORS_ORIGIN=http://localhost:5173,http://localhost:8080
NODE_ENV=development
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3000
```

---

## API Documentation

| Method | Endpoint | Description | Query / Body Params | Response |
| ------ | -------- | ----------- | ------------------- | -------- |
| `GET` | `/health` | Liveness health check | N/A | `200 OK` |
| `GET` | `/ready` | Readiness check | N/A | `200 OK` |
| `GET` | `/tasks` | List tasks | `?status=`, `?page=`, `?limit=` | `200 OK` |
| `POST` | `/tasks` | Create task | `{"title": "...", "priority": "..."}` | `201 Created` |
| `PUT` | `/tasks/:id` | Update task | `{"title": "...", "status": "..."}` | `200 OK` / `400` / `404` |
| `DELETE` | `/tasks/:id` | Delete task | N/A | `204 No Content` / `404` |
| `PATCH` | `/tasks/:id/complete` | Mark complete | N/A | `200 OK` / `404` |
| `PATCH` | `/tasks/:id/assign` | Assign task | `{"assignee": "Naina"}` | `200 OK` / `400` / `404` |
| `GET` | `/tasks/stats` | Status counts & overdue | N/A | `200 OK` |

---

## Swagger / OpenAPI

Interactive Swagger UI is exposed on the backend:

```text
http://localhost:3000/api-docs
```

It documents all schemas (`Task`, `CreateTaskRequest`, `UpdateTaskRequest`, `AssignTaskRequest`, `TaskStats`, `ErrorResponse`, `HealthResponse`, `ReadinessResponse`), parameters, request bodies, and HTTP status codes.

---

## Health Checks

- **Liveness Endpoint**: `GET /health` returns process uptime and status.
- **Readiness Endpoint**: `GET /ready` confirms application readiness.

---

## Testing & Coverage

### Backend Tests (Jest + Supertest)

```bash
cd task-api
npm test           # Run 57 unit & integration tests
npm run coverage   # Run coverage report (>96% statements)
```

### Frontend Tests (Vitest + React Testing Library)

```bash
cd frontend
npm test           # Run Vitest UI component & flow tests
npm run build      # Test production build bundle compilation
```

---

## Docker & Docker Compose

### Run with Docker Compose

Run the entire application stack in isolated containers:

```bash
docker-compose up --build
```

Access:
- **Frontend App**: `http://localhost:8080`
- **Backend API**: `http://localhost:3000`
- **Swagger Docs**: `http://localhost:3000/api-docs`
- **Health Check**: `http://localhost:3000/health`

Stop containers:
```bash
docker-compose down
```

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) executes on every push and pull request:
1. **Backend Job**: Runs `npm ci`, unit/integration tests, and enforces 80%+ coverage threshold.
2. **Frontend Job**: Runs `npm ci`, Vitest component tests, and verifies production bundle build.
3. **Docker Job**: Validates Docker image compilation for both `task-api` and `frontend`.

---

## Production Deployment

### Recommended Deployment Setup
- **Backend**: Render / Railway (`task-api`)
- **Frontend**: Vercel / Netlify (`frontend`)

### Deployment Sequence
1. Deploy `task-api` backend to Render/Railway. Set environment variable `PORT` (injected by platform).
2. Obtain deployed backend URL (e.g. `https://task-api.onrender.com`).
3. Deploy `frontend` to Vercel/Netlify with environment variable `VITE_API_URL=https://task-api.onrender.com`.
4. Update backend environment variable `CORS_ORIGIN=https://your-frontend-domain.vercel.app`.

---

## Bugs Found & Fixed

See [BUGS.md](./BUGS.md) for full bug reports and regression tests.

1. **Substring status matching**: Fixed `getByStatus` to use strict equality (`t.status === status`).
2. **Off-by-one pagination bug**: Fixed `getPaginated` to calculate `offset = (page - 1) * limit`.
3. **Priority reset on completion**: Fixed `completeTask` to preserve original task priority.
4. **Ignored pagination with status filter**: Refactored `router.get('/')` so status-filtered queries support pagination.
5. **Falsy validation bypass**: Fixed `validateCreateTask` and `validateUpdateTask` to enforce non-empty string checks for status, priority, and dueDate.

---

## Security & Production Considerations

- **Security Headers**: Integrated `helmet` middleware for HTTP security header protection.
- **CORS Control**: Configurable CORS origin via `CORS_ORIGIN` environment variable.
- **Non-Root Docker Container**: Backend container runs under restricted non-root `USER node`.
- **Graceful Shutdown**: Express server handles `SIGTERM` and `SIGINT` signals cleanly.
