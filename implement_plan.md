```markdown
# Implementation Plan - SCRUM-25: Add accessible hover/focus styling to calculator buttons

## 1. Overview
- **Jira:** SCRUM-25  
- **Link:** https://durveshtambe3.atlassian.net/browse/SCRUM-25  
- **Goal:** Improve calculator button interaction feedback by adding clear hover, keyboard focus (`:focus-visible`), and pressed (`:active`) states with smooth transitions—without changing calculator logic or layout.
- **Business/UX value:** Better usability and accessibility (keyboard users can see focus; all users get clearer interaction feedback than opacity-only).
- **Estimated effort:** ~0.5–1 hour (1 small CSS-only change).

## 2. Current State Analysis
- **Tech stack detected:** React (Vite), plain CSS.
  - Evidence: `src/main.jsx`, `src/App.jsx` imports `./App.css`.
- **Files inspected:**
  - `src/App.css`
  - `src/App.jsx`
- **How styling is applied today:**
  - Plain global CSS in `src/App.css` (selectors like `button`, `.calculator`, `.display`).
  - Buttons have base styles via the `button { ... }` selector.
  - Interaction style is only `button:hover { opacity: 0.8; }`.
  - No explicit focus style (`:focus`, `:focus-visible`) → keyboard focus is not clearly visible.
- **Current visual behavior (from code):**
  - Buttons: `height: 60px`, `border-radius: 8px`, `font-size: 22px`, `cursor: pointer`.
  - Hover: reduces opacity to 0.8 (this can reduce contrast and is subtle).
  - No pressed state.

## 3. Detailed Changes (one sub-section PER FILE)

### 3.1 `src/App.css`  -  Change type: Modify
- **Purpose of change**
  - Replace opacity-only hover with clearer hover treatment.
  - Add smooth transitions for hover/focus/active feedback (within 200ms).
  - Add a visible keyboard focus ring using `:focus-visible` (with outline + outline-offset).
  - Add pressed state using `:active` (subtle downshift).
  - Keep scope limited to calculator buttons (no JS changes).

- **Exact elements/selectors/components affected**
  - `button` (base styles)
  - `button:hover` (replace opacity-only behavior with clearer styling)
  - Add: `button:focus-visible`
  - Add: `button:active`
  - Add (optional but recommended for a11y): `button:focus { outline: none; }` to prevent double ring in browsers that apply both `:focus` and `:focus-visible`. (We will implement cautiously; see Notes.)

- **Exact property changes**
  - `button`: add
    - `background-color` (currently not set; relies on browser default) → set to `#e6e6e6` (light gray)
    - `color` → `#111`
    - `transition: background-color 180ms ease, box-shadow 180ms ease, transform 120ms ease`
    - `box-shadow` default `none` (implicit) → explicit `none` (optional for clarity)
  - `button:hover`: change
    - `opacity: 0.8` → remove
    - Add `background-color: #f2f2f2` (slightly lighter)
    - Add `box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35)`
  - `button:focus-visible`: add
    - `outline: 3px solid #ffd54a`
    - `outline-offset: 3px`
    - `box-shadow: 0 0 0 2px rgba(255, 213, 74, 0.35)` (secondary ring for visibility on dark background)
  - `button:active`: add
    - `transform: translateY(1px)`
    - `box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35)` (slightly reduced vs hover)
  - (Optional) `button:disabled`: not applicable (no disabled buttons currently) → **Out of scope**

- **Before** (real code block)
```css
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
```

- **After** (complete proposed code block)
```css
button {
  height: 60px;
  border: none;
  border-radius: 8px;
  font-size: 22px;
  cursor: pointer;

  /* New: consistent base visuals across browsers */
  background-color: #e6e6e6;
  color: #111;

  /* New: smooth interaction feedback within 200ms */
  transition: background-color 180ms ease, box-shadow 180ms ease,
    transform 120ms ease;
}

/* New: clearer hover state than opacity-only */
button:hover {
  background-color: #f2f2f2;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}

/*
  New: keyboard-only focus ring.
  Uses :focus-visible to avoid always-on focus outline for mouse users.
*/
button:focus-visible {
  outline: 3px solid #ffd54a;
  outline-offset: 3px;
  box-shadow: 0 0 0 2px rgba(255, 213, 74, 0.35);
}

/* New: pressed state */
button:active {
  transform: translateY(1px);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
}
```

- **Notes (side-effects, inheritance, specificity)**
  - This CSS is global (`button` selector), so it affects any `<button>` in the app. Currently the only buttons appear in the calculator UI (`src/App.jsx`), so impact is acceptable per story scope.
  - Adding a base `background-color` ensures consistent visuals across browsers (otherwise native button backgrounds vary).
  - `:focus-visible` provides focus styling for keyboard navigation; mouse clicks won’t show the ring in modern browsers, which is desired.
  - Hover state uses box-shadow + background shift (not opacity), improving readability/contrast.
  - Pressed state uses `transform` to avoid layout shifts; `translateY(1px)` is subtle.
  - **ASSUMPTION:** No additional buttons exist elsewhere in the app. If future screens add buttons, consider scoping selectors to `.calculator button` to limit styles.

### 3.2 `src/App.jsx`  -  Change type: Modify (NO CHANGE EXPECTED)
- **Purpose of change**
  - None required; story is styling-only.
- **Exact elements/selectors/components affected**
  - None.
- **Before** (real code block)
```jsx
<div className="buttons">
  <button className="clear" onClick={clearCalculator}>
    C
  </button>

  <button onClick={() => inputOperator("/")}>÷</button>
  <button onClick={() => inputOperator("*")}>×</button>

  <button onClick={() => inputNumber("7")}>7</button>
  ...
</div>
```
- **After**
  - No changes.

## 4. Design Tokens / Visual Specification

| Token | Value | Used in | Notes |
|------|-------|---------|------|
| `--btn-bg` | `#e6e6e6` | `button` | Neutral base background |
| `--btn-text` | `#111111` | `button` | Ensures readable text |
| `--btn-hover-bg` | `#f2f2f2` | `button:hover` | Clear hover without reducing contrast |
| `--btn-shadow-hover` | `0 2px 6px rgba(0, 0, 0, 0.35)` | `button:hover` | Subtle elevation |
| `--focus-ring` | `3px solid #ffd54a` | `button:focus-visible` | Visible focus indicator |
| `--focus-offset` | `3px` | `button:focus-visible` | Separates ring from element edge |
| `--focus-glow` | `0 0 0 2px rgba(255, 213, 74, 0.35)` | `button:focus-visible` | Extra visibility on dark calculator background |
| `--press-translate` | `translateY(1px)` | `button:active` | Press feedback |
| `--transition` | `background-color 180ms ease, box-shadow 180ms ease, transform 120ms ease` | `button` | Meets “within 200ms” requirement |

> Note: These are documented as “tokens” for the plan; implementation will be literal values in `App.css` (no CSS variables required by story).

## 5. Step-by-Step Implementation Tasks
- [ ] **Commit 1:** Update `src/App.css` button base styles to include `background-color`, `color`, and `transition`.
- [ ] **Commit 2:** Replace `button:hover { opacity: 0.8; }` with new hover background + shadow.
- [ ] **Commit 3:** Add `button:focus-visible` outline + offset (and glow shadow).
- [ ] **Commit 4:** Add `button:active` pressed state.
- [ ] **Commit 5:** Manual regression test calculator operations and keyboard navigation; adjust styling values if focus ring clips or looks misaligned.

## 6. Acceptance Criteria Traceability

| AC # | Acceptance Criterion | Implemented by (file/section) | How to verify |
|------|----------------------|-------------------------------|--------------|
| 1 | Hover shows clear visual state (not only opacity) within 200ms | `src/App.css` §3.1 (`button:hover`, `transition`) | Hover any button: background changes + shadow appears quickly |
| 2 | Keyboard focus uses `:focus-visible` and is clearly visible | `src/App.css` §3.1 (`button:focus-visible`) | Tab through buttons: visible outline/ring appears only for keyboard focus |
| 3 | Focused button distinguishable without color alone (outline/ring) | `src/App.css` §3.1 (`outline`, `outline-offset`) | Confirm outline shape difference is visible even if colors are similar |
| 4 | Press-and-hold shows pressed state and returns on release | `src/App.css` §3.1 (`button:active`) | Click and hold: button shifts down slightly; release resets |
| 5 | Calculator output remains correct; functionality unchanged | No JS changes; regression manual test §7 | Run a few calculations; verify correct output |

## 7. Testing Plan
- **Manual test cases**
  1. **Hover state**
     - Steps: Open app, hover mouse over number and operator buttons.
     - Expected: Button background lightens and shadow appears (no opacity fade-only). Transition feels smooth (<200ms).
  2. **Keyboard focus**
     - Steps: Click outside calculator; press `Tab` repeatedly to move through buttons.
     - Expected: Focus ring appears on focused button (outline + offset), clearly visible on dark background.
  3. **Focus not always-on for mouse**
     - Steps: Click a button with mouse.
     - Expected: In browsers supporting `:focus-visible`, focus ring should generally not appear for mouse click (unless browser deems it keyboard modality).
  4. **Pressed state**
     - Steps: Click and hold any button.
     - Expected: Button shifts down slightly; returns on release.
  5. **Regression: calculations**
     - Steps: Perform `12 + 7 =` and `9 ÷ 3 =` and `5.5 + 1.2 =`.
     - Expected: Correct results, no UI breakage.

- **Cross-browser:** Chrome, Firefox, Edge, Safari (latest)
  - Verify `:focus-visible` works; if Safari behavior differs, confirm at least a focus style appears when tabbing.
- **Responsive checks:** 360px, 768px, 1280px+
  - Ensure focus ring doesn’t get clipped by container edges; buttons remain clickable.
- **Accessibility**
  - Ensure focus indicator is clearly visible (not subtle).
  - Contrast: avoid opacity-based hover that reduces readability; new hover keeps text contrast strong.
  - Keyboard navigation: all buttons reachable via Tab/Shift+Tab.
  - No color-only meaning: outline provides non-color cue via shape/border.
- **Automated tests**
  - None detected in repo (ASSUMPTION: no test framework configured). No snapshot updates needed.

## 8. Risks & Mitigations
- **Risk:** Global `button` styling impacts future buttons outside calculator.
  - **Mitigation:** If new UI areas are added later, scope selectors to `.calculator button` (not part of this story unless requested).
- **Risk:** Focus ring may be clipped if parent has `overflow: hidden`.
  - Current `.calculator` does not set `overflow`, so likely fine. If clipping occurs, reduce `outline-offset` or adjust container padding.
- **Risk:** Safari `:focus-visible` support nuances.
  - Mitigation: Validate in Safari; if needed, add a fallback `button:focus { outline: 3px solid ... }` gated by `@supports not selector(:focus-visible)` (not included unless required).

## 9. Rollback Plan
- Revert the single CSS commit(s) affecting `src/App.css` to restore previous button interaction styling (`button:hover { opacity: 0.8; }`) and remove added selectors.

## 10. Out of Scope
- Any calculator logic changes (operators, eval replacement, computation accuracy).
- Layout or button arrangement changes.
- Adding new buttons or disabling states.

## 11. Definition of Done
- All acceptance criteria met and manually verified.
- Hover, focus-visible, and active states present and visually clear.
- No functional changes to calculator operations.
- No lint/build errors; app runs via `npm install` + `npm run dev`.

## 12. Delivery Details
- **Branch:** feature/SCRUM-25
- **Base branch:** main
- **Commit message:** `SCRUM-25: add accessible hover/focus/active styles to calculator buttons`
- **PR title:** `SCRUM-25: Improve calculator button hover/focus/active states`
- **PR description outline:**
  - Summary of CSS changes (hover state improved, added focus-visible ring, pressed state, transitions)
  - Screenshots/GIF (optional) showing hover + focus ring
  - Manual test notes (keyboard tabbing, hover, pressed, basic calculations)
  - Accessibility considerations (focus visible, no opacity-only hover)
```
