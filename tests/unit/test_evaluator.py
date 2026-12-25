import json

import pytest

from core.evaluator import evaluate

TESTS = '''
def test_value(app):
    """Valor correcto | Correct value"""
    assert app.value == 42

def design_extension(app):
    """Se puede ampliar | Extensible"""
    assert app.extend(2) == 4
'''


def test_results_keep_functionality_separate_from_design():
    result = evaluate("value = 42", TESTS, [])
    assert result["functional"]["passed"]
    assert not result["design"]["passed"]
    assert "AttributeError" in result["design"]["checks"][0]["error"]
    assert json.loads(json.dumps(result)) == result


def test_all_checks_run_even_after_failure():
    result = evaluate("value = 0\ndef extend(x): return x*2", TESTS, [])
    assert not result["functional"]["passed"]
    assert result["design"]["passed"]


def test_static_failure_keeps_line_number_and_prevents_design_pass():
    result = evaluate(
        "value = 42\ndef extend(x): return x*2 if x else 0",
        TESTS,
        [{"id": "complexity.max_cyclomatic", "max": 1}],
    )
    assert result["functional"]["passed"]
    assert not result["design"]["passed"]
    assert result["design"]["findings"][0]["line"] == 2


@pytest.mark.parametrize(
    ("code", "kind", "line"),
    [
        ("if True", "syntax", 1),
        ("x = 0\ny = 1/x", "runtime", 2),
        ("raise SystemExit()", "runtime", 1),
    ],
)
def test_user_errors_report_location_without_passing(code, kind, line):
    result = evaluate(code, TESTS, [])
    assert result["error"]["kind"] == kind
    assert result["error"]["line"] == line
    assert not result["functional"]["passed"]
    assert not result["design"]["passed"]


def test_output_is_bounded_and_executions_are_independent():
    first = evaluate("print('x'*20000)\nvalue = 42", TESTS, [])
    assert 0 < len(first["output"]) <= 4096
    assert not evaluate("", TESTS, [])["functional"]["passed"]


def test_dataclass_with_forward_annotation_can_resolve_its_module():
    source = """
from __future__ import annotations
from dataclasses import dataclass

@dataclass
class Amount:
    number: int

value = Amount(42).number
"""
    assert evaluate(source, TESTS, [])["functional"]["passed"]


def test_design_can_be_assessed_by_behaviour_alone_but_needs_evidence():
    source = "value = 42\ndef extend(x): return x*2"
    result = evaluate(source, TESTS, [])
    assert result["design"]["passed"]
    assert not result["design"]["static_checked"]
    no_design_checks = evaluate(
        source, "def test_value(app): assert app.value == 42", []
    )
    assert no_design_checks["functional"]["passed"]
    assert not no_design_checks["design"]["passed"]
