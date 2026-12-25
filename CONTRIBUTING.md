# Contribuir a Téchne

Puedes proponer una kata de TDD o un ejercicio de refactorización mediante una pull request. Para probarlo en tu equipo, sigue la [guía de ejecución local](GUIDE.es.md#abrir-en-local).

## Añadir una kata progresiva

1. Copia `katas/string-calculator/` y añade el nuevo identificador a `katas/catalog.json`. La primera entrada se ofrece en la primera visita. Puedes abrir `kata.html?kata=tu-identificador`.
2. En `kata.json` define `id`, `version`, `title`, `module`, `function` y las plantillas Python de `source` y `tests`. Usa un nombre de módulo libre que no oculte una biblioteca de Python. Incrementa la versión al cambiar el contrato de la sesión.
3. Para cada paso escribe el título, requisito, pista y pregunta en español e inglés. Añade un ejemplo y marca `pause` si conviene una parada para discutir. El último paso abre la retrospectiva completa.
4. Define en `contract.py` una colección `EXAMPLES` con un grupo de valores por paso. El motor actual espera una función pública de un argumento. Usa datos serializables en JSON. Implementa `reference(value)` y `mutant(index)`. La segunda devuelve una función que falla solo para la familia de entradas indicada. Las dos deben ser deterministas y ejecutables con la biblioteca estándar de Pyodide.
5. Comprueba en pytest que el fallo de cada mutante se limita a su requisito. Añade un ciclo de ejemplo y revisa cómo se lee el primer rojo. Las pruebas de navegador del catálogo original suponen que String Calculator es la primera kata.

La portada se genera desde los dos catálogos. En `kata.json` o `exercise.json` puedes añadir `summary.es` y `summary.en` con una descripción breve de lo que se practica. Si omites el resumen, se muestra el título del primer paso o el principio de diseño.

Si entregas un primer test listo para ejecutar, puedes personalizar el mensaje inicial con `intro.es` e `intro.en`. Cada paso admite un campo `test` opcional con código Python que aparece al desplegar la pista. En [Mars Rover](katas/mars-rover/kata.json) puedes ver ambos usos. El campo opcional `illustration` indica el nombre de un SVG en la carpeta de la kata.

## Añadir un ejercicio de refactorización

Copia [Avisos del Katayuno](exercises/ocp-katayuno/) y registra el nuevo identificador en `exercises/catalog.json`. El manifiesto debe cumplir [el esquema](exercises/schema.json). Coloca las funciones `test_*` antes de las funciones `design_*` en `tests.py`. El enunciado muestra el código anterior a la primera función `design_*`. El evaluador ejecuta ambos grupos. Usa una descripción bilingüe separada por `|` en cada docstring.

Ejecuta `python3 -m pytest -q tests/exercises` para comprobar las variantes inicial, correcta y tramposa. Puedes abrir el ejercicio con `refactor.html?exercise=tu-identificador`.

Acota el ejercicio a una decisión. Si puedes comprobarla mediante pruebas de comportamiento, declara `"rules": []` e incluye las funciones `design_*` en `tests.py`. El evaluador requiere al menos una regla o una prueba de diseño para dar el ejercicio por resuelto. [El aviso que desaparece](exercises/cqs-inbox/) muestra cómo plantear una predicción, comprobarla en la consola y cerrar con una pregunta para la pareja.

Para introducir una sigla nueva, añade su significado a `locales/es.json` y `locales/en.json` con la misma clave que uses en `principle`.

La aplicación carga el contrato de la carpeta publicada. Los JSON de sesiones no pueden sustituirlo. Como los contratos y las variantes de ejercicio son código ejecutable, revisa cualquier PR antes de ejecutar sus pruebas en tu equipo.

## Comprobar la propuesta

Sigue la [guía de pruebas](GUIDE.es.md#pruebas) para instalar las dependencias y ejecutar las suites de Python y Playwright. Prueba también el ejercicio en español e inglés.

En la pull request, explica qué decisión de diseño quieres que practique la pareja y qué pregunta llevarías a la retrospectiva. Incluye un ejemplo del comportamiento que detectan los tests.
