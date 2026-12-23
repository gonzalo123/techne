"""Contract examples and independent faults for the six String Calculator rounds."""

EXAMPLES = (
    ("",),
    ("7", "21", "0"),
    ("1,2", "10,4", "0,6"),
    ("1,2,3", "7,0,10,5", "1,2,3,4,5"),
    ("1\n2", "2,3\n5", "3\n0,4\n6"),
    ("//;\n1;2", "//|\n10|2|3", "//$\n4$5"),
)


def category(text):
    if text.startswith("//"):
        return 5
    if "\n" in text:
        return 4
    if not text:
        return 0
    return min(text.count(",") + 1, 3)


def reference(text):
    if not text:
        return 0
    delimiter = ","
    if text.startswith("//"):
        header, text = text.split("\n", 1)
        delimiter = header[2:]
    return sum(int(part) for line in text.split("\n") for part in line.split(delimiter))


def mutant(index):
    """Introduce an off-by-one error only for the chosen input family."""

    def add(text):
        value = reference(text)
        return value + 1 if category(text) == index else value

    return add
