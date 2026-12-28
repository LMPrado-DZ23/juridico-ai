"""Adaptadores CGU e IBGE. A autorização e a seleção da fonte cabem ao chamador.

Referências: https://api.portaldatransparencia.gov.br/v3/api-docs
e https://servicodados.ibge.gov.br/api/docs/localidades .
"""

import re
from dataclasses import dataclass
from typing import Literal

from pydantic import SecretStr

from .diligencia_http import (
    ClienteDiligenciaHTTP,
    DiligenciaEntradaInvalida,
    DiligenciaIndisponivel,
    DiligenciaOrigem,
    DiligenciaRespostaInvalida,
)

CadastroSancoes = Literal["ceis", "cnep"]


@dataclass(frozen=True, slots=True)
class SancaoCGU:
    cadastro: CadastroSancoes
    id: int
    tipo: str | None
    orgao: str | None
    inicio: str | None
    fim: str | None
    processo: str | None


@dataclass(frozen=True, slots=True)
class LocalidadeIBGE:
    id: int
    nome: str
    sigla: str | None = None


_UFS = frozenset(
    "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split()
)


def _texto(obj: dict, campo: str) -> str | None:
    valor = obj.get(campo)
    if valor is None:
        return None
    if not isinstance(valor, str):
        raise DiligenciaRespostaInvalida("Campo textual inválido na fonte.")
    return valor[:500]


def _objeto(valor: object) -> dict:
    if not isinstance(valor, dict):
        raise DiligenciaRespostaInvalida("Registro inválido na fonte.")
    return valor


def _id(valor: object) -> int:
    if type(valor) is not int or valor <= 0:
        raise DiligenciaRespostaInvalida("Identificador inválido na fonte.")
    return valor


def consultar_sancoes_cgu(
    cliente: ClienteDiligenciaHTTP,
    cnpj: str,
    chave: SecretStr | None,
    cadastro: CadastroSancoes,
    pagina: int = 1,
) -> list[SancaoCGU]:
    """Consulta uma página de CEIS ou CNEP. Lista vazia vale só para essa página."""
    if not isinstance(cnpj, str) or not re.fullmatch(r"[A-Za-z0-9./\-\s]+", cnpj):
        raise DiligenciaEntradaInvalida("CNPJ inválido.")
    codigo = re.sub(r"[./\-\s]", "", cnpj).upper()
    if not re.fullmatch(r"[A-Z0-9]{12}[0-9]{2}", codigo):
        raise DiligenciaEntradaInvalida("CNPJ inválido.")
    if cadastro not in ("ceis", "cnep") or type(pagina) is not int or pagina < 1:
        raise DiligenciaEntradaInvalida("Cadastro ou página inválidos.")
    if chave is None or not chave.get_secret_value().strip():
        raise DiligenciaIndisponivel("Credencial da CGU não configurada.")
    payload = cliente.get_json(
        DiligenciaOrigem.CGU,
        f"/api-de-dados/{cadastro}",
        params={"codigoSancionado": codigo, "pagina": pagina},
        headers={"chave-api-dados": chave.get_secret_value()},
        cache=False,
    )
    if not isinstance(payload, list):
        raise DiligenciaRespostaInvalida("Resposta de sanções inválida.")
    resultados = []
    for item in payload:
        registro = _objeto(item)
        sancionado = _objeto(registro.get("sancionado"))
        codigo_fonte = _texto(sancionado, "codigoFormatado")
        if not codigo_fonte or re.sub(r"[./\-\s]", "", codigo_fonte).upper() != codigo:
            raise DiligenciaRespostaInvalida("Documento da sanção diverge da consulta.")
        tipo = registro.get("tipoSancao")
        orgao = registro.get("orgaoSancionador")
        resultados.append(
            SancaoCGU(
                cadastro=cadastro,
                id=_id(registro.get("id")),
                tipo=(
                    _texto(_objeto(tipo), "descricaoResumida")
                    or _texto(_objeto(tipo), "descricaoPortal")
                )
                if tipo is not None
                else None,
                orgao=_texto(_objeto(orgao), "nome") if orgao is not None else None,
                inicio=_texto(registro, "dataInicioSancao"),
                fim=_texto(registro, "dataFimSancao"),
                processo=_texto(registro, "numeroProcesso"),
            )
        )
    return resultados


def _localidades(payload: object, *, estados: bool) -> list[LocalidadeIBGE]:
    if not isinstance(payload, list):
        raise DiligenciaRespostaInvalida("Resposta de localidades inválida.")
    resultados = []
    for item in payload:
        registro = _objeto(item)
        nome = _texto(registro, "nome")
        sigla = _texto(registro, "sigla") if estados else None
        if not nome or (estados and sigla not in _UFS):
            raise DiligenciaRespostaInvalida("Localidade inválida na fonte.")
        resultados.append(LocalidadeIBGE(_id(registro.get("id")), nome, sigla))
    return resultados


def consultar_estados_ibge(cliente: ClienteDiligenciaHTTP) -> list[LocalidadeIBGE]:
    """Lista as unidades da Federação."""
    payload = cliente.get_json(DiligenciaOrigem.IBGE, "/api/v1/localidades/estados")
    return _localidades(payload, estados=True)


def consultar_municipios_ibge(cliente: ClienteDiligenciaHTTP, uf: str) -> list[LocalidadeIBGE]:
    """Lista municípios da UF informada."""
    if not isinstance(uf, str) or uf.upper() not in _UFS:
        raise DiligenciaEntradaInvalida("UF inválida.")
    payload = cliente.get_json(
        DiligenciaOrigem.IBGE, f"/api/v1/localidades/estados/{uf.upper()}/municipios"
    )
    return _localidades(payload, estados=False)
