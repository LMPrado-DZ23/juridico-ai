from __future__ import annotations

import time
from typing import Annotated

from fastapi import Depends, Request

from .auth import Principal, get_principal
from .config import Settings, get_settings
from .errors import ProblemHTTPError, problem_response


def require_recent_totp(
    request: Request,
    principal: Annotated[Principal, Depends(get_principal)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> Principal:
    """Exige TOTP recente no JWT já validado. Não substitui autorização de domínio."""
    now = int(time.time())
    timestamp = principal.totp_authenticated_at
    if (
        settings.auth_mode != "oidc"
        or not settings.supabase_passkeys_enabled
        or timestamp is None
        or not 0 <= now - timestamp <= settings.passkey_step_up_max_age_seconds
    ):
        raise ProblemHTTPError(
            problem_response(
                request,
                status=403,
                code="recent_mfa_required",
                title="Reautenticação necessária",
                detail="Confirme um segundo fator TOTP para continuar.",
            )
        )
    return principal


RecentTotpPrincipal = Annotated[Principal, Depends(require_recent_totp)]
