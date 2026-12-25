Water is free at the café. Juice is missing from the catalogue. The display must still distinguish the two when you replace `Prices` with `IndexedPrices`.
## Try it
Open the console, click Load code and create `p = IndexedPrices([("water", 0)])`. Predict what `display(p, "water")` and `display(p, "juice")` will do. Try both calls, then run the tests.
## One decision
What does `price(code)` promise when the code is missing?
- Keep `Prices` and `display` unchanged. Edit only the lookup in `IndexedPrices`, which uses a dictionary with unique codes.
- Return the price in cents, including `0`, or `None` for a missing product. Clients must be able to use both catalogues in the same way.
## Discuss
If you catch the exception in the display, what happens to the next client of the catalogue?
