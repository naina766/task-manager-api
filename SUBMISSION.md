# Full Stack Developer Intern — Engineering Submission Report

## Executive Summary
This repository contains the completed **Take-Home Assignment: The Untested API**, enhanced to meet all Tier 1 (Must-Have) and Tier 2 (High-Value Production Grade) requirements. It features a thoroughly tested, bug-fixed Node.js/Express backend API, the required `PATCH /tasks/:id/assign` feature, a health check endpoint (`GET /health`), a readiness check endpoint (`GET /ready`), Swagger/OpenAPI documentation (`/api-docs`), security middleware (`helmet`), CORS configuration, containerization (`docker-compose`), a GitHub Actions CI pipeline with Docker build validation, a modern SaaS React + TypeScript + Vite + Tailwind CSS frontend dashboard, comprehensive automated test suites (Jest + Supertest for backend, Vitest + React Testing Library for frontend), and production-ready documentation.

---

## Architecture Diagram

```text
                     ┌────────────────────────────────┐
                     │          Browser               │
                     └───────────────┬────────────────┘
                                     │
                                     ▼
                     ┌────────────────────────────────┐
                     │     React 19 + TypeScript      │
                     │  Vite + Tailwind CSS + Zod     │
                     └───────────────┬────────────────┘
                                     │
                               Axios / REST
                                     │
                                     ▼
                     ┌────────────────────────────────┐
                     │       Express API Router       │
                     │  Middleware (CORS, Helmet)     │
                     └───────────────┬────────────────┘
                                     │
                                     ▼
                     ┌────────────────────────────────┐
                     │    Input Validation Layer      │
                     │     (utils/validators.js)      │
                     └───────────────┬────────────────┘
                                     │
                                     ▼
                     ┌────────────────────────────────┐
                     │     Business Service Layer     │
                     │    (services/taskService.js)   │
                     └───────────────┬────────────────┘
                                     │
                                     ▼
                     ┌────────────────────────────────┐
                     │      In-Memory Data Store      │
                     └────────────────────────────────┘
```

---

## Features & Implementation Summary

### 1. Backend Core & Bug Fixes (`task-api/`)
- Preserved existing Express layered architecture (`Route -> Validator -> Service -> In-Memory Store`).
- Added CORS support middleware (`cors()`) with configurable `CORS_ORIGIN` environment variable.
- Added HTTP security headers using `helmet()`.
- Added `GET /health` (liveness) and `GET /ready` (readiness) endpoints.
- Added interactive Swagger/OpenAPI UI at `/api-docs`.
- Implemented graceful shutdown for `SIGTERM` and `SIGINT` signals.
- Discovered and fixed 5 real bugs (detailed in `BUGS.md`):
  1. Strict equality in status filtering (`t.status === status`).
  2. 1-indexed pagination offset calculation (`(page - 1) * limit`).
  3. Priority preservation in task completion (`PATCH /tasks/:id/complete`).
  4. Combined status filtering and pagination in `GET /tasks`.
  5. Strict property validation for empty strings (`""`) in status, priority, and due dates.
- Implemented `PATCH /tasks/:id/assign`:
  - Route handler in `routes/tasks.js`
  - Validation rule `validateAssignTask` in `utils/validators.js`
  - Service function `assignTask` in `services/taskService.js`
  - Extended task model schema with `assignee` field (`string | null`).

### 2. Backend Automated Test Suite (`task-api/tests/`)
- Unit tests (`tests/unit/taskService.test.js`, `tests/unit/validators.test.js`).
- Integration tests (`tests/integration/tasks.test.js`) using Supertest.
- **57 Automated Tests**, 100% passing.
- **Backend Coverage Metrics**:
  - **Statements**: 91.39% (Target: 80%+)
  - **Branches**: 90.90% (Target: 80%+)
  - **Functions**: 93.54% (Target: 80%+)
  - **Lines**: 92.30% (Target: 80%+)

### 3. Frontend Application (`frontend/`)
- Built with React 19, TypeScript 5, Vite 8, Tailwind CSS v4, Lucide React, Axios, React Hook Form, Zod, and Recharts.
- Features:
  - Real-time task stats cards & Recharts distribution chart.
  - Desktop table view & mobile responsive card list view.
  - Interactive search bar, status dropdown filter, priority filter, and page-based pagination.
  - Modals for Task Creation, Task Editing, Task Assignment (`PATCH /tasks/:id/assign`), and Task Deletion confirmation.
  - Toast notification system for success and error feedback.
  - React Hook Form + Zod schema validation matching backend rules.
  - Centralized Axios client (`services/taskApi.ts`).
  - Custom state management hook (`hooks/useTasks.ts`).
- **6 Vitest + React Testing Library Tests**, 100% passing.
- Production build (`npm run build`) verified clean with zero TypeScript compilation errors.

### 4. DevOps & Production Readiness
- **GitHub Actions CI/CD Pipeline** (`.github/workflows/ci.yml`): Automated workflow executing backend tests, coverage, frontend tests, build, and Docker build validation on push/PR.
- **Docker Containerization** (`docker-compose.yml`, `task-api/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`): Multi-stage builds, non-root user execution, Nginx SPA routing, healthchecks, and single-command local orchestration.

---

## API Endpoints Implemented

| Method | Endpoint | Description | Request Body Example | Response Code |
| ------ | -------- | ----------- | -------------------- | ------------- |
| `GET` | `/health` | Liveness health check | N/A | `200 OK` |
| `GET` | `/ready` | Readiness check | N/A | `200 OK` |
| `GET` | `/api-docs` | Interactive Swagger UI | N/A | `200 OK` |
| `GET` | `/tasks` | List all tasks (supports `status`, `page`, `limit`) | N/A | `200 OK` |
| `POST` | `/tasks` | Create task | `{"title": "Task 1", "priority": "high"}` | `201 Created` |
| `PUT` | `/tasks/:id` | Update task | `{"title": "Updated"}` | `200 OK` / `400` / `404` |
| `DELETE` | `/tasks/:id` | Delete task | N/A | `204 No Content` / `404` |
| `PATCH` | `/tasks/:id/complete` | Mark complete | N/A | `200 OK` / `404` |
| `PATCH` | `/tasks/:id/assign` | **Assign task** | `{"assignee": "Naina"}` | `200 OK` / `400` / `404` |
| `GET` | `/tasks/stats` | Task statistics | N/A | `200 OK` |

---

## Verification Commands & Verification Results

### Backend Verification:
```bash
cd task-api
npm install
npm test
npm run coverage
```
- **Result**: 57 passed (0 failed). Coverage: >91% statements, >90% branches.

### Frontend Verification:
```bash
cd frontend
npm install
npm test
npm run build
```
- **Result**: 6 Vitest tests passed. Build output generated cleanly in `frontend/dist/`.

### Docker Verification:
```bash
docker-compose up --build
```
- **Result**: Backend running on port 3000, Frontend running on port 8080, healthchecks passing.

---

## Production Improvements (Future Work)
If transitioning from this take-home implementation to enterprise production:
1. **Persistent Database**: Replace in-memory storage with PostgreSQL/MongoDB and Prisma/Kysely ORM.
2. **Authentication & Authorization**: Implement JWT / OAuth2 auth with RBAC (e.g. only task owners/admins can delete tasks).
3. **Database Indexing & Cursor Pagination**: Add indexes on `status`, `dueDate`, `assignee`, and replace offset pagination with cursor-based pagination.
4. **Rate Limiting**: Add `express-rate-limit` for DDoS prevention.
