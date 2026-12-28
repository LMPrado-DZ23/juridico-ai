from concurrent.futures import ThreadPoolExecutor
from unittest.mock import Mock

import pytest

from dz23_api import diligencia_http as http

ORIGEM = http.DiligenciaOrigem.IBGE


@pytest.mark.parametrize("metodo", ["get_json", "get_xml"])
def test_prazo_expirado_e_invalido_sem_rede(monkeypatch, metodo):
    monkeypatch.setattr(http, "monotonic", lambda: 100.0)
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock()
    monkeypatch.setattr(cliente, "_get", get)
    with pytest.raises(http.DiligenciaPrazoExcedido):
        getattr(cliente, metodo)(ORIGEM, "/a", prazo_final=100)
    for prazo in (float("nan"), float("inf"), True, "100"):
        with pytest.raises(http.DiligenciaEntradaInvalida):
            getattr(cliente, metodo)(ORIGEM, "/a", prazo_final=prazo)
    get.assert_not_called()


def test_orcamento_compartilhado_conta_retries_e_cache(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(side_effect=[(503, b"", None), (200, b"{}", None)])
    monkeypatch.setattr(cliente, "_get", get)
    monkeypatch.setattr(http, "sleep", lambda _: None)
    orcamento = http.OrcamentoTentativas(max_tentativas=2)
    assert cliente.get_json(ORIGEM, "/a", orcamento=orcamento) == {}
    assert cliente.get_json(ORIGEM, "/a", orcamento=orcamento) == {}
    with pytest.raises(http.DiligenciaOrcamentoEsgotado):
        cliente.get_xml(ORIGEM, "/b", orcamento=orcamento)
    assert get.call_count == 2


def test_orcamento_atomico_entre_threads(monkeypatch):
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(return_value=(200, b"{}", None))
    monkeypatch.setattr(cliente, "_get", get)
    orcamento = http.OrcamentoTentativas(5)

    def consultar(_):
        try:
            cliente.get_json(ORIGEM, "/a", cache=False, orcamento=orcamento)
            return True
        except http.DiligenciaOrcamentoEsgotado:
            return False

    with ThreadPoolExecutor(max_workers=8) as pool:
        resultados = list(pool.map(consultar, range(30)))
    assert sum(resultados) == get.call_count == 5


def test_prazo_impede_espera_e_propagado_ao_transporte(monkeypatch):
    monkeypatch.setattr(http, "monotonic", lambda: 100.0)
    sleep = Mock()
    monkeypatch.setattr(http, "sleep", sleep)
    cliente = http.ClienteDiligenciaHTTP()
    get = Mock(return_value=(503, b"", "2"))
    monkeypatch.setattr(cliente, "_get", get)
    with pytest.raises(http.DiligenciaPrazoExcedido):
        cliente.get_json(ORIGEM, "/a", prazo_final=101.0)
    assert get.call_args.kwargs["prazo_final"] == 101.0
    sleep.assert_not_called()


def test_leitura_interrompida_ao_expirar_prazo(monkeypatch):
    relogio = [100.0]
    monkeypatch.setattr(http, "monotonic", lambda: relogio[0])
    conexao = Mock()
    resposta = conexao.getresponse.return_value
    resposta.status = 200
    resposta.getheader.return_value = None

    def ler(_):
        relogio[0] = 102.0
        return b"x"

    resposta.read1.side_effect = ler
    monkeypatch.setattr(http, "_HTTPSPublico", Mock(return_value=conexao))
    cliente = http.ClienteDiligenciaHTTP()
    with pytest.raises(http.DiligenciaPrazoExcedido):
        cliente.get_json(ORIGEM, "/a", prazo_final=101.0)
    conexao.sock.settimeout.assert_called_with(1.0)
    conexao.close.assert_called_once()


@pytest.mark.parametrize("valor", [0, -1, True, 1.5])
def test_orcamento_invalido(valor):
    with pytest.raises(ValueError):
        http.OrcamentoTentativas(valor)


def test_orcamento_esgotado_nao_consume_cota_da_origem():
    import pytest

    from dz23_api.diligencia_http import (
        ClienteDiligenciaHTTP,
        DiligenciaOrcamentoEsgotado,
        DiligenciaOrigem,
        OrcamentoTentativas,
    )

    cliente = ClienteDiligenciaHTTP()
    orcamento = OrcamentoTentativas(1)
    orcamento.consumir()
    with pytest.raises(DiligenciaOrcamentoEsgotado):
        cliente.get_json(DiligenciaOrigem.CROSSREF, "/works", orcamento=orcamento)
    assert not cliente._requests
