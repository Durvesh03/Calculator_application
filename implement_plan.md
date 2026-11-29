# Implementation Plan - SCRUM-24: Add consistent button styling with hover and focus states

## 1. Overview
- **Jira:** SCRUM-24 — https://durveshtambe3.atlassian.net/browse/SCRUM-24
- **Goal:** Update calculator button styling to be consistent across browsers and add clear interaction states (default, hover, active, focus-visible) without changing layout or calculator logic.
- **Business / UX value:** More modern, readable UI; clear hover feedback; strong keyboard focus indicator (accessibility); no reliance on browser default button styles.
- **Estimated effort:** ~0.5–1.5 hours (CSS-only change + manual QA across breakpoints/browsers).

## 2. Current State Analysis
- **Tech stack detected:** React (Vite) + plain CSS (no CSS-in-JS, no framework like Tailwind).
- **Files inspected:**
  - `src/App.css`
  - `src/App.jsx`
- **How styling is applied today:** Global CSS rules in `src/App.css`. Buttons are styled via the global `button` selector (not scoped to `.calculator`).
- **Current visual behavior (confirmed):**
  - Buttons have `height`, `border: none`, `border-radius`, `font-size`, `cursor`.
  - Hover state is implemented as **opacity reduction** on the entire button (`button:hover { opacity: 0.8; }`).
  - No explicit `background-color` / `color` for buttons (so they are largely browser-default).
  - No explicit keyboard focus styling; focus behavior depends on browser defaults (may be subtle/inconsistent).

## 3. Detailed Changes (one sub-section PER FILE)

### 3.1 `src/App.css`  -  Change type: Modify
- **Purpose of change**
  - Provide consistent, non-default button appearance (background/text/border/shadow).
  - Replace opacity-based hover with background color transition.
  - Add pressed (active) state with transform + shadow change.
  - Add accessible keyboard focus indicator using `:focus-visible`, without removing outlines.
  - Keep existing grid sizing/layout unchanged.

- **Exact elements/selectors affected**
  - `button` (base styles)
  - `button:hover` (replace opacity hover)
  - Add: `button:active`
  - Add: `button:focus-visible`
  - Add: `button:focus` fallback using `@supports not selector(:focus-visible)` (so Safari/older browsers still show focus)
  - Keep existing class layout rules: `.clear`, `.equals`, `.zero`

- **Exact property changes**
  - Base button:
    - Add `background: #2d2d2d;` (new)
    - Add `color: #ffffff;` (new)
    - Add `box-shadow: 0 2px 0 rgba(0,0,0,0.35);` (new)
    - Add `transition: background-color 0.15s ease, transform 0.05s ease, box-shadow 0.05s ease;` (new)
    - Add `-webkit-tap-highlight-color: transparent;` (optional but helpful on mobile; new)
  - Hover:
    - Replace `opacity: 0.8;` with `background-color: #3a3a3a;`
  - Active:
    - Add `transform: translateY(1px);`
    - Change shadow to appear pressed: `box-shadow: 0 1px 0 rgba(0,0,0,0.35);`
  - Focus-visible:
    - Add `outline: 2px solid #c084fc;`
    - Add `outline-offset: 2px;`
  - Fallback focus (only when `:focus-visible` unsupported):
    - Apply same outline styles to `button:focus`

- **Before** (real code block)
  ```css
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: Arial, sans-serif;
    background: #f2f2f2;
  }

  .calculator {
    width: 320px;
    margin: 100px auto;
    padding: 20px;
    background: #222;
    border-radius: 15px;
  }

  .display {
    height: 70px;
    margin-bottom: 15px;
    padding: 15px;
    background: #111;
    color: white;
    font-size: 32px;
    text-align: right;
    border-radius: 8px;
    overflow: hidden;
  }

  .buttons {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }

  button {
    height: 60px;
    border: none;
    border-radius: 8px;
    font-size: 22px;
    cursor: pointer;
  }

  button:hover {
    opacity: 0.8;
  }

  .clear {
    grid-column: span 2;
  }

  .equals {
    grid-row: span 2;
  }

  .zero {
    grid-column: span 2;
  }
  ```

- **After** (complete proposed code block)
  ```css
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: Arial, sans-serif;
    background: #f2f2f2;
  }

  .calculator {
    width: 320px;
    margin: 100px auto;
    padding: 20px;
    background: #222;
    border-radius: 15px;
  }

  .display {
    height: 70px;
    margin-bottom: 15px;
    padding: 15px;
    background: #111;
    color: white;
    font-size: 32px;
    text-align: right;
    border-radius: 8px;
    overflow: hidden;
  }

  .buttons {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }

  button {
    height: 60px;
    border: none;
    border-radius: 8px;
    font-size: 22px;
    cursor: pointer;

    /* New: consistent cross-browser button appearance */
    background: #2d2d2d;
    color: #ffffff;
    box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35);
    transition: background-color 0.15s ease, transform 0.05s ease,
      box-shadow 0.05s ease;
    -webkit-tap-highlight-color: transparent;
  }

  button:hover {
    /* Replace opacity hover with a visible surface change */
    background-color: #3a3a3a;
  }

  button:active {
    /* Pressed state */
    transform: translateY(1px);
    box-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
  }

  button:focus-visible {
    /* Accessible keyboard focus indicator */
    outline: 2px solid #c084fc;
    outline-offset: 2px;
  }

  /* Fallback for browsers that don't support :focus-visible */
  @supports not selector(:focus-visible) {
    button:focus {
      outline: 2px solid #c084fc;
      outline-offset: 2px;
    }
  }

  .clear {
    grid-column: span 2;
  }

  .equals {
    grid-row: span 2;
  }

  .zero {
    grid-column: span 2;
  }
  ```

- **Notes (side-effects, inheritance, specificity)**
  - This continues to style **all** `button` elements globally. That is already the current behavior. If the app later adds buttons outside the calculator, they will inherit these styles (acceptable for current scope).
  - We intentionally **do not** set `outline: none;` anywhere to avoid breaking focus visibility.
  - Hover uses `background-color` (not opacity), so text and shadows remain crisp.
  - Focus ring uses a high-contrast purple outline. On dark button background `#2d2d2d`, it should be highly visible. (Focus indicator contrast is not the same as text contrast, but visibility is strong.)

## 4. Design Tokens / Visual Specification

| Token | Value | Used in | Notes |
|------|-------|---------|------|
| `--btn-bg` | `#2d2d2d` | `button` | Default button surface |
| `--btn-bg-hover` | `#3a3a3a` | `button:hover` | Hover surface (no opacity fade) |
| `--btn-text` | `#ffffff` | `button` | Text color; contrast vs `#2d2d2d` is > 4.5:1 |
| `--btn-radius` | `8px` | `button` | Matches existing style |
| `--btn-shadow` | `0 2px 0 rgba(0,0,0,0.35)` | `button` | Subtle depth on dark UI |
| `--btn-shadow-pressed` | `0 1px 0 rgba(0,0,0,0.35)` | `button:active` | Pressed appearance |
| `--btn-press-translate` | `translateY(1px)` | `button:active` | Simulates press |
| `--focus-ring-color` | `#c084fc` | `button:focus-visible` | High-visibility outline |
| `--focus-ring-width` | `2px` | `button:focus-visible` | Meets common accessibility guidance |
| `--focus-ring-offset` | `2px` | `button:focus-visible` | Separates outline from element |
| `--transition` | `background-color 0.15s ease, transform 0.05s ease, box-shadow 0.05s ease` | `button` | Responsive interaction feedback |

## 5. Step-by-Step Implementation Tasks
- [ ] Update `src/App.css` `button` rule to include explicit `background`, `color`, `box-shadow`, and `transition` (keep existing size/radius/font/cursor).
- [ ] Replace `button:hover { opacity: 0.8; }` with a `background-color` hover state.
- [ ] Add `button:active` pressed state (translate + shadow change).
- [ ] Add `button:focus-visible` outline ring styles.
- [ ] Add `@supports not selector(:focus-visible)` fallback applying outline to `button:focus`.
- [ ] Manual QA: verify hover/active/focus visuals and ensure grid/layout unchanged; run a few calculations to confirm no regression.

## 6. Acceptance Criteria Traceability

| AC # | Acceptance Criterion | Implemented by (file/section) | How to verify |
|------|----------------------|-------------------------------|---------------|
| 1 | Buttons have consistent non-default background and text color defined in CSS | `src/App.css` → `button` base styles | Load app; buttons appear dark with white text in all browsers |
| 2 | Hover changes background without reducing opacity | `src/App.css` → `button:hover` | Hover buttons: background shifts from `#2d2d2d` to `#3a3a3a`; no fade |
| 3 | Active shows clear pressed state | `src/App.css` → `button:active` | Click/hold: button moves down 1px and shadow reduces |
| 4 | Keyboard focus shows clearly visible focus indicator via `:focus-visible` and not removed | `src/App.css` → `button:focus-visible` + fallback | Tab through buttons: see 2px purple outline; no CSS removing outlines |
| 5 | Text contrast against background >= 4.5:1 | `src/App.css` → `button` text/background | Confirm white text on `#2d2d2d` (passes); optionally verify via devtools/contrast checker |
| 6 | No functional regression in calculations | No JS changes; CSS-only | Run example `1 2 + 7 =` returns `19` as before |

## 7. Testing Plan
- **Manual test cases**
  1. **Default appearance**
     - Steps: Load app.
     - Expected: All buttons have dark background and white text; not browser-default.
  2. **Hover**
     - Steps: Hover multiple buttons (numbers, operators, equals, clear).
     - Expected: Background becomes slightly lighter; text remains crisp; no opacity fade.
  3. **Pressed**
     - Steps: Click and hold on any button.
     - Expected: Button shifts down slightly and shadow reduces.
  4. **Keyboard navigation**
     - Steps: Click outside calculator, press `Tab` repeatedly; use `Shift+Tab` reverse.
     - Expected: Each focused button shows visible purple outline (focus ring).
  5. **Contrast**
     - Steps: Use a contrast checker (browser devtools or extension) on button text.
     - Expected: Contrast ratio >= 4.5:1.
  6. **Regression of calculator operations**
     - Steps: `1`, `2`, `+`, `7`, `=`
     - Expected: Display shows `19`.
     - Steps: Test decimals: `1`, `.`, `5`, `+`, `2`, `=`
     - Expected: `3.5`.

- **Cross-browser:** Chrome, Firefox, Edge, Safari (latest)
- **Responsive checks:** 360px, 768px, 1280px+
  - Expected: Grid layout unchanged; buttons remain aligned; no overflow introduced by outline (outline-offset handled).
- **Accessibility**
  - WCAG 2.1 AA contrast: ensure button text contrast >= 4.5:1
  - Visible focus: focus ring clearly visible
  - Keyboard navigation: Tab order works (native buttons)
  - No color-only meaning: interactions are supplemental; calculator still readable without hover
- **Automated tests**
  - No test framework detected/used in inspected files (ASSUMPTION: none exist). No snapshot updates expected.

## 8. Risks & Mitigations
- **Risk:** Global `button` selector may affect future buttons outside calculator.
  - **Mitigation:** If scope expands later, refactor selector to `.calculator button` (not required for this story).
- **Risk:** `:focus-visible` support varies.
  - **Mitigation:** Include `@supports not selector(:focus-visible)` fallback for `:focus`.

## 9. Rollback Plan
- Revert the commit that modifies `src/App.css` to restore previous `button` and `button:hover` rules (CSS-only rollback).

## 10. Out of Scope
- Any changes to calculator logic (`eval`, operators, state handling).
- Any layout/grid changes in `.buttons`, `.clear`, `.equals`, `.zero`.
- Adding new buttons, labels, or operator behaviors.

## 11. Definition of Done
- CSS updated per plan with default/hover/active/focus-visible states.
- All acceptance criteria met and verified manually.
- No layout changes/regressions observed across breakpoints.
- Keyboard focus is clearly visible in all tested browsers (via `:focus-visible` or fallback).
- Calculator computations behave exactly as before.

## 12. Delivery Details
- **Branch:** feature/SCRUM-24
- **Base branch:** main
- **Commit message:** `SCRUM-24: improve calculator button interaction styles`
- **PR title:** `SCRUM-24: Consistent calculator button styles (hover/active/focus)`
- **PR description outline:**
  - Summary of new button styles (default/hover/active/focus-visible)
  - Accessibility note: focus ring + no outline removal
  - Screenshots/gif (optional)
  - Manual test checklist and browsers tested
