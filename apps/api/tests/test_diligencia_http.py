import socket
from unittest.mock import Mock

import pytest

from dz23_api import diligencia_http as http

ORIGEM = http.DiligenciaOrigem.CGU


def test_origens_e_entrada_restritas(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    monkeypatch.setattr(cliente, "_get", lambda *args: pytest.fail("rede inesperada"))
    assert len(http.DiligenciaOrigem) == 13
    for caminho in ("https://example.org", "//example.org", "/../x", "/x?key=y", "/%2e/x", "/x\n"):
        with pytest.raises(http.DiligenciaEntradaInvalida):
            cliente.get_json(ORIGEM, caminho)
    with pytest.raises(http.DiligenciaEntradaInvalida):
        cliente.get_json("https://example.org", "/")
    with pytest.raises(http.DiligenciaEntradaInvalida):
        cliente.get_json(ORIGEM, "/", headers={"Authorization": "x\r\nHost: evil"})
    with pytest.raises(http.DiligenciaEntradaInvalida):
        cliente.get_json(http.DiligenciaOrigem.IBGE, "/", headers={"chave-api-dados": "secret"})
    with pytest.raises(http.DiligenciaEntradaInvalida):
        cliente.get_json(http.DiligenciaOrigem.IBGE, "/", headers={"Authorization": "secret"})


def test_headers_so_backend_sem_cache_e_parametros_codificados(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(return_value=(200, b'{"ok":true}', None))
    monkeypatch.setattr(cliente, "_get", get)
    for _ in range(2):
        assert cliente.get_json(
            ORIGEM,
            "/api-de-dados/ceis",
            params={"nome": "a & b"},
            headers={"chave-api-dados": "synthetic"},
        ) == {"ok": True}
    assert get.call_count == 2
    host, target, headers, _ = get.call_args.args
    assert host == "api.portaldatransparencia.gov.br"
    assert target.endswith("?nome=a+%26+b")
    assert headers["chave-api-dados"] == "synthetic"
    assert not cliente._cache


def test_cache_ttl_lru_e_copia_independente(monkeypatch):
    clock = [100.0]
    monkeypatch.setattr(http, "monotonic", lambda: clock[0])
    cliente = http.ClienteDiligenciaHTTP({ORIGEM: http.PoliticaDiligencia(ttl=5)}, max_cache=1)
    get = Mock(return_value=(200, b'{"items":[]}', None))
    monkeypatch.setattr(cliente, "_get", get)
    cliente.get_json(ORIGEM, "/a")["items"].append(1)
    assert cliente.get_json(ORIGEM, "/a") == {"items": []}
    assert get.call_count == 1
    cliente.get_json(ORIGEM, "/b")
    cliente.get_json(ORIGEM, "/a")
    clock[0] += 6
    cliente.get_json(ORIGEM, "/a")
    assert get.call_count == 4


def test_cache_desativado_nao_le_nem_grava(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(side_effect=[(200, b"1", None), (200, b"2", None), (200, b"3", None)])
    monkeypatch.setattr(cliente, "_get", get)
    assert cliente.get_json(ORIGEM, "/a") == 1
    assert cliente.get_json(ORIGEM, "/a", cache=False) == 2
    assert cliente.get_json(ORIGEM, "/b", cache=False) == 3
    assert cliente.get_json(ORIGEM, "/a") == 1
    assert len(cliente._cache) == 1


def test_retry_limitado_e_rate_limit(monkeypatch):
    waits = []
    monkeypatch.setattr(http, "sleep", waits.append)
    cliente = http.ClienteDiligenciaHTTP({ORIGEM: http.PoliticaDiligencia(consultas_por_minuto=3)})
    get = Mock(side_effect=[(429, b"", "1"), (503, b"", None), (200, b"[]", None)])
    monkeypatch.setattr(cliente, "_get", get)
    assert cliente.get_json(ORIGEM, "/a") == []
    assert waits == [1, 1]
    with pytest.raises(http.DiligenciaLimite) as error:
        cliente.get_json(ORIGEM, "/b")
    assert error.value.aguarde > 0
    assert get.call_count == 3


@pytest.mark.parametrize(
    ("response", "exception"),
    [
        ((302, b"", None), http.DiligenciaRedirecionamento),
        ((403, b"", None), http.DiligenciaHTTPStatus),
        ((200, b"not-json", None), http.DiligenciaRespostaInvalida),
        ((429, b"", "120"), http.DiligenciaLimite),
    ],
)
def test_falhas_tipadas_sem_segredos(monkeypatch, response, exception):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(return_value=response)
    monkeypatch.setattr(cliente, "_get", get)
    with pytest.raises(exception) as error:
        cliente.get_json(ORIGEM, "/a", headers={"Authorization": "synthetic-secret"})
    assert "synthetic-secret" not in str(error.value)
    assert get.call_count == 1


def test_falha_de_rede_sanitizada(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    monkeypatch.setattr(cliente, "_get", Mock(side_effect=OSError("synthetic-secret")))
    with pytest.raises(http.DiligenciaIndisponivel) as error:
        cliente.get_json(ORIGEM, "/a")
    assert "synthetic-secret" not in str(error.value)


def test_dns_privado_ou_misto_recusado(monkeypatch):
    monkeypatch.setattr(
        socket,
        "getaddrinfo",
        lambda *args, **kwargs: [
            (socket.AF_INET, socket.SOCK_STREAM, 6, "", (ip, 443))
            for ip in ("8.8.8.8", "127.0.0.1")
        ],
    )
    monkeypatch.setattr(socket, "socket", lambda *args: pytest.fail("conexão indevida"))
    with pytest.raises(OSError, match="recusado"):
        http._HTTPSPublico("example.org", timeout=1).connect()


def test_politica_rejeita_limites_invalidos():
    with pytest.raises(ValueError):
        http.PoliticaDiligencia(tentativas=100)
    with pytest.raises(ValueError):
        http.PoliticaDiligencia(ttl=-1)


@pytest.mark.parametrize(
    ("origem", "host"),
    [
        (http.DiligenciaOrigem.LEXML, "www.lexml.gov.br"),
        (http.DiligenciaOrigem.GOOGLE_BOOKS, "www.googleapis.com"),
        (http.DiligenciaOrigem.OPEN_LIBRARY, "openlibrary.org"),
        (http.DiligenciaOrigem.OPENALEX, "api.openalex.org"),
        (http.DiligenciaOrigem.CROSSREF, "api.crossref.org"),
    ],
)
def test_novas_origens_fixas(monkeypatch, origem, host):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(return_value=(200, b"{}", None))
    monkeypatch.setattr(cliente, "_get", get)
    cliente.get_json(origem, "/")
    assert get.call_args.args[0] == host


def test_google_books_chave_sintetica_sem_cache(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(return_value=(200, b"{}", None))
    monkeypatch.setattr(cliente, "_get", get)
    for _ in range(2):
        cliente.get_json(
            http.DiligenciaOrigem.GOOGLE_BOOKS,
            "/books/v1/volumes",
            params={"q": "termo sintético", "key": "synthetic-key"},
            cache=False,
        )
    assert get.call_count == 2
    assert "key=synthetic-key" in get.call_args.args[1]
    assert not cliente._cache
    cliente.get_json(http.DiligenciaOrigem.GOOGLE_BOOKS, "/", params={"key": "synthetic-key"})
    assert not cliente._cache


def test_xml_sru_sem_cache_com_retry(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(
        side_effect=[
            (503, b"", None),
            (200, b'<r xmlns="urn:sru"><n>1</n></r>', None),
            (200, b"<r/>", None),
        ]
    )
    monkeypatch.setattr(cliente, "_get", get)
    monkeypatch.setattr(http, "sleep", lambda _: None)
    root = cliente.get_xml(http.DiligenciaOrigem.LEXML, "/busca/SRU", params={"query": "teste"})
    assert root.tag == "{urn:sru}r"
    assert root.find("{urn:sru}n").text == "1"
    assert get.call_args.args[0] == "www.lexml.gov.br"
    assert "application/xml" in get.call_args.args[2]["Accept"]
    assert cliente.get_xml(http.DiligenciaOrigem.LEXML, "/busca/SRU").tag == "r"
    assert not cliente._cache
    with pytest.raises(http.DiligenciaEntradaInvalida):
        cliente.get_xml(http.DiligenciaOrigem.LEXML, "/", cache=True)


@pytest.mark.parametrize(
    "body",
    [
        b'<!DOCTYPE r [<!ENTITY x "expanded">]><r>&x;</r>',
        b'<!DOCTYPE r SYSTEM "https://example.org/external"><r/>',
        '<!DOCTYPE r [<!ENTITY x "expanded">]><r>&x;</r>'.encode("utf-16"),
        b'<!ENTITY x "expanded"><r/>',
        b"<r><broken></r>",
    ],
)
def test_xml_rejeita_dtd_entity_e_malformado(monkeypatch, body):
    cliente = http.ClienteDiligenciaHTTP()
    monkeypatch.setattr(cliente, "_get", Mock(return_value=(200, body, None)))
    with pytest.raises(http.DiligenciaRespostaInvalida):
        cliente.get_xml(http.DiligenciaOrigem.LEXML, "/busca/SRU")
