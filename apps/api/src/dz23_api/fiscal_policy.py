"""Seleção fiscal explícita. O tenant autorizado deve vir da identidade no servidor."""

from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict

FiscalProvider = Literal["open_notas_br", "opennota", "fiscal_contora"]


class FiscalPolicyError(Exception):
    pass


class FiscalTenantPolicy(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    tenant_id: UUID
    provider: FiscalProvider | None = None

    def require(self, authorized_tenant_id: UUID, provider: FiscalProvider) -> None:
        if authorized_tenant_id != self.tenant_id or self.provider != provider:
            raise FiscalPolicyError("provedor_nao_autorizado")
