Feature: Calculator button interaction styling and accessibility

  Background:
    Given the calculator app is open

  Scenario: Basic UI is present
    Then I should see the calculator display
    And I should see the calculator buttons grid
    And I should see the Clear, Equals, and Zero buttons

  Scenario: Keyboard focus is clearly visible using focus-visible
    When I press Tab until the "7" button is focused
    Then the focused button should have a visible focus outline

  Scenario: Layout-critical buttons keep intended grid spans
    Then the Clear button should span 2 columns
    And the Zero button should span 2 columns
    And the Equals button should span 2 rows
