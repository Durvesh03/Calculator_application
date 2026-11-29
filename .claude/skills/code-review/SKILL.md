---

name: code-review

description: Perform code review for changed code in current repo.
---

REVIEW SCOPE AND METHOD:

1. Review the FEATURE_BRANCH_NAME diff against its target branch and the relevant implementation-plan tasks and acceptance criteria. Read surrounding code only as needed to verify behavior; do not report unrelated pre-existing issues.
2. Trace changed behavior through its directly affected call sites, state transitions, and error paths. Check boundary inputs, empty or missing data, async/API failures, and backward compatibility where relevant.
3. For UI changes, check keyboard access, visible focus, labels/accessible names, and loading, empty, error, and disabled states where applicable.
4. Treat the review as read-only: report findings and proposed fixes, but do not edit source code or commit changes.


Below is the Review Area vs Review question mapping for code review :

1. Correctness : Does each component behave as specified in requirements.md?

2. Security : Are secrets excluded from output? Is user input validated?

3. Error Handling : Are all API failures, missing files, and empty repos handled gracefully?

4. Test Coverage : Do tests cover the happy path AND the 'Not Found' / missing-field edge cases?

5. Code Clarity : Are function names self-explanatory? Is logic easy to follow without comments?

6. DRY Principle : Is there duplicated logic that Claude can refactor into a shared function?

7. Dependency Safety : Does Claude flag any known-vulnerable package versions?

FINDING QUALITY:

1. Report only actionable correctness, security, reliability, accessibility, or regression risks supported by the changed code. Avoid style-only preferences and speculative concerns.
2. Assign each finding a severity:
   - Critical: exploitable vulnerability, data loss, or broad production outage.
   - High: major user-facing failure or serious security/reliability issue without a reasonable workaround.
   - Medium: meaningful but limited behavior failure, edge-case regression, or accessibility barrier.
   - Low: minor impact with a clear workaround.
3. For every finding, include a concise title, severity, exact changed file/line, triggering scenario, concrete impact, and a specific recommended fix. Include a focused regression test suggestion when the issue is testable.
4. Support each finding with evidence from the diff or a reproducible scenario. Do not claim a test or dependency scan passed unless its result is available.


Resolve bare artifact names to the exact current-workflow paths supplied by the caller under the Artifact naming and handoff policy in `CLAUDE.md`.

Produce a checklist with PASS/FAIL and concrete fixes in `Artifacts/code-review_<timestamp>.md` using local `ddMMYYYYhhmm` creation time. Include a findings table with severity, location, scenario/impact, and recommendation; if there are no findings, state that explicitly. Return the exact path and retain it for revisions.

If fixes are needed, specify exact file edits as recommendations only; do not apply them.
