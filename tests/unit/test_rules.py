import ast

import pytest

from core.rules import check_rules


def check(source, rule, **options):
    return check_rules(ast.parse(source), [{"id": rule, **options}])


@pytest.mark.parametrize(
    "condition", ["isinstance(x, A)", "type(x) is A", "x.kind == 'a'"]
)
def test_ocp_rejects_type_switch(condition):
    source = f"""class Calculator:
    def price(self, x):
        if {condition}: return 1
        elif isinstance(x, B): return 2
        return 0
"""
    (finding,) = check(source, "ocp.no_type_switch", target="Calculator")
    assert finding.rule == "ocp.no_type_switch"
    assert finding.line == 3


def test_ocp_accepts_delegation_and_ordinary_conditions():
    source = """class Calculator:
    def price(self, x):
        if x.amount < 0: return 0
        elif x.amount == 0: return 1
        return x.price()
"""
    assert not check(source, "ocp.no_type_switch", target="Calculator")


def test_complexity_scopes_nested_functions_and_counts_short_circuit():
    source = """def price(x):
    def helper():
        return 1 if x else 2
    if x and x.valid:
        return helper()
"""
    assert not check(source, "complexity.max_cyclomatic", max=3)
    (finding,) = check(source, "complexity.max_cyclomatic", max=2)
    assert finding.params == {"target": "price", "count": 3, "max": 2}


@pytest.mark.parametrize("base", ["ABC", "Protocol"])
def test_injected_abstraction(base):
    source = f"""class Channel({base}): pass
class Orders:
    def __init__(self, *, notifier: 'Channel'):
        self.channel = notifier
"""
    assert not check_rules(ast.parse(source), DIP)


DIP = [
    {"id": "dip." + name, "target": "Orders", "dependency": "notifier"}
    for name in ("constructor_injection", "abstraction")
]


@pytest.mark.parametrize(
    ("argument", "value", "expected"),
    [
        ("", "Email()", {"dip.constructor_injection", "dip.abstraction"}),
        (", notifier: Email", "notifier", {"dip.abstraction"}),
        (", notifier: Channel", "Email()", {"dip.constructor_injection"}),
    ],
)
def test_dip_rejects_hard_wiring(argument, value, expected):
    source = f"""class Channel(ABC): pass
class Email(Channel): pass
class Orders:
    def __init__(self{argument}):
        self.sender = {value}
"""
    assert {f.rule for f in check_rules(ast.parse(source), DIP)} == expected


def test_unknown_rule_fails_loudly():
    with pytest.raises(ValueError, match="typo"):
        check("", "typo")


def test_ocp_does_not_combine_guards_in_different_methods():
    source = """class Calculator:
    def validate(self, x):
        if not isinstance(x, int): raise ValueError()
    def apply(self, x):
        if isinstance(x, str): raise TypeError()
        return x.apply()
"""
    assert not check(source, "ocp.no_type_switch", target="Calculator")


def test_dip_missing_class_is_reported_once():
    issues = check_rules(ast.parse("class Other: pass"), DIP)
    assert [f.rule for f in issues] == ["target.class_missing"]
