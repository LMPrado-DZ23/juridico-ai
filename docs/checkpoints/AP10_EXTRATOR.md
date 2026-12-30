# AP-10a — Extração fiel dos requisitos

Objetivo: extrair definições RQ, ADV e NF do Plano Mestre §§28 e 29 como primeira parte da AP-10. Entrega técnica; ainda não gera as matrizes ou o percentual.

Aceite: preservar IDs e sufixos, células completas, prioridade, persona, motor declarado, seção/linha, critério, prova e portão original; recusar estrutura incompleta, duplicatas e metadados inválidos; sinalizar ambiguidades sem inventar classificação. Não expandir portões neste passo.

Arquivos: scripts/plano/extrair-requisitos.mjs, sua suíte de testes e package.json para execução no check do plano já presente no CI. Função pura; nenhuma escrita de matriz nem mudança no plano.

Revisão independente Gibbs: encontrou perda silenciosa em fonte truncada, subtítulo sem número, exceção de persona/prioridade e tabela com pipes opcionais. Correções retestadas: 52 testes versionados e 21 verificações independentes em memória aprovados, sem novo achado. Hash SHA-256 do extrator revisado: 08241ed2775bdb7f541b57eae5fe27582d39b037966a0727635efab98941bedf.

O plano vigente fornece 208 definições: 157 RQ, 31 ADV, 20 NF. Isso não é denominador oficial: ainda falta expandir requisitos por portão, mapear telas e vincular evidências. Completude estrutural não protege contra remoção de um requisito de uma nova versão do plano; comparação com a referência aprovada pertence ao restante da AP-10.

Pendências preservadas: 14 RQ sem motor declarado, conflito ADV-15b entre M13 e M16 e expressões compostas de portão. Nenhum MUST rebaixado, retirado ou movido. RQ-139 do PR documental #24 será incluído quando sua revisão integrar ao plano. Revisão Qwen e CI do SHA desta fatia pendentes.
