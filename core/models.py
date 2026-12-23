from dataclasses import dataclass


@dataclass(frozen=True)
class Finding:
    rule: str
    line: int | None
    params: dict[str, str | int]
