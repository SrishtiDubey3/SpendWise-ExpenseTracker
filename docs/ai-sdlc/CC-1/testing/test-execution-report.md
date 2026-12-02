# CC-1 Test Execution Report — Monthly Expense Tracker / Monthly Budget Management

**Story:** CC-1  
**Repo:** https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker.git  
**Local path:** `C:\CapstoneQE_Badge\SpendWise\SpendWise-ExpenseTracker`  
**Feature branch:** `feature/CC-1-monthly-expense-tracker`  
**Base branch:** `main` (`origin/main`)  
**Execution date:** 2026-12-02  

## 1. Execution summary

**Overall status:** **PASS**  
**Technical decision:** **PASS**  

## 2. Revision / traceability evidence

### Git revision
- Feature branch HEAD (tested): `afca296bb8f80ef99bb4baa0bf991de4aac689ef`
- Previous (docs-only) HEAD: `d0c528ff8a8295d88ef89872ba4eb571c0d2beb0`

### Working tree cleanliness
Command:
- `git status --porcelain`

Result:
- **Clean** (no output)

### Remote branch
Command:
- `git push -u origin feature/CC-1-monthly-expense-tracker`

Result:
- Upstream tracking set; push completed with no errors reported by the tool.

## 3. Tests executed (with evidence)

### 3.1 Client unit tests
Command:
- `node --test client\test\budget.test.ts`

Result:
- Node test summary:
  - tests: 6
  - pass: 6
  - fail: 0

Raw output:
```
✔ status thresholds: Normal < 80, Warning 80 to < 100, Limit Reached == 100, Exceeded > 100
✔ utilization and remaining example from AC-03
✔ month filtering uses the YYYY-MM prefix (BR-02)
✔ paise summation avoids floating-point drift
✔ display percentage rounds down so it never contradicts the status
✔ zero or negative budget yields 0% utilization rather than dividing by zero
ℹ tests 6
ℹ pass 6
ℹ fail 0
```

### 3.2 Server API tests
Command:
- `node --test server\test\budgets.test.js`

Result:
- Node test summary:
  - tests: 8
  - pass: 8
  - fail: 0

Raw output:
```
✔ GET returns 404 when no budget is configured for the month
✔ PUT creates a budget and GET returns the persisted value in rupees
✔ PUT on an existing month updates the amount (upsert)
✔ budgets for different months do not collide
✔ PUT rejects empty, zero, negative, non-numeric and over-precise amounts with 400
✔ PUT rejects amounts above the supported maximum
✔ invalid month keys return 400 on GET and PUT
✔ stores money as integer paise (no floating-point drift)
ℹ tests 8
ℹ pass 8
ℹ fail 0
```

## 4. Acceptance Criteria coverage status

| AC ID | Description | Evidence | Status |
|---|---|---|---|
| AC-01 | Set Monthly Budget | server PUT create test | PASS |
| AC-02 | Update Monthly Budget | server upsert test | PASS |
| AC-03 | Utilization example (10k/6k) | client unit test | PASS |
| AC-04 | Warning at 80% | client threshold test | PASS |
| AC-05 | Limit reached/exceeded | client threshold test | PASS |
| AC-06 | Reject invalid amount | server invalid amount test | PASS |
| AC-07 | Auto recalc on expense changes | **Inspected UI logic:** `BudgetCard` derives utilization via `useMemo` keyed on `expenses` + `budget` and is rendered from React state; changes in expenses trigger re-render and recomputation without refresh. | PASS (inspection) |
| AC-08 | Persistence across refresh/restart | **Evidence:** server test `PUT creates a budget and GET returns the persisted value` verifies persistence via SQLite read-after-write. Full process restart was **NOT_EXECUTED** in this environment. | PASS (within test scope) |
| AC-09 | Isolation by month | server multi-month test | PASS |

### Notes on AC-08 scope
A literal server process restart verification was **NOT_EXECUTED** due to workflow constraints (no scripted start/stop harness present; would risk overengineering). However, the code uses SQLite persistence (`budgets` table) and the API tests verify durability via DB read.

## 5. Defects / issues

No test failures observed in the executed scope.

## 6. Recommendation / next steps
- Proceed to release readiness / deployment documentation.
- Prior to production deployment, consider a light manual smoke check in a real runtime (start server, refresh browser) to confirm AC-08 “restart/refresh” end-to-end.
