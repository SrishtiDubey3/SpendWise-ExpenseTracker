# CC-1 Test Execution Report — Monthly Expense Tracker / Monthly Budget Management

**Story:** CC-1  
**Repo:** https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker.git  
**Local path:** `C:\CapstoneQE_Badge\SpendWise\SpendWise-ExpenseTracker`  
**Feature branch:** `feature/CC-1-monthly-expense-tracker`  
**Base branch:** `main` (`origin/main`)  
**Execution date:** 2026-12-02  

## 1. Execution summary

**Overall status:** **BLOCKED**  
**Technical decision:** **BLOCKED**  

### Why BLOCKED
The CC-1 implementation appears to exist in the **working tree** but is **not committed** to the feature branch history. Therefore:
- I cannot verify that the implementation will be what gets merged.
- I cannot verify that the code under test corresponds to a reviewable, immutable Git revision.

This is a hard gate per workflow: “Verify implementation has not changed since review; if unverifiable report BLOCKED.”

## 2. Revision / traceability evidence

### Git revision
- Feature branch HEAD: `d0c528ff8a8295d88ef89872ba4eb571c0d2beb0`
- `git log --oneline -5`:
  - `d0c528f docs(CC-1): add SDLC docs (requirements, plan, design)`
  - `e5c4789 feat: finalize SpendWise v1.0.0 brownfield baseline`

### Working tree not clean (implementation not committed)
Command:
- `git status --porcelain`

Output (excerpt):
- Modified:
  - `client/package.json`
  - `client/src/pages/Overview.tsx`
  - `client/src/services/api.ts`
  - `client/src/types/index.ts`
  - `server/package.json`
  - `server/src/app.js`
  - `server/src/db.js`
  - `server/src/validation.js`
- Untracked:
  - `client/src/components/BudgetCard.tsx`
  - `client/src/lib/budget.ts`
  - `client/test/`
  - `server/src/routes/budgets.js`
  - `server/test/`

**Blocker:** Implementation changes are not in Git history.

## 3. Tests executed (with evidence)

> Note: These tests ran against the **local working tree state**, not a committed SHA.

### 3.1 Client unit tests
Command:
- `node --test client\test\budget.test.ts`

Result:
- Exit: **0** (inferred from tool success; no non-zero reported)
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
- Exit: **0** (inferred from tool success; no non-zero reported)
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
| AC-01 | Set Monthly Budget | server PUT create test | PASS* |
| AC-02 | Update Monthly Budget | server upsert test | PASS* |
| AC-03 | Utilization example (10k/6k) | client unit test | PASS* |
| AC-04 | Warning at 80% | client threshold test | PASS* |
| AC-05 | Limit reached/exceeded | client threshold test | PASS* |
| AC-06 | Reject invalid amount | server invalid amount test | PASS* |
| AC-07 | Auto recalc on expense changes | code inspection only | PASS* (inspection) |
| AC-08 | Persistence across refresh/restart | server PUT then GET | PASS* |
| AC-09 | Isolation by month | server test | PASS* |

\* **Tentative** because the feature code is not committed to the branch history.

## 5. Defects / issues

### BLOCKER-1: Feature implementation not committed/pushed
- **Severity:** Blocker
- **Impact:** Cannot certify tests and AC validation against a mergeable revision.
- **Fix needed:** commit and push all CC-1 implementation changes to `feature/CC-1-monthly-expense-tracker`, then re-run this test agent and produce a non-blocked report tied to the committed SHA.

## 6. Recommendation / next steps
1. Developer/operator commits and pushes the working tree changes.
2. Re-run:
   - `git status --porcelain` (must be clean)
   - `node --test client\test\budget.test.ts`
   - `node --test server\test\budgets.test.js`
3. Update this report with the new committed SHA and remove BLOCKED if all checks pass.
