import json

import pytest

from core.repl import Console


def test_expression_results_imports_and_independent_namespaces():
    shell = Console()
    assert shell.run("from math import sqrt\nx = 81")["output"] == ""
    assert shell.run("sqrt(x)")["output"] == "9.0\n"
    assert shell.run("_ + 1")["output"] == "10.0\n"
    assert shell.run('"a,b".split(",")')["output"] == "['a', 'b']\n"
    assert "NameError" in Console().run("x")["exception"]


def test_incomplete_block_waits_without_executing_a_prefix():
    shell = Console()
    assert shell.run("print(1)\ndef twice(x):") == {"incomplete": True}
    assert shell.run("sum([1,") == {"incomplete": True}
    result = shell.run("def twice(x):\n    return x * 2\nprint('ok')\ntwice(3)")
    assert result["output"] == "ok\n6\n"
    assert shell.run("twice(5)")["output"] == "10\n"


@pytest.mark.parametrize(
    "code,error",
    [
        ("1 / 0", "ZeroDivisionError"),
        ("x = )", "SyntaxError"),
        ("raise SystemExit(4)", "SystemExit"),
    ],
)
def test_exceptions_are_reported_without_losing_state(code, error):
    shell = Console()
    shell.run("price = 7")
    result = shell.run(code)
    assert error in result["exception"]
    assert "core/repl.py" not in result["exception"]
    assert shell.run("price")["output"] == "7\n"
    assert json.loads(json.dumps(result)) == result


def test_loading_a_file_is_explicit_and_runs_as_a_script():
    shell = Console()
    shell.run("value = 4")
    result = shell.run("def add(x): return x + 1\n42", filename="calculator.py")
    assert result["output"] == ""
    assert shell.run("add(value)")["output"] == "5\n"
    error = shell.run("if True:", filename="calculator.py")["exception"]
    assert "IndentationError" in error and "calculator.py" in error


def test_output_and_errors_are_bounded_and_stderr_is_captured():
    shell = Console()
    result = shell.run(
        "import sys\nprint('hello', file=sys.stderr)\nraise ValueError('x' * 2000)"
    )
    assert result["output"] == "hello\n"
    assert len(result["exception"]) <= 1000
    assert len(shell.run("print('x' * 5000)")["output"]) <= 4096
