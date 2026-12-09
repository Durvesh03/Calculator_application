# Security Remediation — SCRUM-6 (Gate 5)

## Scope and branch

- Repository: `Durvesh03/Calculator_application`
- Feature branch: `feature-ghcp-copilot-review`
- Source scope reviewed: `src/App.jsx`, `src/App.css`, `src/index.css`
- Findings are limited to the impacted-file scope in `Artifacts/impl-plan_091220261142.md`.

## Finding and remediation

1. **High — Dynamic evaluation of arithmetic input (OWASP A03:2021 Injection; CWE-95).**
   - **Affected file:** `src/App.jsx`
   - **Evidence:** Pre-fix `src/App.jsx:42`: `return eval(\`${first}${operator}${second}\`);`.
   - **Risk:** Building and evaluating an expression string is unnecessary dynamic code execution. It makes arithmetic depend on expression evaluation rather than an explicit allowlist of calculator operations.
   - **Fix applied:** Replaced expression construction and `eval()` with a `switch` handling only `+`, `-`, `*`, and `/`. Unknown operators return `NaN`; no expression is parsed or executed.
   - **Verification:** Source scan confirms no `eval`, `Function`, `innerHTML`, or `dangerouslySetInnerHTML` use in the impacted source files. `npm.cmd run lint` and `npm.cmd run build` both passed.

## Scope scan and guardrails

- `src/App.css` and `src/index.css`: no executable content or security-sensitive sinks identified.
- React renders the calculator display as text; no raw HTML rendering sink exists in the impacted component.
- No credential material was found in the changes.
- No dependency or lockfile changes were made.
- No other in-scope security finding was identified.
- Sensitive-value scan over the changed source/artifact returned no matches.
- Dependency diff (`package.json`, `package-lock.json`) is empty.
- Feature branch verification: local `HEAD` and remote `feature-ghcp-copilot-review` both resolve to `2f6cb5b812ec0809da852c331249a224aebfb03e`; remote `main` remains at the same commit.

## Verification status

- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed.
- Test script: unavailable; `package.json` defines no test script.
- The user explicitly approved the security-remediation changes and requested commit/push finalization on the feature branch. Commit and remote push status are verified in Git and GitHub.
