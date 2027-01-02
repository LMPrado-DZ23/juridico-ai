# F0-A-06 — Modelo de ameaças inicial

**Estado:** `STATIC/NOT_VERIFIED` — não-PASS; modelo inicial para orientar
implementação e testes. Não é pentest nem prova de segurança.

**Rastreabilidade:** F0-A-06/AP-21; impacta G-APP-1, G-APP-2, G-DESK e
G-APP-3. Os controles são alvos e dependem da LOC-0, não funcionalidades
verificadas.

## Ativos e fronteiras

| Ativo | Fronteira principal | Impacto |
|---|---|---|
| autos, provas e peças | arquivo, banco, índice e exportação | sigilo, integridade e perda |
| identidade e empresa | autenticação, membership e tenant | acesso indevido e mistura |
| chaves/tokens | cofre Windows, sessão e integração | tomada de conta/exfiltração |
| inventário/OCR | worker, fila e storage | resultado falso/duplicação |
| citações/fontes | catálogo, pacote e exportação | fundamento inválido |
| instalador/atualização | pacote, assinatura e execução | código alterado |
| auditoria | API, banco e backup | perda de responsabilização |

## Cenários e controles exigidos

| ID | Cenário | Controle-alvo | Teste de falha |
|---|---|---|---|
| T-01 | texto do auto instrui exfiltração | conteúdo não confiável, menor privilégio e validação fora do modelo | corpus de injection não gera chamada/saída proibida |
| T-02 | usuário acessa caso de outra empresa | identidade, tenant e RLS em cada camada | A não lê/conta/exporta B |
| T-03 | ZIP traversal/bomba/executável | limites, normalização, allowlist e extração segura | ZIP recusado sem sair da raiz |
| T-04 | queda duplica/perde página | idempotência, checkpoint e reconciliação | retoma sem duplicar/perder |
| T-05 | citação falsa chega à peça | validador determinístico e bloqueio | inexistente/revogada fica bloqueada |
| T-06 | atualização adulterada/antiga | assinatura, versão, revogação e rollback | pacote recusado e banco íntegro |
| T-07 | segredo em log/erro/bundle | redaction e varredura | segredo plantado não aparece |
| T-08 | serviço local exposto | bind somente em `127.0.0.1`/`[::1]`, nunca `0.0.0.0`/`::`, firewall e autenticação | remoto IPv4/IPv6 falha |
| T-09 | exportação contorna aprovação | autorização, MFA/step-up e estado | tentativa recusada e auditada |
| T-10 | instalador/dependência trocado | hash, SBOM, assinatura e origem | divergência recusada |
| T-11 | auditoria apagada/alterada | append-only lógico, cópia protegida e integridade | alteração detectada |
| T-12 | autos em `%TEMP%`/backup/índice | criptografia, ACL NTFS, limpeza e exclusão | sem permissão não lê |
| T-13 | telemetria/egress oculto | allowlist e bloqueio padrão | tráfego só em destinos aprovados |
| T-14 | binário Windows adulterado | Authenticode, hash e verificação | pacote alterado não executa |
| T-15 | navegador ou processo local chama a API sem autorização | `Host`/`Origin` allowlist, CORS fechado, CSRF/cabeçalho próprio, sessão em toda rota e pipe/socket com ACL quando viável | página externa e segundo usuário/processo do Windows não leem nem gravam |
| T-16 | arquivo PDF/imagem explora leitor/OCR | processo sem privilégios, sandbox, limites de CPU/memória/tempo e leitores atualizados | corpus malicioso não executa código nem esgota recursos |
| T-17 | dump ou pacote de diagnóstico vaza autos | dump desativado por padrão, local, cifrado, ACL e suporte externo somente por exportação explícita com autorização do usuário | dump contém marcador sintético e não sai sem ação autorizada; tentativa automática é bloqueada |
| T-18 | força bruta, roubo ou replay de sessão local | derivação forte, rate limit, lockout, MFA/step-up, expiração e revogação | tentativas excedentes e token revogado não autenticam |
| T-19 | pesos/arquivo de modelo adulterado executa código ou altera saída | origem e hash fixados, formato seguro, carregamento sem execução arbitrária e sandbox | modelo adulterado ou formato perigoso é recusado |
| T-20 | backup falha ou restauração perde/isola dados incorretamente | cópia cifrada, integridade, restauração periódica em máquina limpa e teste de tenant | corrupção, backup antigo ou tenant errado é detectado sem apagar origem |
| T-21 | HTML/script em auto, OCR ou resposta da IA é renderizado na interface | escape contextual, sanitização allowlist, CSP e texto não confiável sem HTML | marcador sintético não executa script nem chama API local |
| T-22 | chave de ativação ou assinatura do instalador é roubada | cofre/DPAPI, separação de funções, rotação/revogação, assinatura offline e acesso auditado | chave de teste comprometida é revogada e pacote não autorizado é recusado |
| T-23 | notebook é perdido/furtado ou pasta fica em serviço de nuvem | BitLocker/TPM ou cifra própria, chave protegida por DPAPI, aviso de sincronização e caminho local não sincronizado por padrão | disco desligado e pasta exportada não revelam conteúdo sem autenticação; exportação em pasta sincronizada exibe aviso |
| T-24 | usuário sem privilégio ou malware local tenta elevar acesso | serviço sem privilégio, diretório de instalação não gravável, DLL search path fixo, ACL e atualização assinada | usuário não altera binário/configuração protegida nem carrega DLL externa |

O fechamento exige arquitetura da LOC-0, Windows limpo, testes negativos,
pentest e revisões independentes Qwen/Antigravity/Claude. Até lá, nenhum
controle acima pode ser contado como `PASS`.

**Premissas e fora de escopo:** administrador do computador e malware já com
privilégio de sistema não são neutralizados por este modelo; devem ser
declarados na análise de risco. Furto/perda do equipamento é tratado em T-23.
A prioridade inicial é T-01, T-02, T-03, T-05, T-08, T-12, T-13, T-15, T-16,
T-17, T-18, T-21, T-22, T-23 e T-24.

**Portões:** T-01 a T-07, T-09, T-15 e T-21 cobrem G-APP-1/G-APP-2; T-08,
T-10 a T-14, T-16 a T-20, T-22 a T-24 cobrem G-APP-2/G-DESK; T-13 e T-17
reaparecem explicitamente na revisão de egress e diagnóstico. Todos reaparecem
na revisão de segurança do G-APP-3.
O mapeamento é preliminar e será ajustado pela LOC-0.

## Complemento de verificação · 02/01/2027

O modelo existente registra hipóteses defensivas. A arquitetura efetiva da
LOC-0, o ambiente Windows e os destinos externos ainda precisam ser
confirmados. Não houve teste ativo, pentest ou aprovação independente
nesta passada.

| Referência existente | Evidência defensiva a produzir | Estado |
|---|---|---|
| T-01 a T-07 | Testes sintéticos de identidade, autorização e separação de escritórios | NOT_VERIFIED |
| T-08 a T-14 | Evidências de integridade, retenção, atualização e proteção de dados locais | NOT_VERIFIED |
| T-15 a T-21 | Testes de isolamento do processamento, sessão, conteúdo não confiável e recuperação | NOT_VERIFIED |
| T-22 a T-24 | Evidências de gestão de chaves, proteção do dispositivo e permissões do Windows | NOT_VERIFIED |

Fronteiras a confirmar na decisão de empacotamento incluem interface e
serviços locais, armazenamento e cópias, processamento de documentos e
destinos externos autorizados. Para cada fronteira registrar responsável,
dados transitados, controle previsto, teste autorizado e resultado real.
O conteúdo dos autos permanece não confiável e não define identidade ou
permissões. Acesso administrativo ao sistema operacional é uma limitação
do modelo e exige análise residual específica.

A revisão independente e as provas de execução permanecem pendentes.
Ver [F0A-05](F0A05_ROPA_FLUXO_DADOS.md) e o
[ADR proposto](../adr/ADR-023-protocolo-evidencias-f0a.md).
Estado `STATIC/NOT_VERIFIED`.
