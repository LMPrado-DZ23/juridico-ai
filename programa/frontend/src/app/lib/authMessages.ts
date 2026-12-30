/**
 * One table of auth failure sentences.
 *
 * Every auth screen used to carry its own `code → sentence` map. Twenty-one
 * codes appeared in two or more of them, and three had drifted: the same
 * `user_not_found`, `same_password` and `signup_disabled` failure read
 * differently depending on which form the user was standing in front of.
 * Sentences are a product surface; they belong in one place.
 *
 * The codes are GoTrue's, normalised by `backend/src/modules/auth/
 * auth.messages.ts`, which also owns the sentence a non-browser client
 * (the Word add-in) receives as `detail`.
 *
 * A screen passes `authMessages({ ... })` when its wording genuinely has to
 * change with the context — "log in again before changing your email" is
 * not the same instruction as "before changing your password" — and the
 * override sits next to the call so the delta is visible.
 */

import {
    MAX_PASSWORD_LENGTH,
    MIN_PASSWORD_LENGTH,
} from "@/app/components/auth/passwordPolicy";
import type { UserFacingError } from "@/app/lib/userFacingError";

export const TOO_MANY_ATTEMPTS_MESSAGE =
    "Muitas tentativas. Aguarde um momento e tente novamente.";

const SESSION_EXPIRED_MESSAGE = "Sua sessão expirou. Entre novamente.";

const WEAK_PASSWORD_MESSAGE = `Escolha uma senha mais forte: pelo menos ${MIN_PASSWORD_LENGTH} caracteres, misturando letras, números e símbolos.`;

export const PASSWORD_LENGTH_MESSAGE = `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres e usar no máximo ${MAX_PASSWORD_LENGTH} bytes em UTF-8.`;

/** Wording for a link that has been used, tampered with, or has expired. */
export const LINK_SPENT_MESSAGE =
    "Este link de confirmação é inválido ou expirou. Solicite outro.";

/** Wording for a six-digit authenticator code, shared by every MFA screen. */
const MFA_CODE_INCORRECT_MESSAGE =
    "Esse código está incorreto. Informe o código atual de seis dígitos do seu aplicativo autenticador.";
const MFA_CODE_EXPIRED_MESSAGE =
    "Esse código expirou. Informe o código atual de seis dígitos do seu aplicativo autenticador.";

export const AUTH_ERROR_MESSAGES = {
    // Credentials
    invalid_credentials: "O e-mail ou a senha estão incorretos.",
    // GoTrue reports a missing account as a dead session, not as "no such
    // user"; the login screen deliberately says something else (see there).
    user_not_found: SESSION_EXPIRED_MESSAGE,
    email_not_confirmed:
        "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada para encontrar o link.",
    user_banned: "Esta conta está bloqueada. Fale com o suporte para desbloqueá-la.",

    // Account creation
    user_already_exists:
        "Já existe uma conta com este e-mail. Entre nela.",
    email_exists: "Já existe uma conta com este e-mail. Entre nela.",
    signup_disabled: "Novas contas não estão abertas agora.",
    email_address_invalid: "Informe um e-mail válido.",
    email_address_not_authorized:
        "Não foi possível enviar e-mail para este endereço. Use outro.",

    // Passwords
    weak_password: WEAK_PASSWORD_MESSAGE,
    same_password: "Escolha uma senha que você ainda não tenha usado no programa.",
    password_too_short: `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    password_too_long: `A senha pode ter no máximo ${MAX_PASSWORD_LENGTH} bytes em UTF-8. Caracteres acentuados e emojis podem usar mais de um byte.`,

    // Input this form can fix
    validation_failed: "Alguma informação informada é inválida.",
    invalid_request: "Alguma informação informada é inválida.",

    // Sessions and step-up
    session_expired: SESSION_EXPIRED_MESSAGE,
    session_not_found: SESSION_EXPIRED_MESSAGE,
    cookie_session_required: SESSION_EXPIRED_MESSAGE,
    bad_jwt: SESSION_EXPIRED_MESSAGE,
    no_authorization: SESSION_EXPIRED_MESSAGE,
    refresh_token_not_found: SESSION_EXPIRED_MESSAGE,
    refresh_token_already_used: SESSION_EXPIRED_MESSAGE,
    reauthentication_needed: "Entre novamente para fazer esta alteração.",
    reauthentication_not_valid: MFA_CODE_INCORRECT_MESSAGE,
    insufficient_aal: "Conclua a verificação do segundo fator para continuar.",

    // Authenticator apps
    mfa_verification_failed: MFA_CODE_INCORRECT_MESSAGE,
    mfa_verification_rejected:
        "Esse código foi rejeitado. Informe o código atual de seis dígitos do seu aplicativo autenticador.",
    mfa_challenge_expired: MFA_CODE_EXPIRED_MESSAGE,
    mfa_factor_not_found: "Este autenticador não está mais registrado.",
    mfa_ip_address_mismatch:
        "Sua rede mudou durante a verificação. Comece novamente pela página de entrada.",
    too_many_enrolled_mfa_factors:
        "Você já atingiu o número máximo de autenticadores. Remova um primeiro.",
    mfa_totp_enroll_not_enabled:
        "Aplicativos autenticadores estão desativados neste espaço.",

    // Links and one-time codes
    otp_expired: "Este link ou código expirou. Solicite outro.",
    flow_state_expired: LINK_SPENT_MESSAGE,
    flow_state_not_found: LINK_SPENT_MESSAGE,
    bad_code_verifier:
        "Este link foi aberto em um navegador diferente daquele que iniciou a entrada. Comece novamente pela página de entrada.",
    bad_oauth_state:
        "Não foi possível concluir a entrada. Comece novamente pela página de entrada.",
    bad_oauth_callback:
        "Não foi possível concluir a entrada. Comece novamente pela página de entrada.",

    // Sign-in methods
    email_provider_disabled:
        "A entrada com senha está desativada. Continue com Google ou SSO.",
    provider_disabled:
        "Esse método de entrada está desativado neste espaço. Use seu e-mail e sua senha.",
    oauth_provider_not_supported:
        "Esse método de entrada está desativado neste espaço. Use seu e-mail e sua senha.",
    sso_disabled: "A entrada única não está habilitada.",
    sso_domain_not_allowed:
        "A entrada única não está disponível para este domínio de e-mail.",
    sso_unavailable: "Não foi possível iniciar a entrada única para este domínio.",
    sso_provider_not_found:
        "A entrada única não está configurada para este domínio de e-mail.",
    saml_provider_disabled:
        "A entrada única não está habilitada para este domínio de e-mail.",

    // Throttling and checks
    over_request_rate_limit: TOO_MANY_ATTEMPTS_MESSAGE,
    over_email_send_rate_limit:
        "Muitos e-mails foram enviados para este endereço. Aguarde alguns minutos e tente novamente.",
    captcha_failed:
        "A verificação de segurança não foi concluída. Recarregue a página e tente novamente.",
    request_timeout: "A solicitação demorou demais. Tente novamente.",
} as const satisfies Record<string, string>;

export type AuthErrorCode = keyof typeof AUTH_ERROR_MESSAGES;

/**
 * The shared table with this screen's deltas applied. Overrides are typed
 * loosely on purpose: a screen may add a code only its own route emits.
 */
export function authMessages(
    overrides: Readonly<Record<string, string>> = {},
): Readonly<Record<string, string>> {
    return { ...AUTH_ERROR_MESSAGES, ...overrides };
}

/** Mantém falhas de transporte e títulos gerados pelo classificador em pt-BR. */
export function localizeAuthError(error: UserFacingError, title: string): UserFacingError {
    const messages: Record<string, string> = {
        "Mike couldn't reach the server. Check your connection and try again.":
            "O Mike não conseguiu alcançar o servidor. Verifique sua conexão e tente novamente.",
        "The email or password is incorrect.": AUTH_ERROR_MESSAGES.invalid_credentials,
        "If you never finished signing up, choose “Forgot password?” to set your password.":
            "Se você ainda não terminou o cadastro, selecione “Esqueci a senha” para definir sua senha.",
        "We could not check your session. Please try again.":
            "Não foi possível verificar sua sessão. Tente novamente.",
    };
    return { ...error, title, message: messages[error.message] ?? error.message };
}
