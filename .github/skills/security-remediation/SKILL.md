---

name: security-remediation

description: Identify and remediate security vulnerabilities before implementation

---

Inputs provided:

Resolve bare artifact names to the exact current-workflow paths supplied by the caller under the Artifact naming and handoff policy in `.github/copilot-instructions.md`. Write findings to `Artifacts/security-remediation_<timestamp>.md` with local `ddMMYYYYhhmm` creation time; return its exact path and retain it for revisions.

1. REPO_URL

2. FEATURE_BRANCH_NAME

Do NOT ask any additional questions.

1. Ensure the correct branch exists before any changes (GitHub MCP only; never git/gh via shell):

  a. Verify FEATURE_BRANCH_NAME exists on REPO_URL via GitHub MCP list_commits (sha = FEATURE_BRANCH_NAME).

  b. If it does not exist, create it from main via GitHub MCP create_branch.

  c. Never target main with any commit/push.

2. Scan the files impacted by impl-plan.md scope for common vulnerability patterns (OWASP Top 10 / CWE), including:

  a. Injection: eval(), Function(), exec, string-built SQL/shell commands

  b. XSS: dangerouslySetInnerHTML, innerHTML with untrusted data

  c. Hardcoded secrets/credentials

  d. Insecure dependencies or unsafe deserialization

3. Fix each identified vulnerability with the least invasive secure alternative, preserving existing behavior.

4. Document findings in security-remediation.md:

  - Vulnerability description (with OWASP/CWE reference)
  - File(s) affected
  - Fix applied
  - Verification (how it was confirmed fixed)

5. Run any available lint/test scripts to confirm no regressions (shell usage restricted to npm scripts only).

6. After explicit user approval, commit the fixes via GitHub MCP push_files targeting FEATURE_BRANCH_NAME (never main); confirm via GitHub MCP list_commits.
