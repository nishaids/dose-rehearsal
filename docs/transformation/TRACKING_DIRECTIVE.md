# MASTER DIRECTIVE — PERSISTENT IMPLEMENTATION TRACKING AND CROSS-CLI HANDOVER

## Objective

The Dose Rehearsal 2.0 transformation involves resolving 120 identified limitations, additional critical risks, competitive disadvantages and production-readiness gaps.

Because AI coding agents have session limits, context limits and usage quotas, establish a persistent, repository-based project memory system that allows any future AI coding agent to resume implementation from the exact previous stopping point.

Do not depend on the current conversation history or the memory of any individual AI agent.

The repository must become the single source of truth.

## 1. Create the following file structure

```text
dose-rehearsal/
├── AGENTS.md
├── CLAUDE.md
├── GEMINI.md
│
└── docs/
    └── transformation/
        ├── MASTER_PROMPT.md
        ├── LIMITATIONS_REGISTER.md
        ├── PROGRESS_TRACKER.md
        ├── CURRENT_STATE.md
        ├── HANDOVER.md
        ├── NEXT_TASKS.md
        ├── IMPLEMENTATION_LOG.md
        ├── ARCHITECTURE_DECISIONS.md
        ├── TEST_RESULTS.md
        ├── BLOCKERS.md
        ├── COMPETITOR_BENCHMARK.md
        ├── RISK_REGISTER.md
        └── progress.json
```

Preserve existing repository instruction files. Merge the new instructions where necessary rather than deleting existing guidance.

## 2. MASTER_PROMPT.md

Save the complete original Dose Rehearsal 2.0 master transformation prompt inside this file.

Include everything:

- All 120 limitations and their solutions.
- Additional critical limitations.
- All eight competitor benchmarks.
- Clinical safety requirements.
- AI optimization requirements.
- Security architecture.
- Premium cinematic UI requirements.
- Accessibility requirements.
- Offline architecture.
- Engineering acceptance criteria.
- Testing requirements.
- Production-readiness requirements.
- Final deliverables.

Preserve the original prompt without summarizing, shortening or removing requirements.

Treat this file as the canonical transformation specification.

If any part of the original prompt is unavailable in the current context, explicitly record the missing section rather than inventing it.

## 3. LIMITATIONS_REGISTER.md

Create a permanent register containing all 120 original limitations.

Assign stable identifiers:

- LIM-001 through LIM-120.
- CRIT-001 onward for additional critical limitations.
- GAP-001 onward for newly discovered gaps.
- COMP-001 onward for competitor-specific weaknesses.
- BUG-001 onward for newly discovered defects.

Never renumber or delete previously assigned identifiers.

For every limitation, maintain:

| Field | Required information |
|---|---|
| ID | Permanent limitation identifier |
| Category | Clinical, AI, security, accessibility, etc. |
| Original limitation | Complete problem description |
| Proposed solution | Required improvement |
| Priority | P0, P1, P2 or P3 |
| Dependencies | Other required tasks |
| Status | Current implementation status |
| Implementation | Actual work completed |
| Modified files | Relevant repository paths |
| Tests | Associated test identifiers |
| Evidence | Verified implementation evidence |
| Residual risk | Remaining risk |
| Blocker | External dependency, if applicable |
| Next action | Exact remaining action |
| Last updated | Timestamp |
| Responsible agent | AI agent or human contributor |
| Commit | Associated Git commit hash, if available |

Use individual entries for all 120 limitations. Do not merge multiple limitations into a single tracking entry.

## 4. PROGRESS_TRACKER.md

Create a live implementation progress dashboard.

Include:

```markdown
# Dose Rehearsal 2.0 Progress Tracker

Last updated:
Current agent:
Current branch:
Latest commit:

## Original 120 Limitations

- Total: 120
- Implemented and verified:
- Implemented but unverified:
- In progress:
- Not started:
- Blocked:
- Awaiting external validation:

## Current Task

- Limitation ID:
- Objective:
- Current status:
- Files being modified:
- Last completed action:
- Next immediate action:
- Tests remaining:

## Progress by Category

| Category | Total | Verified | Partial | Pending |
|----------|-------|----------|---------|---------|
| Clinical Safety | 20 | | | |
| AI and OCR | 18 | | | |
| Medication Identification | 10 | | | |
| Accessibility | 12 | | | |
| Patient Comprehension | 10 | | | |
| Offline and Mobile | 12 | | | |
| Security and Privacy | 12 | | | |
| Backend and Scalability | 10 | | | |
| UI and Performance | 8 | | | |
| Clinical and Commercial Readiness | 8 | | | |
| Total | 120 | | | |
```

Calculate progress from actual tracked statuses.

Maintain separate percentages for:

- Implementation completion.
- Verified engineering completion.
- External clinical validation.
- Production readiness.

Do not count an unverified implementation as verified.

Track additional critical limitations separately so the original 120-point baseline remains measurable.

## 5. Completion status system

Use the following consistent statuses across all tracking files:

- NOT_STARTED
- IN_PROGRESS
- PARTIALLY_IMPLEMENTED
- IMPLEMENTED_UNVERIFIED
- VERIFIED
- BLOCKED
- AWAITING_CLINICAL_VALIDATION
- AWAITING_PHYSICAL_DEVICE_TEST
- AWAITING_SECURITY_REVIEW
- AWAITING_REGULATORY_REVIEW
- NOT_APPLICABLE

A limitation may be marked VERIFIED only when:

1. Its implementation exists.
2. Relevant tests have been executed successfully.
3. Existing functionality has not been broken.
4. Implementation evidence is recorded.
5. Remaining external validation requirements are explicitly separated.

Never falsely mark human, clinical or regulatory validation as completed.

## 6. CURRENT_STATE.md

Maintain an accurate snapshot of the current project state.

Include:

- Current architecture.
- Current technology stack.
- Working features.
- Partially working features.
- Broken features.
- Current database schema version.
- API contract versions.
- Current ML model configuration.
- Provider configuration status.
- Environment requirements.
- Exact commands to run the project.
- Exact commands to run tests.
- Current branch and commit.
- Uncommitted changes.
- Relevant technical decisions.
- Known regressions.
- Active development task.
- Pending migrations.
- Current deployment status.

Never include API keys, passwords, private credentials or sensitive patient information.

Update this file whenever a significant implementation change occurs.

## 7. HANDOVER.md — Most Important File

This file must allow a completely new AI coding agent to continue implementation without access to any previous conversation.

Use the following format:

```markdown
# AI Agent Handover

## Session Information

Previous agent:
Date and time:
Repository:
Current branch:
Latest commit:

## Mission

Continue implementing Dose Rehearsal 2.0 according
to MASTER_PROMPT.md and LIMITATIONS_REGISTER.md.

## Completed During This Session

- Limitation IDs:
- Implementation details:
- Files modified:
- Tests executed:
- Actual test results:
- Evidence references:

## Current Incomplete Task

Limitation ID:
Objective:
Work already completed:
Work remaining:
Relevant files:
Current technical issue:
Last command executed:
Last command result:

## Exact Next Action

Describe the specific next code change or test
the incoming agent must perform.

## Pending Tasks

List remaining tasks in dependency and priority order.

## Known Errors and Blockers

Record unresolved errors, failed tests, unavailable
credentials, external approvals and other blockers.

## Uncommitted Changes

List relevant modified and untracked files.
Explain whether each change is complete or partial.

## Important Decisions

Record architectural choices and reasons that the
next agent must understand.

## Verification Required

List tests and checks that must be completed before
marking the active limitation as verified.

## Instructions for the Next Agent

Do not restart the project.
Do not redo verified implementations.
Read the repository tracking files.
Inspect Git status and recent commits.
Continue from the exact next action.
```

Keep HANDOVER.md continuously updated during implementation.

Do not wait until the session ends to generate the handover.

The AI usage limit may interrupt execution without warning.

## 8. NEXT_TASKS.md

Create an ordered implementation queue.

Prioritize:

1. P0 patient-safety risks.
2. Security and privacy vulnerabilities.
3. Architectural dependencies.
4. Core functionality.
5. Competitive differentiators.
6. Accessibility improvements.
7. AI optimization.
8. UI and performance improvements.
9. External validation preparation.

Each task must include:

- Task ID.
- Limitation IDs addressed.
- Priority.
- Dependencies.
- Expected files.
- Required tests.
- Acceptance criteria.
- Current status.

Execute tasks according to dependency order rather than blindly following numerical limitation order.

## 9. IMPLEMENTATION_LOG.md

Maintain an append-only chronological record of meaningful implementation activity.

For every completed or attempted task, record:

- Date and time.
- AI agent name.
- Limitation ID.
- Work performed.
- Files created or modified.
- Commands executed.
- Test results.
- Git commit, if available.
- Remaining work.
- Newly discovered risks.

Do not erase previous session history.

## 10. ARCHITECTURE_DECISIONS.md

Maintain Architecture Decision Records.

For each major decision, document:

- Decision ID.
- Context.
- Problem.
- Available alternatives.
- Selected solution.
- Reasons for selection.
- Trade-offs.
- Security implications.
- Clinical safety implications.
- Affected components.
- Date.
- Status.

This prevents future agents from unnecessarily reversing decisions or introducing incompatible architectural changes.

## 11. TEST_RESULTS.md

Record genuine test results.

Include:

- Test command.
- Execution timestamp.
- Environment.
- Associated limitation IDs.
- Passed tests.
- Failed tests.
- Skipped tests.
- Relevant error messages.
- Performance measurements.
- Test artifacts.
- Remaining verification requirements.

Never fabricate test results.

Distinguish previously verified results from tests executed after the latest implementation changes.

## 12. BLOCKERS.md

Maintain unresolved blockers.

Examples:

- Missing physical Android phone.
- Unavailable provider credentials.
- API quota exhausted.
- Independent pharmacist review pending.
- Clinical dataset unavailable.
- External security audit pending.
- Missing regulatory assessment.
- Unsupported environment.
- Failed dependency installation.

For each blocker, include:

- Blocker ID.
- Affected limitation IDs.
- Reason.
- Impact.
- Safe workaround, if available.
- Requirements for resolution.
- Current owner.

Continue independent tasks whenever a blocker does not prevent them.

## 13. Machine-readable progress.json

Maintain a valid JSON file so any AI coding agent or automated dashboard can read the project state programmatically.

Example:

```json
{
  "project": "Dose Rehearsal",
  "version": "2.0",
  "last_updated": null,
  "current_agent": null,
  "git_branch": null,
  "latest_commit": null,
  "original_limitations": 120,
  "verified": 0,
  "implemented_unverified": 0,
  "in_progress": 0,
  "partially_implemented": 0,
  "not_started": 120,
  "blocked": 0,
  "awaiting_external_validation": 0,
  "current_task": {
    "id": null,
    "status": "NOT_STARTED",
    "last_action": null,
    "next_action": null
  },
  "limitations": [],
  "additional_critical_risks": [],
  "blockers": [],
  "failed_tests": []
}
```

Populate the initial state based on the actual repository audit. The example values are not an assertion that no work has been completed.

Create a machine-readable entry for every original limitation.

Keep progress.json synchronized with the Markdown tracker.

Prefer generating summary counts from canonical task records rather than manually maintaining contradictory totals.

## 14. Cross-agent instruction files

Create or update AGENTS.md, CLAUDE.md and GEMINI.md in the repository root.

All three must direct incoming coding agents to the same canonical project memory.

Include the following mandatory instructions:

```markdown
# Dose Rehearsal — Persistent Agent Instructions

Before making any repository changes, read:

1. docs/transformation/HANDOVER.md
2. docs/transformation/PROGRESS_TRACKER.md
3. docs/transformation/CURRENT_STATE.md
4. docs/transformation/NEXT_TASKS.md
5. docs/transformation/MASTER_PROMPT.md
6. docs/transformation/LIMITATIONS_REGISTER.md
7. docs/transformation/progress.json

Inspect Git status, the active branch and recent commits.

Compare the tracked state with the actual repository.

Resume from the current incomplete task.

Do not restart implementation from the beginning.

Do not repeat completed and verified work unless
a regression or dependency requires it.

Preserve all existing working functionality.

Update the persistent tracking files after every
meaningful implementation checkpoint.

Never fabricate implementation or test evidence.

Maintain patient safety and privacy requirements.

Before ending a session, update HANDOVER.md with
the exact next action.
```

Avoid duplicating the full master prompt across these instruction files. They should reference the canonical specification.

## 15. Continuous checkpoint protocol

This requirement is mandatory.

Before starting a task:

1. Read the relevant limitation entry.
2. Record the current task.
3. Mark its status IN_PROGRESS.
4. Identify dependencies.
5. Record intended files and acceptance tests.

After every meaningful implementation step:

1. Update the limitation register.
2. Update progress.json.
3. Update the progress tracker.
4. Update CURRENT_STATE.md if relevant.
5. Update HANDOVER.md.
6. Record the next immediate action.

After completing a task:

1. Execute the relevant tests.
2. Record actual results.
3. Update completion status.
4. Document residual risks.
5. Create a logical Git checkpoint where authorized.
6. Select the next task according to priority and dependencies.
7. Update the handover.

Do not wait until all 120 limitations are completed before saving progress.

Persist progress incrementally so even an abrupt interruption causes minimal loss of context.

## 16. Git checkpoint and recovery policy

Maintain small, meaningful commits where repository permissions allow.

Suggested commit convention:

```text
feat(LIM-039): add verified medication pack images
fix(LIM-083): authenticate returned patient results
test(LIM-071): add physical device acceptance protocol
docs(handover): checkpoint current implementation state
```

Never commit:

- API keys.
- Passwords.
- Private signing keys.
- Real patient records.
- Unauthorized provider data.
- Sensitive local configuration.
- Unnecessary generated binaries.

Never force-push, delete existing work, overwrite another contributor's changes or perform destructive Git operations without authorization.

If a session ends with uncommitted work, document its exact state in HANDOVER.md.

## 17. Resume protocol for a new coding agent

Whenever a new agent takes over:

1. Read the persistent instruction files.
2. Inspect Git status and recent commits.
3. Read HANDOVER.md.
4. Read the current limitation entry.
5. Inspect partially modified files.
6. Verify the last completed checkpoint.
7. Resolve inconsistencies between documentation and actual code.
8. Continue the unfinished task.
9. Preserve previously verified implementations.
10. Update the tracker after every meaningful checkpoint.

Do not spend the new session rediscovering the complete project unless necessary.

Do not assume a task is finished simply because a file exists.

## 18. Tracker integrity verification

Create a lightweight validation script that checks:

- All original limitation IDs from LIM-001 to LIM-120 exist.
- No duplicate limitation IDs exist.
- All statuses are valid.
- Summary counts reconcile.
- JSON is valid.
- Completed entries contain verification evidence.
- Referenced files exist where applicable.
- Current task IDs exist.
- Additional critical risks have stable identifiers.
- Progress tracker and machine-readable state remain consistent.

Integrate this validation into the project's existing test workflow where practical.

## 19. Final directive

Immediately establish this persistent project memory system inside the existing Dose Rehearsal repository.

Save the complete original master prompt.

Initialize all 120 limitation records.

Audit the current implementation and populate truthful statuses.

Record the current development state.

Continue the transformation from the highest-priority unfinished task.

From now onward, every AI agent must update the persistent tracking and handover files throughout implementation.

The objective is seamless continuity between Codex, Claude Code, Gemini CLI and any future coding agent without losing implementation progress, repeating completed work or forgetting critical requirements.

Do not merely explain this system.

Create the actual files and begin using them immediately.