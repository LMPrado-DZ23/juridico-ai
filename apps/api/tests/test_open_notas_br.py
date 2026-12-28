"""Contrato HTTP simulado, sem rede ou emissão."""

import json
from datetime import date
from decimal import Decimal
from http.client import IncompleteRead
from uuid import UUID

import pytest

from dz23_api.fiscal_policy import FiscalPolicyError, FiscalTenantPolicy
from dz23_api.open_notas_br import (
    ClienteTomador,
    ErroMotor,
    OpenNotasBr,
    RespostaHTTP,
    Venda,
)

TENANT = UUID("11111111-1111-4111-8111-111111111111")
OUTRO_TENANT = UUID("22222222-2222-4222-8222-222222222222")
POLITICA = FiscalTenantPolicy(tenant_id=TENANT, provider="open_notas_br")


def emitir(motor, dados):
    return motor.emitir_venda(dados, policy=POLITICA, authorized_tenant_id=TENANT)


def venda():
    return Venda(
        evento_id="evento-teste",
        valor=Decimal("150.00"),
        descricao="Serviço de teste",
        competencia="2026-11",
        data_competencia=date(2026, 11, 28),
        cliente=ClienteTomador(nome="Cliente de teste"),
        pedido_id="pedido-teste",
    )


def sucesso(ja_existia=False):
    return {
        "parceiro": "dz23",
        "evento_id": "evento-teste",
        "idempotency_key": "dz23:evento-teste",
        "status": "authorized",
        "ja_existia": ja_existia,
        "invoice_id": "id-teste",
        "chave": None,
    }


def resposta(status, corpo):
    return RespostaHTTP(status, json.dumps(corpo).encode())


@pytest.mark.parametrize("status,repetido", [(201, False), (200, True)])
def test_contrato_e_idempotencia(status, repetido):
    chamadas = []

    def transporte(url, headers, corpo, timeout):
        chamadas.append((url, headers, json.loads(corpo), timeout))
        return resposta(status, sucesso(repetido))

    motor = OpenNotasBr("http://127.0.0.1:8081", lambda _: "sintetica", transporte=transporte)
    resultado = emitir(motor, venda())
    assert resultado.ja_existia is repetido
    assert resultado.invoice_id == "id-teste"
    assert chamadas == [
        (
            "http://127.0.0.1:8081/v1/integracoes/dz23/vendas",
            {"Content-Type": "application/json", "X-API-Key": "sintetica"},
            {
                "evento_id": "evento-teste",
                "valor": "150.00",
                "descricao": "Serviço de teste",
                "competencia": "2026-11",
                "data_competencia": "2026-11-28",
                "cliente": {"nome": "Cliente de teste"},
                "pedido_id": "pedido-teste",
            },
            15.0,
        )
    ]


@pytest.mark.parametrize(
    "origem",
    [
        "https://127.0.0.1:8081",
        "http://example.com:8081",
        "http://192.168.1.1:8081",
        "http://127.0.0.1",
        "http://usuario@127.0.0.1:8081",
        "http://127.0.0.1:8081/caminho",
        "http://127.0.0.1:8081?x=1",
        "http://127.0.0.1:99999",
    ],
)
def test_rejeita_origem_nao_local(origem):
    with pytest.raises(ValueError):
        OpenNotasBr(origem, lambda _: "sintetica")


@pytest.mark.parametrize("valor", [Decimal("0"), Decimal("-1"), Decimal("NaN"), Decimal("1.001")])
def test_rejeita_valor_invalido_antes_do_transporte(valor):
    def proibido(*args):
        pytest.fail("transporte não deveria ser chamado")

    motor = OpenNotasBr("http://127.0.0.1:8081", lambda _: "sintetica", transporte=proibido)
    with pytest.raises(ValueError):
        emitir(motor, Venda("e", valor, "descrição"))


def test_rejeita_competencia_divergente():
    with pytest.raises(ValueError):
        Venda("e", Decimal("1"), "descrição", "2026-11", date(2026, 12, 1)).payload()


@pytest.mark.parametrize(
    "status,codigo,incerto",
    [
        (422, "CERTIFICADO_AUSENTE", False),
        (403, "ESCOPO_INSUFICIENTE", False),
        (409, "IDEMPOTENCIA_EM_ANDAMENTO", True),
        (503, "mensagem sensível", True),
        (302, None, True),
    ],
)
def test_erros_sanitizados_sem_retentativa(status, codigo, incerto):
    chamadas = []

    def transporte(*args):
        chamadas.append(1)
        return resposta(status, {"codigo": codigo, "detail": "conteúdo privado"})

    motor = OpenNotasBr("http://127.0.0.1:8081", lambda _: "sintetica", transporte=transporte)
    with pytest.raises(ErroMotor) as erro:
        emitir(motor, venda())
    assert erro.value.status_http == status
    assert erro.value.resultado_incerto is incerto
    assert erro.value.codigo == (None if status == 503 else codigo)
    assert "privado" not in str(erro.value)
    assert len(chamadas) == 1


@pytest.mark.parametrize("falha", [TimeoutError("privado"), IncompleteRead(b"privado")])
def test_falha_de_transporte_nao_repete_emissao(falha):
    chamadas = []

    def transporte(*args):
        chamadas.append(1)
        raise falha

    motor = OpenNotasBr("http://127.0.0.1:8081", lambda _: "sintetica", transporte=transporte)
    with pytest.raises(ErroMotor) as erro:
        emitir(motor, venda())
    assert erro.value.resultado_incerto
    assert "privado" not in str(erro.value)
    assert len(chamadas) == 1


@pytest.mark.parametrize(
    "corpo", [b"not-json", b"{}", b"x" * 65537], ids=["json-invalido", "incompleto", "grande"]
)
def test_resposta_invalida_exige_reconciliacao(corpo):
    motor = OpenNotasBr(
        "http://127.0.0.1:8081",
        lambda _: "sintetica",
        transporte=lambda *args: RespostaHTTP(201, corpo),
    )
    with pytest.raises(ErroMotor) as erro:
        emitir(motor, venda())
    assert erro.value.resultado_incerto


def test_rejeita_resposta_de_outro_evento():
    dados = sucesso()
    dados["evento_id"] = "outro"
    motor = OpenNotasBr(
        "http://127.0.0.1:8081",
        lambda _: "sintetica",
        transporte=lambda *args: resposta(201, dados),
    )
    with pytest.raises(ErroMotor) as erro:
        emitir(motor, venda())
    assert erro.value.resultado_incerto


@pytest.mark.parametrize(
    "http,existia,status",
    [
        (201, True, "authorized"),
        (200, False, "authorized"),
        (201, False, "cancelled"),
        (201, False, "processing"),
        (200, True, "processing"),
        (200, True, "rejected"),
        (201, False, "error"),
        (200, True, "desconhecido"),
    ],
)
def test_estado_incompativel_exige_reconciliacao(http, existia, status):
    dados = sucesso(existia)
    dados["status"] = status
    motor = OpenNotasBr(
        "http://127.0.0.1:8081",
        lambda _: "sintetica",
        transporte=lambda *args: resposta(http, dados),
    )
    with pytest.raises(ErroMotor) as erro:
        emitir(motor, venda())
    assert erro.value.resultado_incerto


def test_repeticao_de_nota_cancelada_preserva_estado():
    dados = sucesso(True)
    dados["status"] = "cancelled"
    motor = OpenNotasBr(
        "http://127.0.0.1:8081",
        lambda _: "sintetica",
        transporte=lambda *args: resposta(200, dados),
    )
    resultado = emitir(motor, venda())
    assert resultado.ja_existia is True
    assert resultado.status == "cancelled"


def test_chave_invalida_nao_vai_ao_transporte():
    def proibido(*args):
        pytest.fail("transporte não deveria ser chamado")

    motor = OpenNotasBr("http://127.0.0.1:8081", lambda _: "", transporte=proibido)
    with pytest.raises(ValueError):
        emitir(motor, venda())


@pytest.mark.parametrize(
    "policy,tenant",
    [
        (FiscalTenantPolicy(tenant_id=TENANT, provider=None), TENANT),
        (FiscalTenantPolicy(tenant_id=TENANT, provider="opennota"), TENANT),
        (FiscalTenantPolicy(tenant_id=TENANT, provider="fiscal_contora"), TENANT),
        (POLITICA, OUTRO_TENANT),
    ],
)
def test_politica_nega_antes_de_credencial_e_http(policy, tenant):
    def proibido(*args):
        pytest.fail("credencial e transporte não devem ser acessados")

    motor = OpenNotasBr("http://127.0.0.1:8081", proibido, transporte=proibido)
    with pytest.raises(FiscalPolicyError, match="provedor_nao_autorizado"):
        motor.emitir_venda(venda(), policy=policy, authorized_tenant_id=tenant)


def test_credencial_recebe_tenant_autorizado():
    tenants = []

    def obter_chave(tenant):
        tenants.append(tenant)
        return "sintetica"

    motor = OpenNotasBr(
        "http://127.0.0.1:8081",
        obter_chave,
        transporte=lambda *args: resposta(201, sucesso()),
    )
    emitir(motor, venda())
    assert tenants == [TENANT]
