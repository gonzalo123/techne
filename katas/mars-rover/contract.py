"""Mars Rover on an infinite grid. Only valid commands are in scope."""

EXAMPLES = (
    ("",),
    ("F", "FFF", "FFFFFFF"),
    ("R", "L", "RR", "LLL", "LR", "RRRR"),
    ("RF", "LF", "FR", "RFR", "FRFF", "RRFF", "FFRFRFFRF", "LRFLF"),
    ("B", "RB", "LBB", "RRB", "FB", "FRBLBF", "BBRFFLB"),
)


def reference(commands):
    position = 0j
    heading = 1j
    for command in commands:
        if command == "R":
            heading *= -1j
        elif command == "L":
            heading *= 1j
        elif command == "F":
            position += heading
        elif command == "B":
            position -= heading
    compass = {1j: "N", 1: "E", -1j: "S", -1: "W"}
    return f"{int(position.real)} {int(position.imag)} {compass[heading]}"


def category(commands):
    if not commands:
        return 0
    if "B" in commands:
        return 4
    if "F" not in commands:
        return 2
    return 1 if set(commands) == {"F"} else 3


def mutant(index):
    """Simulate a bad initial heading or a dropped command for just one family."""

    def run(commands):
        if category(commands) != index:
            return reference(commands)
        if not commands:
            return "0 0 E"
        return reference(commands[:-1])

    return run
