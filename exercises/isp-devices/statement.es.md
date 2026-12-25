La impresora de etiquetas del Katayuno promete escanear. Solo al llamar a `scan()` descubrimos que no puede. El escáner tiene el problema inverso.
## Haz la prueba
En la consola, pulsa «Cargar código». ¿Qué devolverá `hasattr(LabelPrinter(), "scan")`? Comprueba tu predicción y prueba `LabelPrinter().scan()`. Después ejecuta los tests.
## Una sola decisión
¿Qué debe implementar cada dispositivo para cumplir su contrato?
- Define dos clases abstractas con `ABC` y `@abstractmethod`. `Printer` exige únicamente `print_page(text)` y `Scanner` exige únicamente `scan()`.
- Haz que `LabelPrinter` herede de `Printer` y `DeskScanner` de `Scanner`. Conserva los constructores y el resultado de cada operación útil.
- Elimina las operaciones que cada dispositivo no admite, también las heredadas.
## Para conversar
Mañana llega una máquina que sí hace ambas cosas. ¿Qué contratos podría cumplir?
