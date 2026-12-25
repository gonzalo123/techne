La cabecera y el menú muestran el primer aviso de la misma bandeja. Al abrir el menú, el aviso de la cabecera desaparece. Nadie ha pulsado «Descartar».
## Haz la prueba
En la consola, pulsa «Cargar código» y crea `box = Inbox(["Ada", "Lin"])`. ¿Qué esperas ver si ejecutas `box.preview()` dos veces? Pruébalo y luego ejecuta los tests.
## Una sola decisión
¿Qué operación tiene permiso para cambiar la bandeja?
- `preview()` devuelve el primer aviso sin consumirlo. Si la bandeja está vacía, devuelve `None`.
- `dismiss()` elimina solo el primero, aunque nadie lo haya consultado. Siempre devuelve `None`. En vacío no hace nada.
## Para conversar
¿Por qué los tests que alternan leer y descartar pasan con el código inicial?
