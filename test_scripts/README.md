# test_scripts/ — SCRUM-6 TypeScript Test Suite

This folder was added as an out-of-impl-plan scope addition, requested
directly by the user during Stage 8/9 of the SDLC workflow, to provide a
persistent, repo-committed TypeScript test suite for the calculator
color-coding change (SCRUM-6), complementing the ad hoc Playwright
verification already captured in `Artifacts/verification_291120261930.md`,
`Artifacts/unit-tests_291120261930.md`, and
`Artifacts/integration-tests_291120261930.md`.

## Status: Installed and runnable (`npm run test`)

`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`,
and `typescript` have been installed as devDependencies. `package.json`
("test": "vitest run"), `vite.config.js` (jsdom test environment +
`esbuild.jsxInject` so `App.jsx` resolves `React` under the test runner),
and `tsconfig.json` have been added/updated accordingly.

## Files

- `calculator.colors.test.tsx` — verifies the className-to-category mapping
  (digit/operator/clear/equals) and attempts to verify each category
  resolves to a distinct `background-color`, per FR-1..FR-4/AC-1.
- `calculator.functional.test.tsx` — verifies digit entry, decimal entry,
  all 4 operators, clear, and equals produce correct results, per FR-8/AC-6
  (no regression from the styling-only change).

(Both files were renamed from `.ts` to `.tsx` after initial authoring,
since they contain JSX and esbuild requires the `.tsx` extension to parse
JSX syntax.)

## Installed devDependencies (actual resolved versions)

```json
"@testing-library/jest-dom": "^6.9.1",
"@testing-library/react": "^16.3.3",
"jsdom": "^26.1.0",
"typescript": "^5.9.3",
"vitest": "^3.2.7"
```
(npm resolved slightly newer versions than originally proposed, within the
approved `^` semver ranges: approved vitest ^3.2.4/jsdom ^26.0.0/
@testing-library/react ^16.1.0/@testing-library/jest-dom ^6.6.3/
typescript ^5.7.3.)

## Real test run results (`npm run test`)

```
Test Files  2 failed (2)
     Tests  2 failed | 11 passed (13)
```

**11 of 13 tests pass.** 2 known, documented failures remain, by explicit
user decision (see below) — NOT fixed before this commit, and NOT
app-code defects:

1. **`calculator.colors.test.tsx` → "digit, operator, clear, and equals
   buttons each resolve to a visually distinct background-color (AC-1)"**
   — FAILS with `expected 1 to be 4`.
   **Root cause:** jsdom's CSS engine does not resolve
   `var(--calc-*)`-based custom-property cascades from an external
   stylesheet the same way a real browser does, so `getComputedStyle()`
   returns the same (unresolved/default) background-color for all 4
   button categories inside the jsdom test environment. This is a known
   jsdom limitation, not a real application defect — the actual rendered
   colors were already independently confirmed correct via live
   Playwright `getComputedStyle()` measurement in Stage 8 (see
   `Artifacts/verification_291120261930.md` §3, all 13 real
   browser-rendered pairs distinct and passing WCAG AA).

2. **`calculator.functional.test.tsx` → "clears the display back to 0
   (AC-6)"** — FAILS with `Found multiple elements with the text: 0`.
   **Root cause:** an ambiguous test query — after clicking `C`, both the
   `.display` div and the `.zero` button show the text "0", so
   `screen.getByText("0")` matches two elements. This is a test-authoring
   bug (an under-scoped query), not an application defect; the real
   clear-to-zero behavior was already independently confirmed correct via
   live Playwright click-through in Stage 8 (see
   `Artifacts/verification_291120261930.md` §6, step 9).

**Explicit decision:** per the user's explicit instruction, these 2 known
test-authoring/environment-limitation failures are committed as-is,
documented here, and NOT fixed in this workflow run, rather than silently
rewriting test expectations to force a pass. This is a deliberate,
disclosed choice — not an oversight — and is also called out in the PR
description's Limitations section for reviewer visibility.

## Known accepted risk: new dev-only vulnerabilities from `npm install`

Installing the approved devDependencies pulled in `vitest`'s transitive
dependency tree, which `npm audit` flags with 3 **new** vulnerabilities
(on top of 2 pre-existing, unrelated `vite`/`source-map-js` high-severity
findings already present in this repo before this change, confirmed via
a baseline comparison):

| Package | Severity | Advisory | Fix |
|---|---|---|---|
| `tinypool` (vitest transitive) | **Critical** (x2 advisories) | Prototype Pollution gadget → RCE via worker/run() options | Requires breaking upgrade to `vitest@5.x` |
| `@vitest/mocker` (vitest transitive) | Moderate | Path traversal / code injection via mock registration | Requires breaking upgrade to `vitest@5.x` |

**Explicit decision:** accepted as a known, dev-only risk by explicit user
decision, not remediated in this workflow. Rationale recorded: these
packages are `devDependencies` only (test tooling), are never bundled
into the production `dist/` build, and are not reachable by end users of
the shipped calculator app. The breaking upgrade required to remediate
(`vitest@5.x`) was judged out of scope for this story's test-addition and
deferred. This acceptance is also disclosed in the PR description's
Limitations section for reviewer visibility and should be revisited in a
future dependency-maintenance pass.

## Proposed next steps (future work, not part of this story)

1. Fix the 2 known test-authoring issues above (e.g., scope the AC-1
   assertion to a browser-rendered check or mock `getComputedStyle`
   appropriately for jsdom; scope the clear-button query via
   `within(screen.getByText("C").closest(".buttons"))` or
   `getAllByText("0")[...]` to disambiguate `.display` vs `.zero`).
2. Revisit the `vitest@5.x` upgrade to remediate the critical/moderate
   dev-only vulnerabilities once the breaking-change impact is assessed.
