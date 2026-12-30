Feature: Telematics
@test
  Scenario Outline: User can place an order from the storefront for a given country, brand, and account
    Given I open storefront for country "<country>", brand "<brand>", and account "<account>"
    Then User selects required products and places an order after login
    And User can see and validate the orders in OMS

    Examples:
      | country | brand | account |
      | UK      | JAG   | T1      |
      # | UK      | JAG   | T2      |
      # | US      | JAG   | T1      |
