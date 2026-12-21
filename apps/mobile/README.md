# DZ23 Jurídico.IA — aplicativo móvel

Aplicativo Expo/React Native da fatia **FE-15**. Esta entrega implementa a jornada móvel do piloto para login seguro, fila de aprovação, resumo do caso, trilha de auditoria e página citada sob demanda, sem inventar dados ou aprovações.

## Estado da fatia

- `IMPLEMENTED`: shell Expo, login orientado por sessão segura, expiração de sessão, navegação local, estados de carregamento/vazio/erro/offline/indisponível, fila, resumo, trilha, MFA server-side, decisão condicionada a hash e citação sob demanda.
- `LOCAL_VERIFIED`: `npm run typecheck`, `npm run lint` e `npm test` passaram no workspace; a suíte tem 17 testes estruturais. A validade MFA é rechecada ao retomar o app e novamente antes de enviar uma decisão; a expiração é anunciada às tecnologias assistivas. APK Android `x86_64` compilado e aberto no emulador API 36 a partir de scratch curto, com NetInfo autolinkado; submissão de credencial sintética confirmou o fallback fail-closed sem sessão. A evidência e as limitações estão em `docs/frontend/PROGRESSO.md`.
- `CI_VERIFIED`: [Frontend gates push 50752459222](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50752459222) e [Frontend gates PR 50752466381](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/50752466381) executaram 2/2 fluxos Android Maestro (offline e fonte 200%/teclado) e compilaram o app iOS para iOS Simulator no macOS.
- `NOT_VERIFIED`: o build Android no checkout Windows original ainda esbarra no limite de caminho do Ninja; iOS E2E, Keychain/Keystore em dispositivo real, VoiceOver/TalkBack e revisão assistiva em dispositivo ainda não foram homologados.
- `BLOCKED_BY_EXTERNAL_DEPENDENCY`: aprovação, MFA, casos, auditoria e páginas citadas dependem da API FastAPI verificada. O cliente exibe indisponibilidade honesta e não mantém dados fictícios.

## Contratos e segurança

- `src/services/api.ts` é somente o contrato local da API. As operações ainda lançam `BackendUnavailableError`; não há backend falso nem resposta simulada no build.
- `src/hooks/useNetworkStatus.ts` instala o listener antes de consultar `NetInfo.fetch()` e evita que um snapshot atrasado sobrescreva evento mais recente; até a conectividade ficar conhecida, o login permanece bloqueado.
- Aprovação exige confirmação do servidor, hash canônico e evento MFA. Não existe botão que aprove localmente.
- `src/services/secure-session.ts` usa `expo-secure-store`, que mapeia para Keychain no iOS e Keystore no Android. Não usar AsyncStorage para tokens.
- A ausência de conexão mostra estado offline; nenhuma alteração de aprovação é enfileirada ou concluída localmente.
- A página citada é buscada somente quando solicitada, renderizada como texto e nunca aceita HTML externo sem sanitização.
- Não há `tenant_id`, `company_id`, autos, CPFs, CNPJs ou números de processo neste código.
- O mark oficial é reutilizado em `assets/dz23-juridico-mark.png` no login e no cabeçalho autenticado; o hash do asset é idêntico ao mark oficial de `apps/web/public`.

## Versões fixadas

Versões fixadas no workspace: Expo `58.1.4`, React `19.3.0`, React Native `0.88.2`, TypeScript `6.0.3`, `@types/react` `19.3.x`, `expo-secure-store` `58.0.4` e NetInfo `12.0.1`. O `expo-doctor` local confirmou a compatibilidade dessas versões, com exceção do lockfile duplicado no monorepo.

## Execução após instalar dependências

```powershell
npm install
npm run typecheck
npm test
npm run test:e2e
npm start
```

O E2E nativo usa Maestro CLI `2.14.0`, Java 17+ e um emulador Android com o APK instalado. Instale a CLI pela distribuição oficial descrita na [documentação Maestro](https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli), execute `npx expo prebuild --platform android --no-install`, depois `npm run android` para compilar e instalar, e rode `npm run test:e2e`. A CLI coleta analytics por padrão; defina `MAESTRO_CLI_NO_ANALYTICS=1` para desabilitar. Os fluxos ativam modo avião e usam apenas `qa@example.invalid` e senha fictícia. Os testes estruturais continuam em `npm test`.

Neste workspace Windows, o caminho do checkout impede o build Android no local original; o APK de verificação foi gerado em scratch curto, sem alterar a configuração nativa versionada. iOS exige macOS/Xcode ou CI macOS autorizado. Publicação em loja não faz parte desta fatia.
