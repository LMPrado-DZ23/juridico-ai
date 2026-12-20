# DZ23 Jurídico.IA — aplicativo móvel

Aplicativo Expo/React Native da fatia **FE-15**. Esta entrega implementa a jornada móvel do piloto para login seguro, fila de aprovação, resumo do caso, trilha de auditoria e página citada sob demanda, sem inventar dados ou aprovações.

## Estado da fatia

- `IMPLEMENTED`: shell Expo, login orientado por sessão segura, expiração de sessão, navegação local, estados de carregamento/vazio/erro/offline/indisponível, fila, resumo, trilha, MFA server-side, decisão condicionada a hash e citação sob demanda.
- `LOCAL_VERIFIED`: `npm run typecheck` e `npm test` passam na worktree desta fatia; 12 testes estruturais cobrem armazenamento seguro, ausência de dados fictícios, bloqueio de decisão, MFA, citação sob demanda e identidade oficial.
- `NOT_VERIFIED`: SDK Expo, build nativo, emulador Android/iOS e E2E nativo não foram executados neste ambiente.
- `BLOCKED_BY_EXTERNAL_DEPENDENCY`: aprovação, MFA, casos, auditoria e páginas citadas dependem da API FastAPI verificada. O cliente exibe indisponibilidade honesta e não mantém dados fictícios.

## Contratos e segurança

- `src/services/api.ts` é somente o contrato local da API. As operações ainda lançam `BackendUnavailableError`; não há backend falso nem resposta simulada no build.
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

Os scripts `android` e `ios` exigem SDK/emulador correspondente. Publicação em loja não faz parte desta fatia.
