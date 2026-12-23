import ast

from core.models import Finding

FUNCTIONS = (ast.FunctionDef, ast.AsyncFunctionDef)


def _branches(node):
    if isinstance(node, (*FUNCTIONS, ast.Lambda, ast.ClassDef)):
        return 0
    count = 0
    if isinstance(
        node, (ast.If, ast.IfExp, ast.For, ast.AsyncFor, ast.While, ast.ExceptHandler)
    ):
        count = 1
    elif isinstance(node, ast.BoolOp):
        count = len(node.values) - 1
    elif isinstance(node, ast.comprehension):
        count = 1 + len(node.ifs)
    elif isinstance(node, ast.match_case):
        count = int(node.guard is not None or not isinstance(node.pattern, ast.MatchAs))
    return count + sum(_branches(child) for child in ast.iter_child_nodes(node))


def check_complexity(tree, *, limit):
    findings = []
    for fn in ast.walk(tree):
        if isinstance(fn, FUNCTIONS):
            count = 1 + sum(_branches(stmt) for stmt in fn.body)
            if count > limit:
                findings.append(
                    Finding(
                        "complexity.max_cyclomatic",
                        fn.lineno,
                        {"target": fn.name, "count": count, "max": limit},
                    )
                )
    return findings
