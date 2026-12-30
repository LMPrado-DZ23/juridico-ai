"use client";

import { useState } from "react";
import { GoogleIconUI, PillButtonUI } from "@mike/ui";
import { startGoogleOAuth } from "@/app/lib/authApi";
import {
    describeError,
    type UserFacingError,
} from "@/app/lib/userFacingError";

const GOOGLE_ERROR_MESSAGES = {
    provider_disabled:
        "A entrada com Google está desativada neste espaço. Use seu e-mail e sua senha.",
    oauth_provider_not_supported:
        "A entrada com Google está desativada neste espaço. Use seu e-mail e sua senha.",
    over_request_rate_limit: "Muitas tentativas. Aguarde um momento e tente novamente.",
} as const;

interface GoogleAuthButtonProps {
    /** Receives a classified failure, or `null` when the error is cleared. */
    onError: (error: UserFacingError | null) => void;
    disabled?: boolean;
    onLoadingChange?: (loading: boolean) => void;
}

export function GoogleAuthButton({
    onError,
    disabled = false,
    onLoadingChange,
}: GoogleAuthButtonProps) {
    const [loading, setLoading] = useState(false);

    const handleGoogleAuth = async () => {
        setLoading(true);
        onLoadingChange?.(true);
        onError(null);

        try {
            const { url } = await startGoogleOAuth("/onboarding/profile");
            window.location.assign(url);
        } catch (error: unknown) {
            // A provider error message ("invalid_client", a stack line) is
            // never shown; the caller renders the classified text instead.
            onError(
                describeError(error, {
                    action: "continuar com o Google",
                    codeMessages: GOOGLE_ERROR_MESSAGES,
                    fallback:
                        "Não foi possível continuar com o Google. Tente novamente ou entre com seu e-mail e sua senha.",
                }),
            );
            setLoading(false);
            onLoadingChange?.(false);
        }
    };

    return (
        <PillButtonUI
            type="button"
            tone="white"
            size="normal"
            className="w-full"
            disabled={disabled || loading}
            loading={loading}
            onClick={() => void handleGoogleAuth()}
        >
            <GoogleIconUI className="h-4 w-4" />
            {loading ? "Continuando…" : "Continuar com o Google"}
        </PillButtonUI>
    );
}
