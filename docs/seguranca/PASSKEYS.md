# Chaves de acesso

As chaves de acesso usam WebAuthn por meio do Supabase Auth. O navegador solicita a cerimônia ao autenticador e o Supabase valida a resposta e emite a sessão. O DZ23 não recebe PIN, biometria ou chave privada.

## Configuração por ambiente

No Supabase, habilite **Authentication → Passkeys** no projeto de teste. Configure o identificador da parte confiável (RP ID) e a lista de origens autorizadas. A configuração é aplicada no provedor de identidade e não pode ser substituída por parâmetros enviados pelo navegador.

Para desenvolvimento local, use `localhost` como RP ID e a origem exata, por exemplo `http://localhost:3000`. Para homologação, use HTTPS e o domínio do ambiente de teste. Para produção, defina o RP ID estável e as origens HTTPS exatas antes de cadastrar a primeira chave. Alterar o RP ID invalida as chaves existentes.

Exemplo de configuração local do Supabase CLI, a incorporar na configuração do ambiente de teste

```toml
[auth.passkey]
enabled = true

[auth.webauthn]
rp_display_name = "DZ23 Jurídico.IA"
rp_id = "localhost"
rp_origins = ["http://localhost:3000"]
```

O exemplo não altera nenhum projeto remoto. Em ambientes hospedados, configure os mesmos valores no painel ou na API de gerenciamento do Supabase com credenciais mantidas fora do repositório. Consulte a [documentação oficial de passkeys](https://supabase.com/docs/guides/auth/passkeys). O recurso do provedor é experimental e requer habilitação explícita.

O cliente usa a cerimônia fornecida pelo Supabase. `VITE_PASSKEYS_ENABLED` controla a interface. A API valida a configuração declarada em `DZ23_SUPABASE_PASSKEYS_ENABLED`, `DZ23_PASSKEY_RP_ID` e `DZ23_PASSKEY_ORIGINS`. Essas variáveis não configuram o servidor Supabase automaticamente. Compare os valores com os do provedor em cada ambiente. O navegador e o sistema operacional decidem se oferecem QR Code ou autenticador local.

## Matriz de requisitos

Os estados abaixo descrevem o escopo local. Testes com provedor simulado não comprovam uma cerimônia WebAuthn real.

| Requisito | Estado | Evidência e limite |
|---|---|---|
| Login por passkey e fallback senha + TOTP | PARTIAL | SDK e interface integrados, testes unitários locais. Falta cerimônia real no provedor. |
| Cadastro após confirmação de e-mail | PARTIAL | Decisão de onboarding e testes locais; falta E2E com confirmação real. |
| Autenticador local ou híbrido e verificação preferida | NOT_TESTED | O servidor Supabase fornece opções WebAuthn. Confirmar opções efetivas e QR Code no ambiente de teste. |
| Múltiplas passkeys e remoção | PARTIAL | Interface preserva a última chave observada. A restrição não é atômica no provedor e precisa de política do servidor. |
| Códigos de recuperação | PARTIAL | HMAC, uso único e transação testados em PostgreSQL local. A recuperação efetiva exige suporte autorizado e teste no Supabase. |
| Reautenticação recente | PARTIAL | Dependência da API valida JWT AAL2 e TOTP recente. Rotas de emissão/revogação de chave de API e envio/troca de certificado ainda não existem nesta API e precisam aplicar a dependência e a autorização de domínio. |
| Isolamento dos registros de recuperação | PASS | Teste local PostgreSQL com role sem privilégios e sujeitos distintos. A configuração das roles de produção depende de provisionamento. |
| Dados de dispositivo e último uso | PARTIAL | Exibe nome e datas fornecidos pelo SDK. Tipo específico de dispositivo depende de metadados disponíveis no provedor. |

O procedimento de recuperação está em `apps/api/RECUPERACAO_MFA.md`. A aplicação não eleva a sessão ao consumir um código. O backend não substitui as validações WebAuthn realizadas pelo provedor. Não habilite em produção antes de validar origem, RP ID, fluxo híbrido, MFA e operação de suporte em homologação.

## Verificação em homologação

- Use contas de teste confirmadas e verifique cadastro após a confirmação de e-mail.
- Teste autenticador local e fluxo híbrido em dispositivos compatíveis. O navegador e o sistema operacional controlam a apresentação do QR Code.
- Verifique cancelamento, origem incorreta, desafio expirado ou reutilizado e credencial desconhecida no provedor.
- Verifique múltiplas chaves, remoção com confirmação e preservação de pelo menos um método de acesso válido.
- Teste senha e segundo fator, recuperação e confirmação recente de ações sensíveis com usuários de empresas distintas.
- Registre a versão do provedor, origem, RP ID, navegador e resultado. Testes simulados do cliente não homologam o serviço hospedado.
