"""Static design checks for Python exercises."""

import ast

from core.models import Finding

from .complexity import check_complexity
from .dip import check_abstraction, check_injection
from .ocp import check_switch
from .srp import check_max_methods

CLASS_RULES = {
    "ocp.no_type_switch": check_switch,
    "dip.constructor_injection": check_injection,
    "dip.abstraction": check_abstraction,
}


def check_rules(tree: ast.Module, rules: list[dict]) -> list[Finding]:
    findings = []
    for rule in rules:
        name = rule["id"]
        if name == "complexity.max_cyclomatic":
            findings.extend(check_complexity(tree, limit=rule["max"]))
        elif name == "srp.max_methods":
            findings.extend(
                check_max_methods(tree, target=rule["target"], max_methods=rule["max"])
            )
        elif name in CLASS_RULES:
            target = rule["target"]
            cls = next(
                (
                    node
                    for node in tree.body
                    if isinstance(node, ast.ClassDef) and node.name == target
                ),
                None,
            )
            if cls is None:
                issue = Finding("target.class_missing", None, {"target": target})
                if issue not in findings:
                    findings.append(issue)
            else:
                options = {k: v for k, v in rule.items() if k not in ("id", "target")}
                findings.extend(CLASS_RULES[name](tree, cls, **options))
        else:
            raise ValueError(f"Unknown rule: {name}")
    return findings
