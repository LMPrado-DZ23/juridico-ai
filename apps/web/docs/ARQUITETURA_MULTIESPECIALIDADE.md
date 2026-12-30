# Arquitetura frontend multiespecialidade

## Objetivo

O DZ23 Jurídico.IA deve atender diferentes áreas do setor jurídico sem criar uma
experiência fragmentada por especialidade. A base comum concentra identidade,
tenant, permissões, processos, documentos, evidências, pesquisa, produção,
auditoria e governança.

## Catálogo canônico

O catálogo de áreas está em `src/modules/legal-areas/config/legal-areas.ts`.
Ele é a fonte única para a comunicação frontend da cobertura do produto e
separa dois estados:

- `piloto`: área com escopo frontend priorizado e validado na missão atual;
- `planejada`: área reconhecida na visão do produto, mas sem promessa de fluxo
  operacional ou integração homologada.

O catálogo não substitui autorização, contratos de API, RLS, feature flags ou
homologação. Uma área só pode entrar na navegação operacional após uma fatia
própria comprovar esses gates.

## Cobertura criminalista

A área **Criminal e atuação criminalista** faz parte do catálogo oficial do
produto. Ela permanece como `planejada` até que sejam definidos e verificados
seus fluxos próprios, incluindo inquéritos, processos criminais, provas, atos
processuais, sigilo reforçado, perfis de acesso e trilhas de auditoria.

## Piloto atual

O primeiro recorte é **Cível, consumo e JEC**. Ele mantém a navegação operacional
existente para processos, agenda, pesquisa, biblioteca, Sofia IA, debate,
documentos, peças e aprovações.

## Evolução segura

Para ativar uma próxima especialidade:

1. Definir o REQ-ID e o critério de aceite da área.
2. Mapear regras, personas, permissões e contratos específicos.
3. Implementar uma fatia vertical com loading, vazio, erro, offline,
   sem-permissão e sessão expirada.
4. Verificar isolamento por tenant e autorização no servidor.
5. Executar testes de contrato, integração, E2E, acessibilidade e responsividade.
6. Alterar o status do catálogo somente depois da evidência correspondente.

O frontend não deve exibir “disponível”, “integrado” ou “homologado” com base
apenas na existência de uma rota legada.
