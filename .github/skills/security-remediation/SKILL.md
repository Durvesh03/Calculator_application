---

name: security-remediation

description: Identify and remediate security vulnerabilities before implementation

---

Inputs provided:

Resolve bare artifact names to the exact current-workflow paths supplied by the caller under the Artifact naming and handoff policy in `.github/copilot-instructions.md`. Write findings to `Artifacts/security-remediation_<timestamp>.md` with local `ddMMYYYYhhmm` creation time; return its exact path and retain it for revisions.

1. REPO_URL

2. FEATURE_BRANCH_NAME

Do NOT ask any additional questions.

1. Ensure the correct branch exists before any changes using GitHub CLI:

  a. Verify FEATURE_BRANCH_NAME and its remote head on REPO_URL with `gh api`.

  b. If confirmed absent, create it from the remote main commit with `gh api`; stop on authentication or other errors.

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

5. Run any available lint/test scripts to confirm no regressions (shell usage restricted to GitHub operations and npm scripts).

6. After explicit user approval, commit and push only approved fixes to FEATURE_BRANCH_NAME with `git` (never main); confirm the remote head with `gh api`.
