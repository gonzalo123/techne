The `Invoice` class calculates amounts, formats the invoice and saves it. Changing the format forces you to edit the same class that calculates VAT.

## Your goal
Separate the three responsibilities while preserving the behaviour of `issue(items, storage)`.

## Requirements
- Keep only `subtotal()` and `total()` on `Invoice`. Apply 21% VAT and round to two decimals.
- Create `InvoicePrinter` with `render(invoice)`. Return a string like `Total: 18.15 EUR`.
- Create `InvoiceStore` with `save(text, storage)` to append the text to the list.
- Instantiate both classes without arguments in `issue` and use their methods in that order.
