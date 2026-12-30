# Verificações de código da NF-13

A PC-10b reúne inventário de componentes, licenças e a avaliação dos resultados exigidos pelo portão. O workflow de inventário executa os testes locais em cada PR e push de fase ou fatia.

## Evidências e limites

O avaliador exige os cinco resultados, o SHA exato e o hash de cada evidência. A validação estrutural do relatório não comprova a execução nem a origem dos arquivos. O portão integrado deve obter os relatórios dos respectivos jobs do mesmo run e conferir o conteúdo de cada artefato antes de aprovar.

O inventário usa os lockfiles existentes. O arquivo CycloneDX JSON 1.5 inclui o SHA do commit no CI e os digests dos lockfiles. Os digests identificam os arquivos completos. Componentes são consolidados por ecossistema, nome, versão e origem sanitizada. Origens desconhecidas permanecem separadas por lockfile. Declarações conflitantes são identificadas sem atribuir uma licença única. Licenças ausentes precisam de revisão. A existência de uma licença declarada não constitui aprovação jurídica.

SAST, SCA, segredos e política de licenças ainda precisam de resultados reais no CI e de verificação dos exemplos sintéticos exigidos pelo GOAL. A NF-13 permanece sem aprovação até a execução e revisão de todas as verificações no SHA entregue.

## Verificação local

A exportação dos seis lockfiles atuais produziu 2.494 componentes únicos no CycloneDX. A validação estrutural do CycloneDX 1.5 é coberta pelos testes locais; a validação oficial com o schema deve ocorrer no CI. O workflow executa testes estruturais e guarda os arquivos por sete dias.

A referência da especificação está em [CycloneDX 1.5](https://cyclonedx.org/docs/1.5/json/). O schema e suas referências não são versionados neste projeto.

Há 128 registros sem licença declarada nos campos disponíveis. É necessária revisão antes de qualquer aprovação de licenças.

A origem é um hash da URL sanitizada e não comprova a autenticidade do pacote. Há 13 ocorrências sem origem nos lockfiles. Licenças textuais permanecem sem validação SPDX.

A revisão funcional identificou perda de revisão Git, texto arbitrário no campo de licença e associação incompleta entre fontes e digests. As correções preservam hashes de revisões Git reconhecidas, limitam declarações a uma lista explícita de identificadores SPDX e registram fonte e digest juntos. A lista cobre apenas parte dos identificadores e expressões. Outros valores permanecem desconhecidos.

O workflow confere o SHA do checkout e gera um manifesto dos digests dos dois artefatos. Essa vinculação comprova a associação dos bytes na execução local. A NF-13 completa ainda exige os resultados reais e a integração do avaliador ao portão.
