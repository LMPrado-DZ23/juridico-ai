from datetime import date

import pytest

from dz23_api.deadline_filter import confirmed_deadline_bounds


@pytest.mark.parametrize(
    ("start", "end", "expected"),
    [
        (None, None, (None, None)),
        ("2024-02-29", None, (date(2024, 2, 29), None)),
        (None, "2027-03-15", (None, date(2027, 3, 15))),
        ("2027-03-15", "2027-03-15", (date(2027, 3, 15), date(2027, 3, 15))),
        ("0001-01-01", "9999-12-31", (date.min, date.max)),
    ],
)
def test_civil_bounds(start, end, expected):
    assert confirmed_deadline_bounds(start, end) == expected


@pytest.mark.parametrize(
    ("start", "end"),
    [
        ("2027-02-29", None),
        (None, "2027-04-31"),
        ("20270315", None),
        ("2027-3-15", None),
        ("2027-03-15T00:00:00Z", None),
        ("", None),
        ("0000-01-01", None),
        ("2027-03-16", "2027-03-15"),
    ],
)
def test_rejects_invalid_or_reversed_bounds(start, end):
    with pytest.raises(ValueError):
        confirmed_deadline_bounds(start, end)
