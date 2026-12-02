# Requirement Traceability — CC-1 Monthly Budget Management

Version: 1.0 (READY_FOR_REVIEW)

## 1. Baselines
- Requirements: `docs/ai-sdlc/CC-1/requirements.md` v1.0
- Implementation Plan: `docs/ai-sdlc/CC-1/implementation-plan.md` v1.0 (human-approved)
- Design docs: this set (architecture/hld/lld/traceability) v1.0 (human-approved)

## 2. Traceability Matrix
Columns:
- Req ID: FR/NFR/AC
- Design elements: components/modules
- Planned files: target file paths
- Planned tasks: from Implementation Plan task IDs (PLAN-01..PLAN-10)
- Verification: how we will verify

### Functional Requirements
| Req ID | Description (short) | Design elements | Planned files | Planned tasks | Verification |
|---|---|---|---|---|---|
| FR-01 | Set monthly budget (INR) | C-UI-02, S-API-01, S-VAL-01, S-DB-01 | client/src/pages/Overview.tsx, client/src/services/api.ts, server/src/routes/budgets.js, server/src/validation.js, server/src/db.js | PLAN-04, PLAN-05, PLAN-07 | AC-01, UI manual test, API test PUT valid |
| FR-02 | View/update monthly budget | C-UI-01/02, C-API-01, S-API-01 | same as above | PLAN-04..PLAN-08 | AC-02, API test PUT update |
| FR-03 | Display budget, spent, remaining, utilization | C-UI-01, C-DOM-01 | client/src/pages/Overview.tsx, client/src/lib/budget.ts | PLAN-06, PLAN-07 | AC-03 |
| FR-04 | Visual progress indicator | C-UI-01 | Overview.tsx (or BudgetCard) | PLAN-07 | AC-03/04/05 |
| FR-05 | Status thresholds (Normal/Warning/Limit/Exceeded) | C-DOM-01, C-UI-01 | client/src/lib/budget.ts, Overview UI | PLAN-06, PLAN-07 | Unit tests for thresholds; AC-04/05 |
| FR-06 | Auto update on expense changes | ExpensesContext + derived selectors | client/src/context/ExpensesContext.tsx (no change expected), Overview.tsx | PLAN-08 | AC-07 |
| FR-07 | Persist budgets in SQLite | S-DB-01, S-API-01 | server/src/db.js, server/src/routes/budgets.js | PLAN-02, PLAN-04 | AC-08, API test |
| FR-08 | Separate records per month/year | month_key PK | server/src/db.js, routes | PLAN-02, PLAN-04 | AC-09, API test with different monthKey |
| FR-09 | Reject invalid amounts | S-VAL-01 + client validation | server/src/validation.js, budgets router, Overview form | PLAN-03, PLAN-04, PLAN-07 | AC-06, API 400 tests |
| FR-10 | Empty state when no budget | GET 404 -> empty state | client Overview + getBudget(404->null) | PLAN-05, PLAN-07 | AC-01 precondition path |

### Non-Functional Requirements
| Req ID | Description (short) | Design elements | Planned files | Planned tasks | Verification |
|---|---|---|---|---|---|
| NFR-01 | Maintain dark theme | reuse existing UI components/styles | Overview.tsx, optional BudgetCard.tsx | PLAN-07 | Visual QA |
| NFR-02 | Responsive desktop/mobile | layout + Tailwind patterns | Overview.tsx | PLAN-07 | Resize test |
| NFR-03 | Clear validation & accessible controls | dialog/form a11y + server details mapping | Overview.tsx, ui/dialog.tsx usage | PLAN-07 | Keyboard + screen reader smoke; AC-06 |
| NFR-04 | Consistent INR formatting | reuse format utility | client/src/lib/format.ts | PLAN-01, PLAN-07 | Spot check currency formatting |
| NFR-05 | No regressions to expenses | isolate changes; keep expenses routes intact | server/src/routes/expenses.js unchanged; Overview minimal additive | PLAN-09 | Regression tests |
| NFR-06 | Avoid unnecessary arch changes | add small router/table only | server/src/routes/budgets.js, db.js | PLAN-02..PLAN-04 | Design review |
| NFR-07 | Consistent money storage model | paise in SQLite | server/src/db.js, validation.js | PLAN-02, PLAN-03 | Inspect DB schema + API conversions |

### Acceptance Criteria
| AC ID | Scenario | Design elements | Planned tasks | Verification |
|---|---|---|---|---|
| AC-01 | Set monthly budget from empty state | GET 404 => empty state; PUT upsert | PLAN-04,05,07 | Manual + API tests |
| AC-02 | Update budget recalculates | upsert + derived calculations | PLAN-06..08 | Manual test |
| AC-03 | ₹10k budget, ₹6k spent => 60% | calc functions | PLAN-06 | Unit test + manual |
| AC-04 | 80% => warning | status thresholds | PLAN-06 | Unit test |
| AC-05 | 100% limit; 110% exceeded | status + exceeded amount | PLAN-06,07 | Unit test + manual |
| AC-06 | Invalid budget rejected | server validation + UI mapping | PLAN-03,04,07 | API 400 + UI |
| AC-07 | Expense changes update budget | memoization + context updates | PLAN-08 | Manual |
| AC-08 | Persistence across restart | SQLite budgets table | PLAN-02,04 | Restart + GET |
| AC-09 | Month isolation | month_key primary key | PLAN-02,04 | GET different month |

## 3. Verification Artifacts (planned)
- API tests: budgets GET/PUT, invalid payloads, month isolation
- Unit tests: calcStatus threshold boundaries
- UI manual checks: dark theme, responsive, empty state, dialog accessibility
