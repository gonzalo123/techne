# Téchne

Taller de TDD y diseño emergente para practicar sin IA, a solas o en un Katayuno. En español e inglés. Todo se ejecuta en el navegador.

[Abrir el taller](https://gonzalo123.github.io/techne/) · [Ver la demo](https://gonzalo123.github.io/techne/demo.html) · [Manifiesto](docs/MANIFIESTO.md) · [Guía para facilitar un Katayuno](docs/KATAYUNO.md) · [Añadir una kata](CONTRIBUTING.md)

![Inicio de Téchne con el catálogo de ejercicios](docs/home.png)

## En la primera visita

**Empezar a practicar** abre String Calculator. **Ver demo** enseña un ciclo de TDD con una votación y una retrospectiva. **Cómo funciona** explica los pasos y el **Manifiesto** cuenta por qué reservamos este rato para practicar sin IA.

La portada permite filtrar las katas de TDD y los ejercicios de refactorización. El logotipo vuelve al inicio desde cualquier práctica. Al regresar, **Continuar** abre la última práctica editada en este navegador. Para las sesiones antiguas sin información de actividad se elige la primera con trabajo guardado según el orden del catálogo. La portada carga solo los datos del catálogo, el idioma y el progreso local. El editor y Python se cargan al entrar en la práctica o la demo.

## Abrir en local

### Desde VS Code

Abre la carpeta raíz con las extensiones **Python** y **Python Debugger** de Microsoft. Pulsa **F5** para iniciar [Téchne · Servidor local](.vscode/launch.json) en la terminal integrada. El navegador no se abre automáticamente.

Abre [http://127.0.0.1:8273/](http://127.0.0.1:8273/) en el navegador que prefieras. Para detener el servidor, pulsa **Mayús + F5**.

### Desde la terminal

Desde la raíz del proyecto, ejecuta este comando con Python 3.

```sh
python3 -m http.server 8273 --bind 127.0.0.1
```

Abre [127.0.0.1:8273](http://127.0.0.1:8273/). El servidor solo entrega archivos. Los módulos ES y el worker necesitan HTTP o HTTPS, así que abrir `index.html` con `file://` no funciona.

La aplicación está lista para servir. Incluye CodeMirror 6, las fuentes IBM Plex y una copia de Pyodide. Node y npm solo se utilizan para las pruebas de navegador y el mantenimiento de dependencias.

## Proyectar la demo

Con el servidor en marcha, abre [la demo guiada](http://127.0.0.1:8273/demo.html) o [la reproducción automática](http://127.0.0.1:8273/demo.html?play=1). También puedes entrar desde **Katas → Demo guiada**. Las nueve escenas recorren los cuatro primeros requisitos. Cada ejecución utiliza el motor de la kata y la copia local de Pyodide. Los editores son de solo lectura y la demo no escribe en el almacenamiento de práctica.

Usa **←** y **→** para navegar, **Espacio** para iniciar o pausar y el icono de pantalla completa para proyectar. En la escena 8 se puede votar en el dispositivo del presentador. Votar pausa el avance automático. Pulsa **Ver resultado** para comprobar la predicción. **Practicar** vuelve al borrador guardado.

Pulsa el **trofeo** para pausar y explorar los logros hasta la escena actual. **Ver cambio** muestra el archivo que cambió y una pregunta para el grupo. Con **Esc** vuelves a la lista y con otro **Esc** a la escena. La retrospectiva final permite revisar cuatro logros. **Kata completa** queda pendiente porque la demo termina en el cuarto requisito de seis.

Los logros se calculan con las mismas reglas que en la práctica. Si saltas hacia adelante, la demo ejecuta las escenas necesarias en el worker y guarda los resultados en memoria hasta que cierres o recargues la página. Retroceder reconstruye el historial hasta esa escena.

## Editar código

![Selección de un nombre de test con doble clic](docs/editor.png)

El doble clic selecciona un identificador completo, incluidos los guiones bajos. Las flechas junto a los números de línea pliegan los bloques. La lupa abre la búsqueda en el archivo correspondiente. Los atajos también están disponibles en **Atajos** en el pie de página.

| Acción | macOS | Windows y Linux |
| --- | --- | --- |
| Ejecutar | ⌘ Enter | Ctrl Enter |
| Buscar y reemplazar | ⌘ F | Ctrl F |
| Añadir la siguiente coincidencia a la selección | ⌘ D | Ctrl D |
| Seleccionar todas las coincidencias | ⌘ ⇧ L | Ctrl Mayús L |
| Comentar o descomentar | ⌘ / | Ctrl / |
| Mover o duplicar una línea | ⌥ ↑/↓ o ⌥ ⇧ ↑/↓ | Alt ↑/↓ o Alt Mayús ↑/↓ |
| Solicitar sugerencias | Ctrl Espacio | Ctrl Espacio |
| Ir al siguiente error del archivo | F8 | F8 |

Las sugerencias se calculan localmente con las palabras clave, las funciones integradas de Python y los nombres del archivo. Usa **Tab** o **Enter** para aceptar y **Esc** para cancelar. Tras ejecutar, los errores con línea conocida aparecen subrayados. Al editar se borran las marcas obsoletas.

## Consola Python

Abre **Consola Python** junto a **Resultados** en cualquier kata o ejercicio. También puedes [abrir String Calculator con la consola visible](http://127.0.0.1:8273/kata.html?kata=string-calculator&panel=console). Antes de ejecutar una expresión, intenta predecir su resultado. Por ejemplo, ¿qué diferencia hay entre `"".split(",")` y `"".split()`? Si descubres un caso que tu código debería cubrir, escribe un test en el editor.

![Consola Python con una copia del ejercicio de facturación](docs/console.png)

**Cargar código** ejecuta una copia del archivo de implementación en la consola. En [el ejercicio de facturación](http://127.0.0.1:8273/refactor.html?exercise=srp-invoice) puedes probar `Invoice([10, 5]).total()`. Si editas el archivo, pulsa **Actualizar copia** para ejecutar la nueva versión. Esto vuelve a definir los nombres del archivo en la sesión actual. Las variables anteriores y las instancias ya creadas pueden seguir ahí. Para empezar de cero, reinicia la consola antes de cargar el archivo.

- **Intro** ejecuta el bloque. **Mayús + Intro** añade una línea. La consola también continúa si detecta un bloque incompleto.
- **↑** y **↓** recorren los últimos 50 comandos. **Ctrl + L** limpia la pantalla y conserva las variables.
- **Ejecutar tests** muestra los resultados y conserva la consola. Las pruebas, el progreso y los logros son independientes de los comandos.

La consola admite código síncrono, sin entrada interactiva mediante `input()` ni `await` de nivel superior. Su historial solo vive en memoria. Al recargar, cambiar de ejercicio o reiniciar se pierde la sesión. Si pulsas **Detener** o superas los 5 segundos por comando, se reinicia el intérprete de la consola y se pierden sus variables.

## Practicar con String Calculator

![String Calculator con editores de tests y producción](docs/string-calculator.png)

Abre [String Calculator](http://127.0.0.1:8273/kata.html?kata=string-calculator) desde la portada o mediante el enlace directo. Los enlaces antiguos con `?kata=` se redirigen al nuevo editor.

1. Empieza en `test_calculator.py`. Sustituye el primer `pass` por `assert add("") == 0` y pulsa **Ctrl + Enter** o **⌘ + Enter**. Antes de cambiar la producción, explica el fallo.
2. En `calculator.py` prueba `return 0` dentro de `add`. Ejecuta otra vez. Ese primer verde basta. Puedes refactorizar o revelar el siguiente requisito.
3. Añade un test por cada comportamiento que descubras. El taller propone seis incrementos y conserva ambos archivos. Si un ejemplo nace verde, estudia por qué. Si prefieres discutir un cambio antes de resolverlo, puedes revelar el siguiente paso con confirmación.
4. Abre **Historial** para seleccionar una versión, compararla con otra y recuperar el código de ambas pestañas. El historial conserva cada ejecución distinta y las recuperaciones. Las notas corresponden a cada paso. Al recuperar una versión se conservan las notas y el resto del historial.
5. En **Sesión** puedes elegir un turno de pareja, anotar una restricción voluntaria, exportar o importar JSON e iniciar otra sesión. El reloj comienza con la primera edición o ejecución y se puede pausar. Al recargar se conserva el tiempo acumulado.
6. Los pasos 2, 4 y 6 ofrecen una retrospectiva. Las preguntas y métricas sirven para debatir. Puedes abrir el **Cuaderno** en cualquier momento.

El borrador se guarda en el navegador. Exporta una copia antes de cambiar de equipo, importar otra sesión o empezar de nuevo. Los JSON incluyen código y notas. Solo se importa una sesión de la misma kata y versión, de hasta 3 MB. La importación no ejecuta el código. Revisa los archivos antes de ejecutarlos. Una sesión muy larga puede agotar la cuota de almacenamiento local.

## Practicar con Mars Rover

Abre **Katas → Mars Rover** o [entra directamente en local](http://127.0.0.1:8273/kata.html?kata=mars-rover). La sesión de cada kata tiene sus propios archivos, historial y logros.

El primer test ya está escrito en `test_rover.py`. Ejecútalo y explica por qué falla. Después de cada verde, añade una prueba para el siguiente requisito. Si os atascáis, **Ver una pista** incluye un test de ejemplo a partir del segundo paso. Podéis copiarlo debajo de los anteriores.

Los cinco pasos permiten comparar formas de interpretar órdenes. Al terminar, revisad el historial. ¿Cuánto costó añadir una orden? ¿Qué simplificaría el patrón Command en este caso y qué coste tendría introducirlo?

## Logros de la sesión

Abre el trofeo del enunciado o pulsa **Logros** durante una retrospectiva. **Ver cambio** compara las dos versiones que dieron lugar al logro y propone una pregunta para debatir. El borrador solo cambia si eliges **Recuperar versión**.

| Logro | Qué detecta el taller |
| --- | --- |
| Primer rojo | Un test válido falla al comprobar el requisito actual. |
| Del rojo al verde | Tras un rojo, cambia la implementación y pasan los mismos tests en el mismo paso. |
| Refactor en verde | En la fase de refactorización cambia la estructura del código Python y los mismos tests siguen pasando. |
| Test primero | Tras un verde, modificas los tests para cubrir el siguiente requisito con la implementación anterior. También cuenta si nace verde. |
| Kata completa | Has conseguido al menos un verde en cada paso. |

Cada logro se calcula a partir del historial local y se conserva al exportar e importar la sesión. Al iniciar una nueva, vuelves a empezar. La aplicación observa las ejecuciones, desconoce el orden de las pulsaciones y confía en el historial importado. Para la refactorización compara el árbol de sintaxis de Python, ignorando comentarios y formato. Necesita dos ejecuciones con esa información. Que pasen los tests deja abierta una pregunta para el equipo. ¿En qué ha mejorado el diseño?

### Qué significa un rojo

`core/kata.py` carga un módulo con tu código y ejecuta las funciones síncronas `test_*` sin argumentos con `assert` de Python. Este pequeño ejecutor no incluye fixtures ni plugins de pytest. String Calculator fija la función pública `add(numbers)` y Mars Rover usa `run(commands)`. El diseño interno queda a tu criterio.

El taller contrasta la suite con una referencia y con una variante defectuosa por cada familia de entradas revelada. Para la primera variante, una cadena vacía produce 1 en vez de 0. Si tu test sigue pasando, falta una comprobación. Si falla con la referencia, merece la pena revisar la expectativa. También se comprueban ejemplos acumulativos para detectar regresiones y sugerir contraejemplos. Es una muestra finita de comportamientos. Las pruebas deben utilizar el contrato público y evitar depender de detalles internos o efectos secundarios.

## Ejercicios de refactorización

En la portada selecciona **Refactorización** y elige una práctica. **Ver tests funcionales** muestra las pruebas que protegen el comportamiento actual. Cada ejecución comprueba también el diseño con casos adicionales. El logotipo de Téchne vuelve a la portada.

| Ejercicio | Comportamiento que se conserva | Prueba de diseño |
| --- | --- | --- |
| SRP · La factura que lo hace todo | Subtotal, IVA y registro de la factura | Sustituye la impresora y el almacén |
| OCP · Descuentos extensibles | Precios normales y premium | Inyecta un cliente con otra política |
| DIP · Un notificador acoplado | Confirmación por correo | Inyecta un buzón y comprueba la llamada y su resultado |
| OCP · [Avisos del Katayuno](http://127.0.0.1:8273/refactor.html?exercise=ocp-katayuno) | Lista y contador de asistentes | Suscribe un observador desconocido y verifica el orden de los avisos |
| CQS · [El aviso que desaparece](http://127.0.0.1:8273/refactor.html?exercise=cqs-inbox) | Leer y descartar en orden | Lee dos veces y descarta sin leer |
| LSP · [¿Gratis o sin precio?](http://127.0.0.1:8273/refactor.html?exercise=lsp-prices) | Consultar un precio conocido | Sustituye el catálogo al consultar un producto gratuito y otro desconocido |
| ISP · [La impresora que no escanea](http://127.0.0.1:8273/refactor.html?exercise=isp-devices) | Imprimir etiquetas y escanear documentos | Crea dispositivos que solo implementan una operación |

Para una ronda corta, elige uno de los tres últimos ejercicios. Antes de ejecutar, cada persona predice el resultado de **Haz la prueba**. Comprobadlo en la consola y escribid allí un `assert` que falle con el código inicial. Tras refactorizar, pulsad **Actualizar copia**, cread una instancia nueva y repetid el mismo `assert`. Comparad qué detecta vuestro ejemplo con lo que cubren los tests visibles.

Pulsa **Ejecutar** o usa **Ctrl + Enter** o **⌘ + Enter**. Los enlaces de línea en los resultados llevan al editor. La pestaña **Solución** muestra la referencia sin sobrescribir el borrador. Puedes arrastrar los separadores en escritorio, moverlos con las flechas o hacer doble clic para recuperar su tamaño inicial.

Se guardan en `localStorage` el idioma, el ejercicio actual, los borradores y los ejercicios superados. **Restablecer** recupera el código inicial y conserva los logros. El progreso es local al navegador y al origen del sitio. Si se borra el almacenamiento del sitio se pierde el progreso.

## Publicar en GitHub Pages

1. Sube el contenido del repositorio a la rama `main`, incluidos `vendor/` y el archivo oculto `.nojekyll`. Este último permite servir los paquetes de Python con sus archivos `__init__.py`.
2. En **Settings → Pages → Build and deployment**, elige **Deploy from a branch**.
3. Selecciona **main** y **/(root)**. Pulsa **Save** y espera a que termine el despliegue. Consulta la [guía de publicación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Abre la URL que muestra Pages. Prueba el primer ciclo de String Calculator. En el menú de katas abre los ejercicios de refactorización y verifica que la factura original muestra **Funcionalidad · Correcto** y **Diseño · Revisar**.

Las rutas propias son relativas al documento o al módulo que las utiliza. Playwright prueba el sitio bajo `/techne/`. El flujo de GitHub Actions en este repositorio comprueba los cambios en cada push y PR. La publicación se configura por separado.

## Pruebas

Para el núcleo usa Python 3.12 o 3.13 en un entorno virtual.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m pytest -q
```

Para las pruebas de navegador usa Node 22 o posterior y Python 3 en el PATH.

```sh
npm ci
npx playwright install chromium
npm test
```

Playwright inicia y cierra su servidor en `127.0.0.1:8272`. Bloquea el CDN para verificar que la copia local basta para resolver los ejercicios. También comprueba los borradores, el cambio de idioma, las rutas bajo un subdirectorio, los errores de sintaxis y la recuperación tras un bucle infinito.

## Cómo se evalúa una entrega

1. `src/kata/` gestiona el catálogo progresivo, los dos editores, los turnos y el historial de versiones. En la vista de refactorización, `src/exercises/repository.js` carga el catálogo y los archivos del ejercicio. La interfaz en `src/ui/` recoge el código y `src/storage/` persiste el progreso.
2. `src/runtime/executor.js` gestiona el Web Worker y controla el tiempo desde el hilo principal. La inicialización queda fuera del límite de ejecución. El límite se configura en `src/config.js` y por defecto es de 5 segundos.
3. `src/runtime/pyodide.js` instala los mismos archivos de `core/` que usa pytest en el sistema de archivos virtual de Pyodide. Se usa Pyodide 0.27.7 desde jsDelivr. Si la carga falla o tarda más de 12 segundos se crea otro worker con la copia local. Para evitar incluso la petición al CDN deja solo la URL local en `runtimeSources`.
4. El worker selecciona el motor según el tipo de práctica. La kata usa `core/kata.py` y el contrato de su carpeta. En refactorización, `core/evaluator.py` analiza el AST, compila el código y llama a `core/runner.py`. Las funciones `test_*` miden funcionalidad. Las funciones `design_*` y las reglas de `core/rules/` miden diseño. El resultado contiene datos serializables, líneas y mensajes. La aplicación no envía las entregas a un evaluador externo.
5. Cada ejecución de tests termina su worker y prepara un intérprete limpio para la siguiente. Esto evita que los cambios en módulos del alumno contaminen otra ejecución, a costa de una nueva inicialización.
6. Al abrir la consola por primera vez, se crea un segundo worker con la copia local de Pyodide. `core/repl.py` conserva el espacio de nombres entre comandos, lo que supone un consumo adicional de memoria mientras se usa la práctica.

## Límites del prototipo

- Las reglas AST son heurísticas. SRP cuenta métodos públicos declarados directamente, incluidos los asíncronos. OCP busca decisiones por tipos y algunos discriminadores habituales. DIP espera una asignación directa a un atributo de instancia y una abstracción local que derive de ABC o Protocol. Una implementación equivalente con alias, decoradores o metaprogramación podría recibir un diagnóstico incorrecto.
- La complejidad empieza en 1 y suma bifurcaciones, bucles, ramas de cortocircuito, manejadores de excepciones, comprensiones y casos de `match` no triviales. Las funciones anidadas se evalúan por separado. Es la métrica del taller y puede diferir de otras herramientas.
- Los ejercicios y las referencias son públicos. Las comprobaciones de comportamiento verifican casos concretos. Los tiempos pueden variar y el código del alumno puede introducir aleatoriedad.
- El worker aísla la ejecución del hilo de la interfaz. No constituye una barrera de seguridad contra código hostil ni impone una cuota de memoria. La salida capturada se limita a 4096 caracteres. Revisa las contribuciones antes de ejecutar sus archivos Python en local.
- El prototipo incluye el intérprete y su biblioteca estándar. No instala paquetes de terceros para resolver ejercicios. La copia de respaldo permite prescindir del CDN mientras el servidor estático siga accesible.

## Contribuir y mantener dependencias

Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para añadir un ejercicio mediante PR. Para actualizar las dependencias distribuidas, actualiza las versiones fijadas en npm y ejecuta `npm run vendor`. Este comando empaqueta CodeMirror como un único módulo ES para el navegador y copia fuentes y runtime. Revisa los avisos de licencia de `vendor/`, sincroniza la versión del CDN y vuelve a ejecutar las dos suites. No se necesita este paso para editar ejercicios ni para desplegar.
