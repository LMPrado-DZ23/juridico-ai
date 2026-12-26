# Fiscal Contora — adaptador interno NFS-e

O adaptador está desabilitado por padrão. Ele oferece criação de rascunho e
consulta de status. Não oferece despacho, cancelamento ou emissão. Nenhuma rota
pública foi registrada. O produto ainda não possui um fluxo fiscal operacional
homologado. O catálogo compartilhado mantém `operacional=false`.

Referências oficiais consultadas em 26/12/2026

- [OpenAPI v1](https://fiscal.contora.com.br/openapi/v1.json)
- [NFS-e](https://fiscal.contora.com.br/documentacao/nfse)
- [Autenticação](https://fiscal.contora.com.br/documentacao/autenticacao)
- [Idempotência](https://fiscal.contora.com.br/documentacao/resiliencia)
- [Limites](https://fiscal.contora.com.br/documentacao/limites)

## Configuração no servidor

`ContoraConfig.from_environment()` retorna `None` sem habilitação explícita.
Para preparar um vínculo, configure `DZ23_CONTORA_ENABLED=true`,
`DZ23_CONTORA_TENANT_ID`, `DZ23_CONTORA_COMPANY_DOCUMENT`,
`DZ23_CONTORA_ENVIRONMENT` (`homologacao` ou `producao`) e
`DZ23_CONTORA_TOKEN` no gerenciador de segredos do servidor. O timeout opcional
`DZ23_CONTORA_TIMEOUT_SECONDS` varia de 1 a 60 segundos e assume 10. A ausência
de campos obrigatórios bloqueia a configuração. Não registre token, CNPJ,
corpos ou respostas fiscais em logs.

O exemplo de configuração representa um vínculo por instância. Para múltiplas
empresas, o servidor deve resolver a configuração por associação autorizada e
segredo próprio de cada emitente. Passe ao adaptador o tenant do contexto
autorizado pelo servidor. Nunca use um tenant recebido do cliente como prova
de autorização. O adaptador recusa um tenant diferente do vínculo configurado.
O construtor também exige `FiscalTenantPolicy` com seleção explícita
`fiscal_contora` para o mesmo tenant. Veja `FISCAL_OPENNOTA.md`.
Não há integração automática com o contexto de autorização ou persistência.
Antes de ligar uma rota futura, defina permissões, vínculo de documento e
auditoria por empresa e valide o isolamento entre empresas.

## Operações e falhas

`create_draft` envia `POST /nfse/drafts` com ambiente explícito,
`X-Company-Document`, Bearer e `Idempotency-Key`. O chamador deve persistir uma
chave UUID por operação e o mesmo conteúdo antes de enviar. Reenvios devem usar
exatamente a mesma chave e o mesmo corpo. A Contora documenta janela de 24 horas.
O adaptador não repete automaticamente uma escrita. Timeout, resposta inválida
ou qualquer status diferente de 201 em uma escrita são tratados como incertos.
Esta política conservadora permanece até comprovar uma rejeição contratual
que assegure ausência de efeito. `ContoraError.uncertain` indica resultado
incerto. Reconcilie antes de repetir,
especialmente após a janela de idempotência. O adaptador não mantém um diário
local de operações.

`get_status` consulta `GET /nfse/drafts/{document}/status` somente após
resolver um vínculo persistido e autorizado pela interface
`AuthorizedDocumentBindings.find_authorized`. O registro deve associar ID do
documento, tenant, emitente e ambiente. O adaptador compara todos esses campos
com a identidade e a configuração antes de chamar o provedor. Sem resolvedor,
sem registro ou com divergência, a consulta é recusada. A resposta de status
também precisa corresponder ao ID solicitado.

O resolvedor deve consultar armazenamento confiável e aplicar autorização no
servidor. Um identificador ou vínculo enviado pelo cliente não é prova de
autorização. A resposta documentada de status não é usada como prova de
emitente ou ambiente. A persistência do vínculo após criação do rascunho e a
reconciliação de escritas incertas cabem ao chamador. Ainda não há implementação
de armazenamento neste módulo.

Os modelos de entrada e seus modelos aninhados são imutáveis. O adaptador
revalida a entrada antes do envio, inclusive instâncias construídas ou copiadas
sem validação. Erros de acesso,
validação, conflito, cota e indisponibilidade são sanitizados. `retry_after`
preserva apenas um número de segundos válido quando informado. O corpo remoto
não é repassado. O catálogo de cotas é informativo e as condições da conta
devem ser verificadas no provedor. Rejeições oficiais de emissão contam como
eventos; leituras não contam. Não há cobrança calculada neste módulo.

A ativação operacional exige aprovação do responsável, vínculo autorizado do
emitente, credencial de ambiente apropriado, validação fiscal por contabilidade,
homologação municipal, persistência de idempotência e reconciliação, além de
testes de isolamento. Nenhuma chamada fiscal real foi executada nos testes.
