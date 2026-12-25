En la cafetería, el agua es gratis. El zumo todavía no está en el catálogo. La pantalla debe distinguir ambos casos al sustituir `Prices` por `IndexedPrices`.
## Haz la prueba
En la consola, pulsa «Cargar código» y crea `p = IndexedPrices([("water", 0)])`. Predice los resultados de `display(p, "water")` y `display(p, "juice")`. Ejecuta ambas llamadas y después los tests.
## Una sola decisión
¿Qué promete `price(code)` cuando el código no existe?
- Conserva `Prices` y `display`. Cambia solo la consulta de `IndexedPrices`, que usa un diccionario con códigos únicos.
- Devuelve el precio en céntimos, incluido `0`, o `None` si falta el producto. El cliente debe poder usar ambos catálogos del mismo modo.
## Para conversar
Si capturas la excepción en la pantalla, ¿qué ocurre con el siguiente cliente del catálogo?
