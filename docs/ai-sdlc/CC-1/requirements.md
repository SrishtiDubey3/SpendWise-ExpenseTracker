# Requirements — CC-1 Monthly expense tracker (Monthly Budget Management)

Version: 1.0 (READY_FOR_REVIEW)

- Jira: CC-1
- Repo: https://github.com/SrishtiDubey3/SpendWise-ExpenseTracker
- Branch: feature/CC-1-monthly-expense-tracker
- Confluence space (target later stages): SD

## 1. Objective
Provide monthly budget management in SpendWise so a user can set, view, and update a monthly budget and see budget utilization, remaining budget, and clear visual status/alerts as spending approaches, reaches, or exceeds the limit.

## 2. Background / Current State (repo-observed)
SpendWise V1.0 is a single-user expense tracker with:
- A dashboard “Overview” page computing **current-month** stats client-side by filtering expenses whose `expenseDate` begins with a `YYYY-MM` month key.
- Expense CRUD backed by an Express API and SQLite persistence.
- Currency formatting in INR (`en-IN`). README states amounts are stored as **integer paise** in SQLite and presented as INR; the client currently works with numeric amounts in rupees (e.g., `250.5`).

**Repo evidence**
- README: describes dashboard, persistence, INR formatting, and storage as integer paise.
- `client/src/pages/Overview.tsx`: computes current month key and filters `expenseDate.startsWith(currentKey)`; totals are computed from `e.amount`.

## 3. Users / Roles
- **R-USER**: SpendWise end user (single user, local usage).

## 4. In Scope
- Monthly budget CRUD (set, view, update) for a given calendar month/year.
- Dashboard presentation of budget metrics + visual progress/status.
- Automatic recalculation when expenses in the scoped month change.
- Persistence in SQLite.

## 5. Out of Scope (from Jira)
- Category-specific budgets
- Email/SMS/push notifications
- Automatic monthly rollover
- AI recommendations
- Multi-user budget management
- Bank integrations

## 6. Functional Requirements
FR-01: The user shall be able to set a monthly budget amount in Indian Rupees (INR).

FR-02: The user shall be able to view and update their monthly budget.

FR-03: The system shall display, for the scoped month:
- monthly budget
- total monthly expenses
- remaining budget
- budget utilization percentage

FR-04: The system shall display a visual progress indicator (e.g., progress bar) representing budget utilization.

FR-05: The system shall compute and display budget status based on utilization:
- Normal: utilization < 80%
- Warning: 80% <= utilization < 100%
- Limit Reached: utilization == 100%
- Exceeded: utilization > 100%

FR-06: Budget utilization and remaining budget shall automatically update whenever an expense for the scoped month is added, edited, or deleted.

FR-07: Monthly budget information shall persist in the SQLite database.

FR-08: The system shall maintain separate budget records for each calendar month and year.

FR-09: The system shall reject empty, zero, negative, and invalid budget amounts.

FR-10: If no budget has been configured for the current month, the system shall display an empty state with an option to set a budget.

## 7. Non-Functional Requirements
NFR-01: Maintain the existing premium dark UI theme.

NFR-02: Responsive behavior across desktop and mobile devices.

NFR-03: Clear validation messages and accessible controls.

NFR-04: Consistent INR currency formatting (reuse existing formatting utilities where available).

NFR-05: Preserve all existing expense management functionality (no regressions).

NFR-06: Avoid unnecessary architectural changes.

NFR-07: Store monetary values consistently with the existing expense data model.

## 8. Business Rules
BR-01 (Scope key): A budget is scoped to **calendar month + year** (e.g., `2026-12`).

BR-02 (Month identification): For consistency with current dashboard behavior, month matching is based on `expenseDate` formatted as `YYYY-MM-DD` and compared via the `YYYY-MM` prefix.

BR-03 (Utilization): `utilizationPct = (totalMonthlyExpenses / monthlyBudget) * 100`.

BR-04 (Remaining): `remaining = monthlyBudget - totalMonthlyExpenses` (may be negative when exceeded).

BR-05 (Status thresholds):
- Normal if utilizationPct < 80
- Warning if 80 <= utilizationPct < 100
- Limit Reached if utilizationPct == 100
- Exceeded if utilizationPct > 100

BR-06 (Input validation): Budget amount must be a positive number; empty/0/negative/non-numeric are invalid.

BR-07 (Rounding/display): Monetary values display using the existing INR formatting; utilization percentage display rounding rule must be defined (see Open Questions).

## 9. Acceptance Criteria (observable)
AC-01 (Set Monthly Budget):
- Given the user has not configured a budget for the current month
- When the user enters a valid budget amount and saves it
- Then the system saves the budget for the current month and displays it on the dashboard.

AC-02 (Update Monthly Budget):
- Given the user has an existing monthly budget for the current month
- When the user updates the budget with a valid amount
- Then the system saves the updated amount and recalculates remaining budget and utilization percentage.

AC-03 (Display Budget Utilization):
- Given the user has configured a monthly budget of ₹10,000
- And the total expenses for that month are ₹6,000
- When the user views the dashboard
- Then the system displays remaining budget ₹4,000 and utilization 60%
- And budget status is Normal.

AC-04 (Display Budget Warning at 80%):
- Given the user has configured a monthly budget of ₹10,000
- When the total monthly expenses reach ₹8,000
- Then the system displays utilization 80%
- And a visual warning indicating the user is approaching the limit.

AC-05 (Limit Reached and Exceeded):
- Given the user has configured a monthly budget of ₹10,000
- When the total monthly expenses reach ₹10,000
- Then the system displays a Limit Reached status.
- When the total monthly expenses increase to ₹11,000
- Then the system displays an Exceeded status
- And indicates the budget has been exceeded by ₹1,000.

AC-06 (Reject Invalid Budget Amount):
- Given the user is configuring a monthly budget
- When the user enters an empty, zero, negative, or invalid amount
- Then the system shows an appropriate validation message
- And does not save the invalid budget.

AC-07 (Automatically Recalculate on Expense Changes):
- Given the user has configured a monthly budget
- When an expense belonging to that month is added, edited, or deleted
- Then the dashboard’s remaining budget/utilization update without manual refresh.

AC-08 (Persistence):
- Given the user has successfully configured a monthly budget
- When the application is refreshed or restarted
- Then the saved budget remains available.

AC-09 (Monthly Budget Isolation):
- Given a budget has been configured for a particular calendar month and year
- When the user accesses the application in a different calendar month
- Then the previous month’s budget is not applied to the new month.

## 10. Data & Integration Notes (repo-observed constraints)
- Existing dashboard totals are computed on the client from `expenses` context data, filtered to current month.
- SQLite is already used; new budget persistence should align with existing approach.
- README claims amounts are stored as integer paise; calculations must avoid floating-point drift (see Risks).

## 11. Validation Strategy (high-level)
- Unit tests for budget calculation helpers (utilization, remaining, status thresholds).
- API tests for budget create/update/read and month isolation.
- UI tests (Playwright per DoD) for AC-01..AC-09.

## 12. Risks
RSK-01: Currency representation mismatch (README says integer paise in DB; client uses floating rupee numbers). Budget math may drift if implemented inconsistently.

RSK-02: Month scoping depends on date formatting; non-ISO dates would break `startsWith('YYYY-MM')` matching.

RSK-03: Rounding at boundary conditions (e.g., 79.995% → 80%) could cause incorrect status changes if not defined.

RSK-04: Performance if totals are recomputed inefficiently (current implementation filters arrays; acceptable now but may grow).

## 13. Assumptions
A-01: Budget is for the **current month** (consistent with current Overview behavior) unless/until month navigation is implemented.

A-02: Budget entry accepts rupee values with up to two decimals, matching expense validation semantics.

A-03: Single-user, local app; no auth.

## 14. Open Questions
Q-01: Should budget apply only to the current month (as today’s dashboard does), or should the UI allow selecting a month/year (even if only via URL/query/state)? Jira mentions “selected month”.

Q-02: What is the canonical internal representation for money for the budget feature (paise integer vs rupee float)? README states integer paise storage; we should confirm by inspecting server DB layer in implementation stage.

Q-03: How should utilization percentage be rounded for display (floor, round half up, 1 decimal)?

Q-04: If expenses exceed budget, should the progress bar cap at 100% or extend visually (e.g., red overflow segment)?

## 15. Traceability Matrix
- FR-01 → AC-01
- FR-02 → AC-02
- FR-03 → AC-03
- FR-04 → AC-03/AC-04/AC-05 (visual indicator visible across states)
- FR-05 → AC-03/AC-04/AC-05
- FR-06 → AC-07
- FR-07 → AC-08
- FR-08 → AC-09
- FR-09 → AC-06
- FR-10 → AC-01 (empty state precondition)
