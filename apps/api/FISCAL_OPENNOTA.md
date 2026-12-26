# Seleção fiscal e OpenNota

## Provedores

O projeto [open_notas_br](https://github.com/LMPrado-DZ23/open_notas_br) é o
motor local prioritário. A [OpenNota](https://opennota.com.br/planos) é uma
API comercial distinta. Fiscal Contora é uma terceira opção. O catálogo
compartilhado define os identificadores e o backend exige uma
`FiscalTenantPolicy` explícita por tenant nos adaptadores internos.

O tenant autorizado deve ser obtido da identidade validada no servidor.
A política e a configuração devem ser carregadas de armazenamento confiável
por associação autorizada. A estrutura de política ainda não possui persistência
ou rota administrativa. Nenhum adaptador escolhe outro provedor em falhas.
Alterações de seleção exigem autorização e reconciliação das operações abertas
no provedor original. O motor local possui adaptador interno documentado em
`OPEN_NOTAS_BR.md`, sem rota pública ou emissão habilitada no produto.

## OpenNota

O [manual oficial](https://developer.opennota.com.br/) documenta HMAC-SHA256,
nonce UUID v4, timestamp e assinatura dos bytes do corpo e caminho exatos.
O adaptador implementa pré-validação NFS-e em
`POST /v1/emissoes/validar` e consulta em `GET /v1/emissoes/{id}`.
Não existe método de emissão ou rota pública. A pré-validação retorna apenas
a contagem de avisos. Respostas inválidas são recusadas. A consulta verifica
identificador, emitente e ambiente da resposta. Não há repetição automática.

`OpenNotaConfig.from_environment()` retorna `None` por padrão. Para preparar
um vínculo interno, configure no servidor

- `DZ23_OPENNOTA_ENABLED=true`
- `DZ23_OPENNOTA_TENANT_ID` e `DZ23_OPENNOTA_COMPANY_DOCUMENT`
- `DZ23_OPENNOTA_ENVIRONMENT` como `HOMOLOGACAO` ou `PRODUCAO`
- `DZ23_OPENNOTA_KEY_ID` e `DZ23_OPENNOTA_SECRET` no gerenciador de segredos
- `DZ23_OPENNOTA_TIMEOUT_SECONDS` opcional, de 1 a 60 segundos

O endereço é fixo e redirecionamentos são recusados. Segundo o fornecedor,
o ambiente é determinado pela credencial, sem campo de ambiente no pedido.
O operador precisa conferir a credencial e o emitente autorizados antes de
qualquer uso. A configuração local de ambiente não comprova o ambiente da
credencial na pré-validação. Não registre corpos, credenciais ou dados fiscais.

Antes de ativar um fluxo real, implementar associação persistida por tenant,
permissões e revisão humana, armazenamento de operações e auditoria. A emissão
comercial documenta `Idempotency-Key` obrigatória e reconciliação de resultados
incertos. Esta fatia não oferece emissão nem promete idempotência de escrita.
Homologação externa, cobertura, planos e limites da conta permanecem pendentes.
Não foram realizadas chamadas à API fiscal.

## Verificação

Os testes locais usam transporte simulado e o vetor de assinatura do manual.
Eles não comprovam integração com a conta do fornecedor.
