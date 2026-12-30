# AP-06 — Entrega para prova do dono no Windows

## Artefato

O instalador foi gerado pelo CI do commit `ab576e4a` no run [`52770736662`](https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/52770736662), com os testes desktop, o empacotamento e a auditoria de marca aprovados. Baixe o artefato `dz23-juridico-windows-installer` na área **Artifacts** desse run.

Não use dados reais nesta prova. O instalador é uma entrega de teste da AP-05/AP-06 e ainda não é release de produção.

## Passo a passo em um Windows limpo

1. Use uma máquina ou usuário de teste sem Node.js, Python, Go, Git, PostgreSQL ou ferramentas de desenvolvimento.
2. Baixe o artefato do run acima e execute o instalador `.exe` com duplo clique.
3. Abra o `DZ23 Jurídico.IA` pelo atalho criado.
4. Crie uma conta sintética e confirme que a aplicação abre sem endereço de servidor e sem abrir o navegador externo.
5. Use somente o processo sintético fornecido para a prova e registre as respostas, o tempo de abertura, a memória máxima e o espaço ocupado em disco.
6. Reinicie o programa e confirme que os dados sintéticos continuam disponíveis.
7. Durante uma gravação sintética, encerre a aplicação pelo Gerenciador de Tarefas; abra novamente e registre se a recuperação ocorreu sem corromper o caso.
8. Desligue a rede, abra o programa e registre o comportamento offline. Não declare uso de modelo local até confirmar que o modelo pequeno foi baixado antes da prova e está fora do instalador.
9. Faça as 20 perguntas do gabarito da prova RQ-136 e registre cada resposta e a página exibida. O requisito só passa com `20/20`.
10. Ao desinstalar, escolha não apagar os casos quando o instalador perguntar. Confirme que os dados de teste permanecem no local indicado.

## Registro obrigatório

Preencha antes de fechar o G-BASE:

| Medida | Resultado | Evidência |
|---|---|---|
| Windows/edição | | |
| Máquina limpa, sem ferramentas | | |
| Tempo de instalação | | |
| Tempo até a primeira tela | | |
| Memória máxima | | |
| Espaço usado pelo programa | | |
| Reinício | PASS/FAIL | |
| Queda durante gravação | PASS/FAIL | |
| Offline | PASS/FAIL | |
| Modelo local fora do instalador | PASS/FAIL | |
| Perguntas certas | `/20` | |
| Desinstalação sem apagar casos | PASS/FAIL | |

O G-BASE permanece aberto até esse registro ser devolvido e o dono confirmar que abriu o programa no computador dele. Sem essa prova, o CI verde demonstra empacotamento, não homologação completa do RQ-136.
