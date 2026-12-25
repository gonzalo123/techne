"""Small, stateful Python console. The caller owns its lifetime and timeout."""

import ast
import codeop
import sys
import traceback
from contextlib import redirect_stderr, redirect_stdout
from types import ModuleType

from .runner import Output


def _interactive(source):
    if codeop.compile_command(source, "<console>", "exec") is None:
        return None
    # Compile a whole paste with interactive display semantics for expressions.
    body = ast.parse(source, "<console>").body
    return compile(ast.Interactive(body), "<console>", "single")


def _diagnostic(error):
    message = "".join(traceback.format_exception_only(error)).strip()
    if not isinstance(error, SyntaxError):
        frames = traceback.extract_tb(error.__traceback__)[1:]
        if frames:
            last = frames[-1]
            message = f"{last.filename} · L{last.lineno}\n{message}"
    return message[:1000]


class Console:
    def __init__(self):
        self.module = ModuleType("__console__")

    def _display(self, value):
        if value is not None:
            print(repr(value))
            self.module.__dict__["_"] = value

    def run(self, source, filename=None):
        output = Output()
        result = {}
        name = "__console__"
        previous = sys.modules.get(name)
        hook = sys.displayhook
        try:
            sys.modules[name] = self.module
            sys.displayhook = self._display
            with redirect_stdout(output), redirect_stderr(output):
                code = (
                    compile(source, filename, "exec")
                    if filename
                    else _interactive(source)
                )
                if code is None:
                    return {"incomplete": True}
                exec(code, self.module.__dict__)  # noqa: S102
        except BaseException as exc:  # noqa: BLE001 - keep the REPL alive after SystemExit
            result["exception"] = _diagnostic(exc)
        finally:
            sys.displayhook = hook
            if previous is None:
                sys.modules.pop(name, None)
            else:
                sys.modules[name] = previous
        result["output"] = output.getvalue()
        return result
