# Deployment Report — SpendWise Expense Tracker

**Story:** CC-1 (Monthly expense tracker / Monthly Budget Management)  
**Repo:** https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker.git  
**Feature branch:** `feature/CC-1-monthly-expense-tracker`  
**Base branch:** `main` (`origin/main`)  
**Confluence space:** SD  
**Local path:** `C:\CapstoneQE_Badge\SpendWise\SpendWise-ExpenseTracker`  
**Report date:** 2026-12-02  

## 1) Release decision

**Status:** **READY_FOR_REVIEW**  
**Technical decision:** **READY_FOR_REVIEW** (release candidate prepared; pending required human approvals)  

This report does **not** perform an actual deployment.

## 2) Release candidate revision / evidence

### Git evidence
- Current feature branch HEAD: `d987cbcccade4748065b58227a8b84072792ae63`
- Implementation commit (core CC-1): `afca296bb8f80ef99bb4baa0bf991de4aac689ef`
- Working tree: clean (`git status --porcelain` produced no output)
- Remote: `origin` = https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker.git

### Notes about prior workflow outputs
- Earlier code review + test results were **BLOCKED** because the implementation existed only as uncommitted working-tree changes.
- The CC-1 implementation and tests were then **staged, committed, and pushed** to the feature branch.

## 3) Scope of change (what is being released)

### Client (high level)
- Monthly budget UI component (`BudgetCard`) and budget calculation helpers (`client/src/lib/budget.ts`).
- Overview page integrates monthly budget card.
- API client additions to fetch/upsert budgets.

### Server (high level)
- SQLite persistence for budgets (`budgets` table) and validations.
- Budgets API routes (GET/PUT by month key).

### Testing artifacts
- `docs/ai-sdlc/CC-1/testing/test-plan.md`
- `docs/ai-sdlc/CC-1/testing/test-execution-report.md`

## 4) Acceptance Criteria readiness (summary)

All ACs are considered met **within the executed/inspected scope**:
- AC-01..06,09: Covered by unit/API tests.
- **AC-07 (auto recalculation):** Verified by code inspection: computations are derived from React state and memoized based on `expenses` + `budget`; expense list updates trigger re-render and recalculation without refresh.
- **AC-08 (persistence across restart):** Verified by API tests demonstrating persistence via SQLite read-after-write; full process restart smoke check is **NOT_EXECUTED**.

## 5) Testing summary (evidence)

All tests were executed against the committed revision and passed.

### Client unit tests
- Command: `node --test client\test\budget.test.ts`
- Result: PASS (6/6)

### Server API tests
- Command: `node --test server\test\budgets.test.js`
- Result: PASS (8/8)

See: `docs/ai-sdlc/CC-1/testing/test-execution-report.md`

## 6) Code review status / required approvals

### Current state
- Prior human checkpoint: operator approved the review approach and acknowledged the initial BLOCKED gate.
- **Mandatory gate remaining:** a human must review the **committed** CC-1 implementation SHA(s) and approve.

### Requested human approvals before any merge/deploy
1. **Code review approval** for the committed revision (at minimum: `afca296...` and `d987cbc...`).
2. **Test approval** acknowledgement that tests were rerun on committed SHA and passed (already approved in approach; confirm final SHA).
3. **Deployment approval** (this checkpoint) to proceed with PR creation / release steps (handled by humans; this workflow does not deploy).

## 7) Risks / considerations

### Functional risks
- Budget calculations rely on month-key prefix matching of expense dates; if expense date formatting changes, month filtering can break.
- UI accessibility: earlier review noted potential mismatch of `aria-describedby` id; should be double-checked during human code review.

### Operational risks
- Database migration: creation of `budgets` table occurs via server startup DB initialization. Ensure the deployment environment allows schema creation/alteration.

## 8) Rollback plan

If issues occur after merge/deploy:
1. Revert the CC-1 commits from `main` (if merged) or redeploy previous build.
2. DB rollback is minimal: leaving the `budgets` table in place should not break older app versions (but confirm older server code tolerates extra tables).
3. If necessary, disable budget UI via feature flag (not currently implemented) or revert client changes.

## 9) Deployment notes (no execution performed)

### Preconditions
- Node/npm versions compatible with repository.
- SQLite file path and permissions available.

### Suggested smoke checks (manual)
- Start server and client.
- Set a monthly budget, refresh browser → budget persists.
- Add expenses to reach 80% and 100% thresholds → warning/limit status updates without page refresh.

## 10) Publication / documentation status

### Local artifacts updated
- `deployment/deployment-report.md` (this file)
- `docs/ai-sdlc/CC-1/testing/test-execution-report.md` updated to reference committed SHA

### Confluence
- **NOT_UPDATED**: Confluence space `SD` update is pending human approval to publish final deliverables.

## 11) Final checkpoint — human response required

Reply with one of:
- **APPROVE** — approve this deployment readiness report and allow proceeding to publication steps (e.g., PR preparation, Confluence update), or
- **REJECT: requested changes** — specify what must be changed (e.g., require manual restart persistence proof, additional smoke test, or additional review evidence).
