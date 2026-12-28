# Consulta processual DataJud

A tela autenticada `/datajud` consulta metadados públicos pelo número CNJ. Os resultados permanecem na aplicação. Não há pesquisa por nome ou CPF, acesso a autos sigilosos ou download de documentos.

## Configuração

No servidor, configure `DATAJUD_API_URL` com a origem oficial e `DATAJUD_API_KEY` no gerenciador de segredos. O exemplo não contém a chave. A chave fornecida localmente deve ser conferida com a publicada pelo CNJ antes do uso.

O servidor exige `DATAJUD_USO_AUTORIZADO=true` e `DATAJUD_AUTORIZACAO_REFERENCIA` preenchida após verificação da autorização aplicável. A referência deve apontar para o registro interno, sem dados pessoais. No frontend, configure `VITE_DATAJUD_CONSULTA_HABILITADA=true` e reconstrua a aplicação somente após essa verificação. Sem essas configurações a consulta fica desabilitada.

Os [termos do CNJ](https://datajud-wiki.cnj.jus.br/api-publica/termo-uso/) restringem a API a fins não comerciais e autorizados. O [termo publicado em PDF](https://formularios.cnj.jus.br/wp-content/uploads/2023/05/Termos-de-uso-api-publica-V1.1.pdf) exige autorização prévia por escrito para exploração comercial. Confirme as condições vigentes e obtenha autorização expressa do CNJ para o uso comercial pretendido. As variáveis não concedem essa autorização.

## Funcionamento e limites

O servidor valida os 20 dígitos, roteia por J.TR para os índices estaduais, federais e trabalhistas suportados e consulta a [origem oficial](https://datajud-wiki.cnj.jus.br/api-publica/endpoints/). A chave não é enviada ao navegador. São retornados apenas número, tribunal, classe, órgão julgador, ajuizamento e movimentos, quando presentes. Resultados de outros números são descartados. A interface informa a fonte CNJ/DataJud e que a atualização depende do tribunal.

A API exige autenticação e permissão de leitura de casos. O limite de consultas é local ao processo da API. Em implantação com múltiplas instâncias, configure limitação distribuída antes de habilitar. Tribunais fora do mapa retornam mensagem de indisponibilidade. A ausência de resultado não comprova inexistência do processo.

## Verificação

Os testes automatizados usam respostas sintéticas e verificam autenticação, roteamento, formato, erros, limite e contrato HTTP sem acessar o serviço externo. A homologação real depende da autorização, da chave válida e de teste controlado no ambiente autorizado. Consulte a [documentação de acesso](https://datajud-wiki.cnj.jus.br/api-publica/acesso/).

## Verificação técnica autorizada pelo proprietário

Em 25/12/2026, uma consulta pontual com número sintético e a chave fornecida recebeu HTTP 401. A chave publicada na documentação oficial diferia da fornecida. Uma tentativa diagnóstica com a chave publicada expirou por tempo de resposta. Não foi comprovada uma resposta válida do serviço. Nenhum dado de cliente foi consultado e a configuração comercial permaneceu desligada.
