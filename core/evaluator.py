"""Combine independent static and behavioural checks into a JSON-ready result."""

import ast
from contextlib import redirect_stderr, redirect_stdout
from dataclasses import asdict

from .rules import check_rules
from .runner import Output, describe, run_tests, user_line


def evaluate(source: str, tests: str, rules: list[dict]) -> dict:
    functional = {"passed": False, "checks": []}
    design = {"passed": False, "checks": [], "findings": []}
    result = {"functional": functional, "design": design, "output": "", "error": None}
    try:
        tree = ast.parse(source, "submission.py")
        code = compile(tree, "submission.py", "exec")
    except (SyntaxError, ValueError) as exc:
        result["error"] = {
            "kind": "syntax",
            "line": user_line(exc),
            "message": describe(exc),
        }
        return result

    design["static_checked"] = bool(rules)
    design["findings"] = [asdict(item) for item in check_rules(tree, rules)]
    output = Output()
    with redirect_stdout(output), redirect_stderr(output):
        try:
            run_tests(code, tests, result)
        except BaseException as exc:  # noqa: BLE001 - handle SystemExit in submissions
            result["error"] = {
                "kind": "runtime",
                "line": user_line(exc),
                "message": describe(exc),
            }
        else:
            functional["passed"] = bool(functional["checks"]) and all(
                item["passed"] for item in functional["checks"]
            )
            design["passed"] = (
                bool(rules or design["checks"])
                and not design["findings"]
                and all(item["passed"] for item in design["checks"])
            )
    result["output"] = output.getvalue()
    return result
