# DZ23 Jurídico AI — aplicativo móvel

Scaffold Expo/React Native da fatia **FE-15**. Esta entrega prepara a jornada móvel do piloto para fila de aprovação, resumo do caso, trilha de auditoria e página citada sob demanda, sem inventar dados ou aprovações.

## Estado da fatia

- `IMPLEMENTED`: shell Expo, navegação local, tokens pt-BR, estado offline e contratos de integração.
- `NOT_VERIFIED`: SDK Expo, build nativo, emulador Android/iOS e E2E nativo não foram executados neste ambiente.
- `BLOCKED_BY_EXTERNAL_DEPENDENCY`: aprovação, MFA, casos, auditoria e páginas citadas dependem da API FastAPI verificada. O cliente exibe indisponibilidade honesta e não mantém dados fictícios.

## Contratos e segurança

- `src/services/api.ts` é somente o contrato local da API. As operações ainda lançam `BackendUnavailableError`; não há backend falso.
- Aprovação exige confirmação do servidor, hash canônico e evento MFA. Não existe botão que aprove localmente.
- `src/services/secure-session.ts` usa `expo-secure-store`, que mapeia para Keychain no iOS e Keystore no Android. Não usar AsyncStorage para tokens.
- A ausência de conexão mostra estado offline; nenhuma alteração de aprovação é enfileirada ou concluída localmente.
- Não há `tenant_id`, `company_id`, autos, CPFs, CNPJs ou números de processo neste scaffold.

## Versões fixadas

As versões abaixo foram consultadas no npm durante a criação da fatia: Expo `58.1.4`, React Native `0.83.1`, `expo-secure-store` `58.0.4` e NetInfo `12.1.2`. A compatibilidade efetiva ainda requer instalação e `expo doctor`/build.

## Execução após instalar dependências

```powershell
npm install
npm run typecheck
npm test
npm start
```

Os scripts `android` e `ios` exigem SDK/emulador correspondente. Publicação em loja não faz parte desta fatia.
