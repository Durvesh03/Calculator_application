# PR Description Draft — SCRUM-6: Calculator Color Coding

**Stage:** Stage 9 — PR (Gate 9)
**Status:** DRAFT ONLY — not pushed, no PR created. Pending explicit human approval per CLAUDE.md Human Approval Policy before any `git push` or PR creation.

**Jira:** [SCRUM-6](https://durveshtambe3.atlassian.net/jira/browse/SCRUM-6)
**Repo:** https://github.com/Durvesh03/Calculator_application
**Branch:** `calude_capstone_sdlc` → `main` (6 commits ahead of `origin/main`, not pushed)

**Traceability — all artifacts generated across this workflow:**
1. `Artifacts/requirements_291120260622.md`
2. `Artifacts/architecture_291120260633.md`
3. `Artifacts/design-review_291120260638.md`
4. `Artifacts/impl-plan_291120260652.md`
5. `Artifacts/security-remediation_291120261105.md`
6. `Artifacts/code-review_291120261945.md`
7. `Artifacts/verification_291120261930.md`
8. `Artifacts/unit-tests_291120261930.md`
9. `Artifacts/integration-tests_291120261930.md`
10. `Artifacts/pr-description_291120262000.md` (this file)

---

## PR Title

`feat(calculator): add category-based button color coding (SCRUM-6)`

## PR Body

### 1. Summary

This PR implements SCRUM-6: a CSS-token-driven color-coding enhancement for the calculator's button grid, giving digit, operator, clear, and equals buttons distinct orange/purple-accented backgrounds plus per-category hover/active states and a visible keyboard focus ring, scoped to the existing fixed dark theme. The calculator feature change itself is styling-only — no calculation logic was modified, and it introduces zero new dependencies. A persistent TypeScript test suite (`test_scripts/`) was additionally added at explicit user request, which does introduce 5 new devDependencies (test tooling only, not shipped to production) — see Changes/Limitations below.

### 2. Changes Made

- `src/index.css` — added a new block of `--calc-*` CSS custom properties (base/hover/active colors for digit, operator, clear, and equals categories, plus display tokens) placed after the existing dark-mode media block, so the new tokens apply to the single fixed dark theme without adding a light-mode variant. (commit `2bbb674`)
- `src/App.jsx` — added a static `className="operator"` attribute to the 4 existing operator `<button>` elements (lines 87/88/93/98 pre-change). **This is the only change to this file: a static JSX className addition, with no new logic, state, handler, or data flow — `calculate()`/`eval()` and all other functions are byte-for-byte unchanged.** (commit `c884bad`)
- `src/App.css` — rescoped button rules to `.buttons button`, replaced hardcoded hex colors with the new `var(--calc-*)` tokens, removed the old blanket `button:hover{opacity:.8}` rule, and added distinct background/text rules for `.clear`, `.operator`, and `.equals` categories (commit `444edcc`); added matching `:hover`/`:active` rules per category plus a shared `:focus-visible` outline rule for keyboard navigation (commit `5193f24`); added a non-color `box-shadow` inset-ring cue on the clear button's `:hover` state so the hover affordance does not rely on color alone (commit `cc285a3`).
- `test_scripts/` (new) — added a persistent, repo-committed TypeScript test suite (`calculator.colors.test.tsx`, `calculator.functional.test.tsx`) using Vitest + React Testing Library + jsdom, covering the category className-to-color mapping and digit/decimal/operator/clear/equals functional regression. Added devDependencies (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `typescript`), a `"test": "vitest run"` script, a `vite.config.js` test block, and a new `tsconfig.json`. This addition was requested directly by the user outside the original impl-plan.md scope. **11 of 13 tests pass**; 2 known, explicitly-documented failures remain (see Limitations below) by deliberate user decision, not fixed in this PR. (commit `0cd1b55`)

### 3. Test Evidence

- **Build:** `npm run build` succeeds (17 modules transformed, no errors). Only diagnostic is the pre-existing, out-of-scope `eval()` warning at `src/App.jsx:34` (CWE-95, unrelated to this change).
- **Lint:** `npm run lint` (oxlint) — 0 errors; same single pre-existing `eval()` warning. No warnings on any line actually touched by this story.
- **Contrast (NFR-1/AC-5):** All **13** real, browser-rendered background/text pairs (4 categories × base/hover/active + 1 display pair) were measured live via Playwright `getComputedStyle()` against the running dev server, then run through an executed Node script implementing the WCAG 2.1 contrast formula (not a hand calculation). **All 13 pairs pass AA ≥4.5:1**, including the tightest margins: clear-hover 4.84:1, equals-active 4.90:1, operator-hover 5.02:1. Full measured RGB values and ratio table: `Artifacts/verification_291120261930.md` §3.
- **Non-color hover cue (T-10):** Clear button's live `:hover` state renders both the background-color shift and a `box-shadow` inset ring (`rgba(255,255,255,0.25) 0 0 0 2px inset`) — confirmed by `getComputedStyle()`, not just CSS source inspection. See `Artifacts/verification_291120261930.md` §4.
- **Keyboard focus (AC-4):** Tab-to-first-button renders a visible white `:focus-visible` outline (`outline: rgb(255,255,255) solid 2.4px`). See `Artifacts/verification_291120261930.md` §5.
- **Functional regression (FR-8/AC-6):** Full live click-through via Playwright against the running app — multi-digit entry, decimal entry, all 4 operators (+, −, ×, ÷), clear, and equals — all produced mathematically correct display values (e.g. 78.5 + 15 = 93.5, 6 × 7 = 42, 42 − 20 = 22, 22 ÷ 2 = 11) with **0 console errors, 0 console warnings**. See `Artifacts/verification_291120261930.md` §6 and `Artifacts/integration-tests_291120261930.md`.
- Supporting detail/structure (test case IDs, steps, expected vs. actual): `Artifacts/unit-tests_291120261930.md` (single-interaction UI checks) and `Artifacts/integration-tests_291120261930.md` (end-to-end calculation flows). Both files explicitly disclose that these are ad hoc Playwright-driven checks, not a committed automated test suite.

### 4. Known Limitations

- **A persistent TypeScript test suite (`test_scripts/`) now exists, but 2 of 13 tests fail by known, documented, and deliberately-accepted reasons — not app defects:**
  1. `calculator.colors.test.tsx` AC-1 color-distinctness assertion fails (`expected 1 to be 4`) because jsdom's CSS engine does not resolve `var(--calc-*)` custom-property cascades from an external stylesheet the way a real browser does — a jsdom environment limitation, not a real rendering defect. The actual rendered colors were already independently confirmed distinct and correct via live Playwright `getComputedStyle()` measurement (see Test Evidence above and `Artifacts/verification_291120261930.md` §3).
  2. `calculator.functional.test.tsx` "clears the display back to 0" fails with an ambiguous `getByText("0")` match (both `.display` and the `.zero` button show "0") — a test-authoring query bug, not an application defect. The real clear-to-zero behavior was already independently confirmed correct via live Playwright click-through (`Artifacts/verification_291120261930.md` §6, step 9).
  Both are documented in detail, with root cause and proposed future fixes, in `test_scripts/README.md`. Per explicit user decision, these are committed as-is rather than being silently rewritten to force a pass.
- **Accepted dev-only security risk:** adding the test-suite devDependencies introduced 3 new `npm audit` findings via vitest's transitive dependency tree — `tinypool` (2 **critical** prototype-pollution/RCE advisories) and `@vitest/mocker` (moderate path-traversal/code-injection advisory), both requiring a breaking `vitest@5.x` upgrade to remediate. **By explicit user decision, this is accepted as a known, dev-only risk and not remediated in this PR**: these are `devDependencies` only, never bundled into the production `dist/` build, and not reachable by end users of the shipped app. Recorded in `test_scripts/README.md` for traceability; recommend revisiting in a future dependency-maintenance pass. (2 additional high-severity findings — `vite`, `source-map-js` — pre-existed in this repo before this change and are unrelated.)
- **Cross-browser testing was only performed in a Chromium browser context** (via Playwright). Firefox/Edge rendering was not independently re-verified in this pass; no regression is expected since only standard CSS properties (`background-color`, `color`, `outline`, `outline-offset`, `box-shadow`, custom properties) are used.
- **Pre-existing `eval()`-based `calculate()` (CWE-95) in `src/App.jsx` is explicitly out of scope for this story** and was left unchanged. This was identified and documented during Security Remediation (`Artifacts/security-remediation_291120261105.md` §5) and re-confirmed unchanged at Code Review and Verify. **Recommendation:** open a separate follow-up story (e.g. "Replace eval() in calculate() with a safe arithmetic evaluator") to remediate CWE-95 independently of this color-coding change.
- `src/App.css:8` (`body{background:#f2f2f2}`) remains a pre-existing hardcoded hex value; it is a page-level rule unrelated to calculator button colors and out of scope per requirements (no redesign of the rest of the page).

### 5. Reviewer Checklist

- [ ] Visually confirm the 4 button categories (digit, operator, clear, equals) render distinct background colors.
- [ ] Confirm hover and active states are visibly distinct per category (not relying on color alone for the clear button — box-shadow cue present).
- [ ] Confirm a visible keyboard focus ring (`:focus-visible` outline) appears when tabbing through buttons, and does not appear on mouse click alone.
- [ ] Confirm no calculator functionality regressed — digit entry, decimal entry, all 4 operators, clear, and equals all produce correct results.
- [ ] Confirm the pre-existing `eval()`/CWE-95 in `calculate()` is unchanged and explicitly out of scope for this PR (no logic change expected in `src/App.jsx` beyond the static `className="operator"` addition).
- [ ] Confirm the 5 new test-only devDependencies (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `typescript`) and the accepted dev-only critical/moderate vulnerability risk (see Limitations) are acceptable for this PR.
- [ ] Review the 2 known-failing tests in `test_scripts/` and their documented root causes in `test_scripts/README.md`; confirm acceptance of committing with 11/13 passing rather than blocking on a fix.

### 6. AI Disclosure

This pull request was created with AI assistance.

---

🤖 Generated with [Claude Code](https://claude.com/claude-code)
