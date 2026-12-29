@smoke
Feature: Open country and account combinations
  As a user
  I want to open the selected country, brand, and account in the configured environment
  So that I can test each account with its matching data

@test
  Scenario Outline: Open a configured account
    Given I open the application for country "<country>", brand "<brand>", and account "<account>"
    Then the selected account application should be open

    Examples:
      | country | brand | account |
      | UK      | JAG   | T1      |
      # | UK      | JAG   | T2      |
      # | US      | JAG   | T1      |
