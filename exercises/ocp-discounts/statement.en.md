The shop gives premium customers a discount. Every new customer type requires a change to `DiscountCalculator`, putting existing prices at risk.

## Your goal
Add new discounts without modifying the calculator.

## Requirements
- Keep `price(amount, customer)` on `DiscountCalculator`.
- Define `apply(amount)` on both `Regular` and `Premium`. The first keeps the original price and the second applies 20% off.
- Accept any customer with `apply(amount)`. Avoid branching on customer type.
