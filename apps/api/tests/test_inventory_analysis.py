from uuid import uuid4

import pytest

from dz23_api.inventory_analysis import classify_document, missing_references


@pytest.mark.parametrize(
    ("name", "title", "expected"),
    [
        ("arquivo.pdf", "DECISÃO\nTexto", "decisao"),
        ("procuracao.pdf", None, "procuracao"),
        ("arquivo.pdf", "Texto sem título", "nao_classificado"),
        ("peticao-a.pdf", "INTIMAÇÃO", "intimacao"),
    ],
)
def test_classification_is_a_conservative_suggestion(name, title, expected):
    assert classify_document(name, title) == expected


def test_missing_reference_keeps_source_and_does_not_match_other_numbers():
    source, attachment = uuid4(), uuid4()
    result = missing_references(
        [(source, "peticao.pdf"), (attachment, "Anexo 10.pdf")],
        [(source, 2, "Conforme Anexo 1 e Anexo 10. Anexo 1."), (source, 3, None)],
    )
    assert result == [(source, 2, "Anexo 1")]


def test_missing_reference_covers_only_named_forms_from_inventory_contract():
    source, invoice = uuid4(), uuid4()
    result = missing_references(
        [(source, "peticao.pdf"), (invoice, "nota-fiscal-reparo.pdf")],
        [
            (
                source,
                4,
                "Conforme a nota fiscal do reparo e a procuração da loja.",
            )
        ],
    )
    assert result == [(source, 4, "Procuração da loja")]


def test_missing_reference_named_form_is_not_reported_when_matching_document_exists():
    source, power_of_attorney = uuid4(), uuid4()
    result = missing_references(
        [
            (source, "peticao.pdf"),
            (power_of_attorney, "Procuracao-da-loja.pdf"),
        ],
        [(source, 5, "Foi juntada a procuração da loja.")],
    )
    assert result == []
