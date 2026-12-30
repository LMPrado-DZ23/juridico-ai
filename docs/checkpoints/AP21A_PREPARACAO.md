# AP-21a — Preparação de fontes e rastreabilidade das telas

Escopo documental independente de G-BASE: F0A-02 e F0A-04, sem implementação sobre Mike. Objetivo: tornar verificável a futura avaliação das fontes e das telas do caminho principal.

Arquivos: docs/f0/F0A02_FONTES_LEGISLACAO.md e F0A04_RASTREABILIDADE_TELAS.md. Aceite: catálogo fiel ao plano, fontes e licenças não presumidas; telas ligadas a requisitos e portões sem antecipar etapas; protocolos determinístico e semântico separados; dependências LOC-0 e aceites humanos explícitos.

Validação local: plano 8/8; 43 links locais válidos; IDs e seções conferidos. Revisor independente Carver apontou protocolo RQ-05b incompleto e ambiguidade no recorte de telas. Ambos corrigidos e retestados, sem novo conflito. Nenhuma fonte foi consultada externamente, tela homologada ou avaliação jurídica assinada.

AP-21 continua parcial: faltam avaliação real das fontes, consolidação vinculada à LOC-0, G1 atualizado, custo/qualidade, ROPA e modelo de ameaças. Revisões Qwen e Antigravity desta entrega e CI do commit ainda pendentes. Nenhum percentual ou portão muda por estes documentos.


## Escopo do parecer documental independente

Carver, agente distinto do autor e somente leitura, conferiu os dois documentos contra o plano e executou `npm.cmd run check:plano` (8 testes, exit 0) e verificação em memória de 43 links locais/IDs (exit 0). R01: separar quantitativamente RQ-05/RQ-05b; R02: restringir telas aos portões até G-APP-3. Reteste independente encerrou ambos, sem novo conflito. Esse parecer é documental e limitado à preparação; não substitui Qwen/Antigravity, dois advogados, fontes externas, testes do produto ou homologação de portão.

A primeira preparação está no commit `0f3fea1`. O SHA entregue e o CI correspondente são os do HEAD do [PR #28](https://github.com/LMPrado-DZ23/juridico-ai/pull/28), não o hash inicial após correções. Qwen apontou inconsistência entre o cabeçalho dos documentos e o registro do parecer; esta atualização harmoniza o estado sem declarar revisão pendente como concluída.

Comando reproduzível para conferir os links locais, a partir da raiz (somente leitura):

```python
import re
from pathlib import Path
files = [Path("docs/f0/F0A02_FONTES_LEGISLACAO.md"), Path("docs/f0/F0A04_RASTREABILIDADE_TELAS.md")]
count = 0
for file in files:
    for target in re.findall(r"\[[^\]]+\]\(([^)]+)\)", file.read_text(encoding="utf-8")):
        if "://" in target or target.startswith("#"):
            continue
        assert (file.parent / target.split("#", 1)[0]).resolve().exists(), target
        count += 1
print(f"Links locais existentes: {count}")
```

O comando confirma existência dos destinos, não validade jurídica nem funcionamento de uma tela.
