# Security Remediation — Gate 5

## Finding

1. **Unsafe dynamic evaluation (OWASP A03: Injection; CWE-95).**
   - **File:** `src/App.jsx:40` (before remediation).
   - **Issue:** `calculate` concatenated numeric values and an operator into a string passed to `eval()`. The visible controls currently supply fixed arithmetic operators, but evaluating a constructed string is unsafe if an unexpected operator reaches this function. The review does not establish a separate attacker-controlled input path or claim demonstrated exploitation.
   - **Fix:** Replaced string evaluation with explicit `+`, `-`, `*`, and `/` cases. Unsupported operators now throw `Error("Unsupported operator: …")` via the default case (`src/App.jsx:40-53`).
   - **Verification:** Confirmed the evaluator is absent from the changed function and invalid operators reach the explicit error path. `npm.cmd run lint` and `npm.cmd run build` both passed. No test script is defined in `package.json`, so no test script was run.

## Guardrails and status

1. **Branch:** `ghcp-capstone-hooks-valid` exists on `Durvesh03/Calculator_application`. Local worktree is on that branch, clean before edits, and was aligned with `origin/ghcp-capstone-hooks-valid` after fetching `origin/main` and the feature branch. Current main SHA: `4fd912ae8ed658af502660c6138505727b2931bd`; current feature SHA: `890f98f0c331db00963ea252881a04e6a312957f`.
2. **Changes:** Only `src/App.jsx` and this remediation artifact are intended to change. The build regenerated ignored `dist/` output (`.gitignore:11`); it is not tracked and has no Git diff.
3. **Dependencies:** `package.json` and lockfiles are unchanged; no dependencies were added or updated.
4. **Commit/push:** Not performed. Explicit approval is still required before committing or pushing; no changes were sent to `main`.
5. **Artifact tracking:** This artifact exists locally at the exact path above, but `Artifacts/` is ignored (`.gitignore:29`), so it is absent from ordinary Git status/diffs and remains unstaged. It would need to be force-added if later approved for a commit.
6. **Limitations:** Lint and production build passed. Invalid-operator behavior was reviewed in code but not separately exercised by a test; this repository defines no test script.
