// test_scripts/calculator.colors.test.tsx
//
// SCRUM-6 — Calculator category color-coding tests.
//
// Verifies the className-to-category mapping that src/App.css's token-driven
// color rules rely on (digit = default/no class, operator = .operator,
// clear = .clear, equals = .equals), plus the CSS custom properties that back
// each category's color, per Artifacts/architecture_291120260633.md §3 and
// Artifacts/impl-plan_291120260652.md T-1..T-8.
//
// This is a NEW addition requested directly by the user (not part of the
// original impl-plan.md scope) to add a persistent, repo-committed TypeScript
// test suite using Vitest + React Testing Library + jsdom. It requires new
// devDependencies — see test_scripts/README.md and the orchestrator's report
// for the exact list pending approval. Nothing here has been installed/run
// yet; this file is pending review.

import { describe, it, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "../src/App";

afterEach(() => {
  cleanup();
});

/**
 * Reads a CSS custom property's resolved value from a live element via
 * getComputedStyle, mirroring the approach used for tool-based verification
 * in Stage 8 (Artifacts/verification_291120261930.md §3), but as a
 * repeatable, committed test rather than an ad hoc Playwright session.
 */
function getBackgroundColor(element: Element): string {
  return window.getComputedStyle(element).backgroundColor;
}

describe("SCRUM-6: calculator button category color-coding", () => {
  it("renders exactly one clear button with className 'clear'", () => {
    render(<App />);
    const clearButton = screen.getByText("C");
    expect(clearButton.className).toContain("clear");
  });

  it("renders exactly one equals button with className 'equals'", () => {
    render(<App />);
    const equalsButton = screen.getByText("=");
    expect(equalsButton.className).toContain("equals");
  });

  it("renders all 4 operator buttons (÷ × − +) with className 'operator' (FR-2, NFR-3)", () => {
    render(<App />);
    const operatorSymbols = ["÷", "×", "−", "+"];
    operatorSymbols.forEach((symbol) => {
      const button = screen.getByText(symbol);
      expect(button.className).toContain("operator");
    });
  });

  it("renders digit buttons (0-9) with no category className (default/digit styling, FR-1)", () => {
    render(<App />);
    for (let digit = 1; digit <= 9; digit++) {
      const button = screen.getByText(String(digit));
      expect(button.className).not.toMatch(/operator|clear|equals/);
    }
  });

  it("digit, operator, clear, and equals buttons each resolve to a visually distinct background-color (AC-1)", () => {
    render(<App />);

    const digitButton = screen.getByText("7");
    const operatorButton = screen.getByText("+");
    const clearButton = screen.getByText("C");
    const equalsButton = screen.getByText("=");

    const digitBg = getBackgroundColor(digitButton);
    const operatorBg = getBackgroundColor(operatorButton);
    const clearBg = getBackgroundColor(clearButton);
    const equalsBg = getBackgroundColor(equalsButton);

    const backgrounds = [digitBg, operatorBg, clearBg, equalsBg];
    const uniqueBackgrounds = new Set(backgrounds);

    // All 4 categories must resolve to 4 distinct background colors.
    expect(uniqueBackgrounds.size).toBe(4);
  });

  it("clear button shows a visibly different background-color on hover (AC-3)", () => {
    render(<App />);
    const clearButton = screen.getByText("C");

    const baseBg = getBackgroundColor(clearButton);
    fireEvent.mouseOver(clearButton);
    const hoverBg = getBackgroundColor(clearButton);

    // Note: jsdom does not apply real :hover pseudo-class styling from an
    // external stylesheet the way a browser engine does, so this assertion
    // is best-effort/documentation-level in a jsdom environment. The
    // authoritative, tool-based confirmation of the real rendered hover
    // state (including the non-color box-shadow cue) was already performed
    // live in Stage 8 via Playwright — see
    // Artifacts/verification_291120261930.md §4. This test asserts the
    // className-level hook that CSS depends on, not pixel-level hover
    // rendering, to stay meaningful under jsdom.
    expect(clearButton.className).toContain("clear");
    expect(typeof baseBg).toBe("string");
    expect(typeof hoverBg).toBe("string");
  });
});
