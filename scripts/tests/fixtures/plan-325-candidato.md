Fixture candidata do PR #6, SHA `d10287297dca65b55a1d2355097da76a065d8cc3`. A ratificação depende do plano na base.

### 32.5 Requisitos

Extensão da matriz de §12, com as regras de §31.4 para prioridade e herança.

| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-48 | Chave própria de IA por empresa (32.2) | P5, P1 | MUST | G-WEB-2 | Regras de 32.2. Testes negativos: chave nunca aparece em resposta da API, em log nem no MCP; chave de uma empresa não atende a outra; endereço de provedor fora da lista é recusado na Nuvem; chave inválida ou sem saldo gera o estado próprio, sem troca de provedor, de modelo ou para a IA DZ23; debate com um só provedor fica indisponível; payload continua pseudonimizado; caso com segredo de justiça ou dado bloqueado por §10.1 não é enviado; papel que não é `admin_empresa` não gerencia chave; cadastro, troca ou exclusão sem MFA novo é recusado; nenhuma chamada nova sai com chave trocada ou apagada, e resposta tardia é descartada sem gravar o conteúdo; erro do provedor não revela a chave; sem o aceite de LGPD a chave não é usada; modelo devolvido diferente do pedido, ou ausente, descarta a resposta |
| RQ-49 | IA DZ23 opcional, com cota e teto (32.3) | P5 | SHOULD | G-WEB-3 | Cota e teto respeitados; estimativa antes de ação cara; custo conciliado com a fatura do provedor (RQ-12). Testes negativos: ativação ou chamada sem valores aprovados é recusada; ao atingir cota ou teto, a chamada para sem cobrança extra |
| RQ-50 | Edição Local: instalação e operação para uma empresa (32.4) | P5, P13 | MUST | G-LOCAL | Instalação limpa numa máquina sem o ambiente de desenvolvimento; jornada do piloto completa na rede local; os avisos obrigatórios de 32.4 aparecem antes da instalação; entrada e MFA sem internet; acesso sem TLS pela rede é recusado; destino interno ou de metadados não cadastrado é recusado, inclusive por troca de DNS |
| RQ-51 | Edição Local: licença e atualização | P5 | MUST | G-LOCAL | Inspeção do tráfego prova que nenhum dado de caso sai pela licença; tolerância sem internet e bloqueio que ainda permite ler e exportar; erro ou queda do servidor não é lido como licença terminada e não bloqueia dentro do prazo; o arquivo de extensão assinado renova o prazo sem internet, e o adulterado, vencido ou de outra instalação é recusado; atualização adulterada, assinada por chave revogada ou mais antiga é recusada; falha de atualização volta à versão anterior |
| RQ-52 | Edição Local: backup e restauração | P5 | MUST | G-LOCAL | Cópia ilegível sem a chave de recuperação (teste negativo); restauração em máquina limpa com ela; aviso de backup velho |

As linhas com portão G-LOCAL são preliminares: prioridade e aceite definitivos são fechados no GOAL da Edição Local, com revisão, antes de o portão abrir.

### 32.6
