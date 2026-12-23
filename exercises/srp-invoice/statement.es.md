La clase `Invoice` calcula importes, da formato a la factura y la guarda. Un cambio en el formato te obliga a tocar la misma clase que calcula el IVA.

## Tu objetivo
Separa las tres responsabilidades sin cambiar el resultado de `issue(items, storage)`.

## Requisitos
- Deja en `Invoice` solo `subtotal()` y `total()`. Mantén el IVA del 21 % y redondea a dos decimales.
- Crea `InvoicePrinter` con `render(invoice)`. Debe devolver un texto como `Total: 18.15 EUR`.
- Crea `InvoiceStore` con `save(text, storage)` para añadir el texto a la lista.
- Instancia ambas clases sin argumentos en `issue` y usa sus métodos en ese orden.
