"""Fail-closed protection for text that could leave a case.

This module deliberately has no network, provider, persistence, or route code.
It is the pure boundary used by a future gateway.  A caller must run this
boundary immediately before every external transmission.
"""

from __future__ import annotations

import hashlib
import hmac
import re
from dataclasses import dataclass
from enum import IntEnum


class OutboundBlockedError(ValueError):
    """Raised whenever the protection boundary cannot prove that sending is safe."""


class SecrecyLevel(IntEnum):
    NEVER_LEAVES = 1
    BLOCKED_BY_DEFAULT = 2
    CONDITIONED = 3
    STANDARD = 4


@dataclass(frozen=True, slots=True)
class CaseSecrecy:
    """Case flags supplied by the authenticated case service."""

    secret_justice: bool = False
    child_or_adolescent: bool = False
    protected_victim: bool = False
    confidential_inquiry: bool = False
    compliance_whistleblower: bool = False
    sensitive_data: bool = False

    @property
    def level(self) -> SecrecyLevel:
        if (
            self.child_or_adolescent
            or self.protected_victim
            or self.confidential_inquiry
            or self.compliance_whistleblower
        ):
            return SecrecyLevel.NEVER_LEAVES
        if self.secret_justice:
            return SecrecyLevel.BLOCKED_BY_DEFAULT
        if self.sensitive_data:
            return SecrecyLevel.CONDITIONED
        return SecrecyLevel.STANDARD


@dataclass(frozen=True, slots=True)
class OutboundAuthorization:
    """Explicit, auditable decisions required for sensitive external sends."""

    local_model: bool = False
    level2_external_release: bool = False
    lawyer_confirmed: bool = False
    admin_provider_release: bool = False
    contract_and_region_approved: bool = False
    exact_text_reviewed: bool = False
    sensitive_provider_approved: bool = False
    detector_uncertain: bool = False


@dataclass(frozen=True, slots=True)
class PseudonymizedPayload:
    text: str
    level: SecrecyLevel
    privacy_notice: str = (
        "Conteúdo pseudonimizado para reduzir exposição; isso não é anonimato "
        "e não garante que uma pessoa não possa ser reidentificada."
    )


_CPF = re.compile(r"(?<!\d)\d{3}[. ]?\d{3}[. ]?\d{3}[- ]?\d{2}(?!\d)")
_CNPJ = re.compile(r"(?<!\d)\d{2}[. ]?\d{3}[. ]?\d{3}[/ ]?\d{4}[- ]?\d{2}(?!\d)")
_RG = re.compile(
    r"(?i)\b(?:rg|registro\s+geral)\s*[:#-]?\s*"
    r"(?:[0-9]{1,2}[. ]?)?[0-9]{3}[. ]?[0-9]{3}[- ]?[0-9X]\b"
)
_EMAIL = re.compile(r"(?i)(?<![\w.+-])([\w.+-]+@[\w-]+(?:\.[\w-]+)+)(?![\w.-])")
_PHONE = re.compile(r"(?<!\d)(?:\+?55[ .-]?)?(?:\(?\d{2}\)?[ .-]?)?9?\d{4}[ .-]?\d{4}(?!\d)")
_ACCOUNT = re.compile(
    r"(?i)\b(?:conta|ag[eê]ncia)\s*(?:corrente|banc[aá]ria)?\s*[:#-]?\s*\d[\d .-]{4,}\b"
)
_CARD = re.compile(r"(?<!\d)(?:\d[ -]?){13,19}(?!\d)")
_PLATE = re.compile(r"(?i)(?<![A-Z0-9])[A-Z]{3}[- ]?\d[A-Z0-9]\d{2}(?![A-Z0-9])")
_PROCESS = re.compile(r"(?<!\d)\d{7}[-.]?\d{2}[-.]?\d{4}[-.]?\d[.-]?\d{2}[-.]?\d{4}(?!\d)")
_ADDRESS = re.compile(
    r"(?i)\b(?:rua|avenida|av\.?|travessa|alameda|rodovia|pra[cç]a)\s+[^,;\n]{3,80}"
)
_NAMED_FIELD = re.compile(
    r"(?im)^(?P<label>nome|parte|autor|r[eé]u|v[ií]tima|cliente)\s*:\s*(?P<value>[^\n,;]{2,80})"
)
_PERSONAL_MARKER = re.compile(
    r"(?i)\b(?:cpf|cnpj|rg|oab|e-?mail|telefone|celular|conta|cart[aã]o)\b"
)
_STRUCTURED_RESIDUALS = (
    _CPF,
    _CNPJ,
    _RG,
    _EMAIL,
    _PHONE,
    _ACCOUNT,
    _CARD,
    _PLATE,
    _PROCESS,
)


def _marker(case_id: str, category: str, value: str, key: bytes) -> str:
    if not case_id or not key:
        raise OutboundBlockedError("pseudonimização sem escopo de caso ou chave de empresa")
    digest = hmac.new(
        key,
        f"{case_id}:{category}:{value.casefold()}".encode(),
        hashlib.sha256,
    ).hexdigest()[:16]
    return f"[{category.upper()}_{digest}]"


def _replace(pattern: re.Pattern[str], text: str, category: str, case_id: str, key: bytes) -> str:
    return pattern.sub(
        lambda match: _marker(case_id, category, match.group(0), key),
        text,
    )


def pseudonymize(text: str, *, case_id: str, company_key: bytes) -> str:
    """Replace directly identifying values with deterministic, case-scoped markers."""

    if not isinstance(text, str) or not text.strip():
        raise OutboundBlockedError("payload vazio ou inválido")
    if not isinstance(company_key, bytes) or len(company_key) < 32:
        raise OutboundBlockedError("chave de pseudonimização inválida")

    result = text
    for pattern, category in (
        (_CPF, "cpf"),
        (_CNPJ, "cnpj"),
        (_RG, "rg"),
        (_EMAIL, "email"),
        (_PHONE, "telefone"),
        (_ACCOUNT, "conta"),
        (_CARD, "cartao"),
        (_PLATE, "placa"),
        (_PROCESS, "processo"),
        (_ADDRESS, "endereco"),
    ):
        result = _replace(pattern, result, category, case_id, company_key)

    def replace_name(match: re.Match[str]) -> str:
        marker = _marker(case_id, "pessoa", match.group("value"), company_key)
        return f"{match.group('label')}: {marker}"

    return _NAMED_FIELD.sub(replace_name, result)


def _has_structured_residual(text: str) -> bool:
    return any(pattern.search(text) for pattern in _STRUCTURED_RESIDUALS)


def inspect_before_send(
    text: str,
    *,
    case_id: str,
    secrecy: CaseSecrecy,
    authorization: OutboundAuthorization,
    company_key: bytes,
) -> PseudonymizedPayload:
    """Inspect and pseudonymize one payload immediately before external sending.

    The function returns a payload only after every applicable condition passes.
    It does not send anything and never returns the reidentification map.
    """

    if authorization.detector_uncertain:
        raise OutboundBlockedError("detector em dúvida: envio bloqueado")

    level = secrecy.level
    if level is SecrecyLevel.NEVER_LEAVES and not authorization.local_model:
        raise OutboundBlockedError("conteúdo de nível 1 nunca sai para provedor externo")

    if level is SecrecyLevel.BLOCKED_BY_DEFAULT and not authorization.local_model:
        required = (
            authorization.level2_external_release,
            authorization.lawyer_confirmed,
            authorization.admin_provider_release,
            authorization.contract_and_region_approved,
            authorization.exact_text_reviewed,
        )
        if not all(required):
            raise OutboundBlockedError("caso de nível 2 sem todas as liberações registradas")

    if level is SecrecyLevel.CONDITIONED and not (
        authorization.local_model or authorization.sensitive_provider_approved
    ):
        raise OutboundBlockedError("provedor não autorizado para dado sensível")

    pseudonymized = pseudonymize(text, case_id=case_id, company_key=company_key)
    if _has_structured_residual(pseudonymized):
        raise OutboundBlockedError("identificador direto residual no payload")

    # A marker is not proof of anonymity; the caller must preserve this notice.
    return PseudonymizedPayload(text=pseudonymized, level=level)


__all__ = [
    "CaseSecrecy",
    "OutboundAuthorization",
    "OutboundBlockedError",
    "PseudonymizedPayload",
    "SecrecyLevel",
    "inspect_before_send",
    "pseudonymize",
]
