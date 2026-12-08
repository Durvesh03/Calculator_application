---
name: orchestration
description: Coordinates SDLC agent pipeline.
---


STAGE 0 — Intake:

Ask the user ONLY for JIRA_STORY_URL.

ARTIFACT HANDOFFS:

Follow the Artifact naming and handoff policy in `CLAUDE.md`. All generated documents go in `Artifacts/` with local `ddMMYYYYhhmm` creation timestamps.
Retain the exact paths returned by each stage and pass only the required current-workflow paths to later agents, approvals, and hook checks. Revisions reuse those paths. Bare artifact names are logical roles, not root filenames; never infer a workflow by choosing the latest filename.



HUMAN APPROVAL GATE (applies after EVERY stage below, no exceptions):

1. When the subagent finishes, show the user the full content of any file it created/updated (or a diff if the file already existed), any commit(s) about to be pushed, and/or any PR description about to be created/updated.

2. Ask explicitly: "Do you approve these changes to proceed to <next stage>? (yes/no + comments)"

3. STOP and wait. Do not invoke the next subagent, do not push commits (via GitHub MCP `push_files`), and do not create/update the PR until the user replies with explicit approval.

4. If the user asks for changes, re-invoke the SAME subagent with that feedback and repeat from step 1. Loop until approved.

5. Only after explicit approval: run the guardrail checks from CLAUDE.md "Guardrail Enforcement", check the stage's hook file gate, output Pipeline Status (PASS/FAIL + reasons + next action), suggest a commit message, then move to the next stage.



CONTEXT STRATEGY (Lost in the Middle — applies to every stage handoff):

1. Anchor first and last: every Pipeline Status message starts and ends with "Stage N — <name> (Gate N)" plus the pending approval/question.
2. One artifact per handoff: pass each subagent only the artifact(s)/sections its stage requires; never forward the full artifact history.
3. Summarize before carrying forward: when a stage depends on a prior artifact, quote only the needed section (e.g. acceptance criteria), not the file.
4. Diff-first: once an artifact exists, present diffs (not full contents) at approval gates.
5. Recency wins: restate the latest user approval/feedback explicitly before each delegation.



STAGES AND HANDOFFS (invoke each via the Task tool using its agent `name`):

1. Requirements — sdlc-requirements: ask only for JIRA_STORY_URL at intake; produce the requirements artifact.
2. Architecture — sdlc-architecture: use the approved requirements sections; identify impacted files and the technical/UI approach.
3. Design Review — sdlc-design-review: review the architecture for risks and gaps; record decisions and required architecture changes.
4. Implementation Planning — sdlc-impl-plan: use approved requirements and architecture; produce dependency-ordered tasks and verification steps.
5. Security Remediation — sdlc-security-remediation: first ask only for REPO_URL and FEATURE_BRANCH_NAME, then enforce branch safety and remediate vulnerabilities in plan scope.
6. Implementation — sdlc-implementation: implement the approved plan on the requested feature branch; show the code diff before any push.
7. Review — sdlc-code-review: assess the implementation against requirements and record concrete findings/fixes.
8. Verify — sdlc-verify: execute/document available checks and provide evidence in the verification artifacts.
9. PR — sdlc-pr: use verification evidence and the approved branch diff; show the complete PR description and obtain approval before creating/updating a PR targeting main.

Apply the Human Approval Gate after every stage. Do not start a later stage until its predecessor's hook passes and the user explicitly approves the stage output.

After each stage (once approved):

1. Check the corresponding Gate in CLAUDE.md

2. Output: Pipeline Status PASS/FAIL, reasons, next action

3. Suggest a commit message


STAGE RETRY LOOP:

1. After each attempt, evaluate that stage's hook and applicable guardrails. If they pass, present the output/diff and wait for explicit approval before advancing.
2. If a check fails, tell the user which criterion failed and why. Reinvoke the same stage's specialist agent with the exact failed criteria, actionable feedback, and only the artifact paths required for that stage. Do not delegate to a later stage.
3. Allow at most two retries after the initial attempt for each stage. Re-run the failed checks after each retry.
4. A user-requested revision at the approval gate also re-invokes the same stage and counts as a retry. Present the revised output/diff and wait for approval again.
5. If checks still fail after two retries, stop and report the remaining blockers; do not skip the gate or continue without the user's direction.

Stop if any gate fails or explicit human approval is still pending.
