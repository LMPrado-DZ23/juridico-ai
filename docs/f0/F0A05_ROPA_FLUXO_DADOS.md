# F0-A-05 — ROPA e fluxo de dados da edição local

**Estado:** `STATIC/NOT_VERIFIED` — não-PASS; mapa preliminar de requisitos,
não inventário factual do comportamento atual. Não é RIPD, contrato de
tratamento nem autorização para dado real.

**Rastreabilidade:** F0-A-05/AP-21; fluxos abaixo são alvos e dependem da
LOC-0. Não há teste de runtime ou fonte externa anexado nesta fatia.

## Inventário preliminar de tratamentos

| Tratamento | Entrada de produção | Persistência/saída | Finalidade | Titulares/categorias | Base legal/retenção | Compartilhamento/transferência | Controles a verificar |
|---|---|---|---|---|---|---|---|
| conta local | credencial e perfil | banco local | autenticar e associar escritório | usuário; dados comuns e eventualmente sensíveis | `PENDENTE` / `PENDENTE` | nenhum por padrão | Argon2id/bcrypt/scrypt com salt, MFA, sessão e revogação |
| caso | título, número, partes e dados potencialmente sensíveis | tabelas, índices e backup por empresa | organizar trabalho | partes, advogado, cliente, testemunha; comuns, sensíveis, menor e segredo de justiça | `PENDENTE` / `PENDENTE` | escritório e destinatário autorizado; transferência `PENDENTE` | identidade, tenant, RLS, criptografia e auditoria |
| upload/OCR | autos enviados pelo usuário: PDF, imagem, ZIP e documentos reais | storage, `%TEMP%`, fila, logs e resultados | importar autos | partes e titulares dos autos; todas as categorias aplicáveis | `PENDENTE` / `PENDENTE` | nenhum por padrão; suboperador `PENDENTE` | limite, ZIP seguro, sandbox, ACL NTFS, não executar arquivo e retenção |
| páginas/índices | texto, página, hash, embeddings/full-text | páginas, índice e cache | localizar/conferir conteúdo | titulares dos autos e dados derivados | `PENDENTE` / `PENDENTE` | nenhum por padrão; transferência `PENDENTE` | minimização, criptografia em repouso, acesso e eliminação |
| consulta da IA | trecho mínimo e instrução não confiável | resposta, cache de prompt e trilha | sugerir análise | titular do caso e usuário | `PENDENTE` / `PENDENTE` | modelo local padrão; remoto só em aresta aprovada, transferência `PENDENTE` | origem, minimização, sem autos inteiros, cancelamento e egress aprovado |
| exportação | conteúdo aprovado, destinatário e metadados | DOCX/PDF e pasta escolhida | entregar peça | partes, cliente e destinatário | `PENDENTE` / `PENDENTE` | destinatário escolhido; transferência `PENDENTE` | aprovação humana, estado de citação, hash e ACL |
| auditoria/diagnóstico | ator opaco, ação, alvo opaco e erro | trilha, logs e backup; dump local cifrado somente sob ação explícita | responsabilização/suporte | usuário e referência opaca ao caso; não registrar nome/texto | `PENDENTE` / `PENDENTE` | nenhum envio automático; suporte externo só por exportação explícita, transferência `PENDENTE` | redaction em logs estruturados; logs não estruturados não podem conter caso; dump desativado por padrão, ACL, retenção e autorização explícita |
| atualização de segurança | versão, estado do pacote e IP técnico quando houver conexão | registro mínimo local; sem conteúdo de caso | corrigir vulnerabilidade e revogar pacote | usuário/dispositivo; IP pode ser dado pessoal | `PENDENTE` / `PENDENTE` | destino assinado e allowlist; transferência `PENDENTE` | mecanismo de segurança separado da telemetria; comportamento offline e risco `PENDENTE` |
| telemetria opcional | evento técnico mínimo e IP técnico quando houver conexão | registro mínimo local; sem conteúdo de caso | diagnóstico agregado | usuário/dispositivo; IP pode ser dado pessoal | `PENDENTE` / `PENDENTE` | destino assinado e allowlist; transferência `PENDENTE` | desligado por padrão, ativação explícita, minimização, sem autos, inspeção de tráfego e retenção |
| ativação/licenciamento | chave de ativação, identificador do dispositivo e contato para solicitar chave | registro de ativação e suporte | autorizar instalação e troca de máquina | usuário/empresa; contato pode ser dado pessoal | `PENDENTE` / `PENDENTE` | dono/DZ23; transferência `PENDENTE` | chave fora do caso, hash/DPAPI, minimização, retenção e canal do titular |
| integrações externas | arquivo escolhido, prompt/trecho mínimo, conta e resposta do provedor | provedor autorizado, cache/trilha e erro | executar integração escolhida | usuário, partes e dados derivados | `PENDENTE` / `PENDENTE` | Google Drive, provedores de IA e outros somente por conector habilitado; transferência `PENDENTE` | seleção explícita, consentimento/autorização, DPA, região, retenção e sem envio padrão |
| busca/tribunais/catálogos | consulta, IP técnico e resposta pública | serviço remoto, cache e fonte | pesquisa autorizada | usuário e partes referenciadas; IP pode ser dado pessoal | `PENDENTE` / `PENDENTE` | web, tribunais, catálogos e leis; transferência `PENDENTE` | allowlist, fonte, minimização, rate limit, retenção e fallback seguro |
| relatório de erro | versão, estado, stack sanitizado e IP técnico quando houver conexão | fila/registro de suporte sem autos | diagnosticar falha | usuário/dispositivo; IP pode ser dado pessoal | `PENDENTE` / `PENDENTE` | destino de suporte somente após ação explícita; transferência `PENDENTE` | redaction, sem autos/segredos, consentimento, retenção e canal do titular |
| pesos e catálogo jurídico | versão/hash do pacote e metadados técnicos | cache local e endpoint de atualização | manter modelo/base jurídica | dispositivo/usuário; IP pode ser dado pessoal | `PENDENTE` / `PENDENTE` | origem assinada; transferência `PENDENTE` | assinatura, allowlist, sem caso, hash, rollback e retenção |
| carimbo de tempo opcional | hash do artefato e identificador técnico | serviço de carimbo e comprovante local | provar momento da aprovação | usuário/empresa; IP pode ser dado pessoal | `PENDENTE` / `PENDENTE` | autoridade de carimbo; transferência `PENDENTE` | opt-in, hash sem conteúdo, DPA, região e retenção |
| sincronização/backup do Windows | arquivo exportado e metadados de pasta | pasta escolhida e mecanismo do sistema operacional | cópia do usuário | partes e titulares do arquivo | `PENDENTE` / `PENDENTE` | OneDrive, Windows Backup ou antivírus podem operar fora do app; transferência `PENDENTE` | aviso de pasta sincronizada, caminho local não sincronizado por padrão, ACL e orientação de retenção |

**Categorias que não podem ser omitidas:** dados comuns, dados sensíveis
(inclusive saúde, biometria, filiação sindical e convicções quando presentes),
crianças/adolescentes e segredo de justiça. A massa sintética dos testes é
escopo de teste, não substituto do ROPA de produção.

## Papéis, fronteiras e fluxo-alvo

O escritório será avaliado como controlador quando definir finalidade e meios;
o papel da DZ23 (software local ou operador em integração) depende do arranjo
real e deve ser confirmado pela assessoria. Provedores remotos exigem análise
de transferência internacional, retenção, suboperadores, DPA e região.

Para ativação, atualização, telemetria, relatório de erro e carimbo de tempo,
a DZ23 tende a ser controladora porque define a finalidade desses serviços;
isso permanece `PENDENTE` de confirmação jurídica e não deve ser tratado como
mera operação em nome do escritório. Para dados de caso, o papel depende do
arranjo concreto e da escolha do cliente.

### Registro mínimo de responsabilidade (a confirmar na LOC-0)

| Campo | Estado atual |
|---|---|
| controlador de cada finalidade | `PENDENTE` — escritório/cliente para dados de caso; DZ23 tende a controlar ativação, atualização, telemetria, erro e carimbo |
| operador(es) e suboperador(es) | `PENDENTE` — DZ23/provedores somente quando o arranjo concreto atribuir operação em nome do controlador |
| encarregado/DPO e canal de titulares | `PENDENTE` — não presumir pessoa, contato ou nome |
| responsável por segurança, retenção e eliminação | `PENDENTE` — definir por finalidade e ambiente |
| região, transferência internacional e DPA | `PENDENTE` — registrar por conector antes de habilitar qualquer aresta externa |

`usuário autenticado → API local → contexto de empresa → banco/storage local`

`autos enviados pelo usuário → validação/ZIP/OCR → inventário → trecho selecionado →
modelo local (padrão) → resposta com fonte → revisão humana → exportação`

`trecho selecionado → provedor remoto aprovado → resposta com fonte` é uma
aresta externa separada, bloqueada até termos, finalidade, retenção, região,
suboperadores e transferência serem conferidos.

Dump de memória pode conter autos e não é considerado redigível de forma
confiável. Deve ficar desativado por padrão, local, cifrado, com ACL e ação
explícita do usuário; envio ao suporte, se algum dia aprovado, será aresta
externa própria com autorização explícita, finalidade e retenção. Isso não
substitui a base legal dos titulares, que permanece `PENDENTE`.

Qualquer destino fora da máquina deve ser aresta explícita, com TLS,
finalidade, termos, região, retenção, suboperadores e alternativa. A edição
local **não deve** enviar dados de caso enquanto a integração não estiver
aprovada; isso é requisito-alvo, pendente de teste de egress, inspeção de
tráfego e configuração da LOC-0.

Atualizações de segurança e telemetria são arestas distintas: a primeira pode
ser necessária para corrigir ou revogar um pacote e deve usar somente o
protocolo assinado/allowlist; a segunda é opcional, desligada por padrão e
somente envia evento técnico mínimo após ativação explícita. Nenhuma das duas
recebe autos, texto de caso ou conteúdo de prompt; ambas continuam pendentes
de teste de egress, inspeção de tráfego, retenção e configuração da LOC-0.

## Testes desta fatia

Usar somente dados sintéticos. Não colocar autos reais, CPF, e-mail real,
segredo de justiça, chave, senha, certificado, dado sensível ou qualquer dado
pessoal em testes, logs, fixtures, screenshots, commits ou revisões.

## Pendências para fechamento

- [ ] confirmar componentes e caminhos da LOC-0;
- [ ] listar suboperadores e DPA quando houver destino externo;
- [ ] definir papel, base legal, transferência internacional, retenção,
  eliminação e direitos do titular;
- [ ] atualizar ROPA/RIPD aprovado antes de dado real;
- [ ] testar criptografia em repouso, ACL NTFS, `%TEMP%`, logs, dumps, índices,
  cache e backups;
- [ ] revisão independente de privacidade e segurança.

Este mapa não comprova conformidade jurídica nem isolamento completo.

## Complemento de privacidade · 02/01/2027

As categorias da tabela são propostas de inventário. A
[LGPD](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
e a [orientação da ANPD](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados)
foram consultadas como referência geral. A base legal depende da finalidade
e das categorias concretas, inclusive dados sensíveis. A classificação
de controlador e operador exige análise dos contratos e das decisões reais.

Fluxo proposto para verificação na LOC-0 e antes de dado real

1. Usuário autenticado escolhe arquivo e escritório autorizado.
2. Programa recebe o arquivo na área local protegida e registra origem.
3. Leitura e OCR geram páginas e índices vinculados ao escritório.
4. Somente trechos mínimos seguem ao modelo autorizado. Destino remoto
   exige verificação de contrato, região, retenção e transferência.
5. Revisão humana controla o conteúdo exportado e registra o destinatário.
6. Retenção e eliminação abrangem originais, derivados, cache e cópias,
   respeitando obrigações legais e o ciclo documentado de backups.

| Pendência | Responsável a designar | Evidência esperada |
|---|---|---|
| Base legal, retenção e direitos por finalidade | Controlador e assessoria de privacidade | Registro aprovado com justificativa e prazo |
| Provedores e suboperadores | Responsável contratual | Contrato, região, instruções e eliminação documentados |
| Pastas temporárias, logs, índices e backups | Engenharia | Teste sintético de acesso, eliminação e restauração |
| Incidentes e atendimento ao titular | Controlador e encarregado | Procedimento, canal e exercício documentados |

Nenhum dado real foi utilizado. ROPA e RIPD dependem de confirmação
humana e da arquitetura efetiva. Estado `STATIC/NOT_VERIFIED`.
