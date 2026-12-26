# Passkeys e recuperação

- `VITE_PASSKEYS_ENABLED=true` habilita apenas a interface. Sem configuração de autenticação ou com a opção desligada, o acesso por senha permanece disponível.
- No Supabase, habilite Passkeys e configure o nome, RP ID e origens HTTPS permitidas. Use um RP ID estável. A alteração invalida as credenciais existentes. Em desenvolvimento, localhost é permitido conforme a configuração do servidor.
- O SDK instalado usa `auth.experimental.passkey: true` e a cerimônia oficial. O código não altera as opções WebAuthn recebidas do servidor. No auth-js 2.120.1, `registerPasskey` desserializa `options.options` e chama `navigator.credentials.create` sem mesclar `DEFAULT_CREATION_OPTIONS`. Os defaults de MFA incluem `cross-platform` e não são utilizados neste fluxo.
- No código público de supabase/auth em master, `getPasskeyWebAuthn` configura `userVerification=preferred`, chave residente obrigatória e não define `authenticatorAttachment`. O código usa a configuração compartilhada de RP. Não foi encontrada opção pública documentada para alterar attachment ou UV. A versão e as opções efetivas do servidor implantado não foram verificadas. Confirme a resposta de registro na homologação.
- A última passkey é preservada pela interface e pelo adaptador, pois não há prova de outro método primário. TOTP é um segundo fator. A verificação no cliente não impede chamadas diretas ao Supabase nem garante atomicidade entre abas. A política de remoção precisa de garantia do servidor para oferecer essa proteção.
- O aplicativo utiliza TOTP e permite um autenticador de reserva. Os códigos nativos de recuperação estão marcados como indisponíveis publicamente no SDK. Os códigos de suporte da API DZ23 abrem uma solicitação humana e não concedem acesso ou AAL2. A API deve verificar JWT assinado, AAL2 e TOTP recente para emitir códigos.
- O backend valida step-up. O estado da interface não concede autorização. Em computador compartilhado, prefira senha e 2FA e evite armazenar passkeys no dispositivo.

Referências

- https://supabase.com/docs/guides/auth/passkeys
- https://supabase.com/docs/guides/auth/auth-mfa/totp
- https://github.com/supabase/auth/blob/master/internal/api/passkey_registration.go

- https://github.com/supabase/auth/blob/master/internal/api/passkey_webauthn.go
