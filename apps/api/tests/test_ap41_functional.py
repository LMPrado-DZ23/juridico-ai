from uuid import UUID

import pytest

import dz23_api.ap41_search as ap41_search
from dz23_api.ap41_search import (
    MAX_RESULTS,
    MAX_TERM_LENGTH,
    SearchActor,
    SearchCase,
    SearchPage,
    search_pages,
    validate_term,
)

CASE = UUID(int=1)
OTHER_CASE = UUID(int=2)
TENANT = UUID(int=3)
ACTOR = SearchActor("synthetic", TENANT, "advogado", frozenset({CASE, OTHER_CASE}))
CASES = (SearchCase(CASE, TENANT), SearchCase(OTHER_CASE, TENANT))


def test_order_and_limit_do_not_depend_on_input_order():
    pages = (
        SearchPage(OTHER_CASE, TENANT, 1, "prazo posterior"),
        SearchPage(CASE, TENANT, 9, "prazo nove"),
        SearchPage(CASE, TENANT, 2, "prazo dois"),
    )
    first = search_pages(actor=ACTOR, cases=CASES, pages=pages, term="prazo", max_results=2)
    reversed_result = search_pages(
        actor=ACTOR, cases=CASES, pages=pages[::-1], term="prazo", max_results=2
    )
    assert first == reversed_result
    assert [(item.case_id, item.page_number) for item in first] == [(CASE, 2), (CASE, 9)]


def test_equal_case_and_page_use_text_as_stable_tiebreaker_before_limit():
    first_page = SearchPage(CASE, TENANT, 4, "prazo alfa")
    second_page = SearchPage(CASE, TENANT, 4, "prazo beta")

    first = search_pages(
        actor=ACTOR,
        cases=CASES,
        pages=(second_page, first_page),
        term="prazo",
        max_results=1,
    )
    reversed_result = search_pages(
        actor=ACTOR,
        cases=CASES,
        pages=(first_page, second_page),
        term="prazo",
        max_results=1,
    )

    assert first == reversed_result
    assert first[0].snippet == "prazo alfa"


def test_empty_results_and_literal_term_with_outer_spaces():
    pages = (SearchPage(CASE, TENANT, 1, "A perícia confirmou o prazo."),)
    assert search_pages(actor=ACTOR, cases=CASES, pages=pages, term="inexistente") == ()
    results = search_pages(actor=ACTOR, cases=CASES, pages=pages, term="  PERÍCIA  ")
    assert len(results) == 1
    assert "perícia" in results[0].snippet


@pytest.mark.parametrize("limit", [0, -1, MAX_RESULTS + 1])
def test_result_limit_rejects_out_of_range_values(limit):
    with pytest.raises(ValueError, match="max_results"):
        search_pages(actor=ACTOR, cases=CASES, pages=(), term="prazo", max_results=limit)


def test_term_and_result_limit_valid_boundaries():
    assert validate_term("x" * MAX_TERM_LENGTH) == "x" * MAX_TERM_LENGTH
    with pytest.raises(ValueError, match="term_too_long"):
        validate_term("x" * (MAX_TERM_LENGTH + 1))
    pages = (SearchPage(CASE, TENANT, 1, "prazo"),)
    for limit in (1, MAX_RESULTS):
        assert (
            len(
                search_pages(actor=ACTOR, cases=CASES, pages=pages, term="prazo", max_results=limit)
            )
            == 1
        )


def test_snippets_are_generated_only_for_selected_results(monkeypatch):
    pages = tuple(
        SearchPage(CASE, TENANT, page_number, f"prazo na página {page_number}")
        for page_number in range(MAX_RESULTS, 0, -1)
    )
    calls = []
    original_snippet = ap41_search._snippet

    def counted_snippet(text, term, *, radius=80):
        calls.append((text, term, radius))
        return original_snippet(text, term, radius=radius)

    monkeypatch.setattr(ap41_search, "_snippet", counted_snippet)

    results = search_pages(actor=ACTOR, cases=CASES, pages=pages, term="prazo", max_results=2)

    assert [(result.case_id, result.page_number) for result in results] == [(CASE, 1), (CASE, 2)]
    assert len(calls) == 2
