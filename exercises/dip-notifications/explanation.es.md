El protocolo describe la única operación que necesita el servicio. `Email` cumple el contrato porque ofrece `send` con la firma adecuada.

Ahora quien crea el servicio elige el canal. Para verificarlo, el test le entrega un buzón en memoria que registra las llamadas y devuelve su propia respuesta.
