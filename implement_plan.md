# Implementation Plan - SCRUM-26: Add hover/focus/active styles to calculator buttons

## 1. Overview
- **Jira:** SCRUM-26 — https://durveshtambe3.atlassian.net/browse/SCRUM-26
- **Goal:** Improve calculator button interaction feedback by adding clear **hover**, **keyboard focus** (`:focus-visible`), and **pressed** (`:active`) visual states.
- **Business/UX value:** Enhances perceived quality and usability (especially for keyboard users) by providing predictable, accessible interaction cues.
- **Estimated effort:** **1 SP** (CSS-only change; low risk).

## 2. Current State Analysis
- **Tech stack detected:** React (Vite) app.
- **Styling approach:** Plain CSS imported into component (`src/App.jsx` imports `./App.css`).
- **Files inspected:**
  - `src/App.css`
  - `src/App.jsx`
- **Current visual behavior (buttons):**
  - Base `button` style: fixed height, no border, rounded corners, font-size, pointer cursor.
  - Only interaction style is `button:hover { opacity: 0.8; }`.
  - No dedicated focus state (browser default may be inconsistent/hidden due to styling) and no active/pressed styling.

## 3. Detailed Changes (one sub-section PER FILE)

### 3.1 `src/App.css`  -  Change type: Modify
- **Purpose of change:**
  - Replace the minimal hover opacity effect with a clearer, more intentional hover state.
  - Add accessible focus indication using `:focus-visible` (not `:focus` to avoid mouse click rings).
  - Add pressed feedback using `:active` (slight translate/scale + inset shadow).
  - Add smooth transitions without changing layout.

- **Exact elements/selectors affected:**
  - `button` (base)
  - `button:hover`
  - `button:focus-visible` (new)
  - `button:active` (new)

- **Exact property changes:**
  - `button`:
    - Add `background-color: #e6e6e6` (explicit default to ensure predictable contrast)
    - Add `color: #111`
    - Add `transition: transform 0.06s ease, box-shadow 0.15s ease, background-color 0.15s ease, filter 0.15s ease`
    - Add `box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35)`
    - Add `outline: none` (paired with `:focus-visible` for accessibility)
  - `button:hover`:
    - Change `opacity: 0.8` -> `filter: brightness(0.92)`
    - Add `box-shadow` lift for clearer hover affordance
  - `button:focus-visible` (new):
    - Add `outline: 3px solid #4da3ff`
    - Add `outline-offset: 2px`
    - Add optional glow shadow for visibility on dark background
  - `button:active` (new):
    - Add `transform: translateY(1px) scale(0.99)`
    - Add `box-shadow: inset 0 2px 4px rgba(0,0,0,0.45)`
    - Add `filter: brightness(0.88)`

- **Before** (real code):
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

- **After** (complete proposed code block):
```css
button {
  height: 60px;
  border: none;
  border-radius: 8px;
  font-size: 22px;
  cursor: pointer;

  /* Explicit base colors for predictable contrast on dark calculator background */
  background-color: #e6e6e6;
  color: #111;

  /* Clear affordance and smooth interaction feedback */
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35);
  transition:
    transform 0.06s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease,
    filter 0.15s ease;

  /* We provide a custom focus-visible ring below */
  outline: none;
}

button:hover {
  /* Distinct hover (not just opacity) */
  filter: brightness(0.92);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.4);
}

button:focus-visible {
  outline: 3px solid #4da3ff;
  outline-offset: 2px;

  /* Help focus stand out on the dark calculator background */
  box-shadow:
    0 0 0 4px rgba(77, 163, 255, 0.25),
    0 2px 0 rgba(0, 0, 0, 0.35);
}

button:active {
  /* Pressed/active feedback */
  transform: translateY(1px) scale(0.99);
  filter: brightness(0.88);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.45);
}
```

- **Notes (side-effects, inheritance, specificity):**
  - Adds explicit button base colors; this may slightly change the current visual design if the browser default was different. It improves consistency and contrast.
  - Using `outline: none` is safe here because `button:focus-visible` provides an accessible, visible focus indicator.
  - `:active` transform affects rendering only (no layout reflow) and should not shift grid layout.

## 4. Design Tokens / Visual Specification

| Token | Value | Used in | Notes |
|---|---:|---|---|
| `--calc-bg` | `#222` | `.calculator` | Existing dark container background |
| `--display-bg` | `#111` | `.display` | Existing display background |
| `--btn-bg` | `#e6e6e6` | `button` | New explicit default button background |
| `--btn-fg` | `#111` | `button` | New explicit default button text color |
| `--btn-shadow` | `0 2px 0 rgba(0,0,0,0.35)` | `button` | Provides depth at rest |
| `--btn-hover-filter` | `brightness(0.92)` | `button:hover` | Hover feedback without opacity fade |
| `--focus-ring` | `3px solid #4da3ff` | `button:focus-visible` | High-visibility focus indicator |
| `--focus-glow` | `0 0 0 4px rgba(77,163,255,0.25)` | `button:focus-visible` | Additional visibility on dark bg |
| `--btn-active-transform` | `translateY(1px) scale(0.99)` | `button:active` | Pressed feedback |
| `--btn-active-shadow` | `inset 0 2px 4px rgba(0,0,0,0.45)` | `button:active` | Pressed depth |
| `--transition-fast` | `transform 0.06s ease` | `button` | Snappy press |
| `--transition-base` | `0.15s ease` | `button` | Smooth hover/focus |

## 5. Step-by-Step Implementation Tasks
- [ ] Update `src/App.css` base `button` styling to include explicit colors, transitions, and base shadow.
- [ ] Replace current `button:hover` opacity effect with `filter` + shadow.
- [ ] Add `button:focus-visible` ring + offset and ensure it’s visible on dark background.
- [ ] Add `button:active` pressed state (transform + inset shadow).
- [ ] Manually verify no layout shift and calculator functionality unchanged.

## 6. Acceptance Criteria Traceability

| AC # | Acceptance Criterion | Implemented by (file/section) | How to verify |
|---:|---|---|---|
| 1 | Hover shows distinct style with smooth transition | `src/App.css` §3.1 `button:hover` + `transition` | Hover any button; see brightness/shadow change animate smoothly |
| 2 | Keyboard focus indicator via `:focus-visible` | `src/App.css` §3.1 `button:focus-visible` | Use Tab/Shift+Tab; focus ring appears only for keyboard nav |
| 3 | Active/pressed state while pressing | `src/App.css` §3.1 `button:active` | Click and hold; button appears pressed; releases back |
| 4 | Labels remain readable with sufficient contrast | `src/App.css` §3.1 base `color`/`background-color` | Confirm text readable on all buttons; optionally check contrast |
| 5 | No functional regression | No JS changes (CSS-only) | Perform simple calculations; results unchanged |

## 7. Testing Plan
- **Manual test cases**
  - Hover each button: background appears slightly darker and shadow adjusts.
  - Keyboard navigation: Tab through buttons; verify visible focus ring on each focused button.
  - Mouse click: verify focus ring does not appear on mouse click (unless browser treats it as focus-visible).
  - Press-and-hold: verify pressed state shows until release.
  - Check readability: verify button text readable on all buttons.
  - Regression: `12 + 7 =` yields `19`; try `9 ÷ 3 =` yields `3`.
- **Cross-browser:** Chrome, Firefox, Edge, Safari (latest).
- **Responsive:** 360px, 768px, 1280px+ (calculator centered; buttons remain aligned).
- **Accessibility:**
  - WCAG 2.1 AA contrast: ensure button text contrast is >= 4.5:1 against button bg.
  - Visible focus: focus ring clearly visible.
  - Keyboard navigation: all buttons reachable and operable.
  - No color-only meaning: hover/focus/active provide multiple cues (shadow/outline/transform).

## 8. Risks & Mitigations
- **Risk:** Explicit `background-color`/`color` may alter current look.
  - **Mitigation:** Use neutral light gray with dark text; validate visually and adjust values if needed.
- **Risk:** `outline: none` could remove focus indicator if `:focus-visible` unsupported.
  - **Mitigation:** `:focus-visible` is widely supported; if needed, add fallback `button:focus { outline: ... }` in a follow-up.

## 9. Rollback Plan
- Revert the `src/App.css` changes (or revert the commit) to restore prior button styling.

## 10. Out of Scope
- Any changes to calculator logic, button labels, or layout.
- Introducing CSS frameworks, theming systems, or design overhauls.

## 11. Definition of Done
- `src/App.css` contains hover, focus-visible, and active styles with transitions.
- Keyboard focus is clearly visible.
- Buttons show a pressed state while active.
- Button label readability is preserved.
- No JS/logic changes; calculator continues to function.

## 12. Delivery Details
- **Branch:** `feature/SCRUM-26`
- **Base branch:** `main`
- **Commit message:** `SCRUM-26: Add implementation plan`
- **PR title:** `SCRUM-26: Implementation plan - Add hover/focus/active styles to calculator buttons`
- **PR description outline:**
  - Link to Jira issue
  - Summary of planned CSS state changes
  - File(s) affected: `src/App.css`
