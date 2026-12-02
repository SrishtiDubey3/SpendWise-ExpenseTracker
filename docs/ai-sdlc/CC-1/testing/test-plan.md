# CC-1 Test Plan — Monthly Expense Tracker / Monthly Budget Management

**Story:** CC-1  
**Repo:** https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker.git  
**Local path:** `C:\CapstoneQE_Badge\SpendWise\SpendWise-ExpenseTracker`  
**Feature branch:** `feature/CC-1-monthly-expense-tracker`  
**Base branch:** `main` (`origin/main`)  
**Target artifacts folder:** `docs/ai-sdlc/CC-1/testing/`

## 1. Scope
Validate Monthly Budget Management functionality and regressions relevant to the Expense Tracker application.

### In scope
- Budget API: create/update/get monthly budget, validation, persistence, isolation by month
- Budget calculation: spent vs budget, remaining, utilization %, status thresholds
- UI wiring (lightweight): ensure BudgetCard integrates into Overview and uses API service

### Out of scope (not executed)
- Full end-to-end browser tests (no existing e2e runner discovered/executed in this workflow)
- Performance/load testing
- Security penetration testing

## 2. Acceptance Criteria (AC) mapping to tests

| AC ID | Acceptance Criteria | Coverage type | Planned evidence |
|---|---|---|---|
| AC-01 | Set Monthly Budget | Server API + unit | `server/test/budgets.test.js` create via PUT; client calc smoke via `client/test/budget.test.ts` |
| AC-02 | Update Monthly Budget | Server API | upsert test (PUT twice then GET) |
| AC-03 | Display utilization example ₹10,000 budget; ₹6,000 spent → ₹4,000 remaining; 60%; Normal | Client unit | test `utilization and remaining example from AC-03` |
| AC-04 | Warning at 80% | Client unit | threshold test covering boundary at 80% |
| AC-05 | Limit reached/exceeded (+ exceeded by ₹1,000 example) | Client unit | threshold tests for 100% and >100% |
| AC-06 | Reject invalid budget amount | Server API | invalid input table-driven test |
| AC-07 | Auto recalc on expense changes | Code inspection (manual) | verify memoization/derived state dependencies |
| AC-08 | Persistence across refresh/restart | Server API | PUT then GET returns persisted value |
| AC-09 | Monthly budget isolation | Server API | different month keys do not collide |

## 3. Test approach

### 3.1 Automated tests (preferred)
Run existing Node tests already present in repository (no new framework installation).

#### Client unit tests
- Command (Windows):
  - `node --test client\test\budget.test.ts`

#### Server API tests
- Command (Windows):
  - `node --test server\test\budgets.test.js`

### 3.2 Manual checks (lightweight)
Only if the app can be started without extra dependency work.

- Inspect `Overview` page includes budget widget and loads budget for current month
- Check invalid budget entry shows error and does not call server
- Check budget status messages: Normal/Warning/Limit Reached/Exceeded

> Manual runtime checks are **NOT_EXECUTED** in this cycle unless a documented start script is confirmed and runs successfully.

## 4. Test data
- Month keys: `2026-12`, `2026-11` (any `YYYY-MM`)
- Budgets: 10000, 8000, 0, -1, "abc", 10.999
- Expenses: sample list summing to exact thresholds (e.g., 6000 / 10000; 8000 / 10000; 11000 / 10000)

## 5. Entry / Exit criteria

### Entry
- Operator provides repo/local path/branch/story id
- Workspace has Node available

### Exit (pass)
- All planned automated tests pass
- No untriaged FAIL or BLOCKER defects for CC-1 scope

### Exit (blocked)
- Implementation not present in committed branch history (cannot attest to merge readiness)
- Test execution environment not available

## 6. Risks & mitigations
- **Risk:** Feature code exists only in working tree (not committed) → cannot produce merge-grade verification.
  - **Mitigation:** require commit/push then re-run tests and review on committed SHA.
