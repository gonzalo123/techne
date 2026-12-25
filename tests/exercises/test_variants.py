import json
from pathlib import Path

import jsonschema
import pytest

from core.evaluator import evaluate

ROOT = Path(__file__).resolve().parents[2] / "exercises"
IDS = json.loads((ROOT / "catalog.json").read_text())["exercises"]


def test_catalog_is_complete():
    assert sorted(IDS) == sorted(p.parent.name for p in ROOT.glob("*/exercise.json"))


@pytest.mark.parametrize("slug", IDS)
def test_manifest(slug):
    folder = ROOT / slug
    entry = json.loads((folder / "exercise.json").read_text())
    jsonschema.validate(entry, json.loads((ROOT / "schema.json").read_text()))
    assert slug == entry["id"]
    if "illustration" in entry:
        assert (folder / entry["illustration"]).is_file()
    tests = (folder / entry["tests"]).read_text()
    public, _, private = tests.partition("def design_")
    assert "def test_" in public and "def test_" not in private
    for field in [entry["statement"], entry["solution"]["explanation"]]:
        for language in ("es", "en"):
            assert (folder / field[language]).read_text().strip()


@pytest.mark.parametrize("slug", IDS)
@pytest.mark.parametrize("variant", ["starter", "solution", "cheating"])
def test_variant(slug, variant):
    folder = ROOT / slug
    entry = json.loads((folder / "exercise.json").read_text())
    expected = entry["variants"][variant]
    files = {
        "starter": entry["starter"],
        "solution": entry["solution"]["code"],
        "cheating": entry["variants"]["cheating"]["code"],
    }
    result = evaluate(
        (folder / files[variant]).read_text(),
        (folder / entry["tests"]).read_text(),
        entry["rules"],
    )
    assert result["error"] is None, result
    assert result["functional"]["checks"]
    for category in ("functional", "design"):
        assert result[category]["passed"] is expected[category], result
    if variant == "cheating":
        assert result["functional"]["passed"] and not result["design"]["passed"]
    if variant == "solution":
        assert result["functional"]["passed"] and result["design"]["passed"]


def test_dip_requires_a_send_contract():
    folder = ROOT / "dip-notifications"
    source = """
from typing import Protocol

class Empty(Protocol): pass

class Email:
    def send(self, message):
        return f"email: {message}"

class OrderService:
    def __init__(self, notifier: Empty):
        self.notifier = notifier
    def confirm(self, order_id):
        return self.notifier.send(f"Order {order_id}")
"""
    entry = json.loads((folder / "exercise.json").read_text())
    result = evaluate(source, (folder / "tests.py").read_text(), entry["rules"])
    assert result["functional"]["passed"] and not result["design"]["passed"]


def test_translations_match():
    locales = ROOT.parent / "locales"
    es, en = [
        json.loads((locales / (lang + ".json")).read_text()) for lang in ("es", "en")
    ]
    assert es.keys() == en.keys()
    assert all(es.values()) and all(en.values())


def test_room_must_accept_an_unknown_subscriber_even_without_type_checks():
    folder = ROOT / "ocp-katayuno"
    entry = json.loads((folder / "exercise.json").read_text())
    result = evaluate(
        (folder / "cheating.py").read_text(),
        (folder / "tests.py").read_text(),
        entry["rules"],
    )
    assert result["functional"]["passed"]
    assert not result["design"]["findings"]
    failed = {c["id"] for c in result["design"]["checks"] if not c["passed"]}
    assert "design_new_observer" in failed


@pytest.mark.parametrize(
    ("slug", "starter_failure", "cheating_failure"),
    [
        ("cqs-inbox", "design_repeat_preview", "design_command_result"),
        ("lsp-prices", "design_missing", "design_free"),
        ("isp-devices", "design_printer_only", "design_unused_operations"),
    ],
)
def test_one_design_decision_at_a_time(slug, starter_failure, cheating_failure):
    assert slug in IDS
    folder = ROOT / slug
    entry = json.loads((folder / "exercise.json").read_text())
    for name, failure in [("starter", starter_failure), ("cheating", cheating_failure)]:
        result = evaluate(
            (folder / f"{name}.py").read_text(),
            (folder / entry["tests"]).read_text(),
            entry["rules"],
        )
        assert result["functional"]["passed"]
        checks = result["design"]["checks"]
        assert failure in {c["id"] for c in checks if not c["passed"]}
        assert all(c["label"]["en"] != c["label"]["es"] for c in checks)
