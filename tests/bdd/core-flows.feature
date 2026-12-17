Feature: Build search queries from a subject

  Background:
    Given the application is open

  Scenario: Queries appear while the analyst types
    When the analyst types "example.com"
    Then categorised queries for "example.com" appear
    And the method panel refers to "example.com"

  Scenario: Copying a query
    Given the analyst has entered "example.com"
    When the analyst copies the PDF query
    Then the page confirms that the query was copied

  Scenario: Opening a query in a search engine
    Given the analyst has entered "Acme Corporation"
    Then the PDF link points to a Google search for the exact query
    And the link opens without opener or referrer access

  Scenario: Filters persist across visits
    Given the analyst has entered "example.com"
    When the analyst selects the "File types" category
    And reloads the page and enters "example.com" again
    Then only the "File types" category is shown
    And the stored preferences do not contain "example.com"

  Scenario: Unsafe input is refused and then throttled
    When the analyst enters two script payloads
    Then no queries are shown
    And the page says that checks are stricter
    And no markup from the input reaches the page

  Scenario: Keyboard-only use
    When the analyst moves through the page with the Tab key
    Then the skip link, input and first Copy button can be reached and activated

  Scenario: The content security policy holds
    When a script tries to inject markup or make a network request
    Then the browser blocks it

  Scenario: No accessibility violations are detected
    Given the analyst has entered "example.com"
    Then automated WCAG 2.2 AA checks pass in light and dark themes

  Scenario: The page fits a narrow screen
    Given the viewport is 320 pixels wide
    When the analyst enters a long name
    Then the page does not scroll sideways
