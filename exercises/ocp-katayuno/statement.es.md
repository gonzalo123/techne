Cada llegada al Katayuno actualiza una lista y un contador. El equipo quiere añadir una pantalla de bienvenida. Hoy tendría que volver a modificar `Room`.
## Tu objetivo
Ejecuta los tests antes de tocar el código. Aplica el patrón Observer para que la sala pueda avisar a cualquier suscriptor nuevo.
## Requisitos
- Conserva `Room.subscribe(listener)` y `Room.join(name)`. Cada sala tiene sus propias suscripciones.
- En cada llegada llama a `joined(name)` una vez por suscripción y en orden. Una suscripción nueva solo recibe las llegadas futuras.
- Implementa `joined(name)` en `GuestList` y `Counter`. Conserva `names` y `total`. La sala debe ignorar el tipo y los atributos internos de cada suscriptor.
## Para conversar
Si mañana añadís un aviso de aforo completo, ¿qué clase debería conocer el límite?
