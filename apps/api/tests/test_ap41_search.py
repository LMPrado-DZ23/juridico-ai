from uuid import UUID

import pytest

from dz23_api.ap41_search import (
    MAX_TERM_LENGTH,
    SearchActor,
    SearchAuthorizationError,
    SearchCase,
    SearchErrorCode,
    SearchPage,
    build_search_url,
    search_pages,
)

TENANT_A = UUID("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")
TENANT_B = UUID("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb")
CASE_A = UUID("11111111-1111-4111-8111-111111111111")
CASE_B = UUID("22222222-2222-4222-8222-222222222222")
CASE_B_OTHER_TENANT = UUID("33333333-3333-4333-8333-333333333333")


def _actor(*, role: str = "advogado", permitted: frozenset[UUID] | None = None) -> SearchActor:
    return SearchActor(
        subject="user-a",
        tenant_id=TENANT_A,
        role=role,
        permitted_case_ids=permitted if permitted is not None else frozenset({CASE_A}),
    )


def _cases() -> tuple[SearchCase, ...]:
    return (
        SearchCase(id=CASE_A, tenant_id=TENANT_A),
        SearchCase(id=CASE_B, tenant_id=TENANT_A),
        SearchCase(id=CASE_B_OTHER_TENANT, tenant_id=TENANT_B),
    )


def _pages() -> tuple[SearchPage, ...]:
    return (
        SearchPage(CASE_A, TENANT_A, 4, "A perícia confirmou o dano material no contrato."),
        SearchPage(CASE_B, TENANT_A, 8, "O termo dano material também aparece neste caso."),
        SearchPage(
            CASE_B_OTHER_TENANT,
            TENANT_B,
            2,
            "Dado restrito de outra empresa: dano material.",
        ),
    )


def test_search_in_one_authorized_case_returns_page_and_snippet():
    results = search_pages(
        actor=_actor(), cases=_cases(), pages=_pages(), term="dano material", case_id=CASE_A
    )

    assert [(result.case_id, result.page_number) for result in results] == [(CASE_A, 4)]
    assert "dano material" in results[0].snippet.casefold()


def test_global_search_returns_only_permitted_cases_in_active_tenant():
    results = search_pages(
        actor=_actor(permitted=frozenset({CASE_A, CASE_B, CASE_B_OTHER_TENANT})),
        cases=_cases(),
        pages=_pages(),
        term="dano material",
    )

    assert {result.case_id for result in results} == {CASE_A, CASE_B}
    assert CASE_B_OTHER_TENANT not in {result.case_id for result in results}


def test_case_search_rejects_case_without_permission_without_revealing_existence():
    with pytest.raises(SearchAuthorizationError) as error:
        search_pages(actor=_actor(), cases=_cases(), pages=_pages(), term="dano", case_id=CASE_B)

    assert error.value.code is SearchErrorCode.CASE_NOT_AVAILABLE


def test_case_search_rejects_case_from_another_tenant_even_if_forged_into_permissions():
    with pytest.raises(SearchAuthorizationError) as error:
        search_pages(
            actor=_actor(permitted=frozenset({CASE_B_OTHER_TENANT})),
            cases=_cases(),
            pages=_pages(),
            term="dano",
            case_id=CASE_B_OTHER_TENANT,
        )

    assert error.value.code is SearchErrorCode.CASE_NOT_AVAILABLE


def test_global_search_does_not_return_a_page_outside_tenant_or_case_scope():
    results = search_pages(
        actor=_actor(permitted=frozenset({CASE_A})), cases=_cases(), pages=_pages(), term="dano"
    )

    assert all(result.case_id == CASE_A for result in results)


def test_role_without_search_permission_is_rejected_before_search():
    with pytest.raises(SearchAuthorizationError) as error:
        search_pages(
            actor=_actor(role="leitor_cliente", permitted=frozenset({CASE_A})),
            cases=_cases(),
            pages=_pages(),
            term="dano",
        )

    assert error.value.code is SearchErrorCode.ROLE_NOT_ALLOWED


@pytest.mark.parametrize("term", ["", "   "])
def test_empty_term_is_rejected(term: str):
    with pytest.raises(ValueError, match=SearchErrorCode.EMPTY_TERM.value):
        search_pages(actor=_actor(), cases=_cases(), pages=_pages(), term=term)


def test_excessive_term_is_rejected():
    with pytest.raises(ValueError, match=SearchErrorCode.TERM_TOO_LONG.value):
        search_pages(
            actor=_actor(), cases=_cases(), pages=_pages(), term="x" * (MAX_TERM_LENGTH + 1)
        )


def test_search_term_never_enters_navigation_url():
    term = "segredo jurídico /? &"
    url = build_search_url(case_id=CASE_A)

    assert term not in url
    assert "segredo" not in url
    assert url == f"/casos/{CASE_A}/busca"
    assert build_search_url() == "/busca"


def test_snippet_preserves_original_positions_when_casefold_expands_unicode():
    results = search_pages(
        actor=_actor(),
        cases=_cases(),
        pages=(SearchPage(CASE_A, TENANT_A, 4, "O dano ß material consta na prova."),),
        term="SS MATERIAL",
    )
    assert len(results) == 1
    assert "ß material" in results[0].snippet


def test_search_handles_ten_thousand_synthetic_pages_without_cross_scope_results():
    pages = tuple(
        SearchPage(
            CASE_A if index % 2 == 0 else CASE_B_OTHER_TENANT,
            TENANT_A if index % 2 == 0 else TENANT_B,
            index + 1,
            "termo alvo" if index % 2 == 0 else "termo alvo fora do escopo",
        )
        for index in range(10_000)
    )
    results = search_pages(
        actor=_actor(permitted=frozenset({CASE_A, CASE_B_OTHER_TENANT})),
        cases=_cases(),
        pages=pages,
        term="termo alvo",
        max_results=MAX_TERM_LENGTH - 20,
    )

    assert len(results) == 100
    assert all(result.case_id == CASE_A for result in results)
