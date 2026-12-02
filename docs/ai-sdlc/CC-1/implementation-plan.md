# Implementation Plan — CC-1 Monthly Expense Tracker (Monthly Budget Management)

Version: 1.0 (READY_FOR_REVIEW)

- Jira: CC-1
- Repo: https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker
- Branch: feature/CC-1-monthly-expense-tracker
- Requirements baseline: docs/ai-sdlc/CC-1/requirements.md (v1.0; human-approved in conversation)

## 1. Goal
Implement monthly budget management so users can set/view/update a monthly budget for the current calendar month, persist it in SQLite, and display utilization/remaining/status with a visual indicator that updates automatically when expenses change.

## 2. Scope
### In scope
- Budget CRUD for current month/year (month key `YYYY-MM`).
- Budget summary on Overview: budget, spent, remaining, utilization %, status, progress indicator.
- Automatic updates when expense list changes (add/edit/delete).
- Persistence in SQLite and API endpoints.

### Out of scope (per requirements)
- Category budgets, notifications, rollover, AI recommendations, multi-user/auth, bank integrations.

## 3. Repo Observations (verified)
- Server: Express app in `server/src/app.js`, with existing `/api/expenses` router.
- DB: SQLite via `node:sqlite` DatabaseSync in `server/src/db.js`.
  - Expenses are stored with `amount_paise INTEGER` and returned to API as rupees `amount_paise / 100`.
- Client: React/Vite in `client/`, current month dashboard behavior likely filters by `expenseDate` `YYYY-MM` prefix (per requirements notes).

## 4. Proposed Solution Overview
### 4.1 Data model
Create a `budgets` table keyed by calendar month:
- `month_key TEXT PRIMARY KEY` (format `YYYY-MM`)
- `amount_paise INTEGER NOT NULL CHECK(amount_paise > 0)`
- `created_at TEXT`, `updated_at TEXT`

Rationale:
- Aligns with BR-01/BR-02 and existing storage in paise (NFR-07).
- Simple single-user model.

### 4.2 API endpoints (server)
Add a budgets router:
- `GET /api/budgets/:monthKey`
  - 200 with budget record (amount in rupees) if exists
  - 404 if not configured
- `PUT /api/budgets/:monthKey`
  - Upsert budget for monthKey
  - Validates amount is positive number; converts to paise integer
  - Returns saved record
Optionally also support:
- `GET /api/budgets/current` (server derives current `YYYY-MM`) — optional; can be omitted to reduce scope.

### 4.3 Client behavior (Overview)
- Determine current `monthKey = YYYY-MM` (same logic as current Overview filtering).
- Fetch budget for `monthKey` on load; show empty state if 404.
- Compute monthly spent by summing expenses where `expenseDate.startsWith(monthKey)`.
- Compute:
  - remaining = budget - spent (can be negative)
  - utilizationPct = spent/budget*100
  - status by thresholds (Normal <80, Warning 80–<100, Limit Reached ==100, Exceeded >100)
- Display values formatted in INR using existing formatting utilities.
- Progress indicator:
  - Use utilizationPct; cap bar fill at 100% (overflow indicated via status + text) unless later design decides otherwise.

### 4.4 Automatic recalculation
- Recalculate derived metrics whenever:
  - expenses context changes
  - budget changes
This is achieved via React state + memoized selectors, no manual refresh.

## 5. Requirements Mapping (FR/NFR/AC → work items)
Legend: FR-xx, NFR-xx, AC-xx refer to docs/ai-sdlc/CC-1/requirements.md

### FR mapping
- FR-01, FR-02, FR-07, FR-08, FR-09, FR-10 → budgets persistence + UI set/update + validation + empty state
- FR-03, FR-04, FR-05 → overview calculations + display + progress indicator + status
- FR-06 → reactive recalculation when expenses change

### NFR mapping
- NFR-01, NFR-02, NFR-03 → UI styling/responsiveness/accessibility/validation UX
- NFR-04 → INR formatting reuse
- NFR-05 → avoid regressions to expense features
- NFR-06 → minimal architecture change (reuse existing patterns: Express router + SQLite + client api service)
- NFR-07 → store budget money in paise like expenses

### AC mapping
- AC-01..AC-09 are satisfied by combined server + client implementation + tests planned in §9.

## 6. Affected Files (verified paths; subject to refinement during implementation)
### Server
- Existing:
  - `server/src/app.js` (register new budgets router)
  - `server/src/db.js` (add budgets table + helper conversion if needed)
  - `server/src/validation.js` (extend with budget validation helpers)
- New (planned):
  - `server/src/routes/budgets.js` (new router)

### Client
- Existing:
  - `client/src/pages/Overview.tsx` (add budget panel + progress)
  - `client/src/services/api.ts` (add budgets API methods)
  - `client/src/context/ExpensesContext.tsx` (no functional changes expected; ensure recomputation hooks)
  - `client/src/lib/format.ts` (reuse; may add helper if missing)
- New (optional, depending on code style):
  - `client/src/components/BudgetCard.tsx` (extracted UI)
  - `client/src/lib/budget.ts` (pure calculation helpers + status)

### Docs
- `docs/ai-sdlc/CC-1/implementation-plan.md` (this file)
- Later stages (design docs): architecture/hld/lld/traceability (authorized but not created in Planning)

## 7. Task Breakdown (with IDs) and Sequencing
> Task IDs must be preserved on revisions; add new IDs only if scope expands.

### PLAN-01 — Confirm baseline behaviors & interfaces (read-only inspection)
**Purpose:** Reduce implementation risk by confirming current monthKey logic, currency formatting helpers, and expenses context update mechanics.
- Maps to: NFR-06, NFR-07; mitigates RSK-01/RSK-02
- Steps:
  1. Verify how `Overview.tsx` computes `YYYY-MM` and filters expenses.
  2. Verify how client formats INR (likely `client/src/lib/format.ts`).
  3. Verify `ExpensesContext` refresh triggers after CRUD.
- Output: notes in PR description (no code change required in this task).

### PLAN-02 — DB schema for budgets (server)
- Maps to: FR-07, FR-08, NFR-07, AC-08, AC-09
- Steps:
  1. Add `budgets` table creation to `server/src/db.js` with constraints.
  2. Add index (optional) on `month_key` (PK already indexed).
- Dependency: PLAN-01 (optional but recommended)

### PLAN-03 — Budget validation & conversion helpers (server)
- Maps to: FR-09, NFR-03, NFR-07, BR-06
- Steps:
  1. Create validation function e.g., `validateBudget(body)` ensuring positive numeric amount.
  2. Convert rupees → paise safely (round to nearest integer paise).
  3. Define consistent error responses (400 with details), similar to expenses router.

### PLAN-04 — Budgets API router (server)
- Maps to: FR-01, FR-02, FR-07, FR-08, FR-10, AC-01, AC-02, AC-08, AC-09
- Steps:
  1. Implement `GET /api/budgets/:monthKey`.
  2. Implement `PUT /api/budgets/:monthKey` (upsert).
  3. Register router in `server/src/app.js`.
- Dependency: PLAN-02, PLAN-03

### PLAN-05 — Client API methods for budgets
- Maps to: FR-01, FR-02, FR-10
- Steps:
  1. Add `getBudget(monthKey)` and `upsertBudget(monthKey, amount)` to `client/src/services/api.ts`.
  2. Handle 404 as “no budget” (empty state).

### PLAN-06 — Budget calculations (client pure functions)
- Maps to: FR-03, FR-05, FR-06, BR-03..BR-05, AC-03..AC-07
- Steps:
  1. Implement helper functions:
     - `calcMonthlySpent(expenses, monthKey)`
     - `calcRemaining(budget, spent)`
     - `calcUtilizationPct(budget, spent)` (define rounding for display)
     - `calcBudgetStatus(utilizationPct)` -> Normal/Warning/LimitReached/Exceeded
  2. Ensure boundary behavior at exactly 80 and 100.

### PLAN-07 — Overview UI updates (budget panel + progress + empty state)
- Maps to: FR-03, FR-04, FR-05, FR-10, NFR-01..NFR-04, AC-01..AC-07
- Steps:
  1. Add budget section to Overview page (card).
  2. Empty state when no budget: CTA “Set budget”.
  3. Form/dialog for entering/updating budget with validation messages.
  4. Progress bar + status styling per thresholds.
  5. Ensure responsive layout and accessibility.

### PLAN-08 — Automatic refresh / state synchronization
- Maps to: FR-06, AC-07, NFR-05
- Steps:
  1. Ensure budget fetch occurs on monthKey change (current month).
  2. Ensure calculations rerun when expenses change (context update).
  3. After budget save, update local budget state (and refetch optionally).
- Dependency: PLAN-05..PLAN-07

### PLAN-09 — Tests (proportionate + regression-focused)
> Constraint: do not modify existing tests unless required for new functionality. Add new tests only.

**Unit tests (client):**
- Maps to: FR-05, BR-03..BR-05
- Test cases:
  - Utilization 79.99 → Normal; 80 → Warning
  - 100 → Limit Reached
  - >100 → Exceeded
  - Remaining negative when exceeded
  - Month filtering correctness for `YYYY-MM` prefix
**Where:** If test framework exists; otherwise, document manual verification steps until test infra is confirmed.

**API tests (server):**
- Maps to: FR-07..FR-09, AC-08, AC-09
- Test cases:
  - PUT with invalid amount (empty/0/negative/non-numeric) → 400
  - GET missing monthKey → 404 (drives empty state)
  - PUT then GET same monthKey returns persisted value
  - Budgets for two different months do not collide

**UI regression tests (manual or Playwright if present):**
- Maps to: NFR-05, AC-01..AC-07
- Test cases:
  - Existing expense CRUD still works and Overview totals still correct
  - Budget UI does not break dark theme
  - Responsive layout on narrow width

### PLAN-10 — Documentation readiness for publication (later gate)
- Maps to: process requirement
- Steps:
  1. Ensure six docs exist under `docs/ai-sdlc/CC-1/`.
  2. After human approvals for each doc, stage/commit on feature branch.
  3. Push feature branch to origin (publish gate applies only before Confluence publish).

## 8. Dependencies
- No external services beyond existing SQLite and Express.
- Assumes client already calls server APIs through `client/src/services/api.ts`.
- Assumes monthKey aligns with ISO `expenseDate` strings (`YYYY-MM-DD`).

## 9. Test Plan (detailed)
### 9.1 Functional tests (AC-based)
- AC-01: No budget configured → empty state visible; set budget saves and displays.
- AC-02: Update budget → value persists and recalculations update immediately.
- AC-03: ₹10,000 budget + ₹6,000 spent → remaining ₹4,000, utilization 60%, status Normal.
- AC-04: At 80% → status Warning + visual cue.
- AC-05: At 100% → Limit Reached; at >100% → Exceeded and show exceeded amount.
- AC-06: Invalid inputs rejected with message; budget not saved.
- AC-07: Add/edit/delete an expense in same month updates utilization without refresh.
- AC-08: Restart app → budget persists.
- AC-09: Next month → prior budget not applied (404/empty state unless set).

### 9.2 Negative tests
- Budget amount: "", "0", "-1", "abc", very large number (check overflow/limits).
- MonthKey: malformed in API path (server should reject or return 400/404 consistently).
- Expenses with malformed dates should not crash calculations (defensive coding).

### 9.3 Regression tests
- Expenses list, create, update, delete still function.
- Dashboard existing KPIs remain consistent.
- No break in categories endpoints.

## 10. Risks & Mitigations
- RSK-01 Currency mismatch (rupees float vs paise int)
  - Mitigation: store budget in paise int like expenses; convert at API boundary; define rounding.
- RSK-02 Month scoping depends on ISO dates
  - Mitigation: validate expenseDate format already exists; ensure budget monthKey uses same `YYYY-MM`.
- RSK-03 Rounding at boundaries
  - Mitigation: define utilization rounding rule for display (recommend `Math.round` to 0 decimals) but comparisons should use precise numeric comparisons on unrounded utilization.
- RSK-04 UI complexity/regression
  - Mitigation: keep changes localized to Overview + new component; avoid invasive refactors.

## 11. Definition of Done
- All FR-01..FR-10 implemented and demonstrable.
- AC-01..AC-09 pass via tests (automated where available) and/or documented manual steps.
- No regression in expense CRUD and dashboard.
- DB stores budget as integer paise; API returns rupees.
- UI matches existing dark theme and is responsive; validation is clear and accessible.
- Docs updated as per SDLC workflow and approved by human gates before commit/push/publish steps.

## 12. Notes / Open Decisions (to confirm in Design)
- Utilization percentage display rounding (0 decimals vs 1).
- Progress bar overflow behavior when exceeded (cap at 100 vs overflow indicator).
- Whether to allow month selection now vs current-month-only (requirements Q-01).
