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
