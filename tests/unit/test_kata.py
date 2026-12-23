import json
import sys
from pathlib import Path

import pytest

from core.kata import practice

EMPTY = 'from calculator import add\n\ndef test_empty():\n    assert add("") == 0'
ONE = EMPTY + '\n\ndef test_number():\n    assert add("42") == 42'
ZERO = "def add(numbers): return 0"


def check(tests, source=ZERO, step=0):
    contract = (
        Path(__file__).resolve().parents[2] / "katas/string-calculator/contract.py"
    )
    return practice(
        source,
        tests,
        step,
        contract=contract.read_text(),
        module_name="calculator",
        function="add",
    )


def test_minimal_first_green_does_not_require_future_work():
    assert check(EMPTY)["state"] == "green"


def test_first_red_identifies_test_and_line():
    result = check(EMPTY, "def add(numbers): pass")
    assert result["state"] == "red"
    assert result["checks"][0]["line"] == 4
    assert result["checks"][0]["file"] == "tests"
    assert not result["checks"][0]["passed"]


@pytest.mark.parametrize(
    "body", ["pass", "assert True", 'add("")', 'assert add("") is not None']
)
def test_weak_or_empty_tests_are_not_green(body):
    assert check(EMPTY.replace('assert add("") == 0', body))["state"] == "weak"


@pytest.mark.parametrize(
    "body", ["assert False", 'assert add("") == 1', "raise ValueError()"]
)
def test_false_red_must_fail_against_reference(body):
    assert check(EMPTY.replace('assert add("") == 0', body))["state"] == "invalid"


def test_syntax_errors_have_locations_and_never_qualify_as_red():
    for source, tests, file in [
        (ZERO, "def test_a(", "tests"),
        ("def add(", EMPTY, "source"),
    ]:
        result = check(tests, source)
        assert result["state"] == "error"
        assert result["error"]["line"] == 1
        assert result["error"]["file"] == file


def test_new_red_must_preserve_previous_tests():
    assert check(ONE, ZERO, 1)["state"] == "red"
    assert check(ONE, "def add(x): return 42", 1)["state"] == "regression"
    assert check(ONE, "def add(x): return int(x or 0)", 1)["state"] == "green"
    assert check(EMPTY, ZERO, 1)["state"] == "weak"
    assert (
        check(
            ONE.split("def test_empty")[0] + ONE[ONE.index("def test_number") :],
            ZERO,
            1,
        )["state"]
        == "weak"
    )


def test_constant_that_matches_the_learners_example_needs_another_case():
    r = check(ONE, "def add(x): return 42 if x else 0", 1)
    assert r["state"] == "counterexample"
    assert r["example"]["expected"] != 42


def test_imports_restored_and_output_captured_only_once():
    before = sys.modules.get("calculator")
    result = check(EMPTY, 'print("hello")\n' + ZERO)
    assert result["output"] == "hello\n"
    assert sys.modules.get("calculator") is before
    assert json.loads(json.dumps(result)) == result


def test_valid_tests_can_fail_because_a_new_format_raises_value_error():
    tests = ONE + '\n\ndef test_pair(): assert add("2,7") == 9'
    result = check(tests, "def add(x): return int(x or 0)", 2)
    assert result["state"] == "red"
    assert result["checks"][-1]["file"] == "source"


def test_all_six_requirements_and_mutants():
    tests = (
        ONE
        + r"""
def test_pair(): assert add("1,2") == 3
def test_many(): assert add("1,2,3,4") == 10
def test_lines(): assert add("1\n2,3") == 6
def test_delimiter(): assert add("//|\n3|5|10") == 18
"""
    )
    source = r"""
def add(x):
    if not x: return 0
    if x.startswith("//"):
        x = x[4:].replace(x[2], ",")
    return sum(map(int, x.replace("\n", ",").split(",")))
"""
    result = check(tests, source, 5)
    assert result["state"] == "green"
    assert result["protected"] == [True] * 6
    assert result["metrics"]["branches"] == 2
    assert result["metrics"]["tests"] == 6


def test_another_kata_can_supply_the_same_contract_without_changing_the_runner():
    contract = """
EXAMPLES = (("tea",),)

def reference(text):
    return text.upper()

def mutant(index):
    return lambda text: text
"""
    tests = "from words import shout\n\ndef test_tea(): assert shout('tea') == 'TEA'"
    options = {'contract': contract, 'module_name': "words", 'function': "shout"}
    assert practice("def shout(x): pass", tests, 0, **options)["state"] == "red"
    assert (
        practice("def shout(x): return x.upper()", tests, 0, **options)["state"]
        == "green"
    )


def test_production_fingerprint_ignores_formatting_but_not_renames():
    original = check(EMPTY)["structure"]
    assert original == check(EMPTY, "def add(numbers):\n    return 0  # empty")["structure"]
    assert original != check(EMPTY, "def add(text): return 0")["structure"]
