import ast

from core.models import Finding


def _type_test(test):
    for node in ast.walk(test):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id in {"isinstance", "issubclass", "type"}
        ):
            return True
        if isinstance(node, ast.Compare):
            left = node.left
            if isinstance(left, ast.Attribute) and left.attr in {
                "kind",
                "type",
                "__class__",
            }:
                return True
    return False


def check_switch(tree, cls):
    # Compare sibling guards in one statement list. Separate methods and nested
    # blocks may validate inputs independently without implementing a switch.
    for parent in ast.walk(cls):
        for _, statements in ast.iter_fields(parent):
            if not isinstance(statements, list):
                continue
            guards = [
                s for s in statements if isinstance(s, ast.If) and _type_test(s.test)
            ]
            for guard in guards:
                if guard.orelse or len(guards) > 1:
                    return [
                        Finding(
                            "ocp.no_type_switch", guard.lineno, {"target": cls.name}
                        )
                    ]
    return []
