# Security Remediation — SCRUM-6: Calculator Color Coding (Gate 5)

**Stage:** Stage 5 — Security Remediation (Gate 5)
**Inputs (referenced, not restated in full):**
- `Artifacts/requirements_291120260622.md` — Out-of-Scope #1 (calculate()/eval() logic excluded), NFR-3 (CSS-only, optional className additions)
- `Artifacts/architecture_291120260633.md` §2 (impacted files), §8 (Security Considerations)
- `Artifacts/design-review_291120260638.md` Decision/Checklist item 6 ("no new dependencies, no dynamic string interpolation, no new injection/secrets surface")
- `Artifacts/impl-plan_291120260652.md` §4 Scope Guardrail (in-scope files: `src/index.css`, `src/App.css`, `src/App.jsx`; eval() explicitly excluded)

REPO_URL: https://github.com/Durvesh03/Calculator_application
FEATURE_BRANCH_NAME: calude_capstone_sdlc

## 1. Branch Enforcement Result

Commands run and output:

```
$ git branch --show-current
main

$ git checkout -b calude_capstone_sdlc
Switched to a new branch 'calude_capstone_sdlc'

$ git branch --show-current
calude_capstone_sdlc
```

**Result: PASS.** Starting branch was `main`, which does not equal `FEATURE_BRANCH_NAME`. Per CLAUDE.md Branching rule §5 and the security-remediation skill §1, the branch did not exist locally or on origin, so it was created (not switched) from `main` via `git checkout -b`. Post-switch verification confirms current branch is exactly `calude_capstone_sdlc`. No commits have been made to `main`, and no commits have been made at all yet in this stage.

## 2. Secret Scan Results

Pattern used (case-insensitive): `api[_-]?key|secret|password|token|BEGIN (RSA|PRIVATE) KEY`, run repo-wide (excluding `node_modules`).

| File:Line | Match | Verdict |
|---|---|---|
| `.env.example:4` — `JIRA_API_TOKEN=` | `api[_-]?key` / `token` pattern | **False positive.** Template file with empty value (no secret material after `=`). Standard convention for documenting required env vars without committing real secrets. |
| `.env.example:7` — `GITHUB_PERSONAL_ACCESS_TOKEN=` | `token` pattern | **False positive.** Same as above — empty placeholder, not a real credential. |
| `CLAUDE.md:60`, `CLAUDE.md:240`, `.github/copilot-instructions.md:55,195` | `secret`/`password`/`token` appear only as guardrail *policy text* (e.g. "Secret scan: search diffs for ... password|token ...", "No secrets in code or markdown") | **False positive.** These are instructions about scanning for secrets, not secrets themselves. |
| `.claude/`, `.github/` agent/skill/hook files (`security-remediation.agent.md`, `SKILL.md`, `*.hook.json`) | `secret`/`token`/`password` appear only in checklist/procedural text (e.g. "No secret values committed", "Hardcoded secrets/credentials") | **False positive.** Procedural references, not actual secret values. |
| `Artifacts/*.md` | `token` appears extensively, but exclusively referring to **CSS design tokens** (`--calc-operator-bg`, `--text`, `--bg`, etc.) — a UI/design term, unrelated to auth/secret tokens | **False positive.** Confirmed by context: every match is `CSS custom properties (tokens)` or `color token`, not credential tokens. |

**No real secrets, API keys, passwords, or private key material were found anywhere in the repository.** All matches are either empty placeholder env-var names in `.env.example` (expected, not committed secret values) or unrelated uses of the word "token" (CSS design tokens / policy prose).

## 3. Dependency Guardrail Result

```
$ git diff HEAD -- package.json package-lock.json
(no output — no changes)

$ git log -1 --format="%H" -- package.json package-lock.json
ea42d633ce0babc3030a003bd198bb605e6b58d5   (unchanged at current HEAD)
```

**Result: PASS.** `package.json` and `package-lock.json` are unchanged relative to `HEAD`. No new dependency has been introduced. This satisfies NFR-5 and impl-plan.md §4.4. Per CLAUDE.md Guardrail Enforcement, a new dependency would require explicit user approval — not applicable here since none was added.

## 4. In-Scope Vulnerability Scan (3 files: `src/App.jsx`, `src/App.css`, `src/index.css`)

Scope confirmed from impl-plan.md §4.1: these are the only files this story's Implementation stage will touch.

### 4.1 `src/App.jsx` (baseline, pre-Implementation-stage content)

- `src/App.jsx:42` — `return eval(\`${first}${operator}${second}\`);` inside `calculate()`. **Real CWE-95 (Eval Injection) instance** — see §5 below for disposition (deferred, documented).
- `src/App.jsx:79-115` (JSX render) — reviewed for XSS risk (CWE-79) relevant to this story's planned `className="operator"` addition (impl-plan.md T-2, targeting lines 87/88/93/98):
  - `{display}` (line 80) is the only dynamically rendered value. React escapes text-node interpolation by default (no `dangerouslySetInnerHTML`, no `innerHTML` usage found anywhere in `src`). `display` is always set via `setDisplay()` from `String(result)` (numeric) or hardcoded digit/operator strings from the button handlers — no path takes raw user-controlled HTML/markup into `display`.
  - No `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, or `new Function()` usage found in `App.jsx` (confirmed via targeted grep: zero matches besides the `eval()` noted above).
  - This story's planned change is a **static string literal** `className="operator"` added to 4 existing `<button>` JSX elements — no new dynamic/user-controlled data path, no new attribute sink, no new event handler. **Verdict: introduces no new vulnerability.**

### 4.2 `src/App.css` (baseline)

- No `url()`, `@import`, or `javascript:`-scheme values present (confirmed via grep — zero matches). These would be the primary CSS-based injection/data-exfiltration vectors (CWE-829-adjacent) worth checking even in a "CSS-only" change.
- Current content is entirely static hex-color/layout rules; planned changes (impl-plan.md T-3–T-8) add static `var(--calc-*)` references and static selectors (`.buttons button.clear`, `.operator`, `.equals`) plus `:hover`/`:active`/`:focus-visible` pseudo-class rules — all static, no dynamic/user-controlled CSS value injection possible via this file. **Verdict: no vulnerability, planned changes do not introduce one.**

### 4.3 `src/index.css` (baseline)

- No `url()`, `@import`, or `javascript:` values present (confirmed via grep — zero matches).
- Existing `:root` token block (lines 1-31) and dark-mode override (lines 33-51) are static CSS custom properties with hardcoded hex/rgba values — no dynamic interpolation, no remote resource loading. Planned change (impl-plan.md T-1) adds more static `--calc-*` custom properties of the same kind, outside the dark-mode media block. **Verdict: no vulnerability, planned changes do not introduce one.**

### 4.4 Conclusion for §4

**No real in-scope vulnerability was found that is introduced or touched by this story's actual planned changes.** This is the expected outcome for a CSS-token + static-className-only story, independently verified rather than taken on the prior architecture.md §8 claim alone (per task instruction). **No code fix is required or has been applied for this sub-section.**

## 5. CWE-95 (`eval()`) — Identified, Out-of-Scope, Deferred (Documented Decision)

**Evidence:** `src/App.jsx:40-43`:
```
const calculate = (first, second, operator) => {
    // Vulnerable: builds an expression string and evaluates it (CWE-95 code injection).
    return eval(`${first}${operator}${second}`);
};
```

**Independent verification:** This is confirmed to be a genuine CWE-95 (Improper Neutralization of Directives in Dynamically Evaluated Code / "Eval Injection") instance, not a false positive:
- `eval()` is called directly on a template-literal-built string.
- `operator` originates from `inputOperator(nextOperator)` (called with hardcoded `"+"`, `"-"`, `"*"`, `"/"` literals from the JSX button `onClick` handlers at lines 87, 88, 93, 98) — in the *current* UI these values are developer-controlled constants, not raw external/user input, which limits present exploitability. However, `calculate()` itself has no input validation/whitelisting at the function boundary — if `operator` or the numeric values were ever sourced from an untrusted input path (e.g., URL param, pasted clipboard value, future paste-to-calculate feature), this would become directly exploitable. The pattern itself (`eval()` on interpolated input) is the CWE-95 risk regardless of current call-site constraints, and is explicitly flagged as such by the pre-existing inline code comment.

**Decision: Intentionally deferred / excluded from remediation in this story.**
- Per `Artifacts/requirements_291120260622.md` Out-of-Scope #1 and `Artifacts/impl-plan_291120260652.md` §4.3, this story (SCRUM-6, color-coding only) explicitly excludes any change to `calculate()`/`eval()` logic.
- The only planned touch to `src/App.jsx` in this story is the static `className="operator"` addition (impl-plan.md T-2, lines 87/88/93/98) — this has zero interaction with `calculate()` or `eval()` (different function, no shared state, no data-flow overlap).
- Fixing CWE-95 here would violate the Scope Guardrail (impl-plan.md §4.1/§4.2: only `src/index.css`, `src/App.css`, `src/App.jsx`-className are in scope) and would mix an unrelated logic change into a CSS-only story, increasing regression risk for a change the user did not request in this ticket.
- **This is a documented decision, not an oversight.** Per CLAUDE.md Guardrail Enforcement §1 ("scope guardrail... out-of-scope edits require a documented reason in the stage artifact"), the reason is: *static className addition only, zero interaction with calculate()/eval(), remediation would be an undocumented scope expansion into logic changes not covered by this story's requirements or impl-plan.*
- **Recommendation / follow-up owner note:** Recommend opening a separate story/ticket (e.g., "SCRUM-X: Replace eval() in calculate() with a safe arithmetic evaluator") scoped specifically to remediate CWE-95 in `src/App.jsx`'s `calculate()` function, with its own requirements/architecture/design-review/impl-plan cycle, before any future change expands `calculate()`'s input surface (e.g., keyboard paste, URL-driven state, scripting API). Owner: product/engineering backlog — not actioned in this workflow run.

## 6. Fixes Applied

**None required for this story's in-scope changes.** The scan (§4) found no real vulnerability introduced or touched by the planned `src/index.css` / `src/App.css` / `src/App.jsx`-className changes. The one real vulnerability found in a touched file (`src/App.jsx`'s `eval()`, CWE-95) is pre-existing, unrelated to this story's actual edit (static className only), and is explicitly out of scope per the approved requirements/impl-plan artifacts (§5 above documents the deferral decision). No code diff is included in this artifact because no fix was applied. No commit or push has been made in this stage.

## 7. Overall Gate 5 Status Recommendation

| Gate 5 check (CLAUDE.md) | Status |
|---|---|
| FEATURE_BRANCH_NAME checked out (created, never main) | **PASS** — `calude_capstone_sdlc` created from `main` and confirmed current |
| security-remediation.md documents vulnerabilities found and fixes applied | **PASS** — this document |
| No unresolved vulnerabilities remain *in scope* | **PASS** — the only real vulnerability found (`eval()`/CWE-95) is explicitly out of this story's scope per user-approved requirements.md/impl-plan.md, and is documented as a deliberate, owned deferral with a follow-up recommendation, not an unresolved in-scope issue |
| Secret scan | **PASS** — no real secrets found, all matches are false positives (empty `.env.example` placeholders, CSS "design token" terminology, or policy prose) |
| Dependency guardrail | **PASS** — `package.json`/`package-lock.json` unchanged |

**Recommendation: Gate 5 PASSED. Proceed to Stage 6 (Implementation) pending user approval of this artifact.**

---
**Stage 5 — Security Remediation (Gate 5).** Branch state: `calude_capstone_sdlc` (created from `main`, confirmed current branch, zero commits made). No code changes were made in this stage (no in-scope vulnerability required a fix). Pending: user approval of this artifact (`Artifacts/security-remediation_291120261105.md`) before proceeding to Stage 6 (Implementation).
