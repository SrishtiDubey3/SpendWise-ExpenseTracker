# Agentic SDLC

SpendWise is developed using the Codemie CLI. This guide describes the reusable, agent-assisted software development lifecycle (SDLC) used to take work from an initial request through implementation and release readiness.

The workflow is **dynamic and work-item independent**. It is not encoded around the details, terminology, or acceptance criteria of one specific user story. A work-item ID (when one exists) is used to identify and organize that item's evidence; it does not determine the workflow. The CLI and contributors adapt the steps and depth of artifacts to the current request, repository, constraints, risk, and acceptance criteria.

## End-to-end flow

1. **Intake and repository discovery**
   - Capture the requested outcome, work-item reference (if available), constraints, and expected deliverables.
   - Inspect the relevant code, existing conventions, architecture, and available scripts before proposing changes.
   - Identify ambiguity, dependencies, risks, and out-of-scope work. Clarify material uncertainties before implementation.

2. **Requirements and acceptance criteria**
   - Translate the request into clear functional and non-functional requirements.
   - Record assumptions, edge cases, validation expectations, and exclusions.
   - Define acceptance criteria that are specific enough to verify. Keep the approved requirement baseline available for later review.

3. **Traceability**
   - Map requirements and acceptance criteria to the design, implementation areas, and verification evidence.
   - Use the mapping to identify gaps early and to check at completion that each requirement has an appropriate result or an explicitly recorded limitation.

4. **Planning and design**
   - Create an implementation plan with ordered work, dependencies, and validation steps.
   - Inspect the existing architecture and follow established project patterns.
   - Add high-level architecture, component interactions, data/API contracts, and low-level details where the change warrants them. Keep designs focused on the affected parts of the system.

5. **Implementation**
   - Make scoped changes that satisfy the accepted requirements while preserving existing behavior.
   - Add or update tests for behavior introduced or corrected, and keep directly related documentation in sync.
   - Surface errors and constraints clearly; do not silently substitute success-shaped fallbacks.

6. **Verification**
   - Prepare a test plan that maps acceptance criteria to automated or manual checks.
   - Run the smallest relevant tests first, then any additional type checks, linters, builds, or regression checks warranted by the change.
   - Record commands, outcomes, and limitations in an execution report. Distinguish checks that passed from checks not run.

7. **Review and remediation**
   - Review the final diff for correctness, requirement coverage, regressions, maintainability, and relevant security or robustness concerns.
   - Resolve findings or document remaining notes and risks.
   - Confirm that the reviewed changes and test evidence refer to the same committed revision when preparing a merge-ready handoff.

8. **Release readiness and handoff**
   - When release or deployment is in scope, capture the relevant deployment steps, configuration, verification, and outstanding risks.
   - Summarize the change, evidence, and known limitations for human review.
   - Leave approval, merge, and production-release decisions to the project’s authorized reviewers and owners.

## Adaptation rules

- **Use the work, not a fixed story template.** Requirements and repository context drive the workflow; identifiers and examples from one story are not treated as universal assumptions.
- **Scale the evidence to the change.** A small documentation-only or isolated change may need only a concise plan and focused validation. A cross-cutting feature can require requirements traceability, architecture/design artifacts, broader tests, and release notes.
- **Keep applicable quality checks.** Adaptation changes the depth and selection of artifacts, not the need to verify the requested outcome, explain skipped checks, and review the final diff.
- **Follow project conventions.** Reuse the existing stack and code patterns; introduce new structure or tooling only when the task calls for it.
- **Keep a human in the loop.** Codemie CLI supports the agentic workflow; contributors validate assumptions and evidence, and authorized reviewers make approval and release decisions.

## Work-item evidence

For work that benefits from persistent SDLC records, organize its artifacts under `docs/ai-sdlc/<work-item-id>/`. Use only the documents that are relevant to that work. A typical set can include:

- `requirements.md` and `requirement-traceability.md`
- `implementation-plan.md`
- `architecture.md`, `hld.md`, and/or `lld.md`
- `testing/test-plan.md` and `testing/test-execution-report.md`
- `review/code-review-report.md`
- Release or deployment notes when applicable

These are examples of evidence produced by the lifecycle, not mandatory files for every change. The workflow can be applied to work with or without a story ID.

## SpendWise project context

SpendWise is a personal expense tracker with a React, Vite, and TypeScript frontend, an Express API, and SQLite persistence. The application stores monetary values in paise and presents them in INR. Agentic changes should work within this stack and the existing project structure unless a requirement explicitly calls for a change.
