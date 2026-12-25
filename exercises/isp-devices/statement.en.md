The Katayuno label printer promises to scan. We only discover it cannot when we call `scan()`. The scanner has the opposite problem.
## Try it
Open the console and click Load code. What will `hasattr(LabelPrinter(), "scan")` return? Check your prediction and try `LabelPrinter().scan()`. Then run the tests.
## One decision
What must each device implement to fulfil its contract?
- Define two abstract classes with `ABC` and `@abstractmethod`. `Printer` requires only `print_page(text)` and `Scanner` requires only `scan()`.
- Make `LabelPrinter` inherit from `Printer` and `DeskScanner` from `Scanner`. Keep the constructors and the results of the supported operations.
- Remove unsupported operations, including inherited ones.
## Discuss
Tomorrow a machine that can do both arrives. Which contracts could it fulfil?
