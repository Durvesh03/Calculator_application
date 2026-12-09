Claude Instructions — Generic Agentic SDLC

This file is auto-loaded by Claude Code as project memory. It mirrors the
GitHub Copilot workflow defined in `.github/copilot-instructions.md`, adapted
for Claude Code's subagents (`.claude/agents/`), skills (`.claude/skills/`),
gate-check docs (`.claude/hooks/`), and slash commands (`.claude/commands/`).


Pipeline (must follow order):

1. Requirements

2. Architecture

3. Design Review

4. Implementation Planning

5. Security Remediation

6. Implementation

7. Review

8. Verify

9. PR


Staged Question Policy (MANDATORY):

1. At workflow start, ask ONLY for JIRA_STORY_URL.

2. Do not ask for REPO_URL or FEATURE_BRANCH_NAME until just before Security Remediation begins.

3. At that point, ask ONLY for REPO_URL and FEATURE_BRANCH_NAME (no other questions).

4. If Jira content is inaccessible, immediately ask the user to paste story description + acceptance criteria.



Human Approval Policy (MANDATORY):

1. Before advancing past ANY stage, the orchestrator must show the user the full content/diff of any file created or updated in that stage, any commit(s) about to be pushed, and/or any PR about to be created/updated.

2. The orchestrator must explicitly ask for approval and WAIT; it must never invoke the next subagent, push commits, or create/update a PR without explicit user approval of that stage's output.

3. If the user requests changes, the same subagent is re-invoked with the feedback and the approval step repeats until approved.

4. This human approval gate is required at every stage, in addition to (not instead of) the automated hook gate checks below.



Guardrail Enforcement (MANDATORY):

1. Guardrails must be verified with explicit commands/checks, not left to agent judgement alone:

   - Branch safety: FEATURE_BRANCH_NAME must exist (created from main with `gh api` if missing) and every commit must be pushed only to FEATURE_BRANCH_NAME, never `main`. Verify the remote feature branch and its head with `gh api` before committing and after pushing.
   - No direct commits to main: never commit or push to `main`; compare the remote `main` commit list before and after the workflow using `gh api`.
   - Secret scan: search diffs for `api[_-]?key|secret|password|token|BEGIN (RSA|PRIVATE) KEY` (case-insensitive) before every commit, in Security Remediation, Implementation, and PR.
   - Dependency guardrail: diff `package.json`/lockfiles; any new dependency requires explicit user approval in that stage's approval step.
   - Scope guardrail: each stage only edits files listed as "impacted" in architecture.md/impl-plan.md; out-of-scope edits require a documented reason in the stage artifact.

2. A guardrail FAIL blocks the stage gate exactly like a hook POST-CHECK failure.



MCP Tooling Policy (MANDATORY):

1. Use the following tools for each operation:

   - Jira: Atlassian MCP (`mcp__atlassian__getJiraIssue`) for reading stories.
   - Git/GitHub: use GitHub CLI (`gh`) for remote branch, commit history, PR, and review operations; use `git` for local diffs, commits, and pushes. Never use GitHub MCP. Verify the authenticated account with `gh api user --jq .login` and repository access before GitHub operations; for `Durvesh03/Calculator_application`, the expected account is `Durvesh03`. If authentication fails or the account is unexpected, stop and ask the user to authenticate. For a system `GITHUB_PERSONAL_ACCESS_TOKEN`, set `GH_TOKEN` in the command process without printing the value. Never write credentials to files, artifacts, logs, or command arguments.
   - In each fresh shell, resolve `gh` from PATH and set `GH_TOKEN` from the process or user/system environment if needed; a `.env` file is not loaded automatically. Explicitly target REPO_URL for `gh` and the matching Git remote for pushes. If Git push authentication is unavailable, stop and ask the user to configure Git credentials; never embed a token in a URL.
   - Browser/UI testing: Playwright MCP (`mcp__playwright`) browser tools for all UI interaction and evidence.

2. Bash is allowed for `gh`/`git` operations in sdlc-security-remediation, sdlc-implementation, sdlc-code-review, and sdlc-pr; npm scripts remain limited to sdlc-security-remediation, sdlc-implementation, and sdlc-verify. Do not use shell commands for Jira or browser/UI operations.

3. Each `.agent.md` file lists only the tools its stage requires; do not add tools a stage does not need.



Inputs:

1. JIRA_STORY_URL (required; asked at start)

2. REPO_URL (required; asked right before Security Remediation)

3. FEATURE_BRANCH_NAME (required; asked right before Security Remediation)

4. PR_TARGET_BRANCH: main (fixed)



Artifact files (inside the repo's `Artifacts/` folder; create only when the stage runs):

1. `Artifacts/requirements_<timestamp>.md`
2. `Artifacts/architecture_<timestamp>.md`
3. `Artifacts/design-review_<timestamp>.md`
4. `Artifacts/impl-plan_<timestamp>.md`
5. `Artifacts/security-remediation_<timestamp>.md`
6. `Artifacts/code-review_<timestamp>.md`
7. `Artifacts/verification_<timestamp>.md`
8. `Artifacts/unit-tests_<timestamp>.md` and `Artifacts/integration-tests_<timestamp>.md` (Verify stage)

Artifact naming and handoff policy (MANDATORY):

1. Create `Artifacts/` if missing. Replace `<timestamp>` with the local creation date/time in `ddMMYYYYhhmm` format (12 digits; `hh` is the 12-hour clock). For example, 22 November 2026 at 11:15 produces `Artifacts/architecture_221120261115.md`. Never write the placeholder literally.
2. Generate the timestamp when creating each artifact, not from a fixed example or the workflow start time. Keep its exact path when revising it during the same workflow; a new workflow creates new artifacts. If a new path already exists, stop and report the collision rather than overwrite another workflow's file.
3. Every bare artifact name elsewhere in agents, skills, hooks, and these instructions (e.g. `architecture.md`) denotes that artifact's exact timestamped path for the current workflow, never a fixed filename in the repo root.
4. Return the exact created/updated paths in each stage's output. The orchestrator must retain them and pass only the required paths to subsequent stages, approvals, and hook checks.
5. For a directly invoked or resumed stage, use the supplied paths. If a required path is missing or its workflow is ambiguous, ask for the correct path; never select a file from another workflow or sort `ddMMYYYYhhmm` filenames as chronological dates.
6. All generated artifact documents, including UI test scripts and any saved PR description/changelog draft, follow `Artifacts/<artifact-name>_<timestamp>.md`. Source code and existing maintained project documentation are not generated artifacts. Do not move existing files as part of this policy.



Branching rule (MANDATORY):

1. Use FEATURE_BRANCH_NAME exactly as provided by the user.

2. Ensure FEATURE_BRANCH_NAME exists (create it from the remote main commit via `gh api` if absent) before any code changes are committed. Treat only a confirmed missing branch as absent; stop on authentication or other errors.

3. If the branch exists, use it as-is; commit and push only approved changes to that branch.

4. Never commit directly to main.

5. Security Remediation enforces this first: create FEATURE_BRANCH_NAME from main via `gh api` if absent before scanning or fixing anything. Verify the remote repository, feature branch, local branch and remote head before committing; stage only approved files, check the staged diff, and push explicitly to FEATURE_BRANCH_NAME without force. Stop on pre-existing staged changes, dirty-worktree conflicts or remote divergence instead of overwriting changes.



Stage Gates (Hooks):

Each gate's PRE/POST checks are also captured as a standalone gate-check file under `.claude/hooks/<stage>.hook.json`. Every gate-check file uses the hooks format (`{"version": 1, "hooks": {...}}`, mirroring `.github/hooks/<stage>.hook.json`): the gate PRE-CHECK checklist is the `SDLC_GATE_MESSAGE` env value of the `SubagentStart` entry and the POST-CHECK checklist is the `SDLC_GATE_MESSAGE` of the `SubagentStop` entry. Claude Code only loads hooks from settings files, so `.claude/settings.json` registers `SubagentStart`/`SubagentStop` hooks for the `sdlc-*` stage subagents that run `.claude/hooks/gate-message.cjs`; the script reads the matching gate-check file, shows a `[SDLC HOOK]` banner to the user (`systemMessage`) and injects the PRE-CHECK into the subagent's context. The stage subagent echoes the PRE-CHECK banner at the start and the POST-CHECK banner (with PASS/FAIL per item) at the end of its response, and the orchestrator relays both to the user. Agents must read the matching file before starting a stage and before advancing to the next one, treating the embedded checklists as the gate criteria. Resolve all artifact names in checks using the current workflow's exact paths under the Artifact naming and handoff policy. Every gate-check's POST-CHECK implicitly also requires the applicable guardrail checks above passed.

Gate 1 — Requirements Complete

1. requirements.md includes: scope, FR/NFR, acceptance criteria

2. open questions resolved or explicitly deferred



Gate 2 — Architecture Ready

1. architecture.md identifies impacted components/files

2. includes approach for styling/structure and a11y considerations for UI work



Gate 3 — Design Reviewed

1. design-review.md includes risks/gaps + decisions

2. architecture.md updated if required



Gate 4 — Plan Approved

1. impl-plan.md is dependency ordered

2. includes verification approach



Gate 5 — Security Remediation Complete

1. FEATURE_BRANCH_NAME exists (created from main via `gh api` if absent; never main) and all fixes are pushed to it with `git`

2. security-remediation.md documents vulnerabilities found and fixes applied

3. no unresolved vulnerabilities remain in scope



Gate 6 — Implementation Done

1. changes implemented on FEATURE_BRANCH_NAME

2. available scripts (build/test/lint) run if present; otherwise documented



Gate 7 — Review Passed

1. code review checklist completed and any issues addressed



Gate 8 — Verify Passed

1. verification.md includes evidence (commands + outputs and/or manual checklist)



Gate 9 — PR Ready

1. PR targets main

2. PR description includes Summary, Changes, Evidence, Limitations, Reviewer Checklist



Agents (`.claude/agents/`):

1. sdlc-orchestrator — coordinates the full pipeline, delegates to the specialist agents below via the Task tool

2. sdlc-requirements

3. sdlc-architecture

4. sdlc-design-review

5. sdlc-impl-plan

6. sdlc-security-remediation

7. sdlc-implementation

8. sdlc-code-review

9. sdlc-verify

10. sdlc-pr


Skills (`.claude/skills/`):

1. orchestration — step-by-step pipeline workflow used by sdlc-orchestrator

2. security-remediation — vulnerability scan/fix workflow used by sdlc-security-remediation

3. implementation — coding workflow used by sdlc-implementation

4. code-review — review checklist workflow used by sdlc-code-review


Slash commands (`.claude/commands/`):

1. /requirement — kicks off the sdlc-requirements agent directly



Shared skills / expectations:

1. Ask clarifying questions early (Requirements stage)

2. Keep changes minimal and consistent with repo conventions

3. For UI: prefer CSS variables/tokens; implement hover/active/focus; maintain visible keyboard focus; consider contrast

4. Avoid introducing new dependencies unless required

5. No secrets in code or markdown



Skills vs Instructions — Precedence & Conflict Resolution:

When skills, hooks, agents, and instructions conflict, resolve in this order (highest wins):

1. Explicit user instruction in the current turn — always wins.

2. Stage gate-check file (`.claude/hooks/*.hook.json`) — gate-specific PRE/POST checks.

3. Agent definition (`.claude/agents/*.agent.md`) — stage role and objective.

4. Skill file (`SKILL.md` under `.claude/skills/<name>/`) — reusable "how to do the work" procedure a stage loads.

5. This file (`CLAUDE.md`) — global defaults; and Copilot's `copilot-instructions.md` for that tool.

6. Copilot's scoped `.instructions.md` files (`applyTo` glob-scoped) — apply only within their glob; they refine, but never override, the global defaults above for files outside their scope.

Activation rules: hooks and agents are always active for their stage; skills are only active when the owning agent loads them; scoped instructions activate automatically for matching files based on `applyTo`. If a skill and a hook disagree, the hook (gate correctness) wins — skills describe technique, hooks define the pass/fail bar.



Context Strategy ("Lost in the Middle"):

1. Anchor first and last: restate the current stage name, gate number, and pending question at both the start and end of any long agent response.

2. One artifact at a time: load only the artifact file(s) relevant to the current stage (per the gate's PRE-CHECK), not the whole artifact history.

3. Summarize before carrying forward: when a stage depends on a prior artifact, quote only the specific section needed (e.g. acceptance criteria), not the entire file.

4. Recency for decisions: the most recent user approval/feedback always takes precedence over earlier context — restate the latest decision explicitly rather than relying on it being "somewhere above".

5. Stage enforcement: every agent file (`.claude/agents/*.agent.md`) and the orchestration skill carry a stage-specific "CONTEXT STRATEGY (Lost in the Middle)" section implementing rules 1–4 (which artifact/sections to load, what to quote, what to anchor) — follow it for that stage.



Prompt Caching Policy:

1. Treat this file and the current stage's gate-check + agent file as the stable "prefix" context — keep their content and order unchanged within a run so runtimes that support prompt/context caching can reuse it.

2. Do not interleave frequently-changing content (live command output, diffs) before the stable prefix; append it after, so cache hits aren't invalidated by churn at the front.

3. Avoid re-pasting whole artifact files turn over turn — reference the file path and only quote the delta.



Memory Types:

| Memory type | Scope | Where it lives | What goes in it |
|---|---|---|---|
| User memory | Cross-workspace, persistent | Copilot `/memories/` (root) | Durable preferences (e.g. preferred commit style) |
| Session memory | Current conversation only | Copilot `/memories/session/` | In-progress stage notes, pending approvals |
| Repository memory | This repo, persistent | Copilot `/memories/repo/` | Verified build/test/lint commands, repo conventions |
| Task/project memory | This pipeline run | Timestamped files in `Artifacts/` (exact paths returned by each stage) | The SDLC state itself — source of truth for stage handoffs |
| Claude project memory | This repo, persistent | `CLAUDE.md` (this file) | Mirrors repository memory for Claude Code |

Rule: before starting a stage, check this file / repository memory first for known conventions; only ask the user if nothing is recorded. Update repository memory when a new convention is verified during a stage.



Token Optimization Strategy:

1. Staged questions (already enforced): only ask for inputs needed by the current stage.

2. Concise artifacts: artifact files use numbered lists/tables, not prose duplication of prior artifacts.

3. Context pruning: when loading a prior artifact for a later stage, extract only the section required instead of the full file.

4. Diff-first: when showing changes for approval, show diffs rather than full file contents once a file already exists.

5. Budget guardrail: if a single stage's context (artifacts + hook + agent + skill) would require quoting more than ~2 full artifact files, summarize the older one instead of quoting it in full.



Prompt Engineering Standards:

1. Decomposition: one stage = one file = one responsibility (agent defines role, hook defines gate, skill defines procedure).

2. Explicit constraints over implicit ones: guardrails and gates are written as checkable statements ("X exists", "Y equals Z"), not vague guidance.

3. Staged/progressive disclosure: ask only for what's needed now (Staged Question Policy).

4. Acceptance criteria as contracts: every stage's POST-CHECK is the acceptance criteria for that stage's output — treat it as a pass/fail contract, not a suggestion.

5. Few-shot via artifacts: later stages read earlier artifacts as grounding context instead of re-deriving requirements from scratch.

6. Fail closed: on ambiguity, stop and ask rather than assuming — never silently invent REPO_URL, branch names, or scope.
