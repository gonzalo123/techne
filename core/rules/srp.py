import ast

from core.models import Finding


def _count_public_methods(node: ast.ClassDef) -> int:
    return sum(
        isinstance(member, (ast.FunctionDef, ast.AsyncFunctionDef))
        and not member.name.startswith("_")
        for member in node.body
    )


def check_max_methods(
    tree: ast.Module, *, target: str, max_methods: int
) -> list[Finding]:
    classes = [
        node
        for node in tree.body
        if isinstance(node, ast.ClassDef) and node.name == target
    ]
    if not classes:
        return [
            Finding(rule="target.class_missing", line=None, params={"target": target})
        ]

    for node in classes:
        count = _count_public_methods(node)
        if count > max_methods:
            return [
                Finding(
                    rule="srp.max_methods",
                    line=node.lineno,
                    params={"target": target, "count": count, "max": max_methods},
                )
            ]
    return []
