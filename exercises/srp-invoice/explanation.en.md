A VAT increase affects `Invoice`. A currency label change affects `InvoicePrinter`. A new storage destination affects `InvoiceStore`. Each class has one reason to change.

The `issue` function coordinates the three steps. A test replaces the printer and store to verify that coordination. Hiding methods behind an underscore would still leave those responsibilities together.
