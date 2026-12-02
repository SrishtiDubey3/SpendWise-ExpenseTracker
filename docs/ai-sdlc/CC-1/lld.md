# Low-Level Design (LLD) — CC-1 Monthly Budget Management

Version: 1.0 (READY_FOR_REVIEW)

## 1. Design Principles
- Follow existing SpendWise patterns:
  - Express router structure (see `server/src/routes/expenses.js`)
  - Validation helpers returning `{errors, value}` (see `server/src/validation.js`)
  - SQLite `db.prepare` prepared statements
- Store money in integer paise in SQLite; return rupees via API.

## 2. Server LLD

### 2.1 DB schema changes (`server/src/db.js`)
Add table creation:
```sql
CREATE TABLE IF NOT EXISTS budgets (
  month_key   TEXT PRIMARY KEY,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

Add mapper:
```js
export function toBudgetApi(row) {
  return {
    monthKey: row.month_key,
    amount: row.amount_paise / 100,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
```

### 2.2 Validation (`server/src/validation.js`)
Add:
- `MONTH_KEY_RE = /^\d{4}-\d{2}$/`
- `validateMonthKey(raw)` -> returns normalized monthKey or null
- `validateBudget(body)`:
  - body must be object
  - amount validated via existing `toPaise()` (already handles string/number with 2 decimals)
  - return `{ errors, value: { amountPaise } }`

Error behavior should mirror expenses:
- 400 `{ error: 'Validation failed.', details: { amount: '...' } }`

### 2.3 Budgets router (`server/src/routes/budgets.js`) — new file
Prepared statements:
- `selectOne = db.prepare('SELECT * FROM budgets WHERE month_key = ?')`
- `upsert = db.prepare(`
    INSERT INTO budgets (month_key, amount_paise) VALUES (?, ?)
    ON CONFLICT(month_key) DO UPDATE SET
      amount_paise = excluded.amount_paise,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  `)`

Endpoints:
- `GET /api/budgets/:monthKey`
  - validate monthKey format; if invalid return 400 `{error:'Invalid month key.'}`
  - if not found return 404 `{error:'Budget not found.'}`
  - else return `toBudgetApi(row)`
- `PUT /api/budgets/:monthKey`
  - validate monthKey and payload
  - upsert
  - return the saved record

Add router registration to `server/src/app.js`:
- `app.use('/api/budgets', budgetsRouter);`
Ensure registration occurs before `/api` catch-all 404.

### 2.4 Server edge cases
- Invalid JSON handled already by global error handler.
- Amount too large:
  - `toPaise()` enforces MAX_AMOUNT used for expenses; reuse ensures consistency.
- Month key validity:
  - Ensure `YYYY-MM` month 01..12 check. Regex alone allows 00/13; implement numeric check.

## 3. Client LLD

### 3.1 Types (`client/src/types/index.ts`)
If a central type exists, add:
```ts
export type Budget = {
  monthKey: string; // YYYY-MM
  amount: number;   // rupees
  createdAt: string;
  updatedAt: string;
};
```

### 3.2 API client (`client/src/services/api.ts`)
Add:
- `async function getBudget(monthKey: string): Promise<Budget | null>`
  - fetch GET `/api/budgets/${monthKey}`
  - if 404 return null
  - else if !res.ok throw error
- `async function upsertBudget(monthKey: string, amount: number | string): Promise<Budget>`
  - PUT `/api/budgets/${monthKey}` with JSON `{amount}`

### 3.3 Budget calculations (`client/src/lib/budget.ts`) — new
Functions:
- `getMonthKey(date = new Date()): string`
  - produce `YYYY-MM` using `toISOString().slice(0,7)` or local date logic consistent with existing code.
- `calcMonthlySpent(expenses, monthKey): number`
  - filter by `expenseDate.startsWith(monthKey)` and sum amounts
- `calcUtilizationPct(budget: number, spent: number): number`
  - if budget <= 0 return 0 (defensive)
  - else return `spent / budget * 100`
- `calcStatus(pct): 'NORMAL'|'WARNING'|'LIMIT_REACHED'|'EXCEEDED'`
  - thresholds per FR-05
  - comparison should use unrounded pct
- `formatPct(pct): string`
  - design decision: round to 0 decimals for display (can revise)

### 3.4 Overview page integration (`client/src/pages/Overview.tsx`)
State:
- `budget: Budget | null`
- `budgetLoading: boolean`
- `budgetError: string | null`
- `budgetDialogOpen: boolean`

Effects:
- On mount and whenever monthKey changes:
  - call `getBudget(monthKey)` and set `budget` (null means empty state)

Selectors/memo:
- `spent = useMemo(() => calcMonthlySpent(expenses, monthKey), [expenses, monthKey])`
- `utilPct = useMemo(() => budget ? calcUtilizationPct(budget.amount, spent) : 0, [budget, spent])`
- `status = useMemo(() => budget ? calcStatus(utilPct) : null, [budget, utilPct])`

Progress indicator:
- `progress = Math.min(utilPct, 100)` for fill
- if exceeded, show exceeded amount text: `spent - budget.amount` (rupees) and status color.

Validation UX:
- client side: basic checks + show message before submit (NFR-03)
- server side: source of truth; surface server validation errors in UI

### 3.5 UI Accessibility & responsiveness
- Ensure dialog has:
  - labeled input
  - keyboard focus management (reuse existing dialog component)
- Ensure progress bar has:
  - aria attributes (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`)
- Ensure layout adapts to mobile:
  - stack budget card vertically.

## 4. Error Handling Contract (Client <-> Server)
- 400 from server includes `details` map; client should render the relevant message under amount input.
- 404 from GET budget is not an error; it is the empty-state signal.

## 5. Persistence & Migration Notes
- Since SQLite schema is created with `IF NOT EXISTS`, no explicit migration framework required.
- Existing db file will gain new table on next server start.

## 6. Edge Cases & Special Scenarios
- Month boundary at local midnight:
  - If using `toISOString()` (UTC), monthKey might differ from local month at edge; prefer local-date formatting consistent with existing Overview behavior (confirm during implementation).
- Expenses with non-ISO dates:
  - Current app assumes ISO; calculations should not crash; ignore non-matching strings.
- Utilization rounding:
  - Use exact comparisons for thresholds; round only for display to avoid incorrect status transitions.
