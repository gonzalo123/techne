import json
from pathlib import Path
from types import ModuleType

import pytest

ROOT = Path(__file__).resolve().parents[2] / "katas"
IDS = json.loads((ROOT / "catalog.json").read_text())


def test_complete_catalog():
    assert sorted(IDS) == sorted(p.parent.name for p in ROOT.glob("*/kata.json"))


@pytest.mark.parametrize("slug", IDS)
def test_kata_has_a_detectable_fault_per_increment(slug):
    folder = ROOT / slug
    entry = json.loads((folder / "kata.json").read_text())
    assert entry["id"] == slug and entry["version"] >= 1
    if "illustration" in entry:
        assert (folder / entry["illustration"]).is_file()
    if "intro" in entry:
        assert entry["intro"]["es"] and entry["intro"]["en"]
    assert entry["module"].isidentifier() and entry["function"].isidentifier()
    for file in ("source", "tests"):
        compile(entry[file], file, "exec")
    contract = ModuleType("contract")
    exec((folder / "contract.py").read_text(), contract.__dict__)  # noqa: S102
    assert len(contract.EXAMPLES) == len(entry["steps"]) > 0
    for i, step in enumerate(entry["steps"]):
        for label in ("title", "brief", "hint", "question"):
            assert step[label]["es"] and step[label]["en"]
        assert step["example"] and contract.EXAMPLES[i]
        for j, examples in enumerate(contract.EXAMPLES):
            for example in examples:
                changed = contract.mutant(i)(example) != contract.reference(example)
                assert changed == (i == j)
