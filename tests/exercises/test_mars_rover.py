"""Play the learner's tests and a different implementation through each step."""

import json
from pathlib import Path

import pytest

from core.kata import practice

ROOT = Path(__file__).resolve().parents[2] / "katas" / "mars-rover"

# Alternative to the reference implementation, with explicit headings and vectors.
ROVER = """def run(commands):
    compass = "NESW"
    offsets = [(0, 1), (1, 0), (0, -1), (-1, 0)]
    x = y = heading = 0
    for command in commands:
        if command in "RL":
            heading = (heading + (1 if command == "R" else -1)) % 4
        else:
            dx, dy = offsets[heading]
            direction = 1 if command == "F" else -1
            x += dx * direction
            y += dy * direction
    return f"{x} {y} {compass[heading]}"
"""


@pytest.fixture
def kata():
    return json.loads((ROOT / "kata.json").read_text())


def check(kata, source, tests, step):
    return practice(
        source,
        tests,
        step,
        contract=(ROOT / "contract.py").read_text(),
        module_name=kata["module"],
        function=kata["function"],
    )


def test_starter_has_an_executable_failing_test(kata):
    result = check(kata, kata["source"], kata["tests"], 0)
    assert result["state"] == "red"
    assert result["checks"][0]["name"] == "test_stationary"
    assert (
        check(kata, 'def run(commands): return "0 0 N"', kata["tests"], 0)["state"]
        == "green"
    )


def test_each_example_test_drives_one_requirement(kata):
    suite = kata["tests"]
    assert len(kata["steps"]) == 5
    for i, step in enumerate(kata["steps"]):
        if i:
            assert check(kata, ROVER, suite, i)["state"] == "weak"
            suite += "\n\n" + step["test"]
        result = check(kata, ROVER, suite, i)
        assert result["state"] == "green", result
        assert result["protected"] == [True] * (i + 1)
        assert len(result["checks"]) == i + 1
        assert step["example"].split(" → ")[0] in suite


def test_reverse_is_relative_to_heading_and_does_not_turn_the_rover(kata):
    tests = kata["tests"] + "\n".join(step["test"] for step in kata["steps"][1:])
    broken = ROVER.replace("in commands:", 'in commands.replace("B", "F"):')
    assert check(kata, broken, tests, 4)["state"] == "red"
    assert (
        check(
            kata,
            ROVER,
            tests
            + """
def test_reverse_west(): assert run("LBB") == "2 0 W"
def test_rectangle(): assert run("FFRFRFFRF") == "0 0 W"
def test_south(): assert run("RRFF") == "0 -2 S"
""",
            4,
        )["state"]
        == "green"
    )
