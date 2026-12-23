# Un Katayuno con String Calculator

**Esta mañana, sin IA. Hablad entre vosotros.**

La pregunta para la puesta en común es «¿Qué decisión cambiaste al ver el siguiente ejemplo?». Conviene plantearla al empezar, antes de repartir los teclados.

## Antes del sábado

- Prueba la página en el equipo que vas a proyectar. Desde VS Code basta con F5 y abrir [la aplicación](http://127.0.0.1:8273/). Para practicar sin conexión, cada pareja necesita una copia completa del repositorio con `vendor/` y un servidor estático local. Puedes quitar la URL del CDN de `src/config.js` para evitar la espera si no hay wifi.
- Desactiva los asistentes de código del navegador y las extensiones que autocompleten con IA. Téchne funciona sin ellos y no controla las herramientas del equipo.
- Haz una ejecución en rojo, una en verde y abre el historial. Prueba la exportación antes de la sesión. Usa siempre el mismo navegador y puerto si quieres conservar un borrador local.

## Una demo para abrir el debate

Abre [String Calculator en modo demo](http://127.0.0.1:8273/demo.html). Si queréis descubrir la kata sin pistas, guardad la demo para la retrospectiva. Con las flechas puedes detenerte en cualquiera de las nueve escenas.

El trofeo pausa la proyección. En cualquier momento podéis elegir **Ver cambio** para revisar el código de un logro. Pulsa **Esc** dos veces para volver a la escena. La reproducción se queda en pausa para dar tiempo a la conversación.

- En la escena 2, abrid **Del rojo al verde**. ¿Por qué basta con devolver una constante?
- En la 6, preguntad qué se repite en los dos caminos de la función. En la 7, comparad las versiones y comprobad si ha cambiado algún test.
- En la 8, pedid a cada pareja que vote rojo o verde levantando la mano. Selecciona la predicción del grupo en la pantalla y pulsa **Ver resultado**.
- En la 9, abrid el trofeo y elegid **Refactor en verde**. Pedid a alguien que señale la línea que permitió que el cuarto test naciera en verde. Dejad que otra pareja proponga el próximo ejemplo.

## Propuesta para 90 minutos

| Tiempo | Actividad |
| --- | --- |
| 0–10 min | Formad parejas. Acordad cómo trabajar y elegid en **Sesión** cada cuántos minutos cambiar de conductor. |
| 10–30 min | Primera ronda. Quien lleva el teclado escribe el próximo ejemplo. La otra persona explica qué defecto debería detectar. Intercambiad los papeles cuando aparezca el aviso. |
| 30–40 min | Parada. Comparad el primer verde. ¿Alguien devolvió una constante? ¿Qué evidencia pedía algo más? |
| 40–65 min | Segunda ronda. Continuad con los requisitos que os dé tiempo a explorar. Anotad en el cuaderno una decisión discutible. |
| 65–85 min | Elegid dos versiones en el historial y proyectad sus diferencias. Si otra pareja comparte su JSON, exportad primero vuestra sesión antes de importarlo. |
| 85–90 min | Cada persona escribe qué repetirá en su próximo proyecto y qué pregunta hará antes de aceptar código generado. |

## Cuando se atasca la conversación

- Si el test nace verde, ¿qué cambio en la implementación lo haría fallar? ¿Lo detectaría vuestra prueba?
- Si alguien propone una clase, ¿qué decisión encapsula? ¿Qué alternativa más pequeña podríais probar en dos minutos?
- Si el test falla, ¿podéis explicar el fallo antes de editar la producción?
- Si una pareja termina pronto, exportad la sesión y repetid con una restricción elegida por vosotros. Comparad el momento en que aparece la primera abstracción.

## Para la retrospectiva

En **Logros**, elegid **Del rojo al verde → Ver cambio**. Pedid a la pareja que señale qué línea le exigía el test y qué decisión pudo aplazar. Si alguien consiguió **Test primero** con un verde directo, preguntadle qué decisión anterior lo hizo posible.

Pedid a una pareja que muestre el instante **anterior** a un cambio importante. Que el resto proponga el siguiente test. Después revelad la versión elegida y discutid qué hizo más fácil y qué hizo más difícil.

Evitad clasificar a los equipos por pasos, tiempo, líneas o decisiones. Esas cifras sirven para localizar un cambio interesante. Una pareja que se detiene en el segundo requisito puede tener la mejor historia de la mañana.
