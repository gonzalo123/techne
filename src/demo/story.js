// Each scene changes just one file. The prediction uses the same files as the reveal.
const empty = `from calculator import add

def test_empty():
    assert add("") == 0`;
const single =
  empty +
  `

def test_single():
    assert add("7") == 7`;
const pair =
  single +
  `

def test_pair():
    assert add("1,2") == 3`;
const many =
  pair +
  `

def test_many():
    assert add("1,2,3,4") == 10`;

const zero = `def add(numbers):
    return 0`;
const number = `def add(numbers):
    if not numbers:
        return 0
    return int(numbers)`;
const two = `def add(numbers):
    if not numbers:
        return 0
    if "," in numbers:
        a, b = numbers.split(",")
        return int(a) + int(b)
    return int(numbers)`;
const unified = `def add(numbers):
    if not numbers:
        return 0
    parts = numbers.split(",")
    return sum(int(part) for part in parts)`;

export const story = [
  {
    step: 0,
    phase: "red",
    tests: empty,
    source: "def add(numbers):\n    pass",
    focus: ["tests", 4],
    es: [
      "Empezar por el ejemplo",
      "La cadena vacía debe sumar cero. El test espera 0 y recibe None. Acabamos de comprobar que detecta el comportamiento que falta.",
      "Si el fallo fuera un error de sintaxis, ¿qué sabríamos sobre la suma?",
    ],
    en: [
      "Start with an example",
      "An empty string should add up to zero. Our test expects 0 and gets None. Now we know it detects the missing behaviour.",
      "If we had a syntax error instead, what would we know about the sum?",
    ],
  },
  {
    step: 0,
    phase: "green",
    tests: empty,
    source: zero,
    focus: ["source", 2],
    es: [
      "Una constante basta",
      "Cambiamos solo la función. Con devolver cero pasa el mismo test que acabamos de ver fallar.",
      "¿Qué código escribirías ahora que este ejemplo aún no te pide?",
    ],
    en: [
      "A constant is enough",
      "We change only the function. Returning zero is enough to pass the very test we just saw fail.",
      "What code are you tempted to write that this example does not need yet?",
    ],
  },
  {
    step: 1,
    phase: "red",
    tests: single,
    source: zero,
    focus: ["tests", 7],
    es: [
      "El cero ya no basta",
      "Antes de tocar la función, probamos con el siete. El nuevo test descubre el límite de la constante. El anterior sigue en verde.",
      "¿Qué habríamos aprendido si hubiéramos elegido la cadena «0»?",
    ],
    en: [
      "Zero is no longer enough",
      "Before changing the function, we try seven. The new test exposes the limit of our constant. The previous test still passes.",
      "What would we have learned if we had chosen the string “0”?",
    ],
  },
  {
    step: 1,
    phase: "green",
    tests: single,
    source: number,
    focus: ["source", 4],
    es: [
      "Una decisión pequeña",
      "Conservamos el caso vacío. Para los demás valores que conocemos basta convertir el texto en un entero.",
      "¿Qué parte de la función te parece más probable que cambie?",
    ],
    en: [
      "A small decision",
      "We keep the empty case. For all other inputs we know so far, converting the text to an integer is enough.",
      "Which part of the function seems most likely to change?",
    ],
  },
  {
    step: 2,
    phase: "red",
    tests: pair,
    source: number,
    focus: ["tests", 10],
    es: [
      "Aparece una coma",
      "Ahora pedimos la suma de dos números. El intento de convertir toda la cadena en un entero falla antes de llegar al assert.",
      "¿Qué nos dice el error sobre la suposición que hicimos en el paso anterior?",
    ],
    en: [
      "Enter the comma",
      "Now we ask for the sum of two numbers. Converting the whole string to an integer fails before the assertion can compare the result.",
      "Which assumption from the previous step did the error expose?",
    ],
  },
  {
    step: 2,
    phase: "green",
    tests: pair,
    source: two,
    focus: ["source", 5],
    es: [
      "Dos caminos en verde",
      "Si hay una coma, separamos y sumamos. Si no la hay, convertimos el número directamente. Las tres pruebas pasan.",
      "¿Qué operación comparten los dos caminos?",
    ],
    en: [
      "Two paths to green",
      "With a comma, we split and add. Without one, we convert the number directly. All three tests pass.",
      "What operation do both paths have in common?",
    ],
  },
  {
    step: 2,
    phase: "refactor",
    tests: pair,
    source: unified,
    focus: ["source", 4],
    es: [
      "Una sola forma de sumar",
      "Al separar «7» por comas obtenemos una lista de un elemento. Podemos recorrer las partes en ambos casos. Quitamos una decisión y volvemos a ejecutar los mismos tests.",
      "¿Qué habrías necesitado ver para hacer este cambio con confianza?",
    ],
    en: [
      "One way to add",
      "Splitting “7” on commas produces a list of one item. Both cases can iterate over the parts. We remove a branch and run the same tests.",
      "What would you have needed to see to make this change confidently?",
    ],
  },
  {
    step: 3,
    phase: "predict",
    tests: many,
    source: unified,
    focus: ["tests", 13],
    es: [
      "¿Rojo o verde?",
      "La siguiente petición es sumar cualquier cantidad de números. Añadimos un test con cuatro. La implementación sigue intacta.",
      "Antes de ejecutar, votad en pareja. ¿Qué línea respalda vuestra predicción?",
    ],
    en: [
      "Red or green?",
      "The next request is to add any number of values. We add a test with four. The implementation is unchanged.",
      "Vote with your partner before running the test. Which line supports your prediction?",
    ],
  },
  {
    step: 3,
    phase: "green",
    tests: many,
    source: unified,
    focus: ["tests", 13],
    es: [
      "Cuatro sin tocar la suma",
      "El cuarto test nace en verde. Al unificar los casos de uno y dos números, dejamos de depender de la cantidad de sumandos.",
      "Abrid «Refactor en verde» en el trofeo. ¿Qué línea hizo posible este verde? ¿Qué probaríais después?",
    ],
    en: [
      "Four without changing the sum",
      "The fourth test starts green. By unifying the cases of one and two numbers, we stopped depending on the number of terms.",
      "Open the trophy and review “Refactor on green”. Which line made this test pass? What would you test next?",
    ],
  },
];

export const beforeRefactor = two;
export const afterRefactor = unified;
