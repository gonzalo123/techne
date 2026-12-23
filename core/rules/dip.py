import ast

from core.models import Finding


def _name(node):
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        return node.attr
    if isinstance(node, ast.Constant):
        return node.value


def _constructor(cls, dependency):
    for node in cls.body:
        if isinstance(node, ast.FunctionDef) and node.name == "__init__":
            args = node.args
            for arg in args.posonlyargs + args.args + args.kwonlyargs:
                if arg.arg == dependency:
                    return node, arg
    return None, None


def check_injection(tree, cls, dependency):
    init, _ = _constructor(cls, dependency)
    if init:
        for node in ast.walk(init):
            if isinstance(node, (ast.Assign, ast.AnnAssign)) and isinstance(
                node.value, ast.Name
            ):
                targets = (
                    node.targets if isinstance(node, ast.Assign) else [node.target]
                )
                if node.value.id == dependency and any(
                    isinstance(t, ast.Attribute) and _name(t.value) == "self"
                    for t in targets
                ):
                    return []
    return [
        Finding("dip.constructor_injection", cls.lineno, {"dependency": dependency})
    ]


def check_abstraction(tree, cls, dependency):
    init, arg = _constructor(cls, dependency)
    if arg:
        for node in tree.body:
            if (
                isinstance(node, ast.ClassDef)
                and node.name == _name(arg.annotation)
                and any(_name(base) in {"ABC", "Protocol"} for base in node.bases)
            ):
                return []
    return [
        Finding(
            "dip.abstraction",
            init.lineno if init else cls.lineno,
            {"dependency": dependency},
        )
    ]
