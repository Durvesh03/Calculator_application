Feature: Calculator button interaction feedback

  Background:
    Given the Calculator app is running

  # Note: selectors are validated in Playwright specs; this feature captures expected UX behavior.

  Scenario: App loads and displays default value
    When I open the calculator
    Then I should see the display showing "0"

  Scenario: Hovering over a calculator button provides visual feedback
    Given I open the calculator
    When I hover over the "7" button
    Then the button should look visually different on hover

  Scenario: Keyboard focus uses a visible focus ring on buttons
    Given I open the calculator
    When I press Tab until the "7" button is focused
    Then I should see a visible focus indicator on the focused button

  Scenario: Pressing a button provides a pressed/active visual state
    Given I open the calculator
    When I press and hold the "7" button
    Then the button should look visually pressed
