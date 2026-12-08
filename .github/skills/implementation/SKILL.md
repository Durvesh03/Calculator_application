---

name: implementation

description: Implement code changes per impl-plan.md

---


Inputs provided:

Resolve bare artifact names to the exact current-workflow paths supplied by the caller under the Artifact naming and handoff policy in `.github/copilot-instructions.md`. Any generated artifact uses `Artifacts/<artifact-name>_<timestamp>.md` with local `ddMMYYYYhhmm` creation time; return its exact path and retain it for revisions.

1. REPO_URL

2. FEATURE_BRANCH_NAME


Do NOT ask any additional questions.

1. Ensure the branch exists before changes (GitHub MCP only; never git/gh via shell):

  a. Verify FEATURE_BRANCH_NAME exists on REPO_URL via GitHub MCP list_commits (sha = FEATURE_BRANCH_NAME).

  b. If it does not exist, create it from main via GitHub MCP create_branch.

  c. Never target main with any commit/push.

2. Inspect package.json to infer install/start/build/test/lint commands.

3. Implement impl-plan.md tasks in order using React + JS + CSS conventions.

  a. Prefer CSS variables for colors

  b. Implement hover/active/focus/disabled

  c. Keep visible keyboard focus

4. Run any available scripts (build/test/lint); shell usage is restricted to npm scripts only. If none exist, document limitations.

5. After explicit user approval, commit the changes via GitHub MCP push_files targeting FEATURE_BRANCH_NAME (never main); confirm via GitHub MCP list_commits.

6. Capture evidence for verification.md (commands + results).

