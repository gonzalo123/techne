"""Run trusted exercise checks against a fresh submission module."""

import io
import sys
import types


class Output(io.StringIO):
    def write(self, text):
        super().write(text[: max(0, 4096 - self.tell())])
        return len(text)


def describe(exc):
    return f"{type(exc).__name__}: {exc}".rstrip(": ")[:500]


def user_line(exc):
    line = getattr(exc, "lineno", None)
    tb = exc.__traceback__
    while tb:
        if tb.tb_frame.f_code.co_filename == "submission.py":
            line = tb.tb_lineno
        tb = tb.tb_next
    return line


def run_tests(code, tests, result):
    app = types.ModuleType("submission")
    # Dataclasses and forward annotations consult sys.modules during execution.
    previous = sys.modules.get(app.__name__)
    sys.modules[app.__name__] = app
    try:
        _run(app, code, tests, result)
    finally:
        if previous is None:
            sys.modules.pop("submission", None)
        else:
            sys.modules["submission"] = previous


def _run(app, code, tests, result):
    exec(code, app.__dict__)  # noqa: S102
    suite = {}
    exec(compile(tests, "tests.py", "exec"), suite)  # noqa: S102
    for name, fn in suite.items():
        if not callable(fn) or not name.startswith(("test_", "design_")):
            continue
        category = "functional" if name.startswith("test_") else "design"
        label = (fn.__doc__ or name).split("|", 1)
        check = {
            "id": name,
            "label": {"es": label[0].strip(), "en": label[-1].strip()},
            "passed": True,
        }
        try:
            fn(app)
        except BaseException as exc:  # noqa: BLE001 - handle SystemExit in submissions
            check.update(passed=False, error=describe(exc), line=user_line(exc))
        result[category]["checks"].append(check)
