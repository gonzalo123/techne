import ast

from core.rules.srp import check_max_methods


def test_reports_class_exceeding_public_method_limit():
    tree = ast.parse("""
class Invoice:
    def total(self): pass
    def tax(self): pass
    def render(self): pass
    def save(self): pass
""")

    findings = check_max_methods(tree, target="Invoice", max_methods=3)

    assert len(findings) == 1
    finding = findings[0]
    assert finding.rule == "srp.max_methods"
    assert finding.params == {"target": "Invoice", "count": 4, "max": 3}


def test_reports_missing_target_class():
    tree = ast.parse("class Receipt: pass")

    findings = check_max_methods(tree, target="Invoice", max_methods=3)

    assert len(findings) == 1
    finding = findings[0]
    assert finding.rule == "target.class_missing"
    assert finding.params == {"target": "Invoice"}


def test_accepts_exact_method_limit():
    tree = ast.parse("""
class Invoice:
    def total(self): pass
    def tax(self): pass
    def save(self): pass
""")

    findings = check_max_methods(tree, target="Invoice", max_methods=3)

    assert findings == []


def test_counts_only_direct_public_methods_including_async():
    tree = ast.parse("""
class Invoice:
    def __init__(self): pass
    def _render(self): pass
    class Metadata:
        def save(self): pass
    async def total(self): pass
""")
    assert not check_max_methods(tree, target="Invoice", max_methods=1)
    assert (
        check_max_methods(tree, target="Invoice", max_methods=0)[0].params["count"] == 1
    )
