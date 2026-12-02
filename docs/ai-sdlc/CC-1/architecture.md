# Architecture — CC-1 Monthly Expense Tracker (Monthly Budget Management)

Version: 1.0 (READY_FOR_REVIEW)

- Jira: CC-1
- Repo: https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker
- Branch: feature/CC-1-monthly-expense-tracker
- Requirements baseline: docs/ai-sdlc/CC-1/requirements.md (v1.0; human-approved)
- Plan baseline: implementation plan approved in conversation (not yet persisted in repo)

## 1. Context
SpendWise is a single-user expense tracker:
- Client: React (Vite) SPA in `client/`
- Server: Express API in `server/`
- Persistence: SQLite database file `server/data/spendwise.db` (configurable via `SPENDWISE_DB`)
- Monetary values are stored in DB as **integer paise** and returned via API as **rupees** (`amount_paise / 100`).

CC-1 adds monthly budget management:
- A budget record per calendar month+year (`YYYY-MM`)
- Overview shows budget, spent, remaining, utilization %, status, and progress indicator
- Updates automatically when expenses change

## 2. Existing Architecture (as-is)
### 2.1 Runtime topology
- Browser loads static frontend.
- Frontend calls server endpoints under `/api/*`.
- Express serves API + optionally serves built SPA from `client/dist`.

### 2.2 Existing data flow (expenses)
1. Client calls `/api/expenses` CRUD.
2. Server validates payload (`server/src/validation.js`), converts rupees → paise.
3. Server persists to SQLite (`server/src/db.js`), reads rows, maps to API model (`toApi()`).
4. Client stores expenses in context and computes current-month summaries client-side.

## 3. Proposed Architecture (to-be for budgets)
### 3.1 Key design decisions
- **DD-01 Money representation:** Store budgets as `amount_paise INTEGER` in SQLite (NFR-07).
- **DD-02 Scope key:** Use `month_key TEXT` with `YYYY-MM` format as the primary identifier (BR-01, BR-02).
- **DD-03 Minimal change:** Add a new API router `/api/budgets` following existing `/api/expenses` patterns (NFR-06).
- **DD-04 Client computations:** Compute `spent` from the existing expenses context using month prefix filtering, then derive utilization/status (FR-03..FR-06).

### 3.2 Proposed components
- Server:
  - Budgets Router: `server/src/routes/budgets.js` (new)
  - DB schema extension: add `budgets` table in `server/src/db.js`
  - Validation helpers: extend `server/src/validation.js` with budget validation (reuse `toPaise`)
- Client:
  - API methods for budgets: extend `client/src/services/api.ts`
  - UI: add Budget card / dialog to `client/src/pages/Overview.tsx` (and optional extracted components)
  - Pure functions: budget calculations in `client/src/lib/budget.ts` (new, recommended)

## 4. Data Flow (to-be)
### 4.1 Fetch + display current month budget summary
1. Overview page computes `monthKey = YYYY-MM` from current date (existing pattern).
2. Client calls `GET /api/budgets/:monthKey`.
   - 200: budget exists → store in state
   - 404: no budget → show empty state (FR-10)
3. Client filters expenses: `expense.expenseDate.startsWith(monthKey)` (BR-02) and sums `expense.amount` (rupees).
4. Client computes:
   - `remaining = budget - spent` (BR-04)
   - `utilizationPct = (spent / budget) * 100` (BR-03)
   - status thresholds (BR-05 / FR-05)
5. Render values formatted in INR and status/progress indicator.

### 4.2 Set/update budget
1. User enters budget amount.
2. Client validates basic input (non-empty, positive, numeric) and submits.
3. Client calls `PUT /api/budgets/:monthKey` with `{ amount: <rupees> }`.
4. Server:
   - Validates monthKey and payload
   - Converts rupees → paise
   - Upserts row in SQLite
   - Returns saved record in rupees
5. Client updates local budget state; derived metrics recompute automatically.

### 4.3 Automatic updates on expense changes (FR-06)
- ExpensesContext updates after expense CRUD.
- Overview derives spent/utilization via selectors/memoization using expenses list + budget state.
- No additional server events required.

## 5. Security Considerations
### 5.1 Current posture
- Single-user, no auth.
- Express JSON body limit 100kb; generic error handler.
- SQLite file on local server environment.

### 5.2 Budget feature security
- Input validation:
  - monthKey must match `YYYY-MM`
  - amount must be positive numeric <= configured max (reuse expense max constraints)
- Avoid injection:
  - Use prepared statements (`db.prepare`) like existing expenses router.
- Error handling:
  - Return 400 with safe messages; no stack traces in response.

## 6. Observability / Logging
- Existing server uses console.error for 500 handler.
- For budgets, follow the same approach (no new logging framework).

## 7. Risks & Mitigations
- RSK-01 Money drift due to float rupee computations
  - Mitigation: store in paise; convert at boundaries; consider computing spent in paise on client by `Math.round(amount*100)` for comparisons.
- RSK-02 Month scoping relies on ISO dates
  - Mitigation: keep existing assumption; optionally validate monthKey derived from date is always `YYYY-MM`.
- RSK-03 Rounding thresholds (80/100)
  - Mitigation: compare using unrounded utilization; define display rounding separately.
- RSK-04 Progress bar semantics when exceeded
  - Mitigation: cap fill at 100; show exceeded text and status styling.

## 8. Non-Goals / Constraints
- Do not modify main branch.
- Do not modify application code/tests in this stage; this is design-only.
- Publish to Confluence only after GitHub PUBLISHED gate (process constraint).
