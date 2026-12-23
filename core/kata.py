"""Run a learner's two Python files and separate useful failures from test mistakes."""

import ast
import sys
from contextlib import contextmanager, redirect_stderr, redirect_stdout
from hashlib import sha256
from types import ModuleType

from .runner import Output, describe

FILES = {"<source>": "source", "<tests>": "tests"}


def _error(exc, fallback):
    location = {
        "file": FILES.get(getattr(exc, "filename", ""), fallback),
        "line": getattr(exc, "lineno", None),
        "message": describe(exc),
    }
    trace = exc.__traceback__
    while trace:
        filename = trace.tb_frame.f_code.co_filename
        if filename in FILES:
            location.update(file=FILES[filename], line=trace.tb_lineno)
        trace = trace.tb_next
    return location


@contextmanager
def _submission(name):
    previous = sys.modules.get(name)
    module = ModuleType(name)
    sys.modules[name] = module
    try:
        yield module
    finally:
        if previous is None:
            sys.modules.pop(name, None)
        else:
            sys.modules[name] = previous


def _suite(code):
    namespace = {"__name__": "test_calculator"}
    exec(code, namespace)  # noqa: S102
    checks = []
    for name, fn in list(namespace.items()):
        if not name.startswith("test_") or not callable(fn):
            continue
        row = {"name": name, "passed": True}
        try:
            fn()
        except BaseException as exc:  # noqa: BLE001
            row.update(passed=False, **_error(exc, "tests"))
        checks.append(row)
    return checks


def _failures(tests, contract, fn):
    with _submission(contract.module_name) as module:
        setattr(module, contract.function, fn)
        return {row["name"] for row in _suite(tests) if not row["passed"]}


def _probe(module, step, contract):
    for index, examples in enumerate(contract.EXAMPLES[: step + 1]):
        for text in examples:
            expected = contract.reference(text)
            try:
                value = getattr(module, contract.function)(text)
                if value == expected:
                    continue
                actual = repr(value)[:100]
            except BaseException as exc:  # noqa: BLE001
                actual = describe(exc)
            return {
                "index": index,
                "input": text,
                "expected": expected,
                "actual": actual,
            }
    return None


def _assess(result, tests, step, contract):
    failed = {c["name"] for c in result["checks"] if not c["passed"]}
    invalid = _failures(tests, contract, contract.reference)
    if invalid:
        result["invalid"] = sorted(invalid)
        return "invalid"
    detected = [_failures(tests, contract, contract.mutant(i)) for i in range(step + 1)]
    result["protected"] = [bool(names) for names in detected]
    if not all(detected):
        return "weak"
    example = result["example"]
    if example and example["index"] < step:
        return "regression"
    if failed:
        return "red" if failed & detected[-1] else "regression"
    return "counterexample" if example else "green"


def practice(
    source: str,
    tests: str,
    step: int,
    *,
    contract: str,
    module_name: str,
    function: str,
) -> dict:
    """The host supplies the trusted kata contract separately from the learner's files."""
    spec = ModuleType("kata_contract")
    exec(compile(contract, "contract.py", "exec"), spec.__dict__)  # noqa: S102
    spec.module_name = module_name
    spec.function = function
    if not 0 <= step < len(spec.EXAMPLES):
        raise ValueError("Invalid step")
    output = Output()
    result = {
        "state": "error",
        "checks": [],
        "protected": [],
        "example": None,
        "metrics": {
            "lines": sum(bool(line.strip()) for line in source.splitlines()),
            "branches": 0,
            "tests": 0,
        },
    }
    file = "source"
    try:
        tree = ast.parse(source, "<source>")
        result["structure"] = sha256(ast.dump(tree).encode()).hexdigest()
        result["metrics"]["branches"] = sum(
            isinstance(n, (ast.If, ast.IfExp, ast.For, ast.While, ast.match_case))
            for n in ast.walk(tree)
        )
        code = compile(tree, "<source>", "exec")
        file = "tests"
        suite = compile(tests, "<tests>", "exec")
        with _submission(module_name) as module:
            with redirect_stdout(output), redirect_stderr(output):
                file = "source"
                exec(code, module.__dict__)  # noqa: S102
                file = "tests"
                result["checks"] = _suite(suite)
                result["metrics"]["tests"] = len(result["checks"])
            # Replay silently. Learners only see output from their own run.
            silent = Output()
            with redirect_stdout(silent), redirect_stderr(silent):
                result["example"] = _probe(module, step, spec)
                result["state"] = _assess(result, suite, step, spec)
    except BaseException as exc:  # noqa: BLE001
        result["error"] = _error(exc, file)
    result["output"] = output.getvalue()
    return result
