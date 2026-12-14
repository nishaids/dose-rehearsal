# Dose Rehearsal — Persistent Agent Instructions

Before making any repository changes, read:

1. docs/transformation/HANDOVER.md
2. docs/transformation/PROGRESS_TRACKER.md
3. docs/transformation/CURRENT_STATE.md
4. docs/transformation/NEXT_TASKS.md
5. docs/transformation/MASTER_PROMPT.md
6. docs/transformation/LIMITATIONS_REGISTER.md
7. docs/transformation/progress.json
8. docs/transformation/MASTER_BUILD_DIRECTIVE_V3.md (current supplement)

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

Read docs/transformation/TRACKING_DIRECTIVE.md for checkpoint rules.
Edit canonical progress.json records, append real results to TEST_RESULTS.md
and IMPLEMENTATION_LOG.md, then run python -m scripts.tracking --sync and
python -m scripts.tracking --check. Compare git log with the recorded parent
checkpoint. Never add local credentials, test databases or private media.
Keep the running workstation on loopback port 8766. Use disposable test data.
