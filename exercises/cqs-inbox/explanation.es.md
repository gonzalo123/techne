Al leer y descartar por turnos, el resultado visible es el mismo tanto si borras al leer como si borras al descartar. Una segunda lectura antes del primer descarte distingue las dos implementaciones.
En esta API aplicamos CQS. La consulta accede al primer elemento con `[0]`. El comando usa `pop(0)` y descarta su valor de retorno. Dos vistas pueden consultar la bandeja en cualquier orden.
## Para conversar
La propia operación `pop` cambia una lista y devuelve un valor. ¿En qué situación te interesaría ofrecer una operación así a quien usa la bandeja?
