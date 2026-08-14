# Bug Report

## Bug 1 — Substring Status Matching in `getByStatus`

### Location
`task-api/src/services/taskService.js` — `getByStatus(status)`

### Expected Behavior
Querying tasks by status (e.g. `GET /tasks?status=todo`) should only return tasks whose `status` strictly equals `'todo'`.

### Actual Behavior
`getByStatus` used `tasks.filter((t) => t.status.includes(status))`. Querying `status=do` matched both `'todo'` and `'done'`.

### How It Was Discovered
Discovered via unit test `getByStatus` in `tests/unit/taskService.test.js`, where passing substring `'do'` returned tasks with both `'todo'` and `'done'` statuses.

### Root Cause
Use of String method `.includes()` instead of strict equality `===`.

### Fix
Updated `getByStatus` to check `t.status === status`.

### Regression Test
`tests/unit/taskService.test.js`: `"does not match status substrings (testing strict equality)"`.

---

## Bug 2 — Off-by-One Pagination Offset Calculation

### Location
`task-api/src/services/taskService.js` — `getPaginated(page, limit)`

### Expected Behavior
`GET /tasks?page=1&limit=10` should return the first page of 10 tasks (indices 0 to 9).

### Actual Behavior
`getPaginated` calculated `offset = page * limit`. For `page=1` and `limit=10`, `offset` evaluated to `10`, skipping the first 10 items (indices 0..9) on page 1.

### How It Was Discovered
Discovered via integration test `GET /tasks?page=1&limit=10` with 15 tasks, which returned 5 tasks (indices 10..14) instead of the expected 10 tasks.

### Root Cause
Formula `page * limit` assumed 0-indexed page numbers, whereas REST APIs use 1-indexed page numbers.

### Fix
Updated calculation to `offset = (page - 1) * limit`.

### Regression Test
`tests/integration/tasks.test.js`: `"paginates tasks correctly on page 1"`.

---

## Bug 3 — `completeTask` Overwriting Task Priority to `'medium'`

### Location
`task-api/src/services/taskService.js` — `completeTask(id)`

### Expected Behavior
Completing a task (`PATCH /tasks/:id/complete`) should mark `status = 'done'` and record `completedAt`, while preserving the task's existing `priority` (e.g., `'high'`).

### Actual Behavior
`completeTask` explicitly set `priority: 'medium'` in the updated task payload, resetting high or low priority tasks to medium upon completion.

### How It Was Discovered
Discovered via integration test `PATCH /tasks/:id/complete` on a high-priority task, which unexpectedly returned `priority: "medium"`.

### Root Cause
Hardcoded key-value assignment `priority: 'medium'` inside `completeTask`.

### Fix
Removed `priority: 'medium'` from `completeTask`, leaving the original `task.priority` unchanged.

### Regression Test
`tests/integration/tasks.test.js`: `"completes task and preserves high priority"`.

---

## Bug 4 — Pagination Ignored When Status Filter Applied in `GET /tasks`

### Location
`task-api/src/routes/tasks.js` — `router.get('/')`

### Expected Behavior
Combining `status` filter and pagination (e.g., `GET /tasks?status=todo&page=1&limit=5`) should return a paginated slice of tasks matching that status.

### Actual Behavior
If `status` query parameter was supplied, `router.get('/')` immediately returned `taskService.getByStatus(status)`, completely bypassing `page` and `limit` pagination logic.

### How It Was Discovered
Discovered via integration test `GET /tasks?status=todo&page=1&limit=5` with 15 todo tasks, which returned all 15 tasks instead of 5.

### Root Cause
Early return `if (status) return res.json(tasks);` blocked downstream execution of the pagination block.

### Fix
Refactored route handler to filter tasks by status first if provided, and then pass the result array through `getPaginated` if pagination parameters exist.

### Regression Test
`tests/integration/tasks.test.js`: `"supports combining status filter and pagination"`.

---

## Bug 5 — Validation Bypass for Empty Strings in Status, Priority, and DueDate

### Location
`task-api/src/utils/validators.js` — `validateCreateTask` and `validateUpdateTask`

### Expected Behavior
Providing empty string values (e.g., `{ status: "" }` or `{ priority: "" }`) should fail validation with a `400 Bad Request` error.

### Actual Behavior
`if (body.status)` and `if (body.priority)` checked truthiness. An empty string `""` evaluated to `false`, bypassing validation checks entirely and storing invalid empty strings in the task store.

### How It Was Discovered
Discovered via unit tests in `tests/unit/validators.test.js` passing `{ status: "" }` and `{ priority: "" }`.

### Root Cause
Using truthiness checks `if (body.status)` instead of strict property existence checks `body.status !== undefined`.

### Fix
Replaced truthiness checks with `body.status !== undefined` and added type and value checks.

### Regression Test
`tests/unit/validators.test.js`: `"returns error when status is invalid"` and `"returns error when priority is invalid"`.
