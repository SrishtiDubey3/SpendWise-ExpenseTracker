# High-Level Design (HLD) — CC-1 Monthly Budget Management

Version: 1.0 (READY_FOR_REVIEW)

## 1. Overview
This HLD defines the components, responsibilities, and interactions required to implement CC-1 monthly budget management within the existing SpendWise stack (React client, Express API, SQLite persistence).

## 2. Components & Responsibilities

### 2.1 Client (React/Vite)
**C-UI-01 Overview Budget Panel**
- Location: `client/src/pages/Overview.tsx` (existing page)
- Responsibilities:
  - Determine current `monthKey` (`YYYY-MM`)
  - Fetch budget for monthKey
  - Display: budget, spent, remaining, utilization %, status, progress bar (FR-03..FR-05)
  - Empty state + “Set Budget” CTA (FR-10)
  - Edit/update interaction (FR-02)

**C-UI-02 Budget Entry UI (Dialog/Form)**
- Reuse existing dialog/form primitives (`client/src/components/ui/*`) if suitable.
- Responsibilities:
  - Collect amount input
  - Provide inline validation feedback (NFR-03)
  - Trigger save (PUT budget)

**C-DOM-01 Budget Calculation Module**
- Proposed file: `client/src/lib/budget.ts`
- Responsibilities (pure functions):
  - `calcMonthlySpent(expenses, monthKey)`
  - `calcRemaining(budget, spent)`
  - `calcUtilizationPct(budget, spent)`
  - `calcStatus(utilizationPct)` with threshold rules

**C-API-01 Budgets API Client**
- Location: `client/src/services/api.ts`
- Responsibilities:
  - `getBudget(monthKey)`
  - `upsertBudget(monthKey, amount)`
  - Map 404 → “no budget configured”

### 2.2 Server (Express)
**S-API-01 Budgets Router**
- Proposed file: `server/src/routes/budgets.js`
- Endpoints:
  - `GET /api/budgets/:monthKey`
  - `PUT /api/budgets/:monthKey` (upsert)
- Responsibilities:
  - Validate monthKey
  - Validate amount and convert to paise
  - Return canonical API model

**S-VAL-01 Budget Validation**
- Location: `server/src/validation.js` (existing)
- Responsibilities:
  - Reuse `toPaise()` for amount parsing
  - Add `validateMonthKey()` or equivalent helper
  - Add `validateBudget(body)` returning `{errors, value}` like `validateExpense`

**S-DB-01 Budgets Persistence**
- Location: `server/src/db.js` (existing)
- Responsibilities:
  - Create `budgets` table if not exists
  - Provide `toBudgetApi(row)` mapper consistent with existing `toApi`

### 2.3 Data Store (SQLite)
**budgets table**
- `month_key TEXT PRIMARY KEY`
- `amount_paise INTEGER NOT NULL CHECK(amount_paise > 0)`
- `created_at TEXT NOT NULL DEFAULT ...`
- `updated_at TEXT NOT NULL DEFAULT ...`

## 3. Interactions

### 3.1 Sequence: view budget summary (happy path)
1. Overview mounts; derives monthKey.
2. `C-API-01.getBudget(monthKey)` → `GET /api/budgets/:monthKey`
3. Server `S-API-01` reads from SQLite (`S-DB-01`) and returns `{ monthKey, amount, createdAt, updatedAt }`
4. `C-DOM-01` computes spent/utilization/status from ExpensesContext + budget.
5. UI renders.

### 3.2 Sequence: empty state → set budget
1. `GET` returns 404.
2. Overview shows empty state with CTA.
3. User opens dialog, enters amount, submits.
4. Client `PUT /api/budgets/:monthKey`.
5. Server validates and upserts row; returns saved budget.
6. UI updates; computations rerun.

### 3.3 Sequence: automatic recompute on expense change
1. User adds/edits/deletes expense (existing flow).
2. ExpensesContext updates list.
3. Budget panel recomputes monthly spent/utilization/status via memoized selector.
4. UI updates without refresh (FR-06).

## 4. External Interfaces
### 4.1 Budget API Models
**BudgetResponse**
```json
{
  "monthKey": "2026-12",
  "amount": 10000,
  "createdAt": "2026-12-01T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z"
}
```

**BudgetUpsertRequest**
```json
{ "amount": 10000 }
```

### 4.2 HTTP status behavior
- GET missing → 404 `{ "error": "Budget not found." }` (message may be standardized)
- PUT invalid → 400 `{ "error": "Validation failed.", "details": { ... } }`
- PUT success → 200 with BudgetResponse

## 5. Boundaries / Non-functional considerations
- UI must preserve dark theme and responsiveness (NFR-01/NFR-02).
- Avoid regressions: budget feature must be isolated from expense CRUD (NFR-05).
- Avoid large architectural changes: no new state management library; reuse existing patterns (NFR-06).

## 6. Diagrams
### 6.1 Component diagram (logical)
Client(UI/Calc/API) -> Express Router -> SQLite

- Overview.tsx
  - uses ExpensesContext
  - uses Budgets API client
  - uses budget calc module
- Budgets router
  - uses validation
  - uses db prepared statements
- SQLite budgets table
