---

name: implementation

description: Implement code changes per impl-plan.md

---


Inputs provided:

Resolve bare artifact names to the exact current-workflow paths supplied by the caller under the Artifact naming and handoff policy in `.github/copilot-instructions.md`. Any generated artifact uses `Artifacts/<artifact-name>_<timestamp>.md` with local `ddMMYYYYhhmm` creation time; return its exact path and retain it for revisions.

1. REPO_URL

2. FEATURE_BRANCH_NAME


Do NOT ask any additional questions.

1. Ensure the branch exists before changes using GitHub CLI:

  a. Verify FEATURE_BRANCH_NAME and its remote head on REPO_URL with `gh api`.

  b. If confirmed absent, create it from the remote main commit with `gh api`; stop on authentication or other errors.

  c. Never target main with any commit/push.

2. Inspect package.json to infer install/start/build/test/lint commands.

3. Implement impl-plan.md tasks in order using React + JS + CSS conventions.

  a. Prefer CSS variables for colors

  b. Implement hover/active/focus/disabled

  c. Keep visible keyboard focus

4. Run any available scripts (build/test/lint); shell usage is restricted to GitHub operations and npm scripts. If none exist, document limitations.

5. After explicit user approval, commit and push only approved changes to FEATURE_BRANCH_NAME with `git` (never main); confirm the remote head with `gh api`.

6. Capture evidence for verification.md (commands + results).

