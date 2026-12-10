// test_scripts/calculator.functional.test.tsx
//
// SCRUM-6 — Calculator functional regression tests (FR-8 / AC-6).
//
// These tests exercise digit entry, decimal entry, all 4 operators, clear,
// and equals to confirm the color-coding styling change introduced no
// behavioral regression, matching the manual/live Playwright checks already
// performed in Stage 8 (Artifacts/verification_291120261930.md §6,
// Artifacts/integration-tests_291120261930.md), but as a persistent,
// repeatable, repo-committed test suite rather than an ad hoc session.
//
// NEW addition requested directly by the user outside the original
// impl-plan.md scope — requires new devDependencies (vitest, jsdom,
// @testing-library/react, @testing-library/jest-dom, typescript). Nothing
// has been installed or run yet; pending approval per the Dependency
// guardrail in CLAUDE.md.

import { describe, it, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "../src/App";

afterEach(() => {
  cleanup();
});

describe("SCRUM-6: calculator functional regression (no logic change)", () => {
  it("supports multi-digit entry (FR-8)", () => {
    render(<App />);
    fireEvent.click(screen.getByText("7"));
    fireEvent.click(screen.getByText("8"));
    expect(screen.getByText("78")).toBeTruthy();
  });

  it("supports decimal entry (FR-8)", () => {
    render(<App />);
    fireEvent.click(screen.getByText("7"));
    fireEvent.click(screen.getByText("8"));
    fireEvent.click(screen.getByText("."));
    fireEvent.click(screen.getByText("5"));
    expect(screen.getByText("78.5")).toBeTruthy();
  });

  it("computes addition correctly via the operator buttons (AC-6)", () => {
    render(<App />);
    fireEvent.click(screen.getByText("7"));
    fireEvent.click(screen.getByText("8"));
    fireEvent.click(screen.getByText("."));
    fireEvent.click(screen.getByText("5"));
    fireEvent.click(screen.getByText("+"));
    fireEvent.click(screen.getByText("1"));
    fireEvent.click(screen.getByText("5"));
    fireEvent.click(screen.getByText("="));
    expect(screen.getByText("93.5")).toBeTruthy();
  });

  it("clears the display back to 0 (AC-6)", () => {
    render(<App />);
    fireEvent.click(screen.getByText("7"));
    fireEvent.click(screen.getByText("C"));
    expect(screen.getByText("0")).toBeTruthy();
  });

  it("computes multiplication correctly (AC-6)", () => {
    render(<App />);
    fireEvent.click(screen.getByText("6"));
    fireEvent.click(screen.getByText("×"));
    fireEvent.click(screen.getByText("7"));
    fireEvent.click(screen.getByText("="));
    expect(screen.getByText("42")).toBeTruthy();
  });

  it("computes subtraction correctly (AC-6)", () => {
    render(<App />);
    fireEvent.click(screen.getByText("6"));
    fireEvent.click(screen.getByText("×"));
    fireEvent.click(screen.getByText("7"));
    fireEvent.click(screen.getByText("="));
    fireEvent.click(screen.getByText("−"));
    fireEvent.click(screen.getByText("2"));
    fireEvent.click(screen.getByText("0"));
    fireEvent.click(screen.getByText("="));
    expect(screen.getByText("22")).toBeTruthy();
  });

  it("computes division correctly (AC-6)", () => {
    render(<App />);
    fireEvent.click(screen.getByText("6"));
    fireEvent.click(screen.getByText("×"));
    fireEvent.click(screen.getByText("7"));
    fireEvent.click(screen.getByText("="));
    fireEvent.click(screen.getByText("−"));
    fireEvent.click(screen.getByText("2"));
    fireEvent.click(screen.getByText("0"));
    fireEvent.click(screen.getByText("="));
    fireEvent.click(screen.getByText("÷"));
    fireEvent.click(screen.getByText("2"));
    fireEvent.click(screen.getByText("="));
    expect(screen.getByText("11")).toBeTruthy();
  });
});
