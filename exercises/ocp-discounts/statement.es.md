La tienda ofrece un descuento a clientes premium. Cada vez que aparece otro tipo de cliente, el equipo modifica `DiscountCalculator` y arriesga los precios que ya funcionan.

## Tu objetivo
Permite añadir descuentos sin modificar la calculadora.

## Requisitos
- Conserva `price(amount, customer)` en `DiscountCalculator`.
- Define `apply(amount)` en `Regular` y `Premium`. El primero mantiene el precio y el segundo descuenta el 20 %.
- Acepta cualquier cliente con `apply(amount)`. Evita decidir en función de su tipo.
