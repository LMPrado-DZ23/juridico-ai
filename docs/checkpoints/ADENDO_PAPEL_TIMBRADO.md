# Registro documental — papel timbrado

Decisão explícita do dono em 28/12/2026. Base do PR: `fase/app`, `f74129f`. Escopo exclusivamente documental; a AP-01 permanece preservada em sua branch, sem reiniciar a construção.

- RQ-139 estava livre e foi acrescentada imediatamente após RQ-88a: M11, P1/P5/P13, MUST, G-APP-3.
- AP-80b S foi acrescentada após AP-80 e depende dela, somente na Etapa 4.
- Plano, mapa, telas, README e registros iniciais das duas matrizes atualizados. As matrizes estavam ausentes: contêm somente a nova linha NAO_VERIFICADO e não podem ser usadas como denominador do produto antes da AP-10. Ver docs/frontend/ESTADO_MATRIZES.md.
- O adendo e a referência HTML foram copiados integralmente; nenhum código da referência foi levado ao produto. O HTML fornecido é apenas documentação, sem deploy. Não se construiu site.
- Nova tela PapelTimbrado.html é esquema estático original, com cinco modelos, oito tipos, campos e regras de permissão/versão. Controles inativos e aviso de desenho documental explícito.

## Evidências

`npm.cmd run check:plano`: PASS, exit 0, 8 testes; 158 RQ, 126 MUST. `git diff --check`: PASS. Gitleaks sobre docs: PASS, exit 0. Conferência de posição da RQ/AP, duas linhas de matriz e bytes dos anexos: PASS, exit 0.

SHA-256 do adendo fornecido: `a8a1f31735702422d522f9c33ce652898d27b44775d55a02bd34c0829bc09f7c`.
SHA-256 do HTML fornecido: `4d62b1952b551b8d48b6781b470e8695d5be2040f0df5cc3f01a6c580486e915`.

A nova tela foi inspecionada no navegador em 1440 × 900; em 1024 × 768, medição DOM confirmou ausência de transbordamento horizontal, cinco modelos, oito tipos de documento, zero controles de produto ativos e zero recursos remotos. Favicon ausente na primeira abertura foi corrigido com recurso vazio local. Isso não é homologação de acessibilidade nem prova de exportação Word/PDF; a funcionalidade não foi implementada.

## Revisão e entrega

PR documental em rascunho; requer CI verde e revisões de Qwen, Antigravity e Claude antes de integração, conforme GOAL. Não houve merge em fase/app ou main. Percentual oficial indisponível até AP-10. O adendo não antecipa prazo de implementação nem fecha portão.

O Git normaliza CRLF para LF na documentação; os hashes acima identificam os anexos recebidos e a cópia de trabalho, não uma promessa de bytes CRLF no blob Git. Código e conteúdo da referência permanecem iguais após normalizar finais de linha. A primeira preparação do índice preservou CRLF indevidamente em documentos existentes; o índice foi renormalizado antes do commit, eliminando a regravação integral e passando novamente em diff --check.
