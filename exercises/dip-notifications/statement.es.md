Aunque `OrderService` recibe un notificador, siempre crea un `Email`. Por eso todos los pedidos se confirman por correo, incluso cuando eliges otro canal.

## Tu objetivo
Haz que el servicio dependa de un contrato común y respete el canal que recibe.

## Requisitos
- Define en el archivo una clase basada en `Protocol` o `ABC` con el método `send(message)`.
- Anota el parámetro `notifier` del constructor con esa abstracción y guárdalo en un atributo de instancia.
- En `confirm(order_id)`, envía una vez un mensaje como `Order 42` y devuelve el resultado del canal.
- Conserva el comportamiento de `Email`.
