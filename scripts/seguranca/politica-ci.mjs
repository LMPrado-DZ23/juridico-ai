const verificacoes = Object.freeze(["sast", "sca", "segredos", "licencas", "sbom"]);
const shaValido = (sha) => typeof sha === "string" && /^[0-9a-f]{40}$/.test(sha);
const objeto = (valor) => valor !== null && typeof valor === "object" && !Array.isArray(valor);

// Avalia somente resultados fornecidos pelo chamador. Não executa ferramentas.
export function avaliarPoliticaCi(shaEsperado, relatorio) {
  const erros = [];
  if (!shaValido(shaEsperado)) erros.push("SHA esperado inválido");
  if (!objeto(relatorio)) {
    erros.push("Relatório inválido");
    return { aprovado: false, erros };
  }
  if (!shaValido(relatorio.sha) || relatorio.sha !== shaEsperado) {
    erros.push("SHA do relatório inválido ou divergente");
  }
  if (!objeto(relatorio.resultados)) {
    erros.push("Resultados inválidos");
    return { aprovado: false, erros };
  }
  for (const nome of verificacoes) {
    if (!Object.hasOwn(relatorio.resultados, nome)) {
      erros.push(`${nome}: resultado ausente`);
      continue;
    }
    const resultado = relatorio.resultados[nome];
    if (!objeto(resultado) || resultado.status !== "pass" || resultado.sha !== shaEsperado ||
        typeof resultado.evidenciaSha256 !== "string" || !/^[0-9a-f]{64}$/.test(resultado.evidenciaSha256)) {
      erros.push(`${nome}: status, SHA ou evidência não aprovados`);
    }
  }
  return { aprovado: erros.length === 0, erros };
}
