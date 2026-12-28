// Inspeciona texto e nomes/ajudas expostos na árvore renderizada, sem ler código-fonte.
export function textoDaInterface(root: HTMLElement) {
  const partes: string[] = [];
  function visitar(node: Node) {
    if (node instanceof Element) {
      if (node.matches('[hidden], [aria-hidden="true"], script, style')) return;
      const estilo = window.getComputedStyle(node);
      if (estilo.display === "none" || estilo.visibility === "hidden") return;
      for (const atributo of ["aria-label", "aria-description", "title", "placeholder", "alt"]) {
        const valor = node.getAttribute(atributo);
        if (valor) partes.push(valor);
      }
    }
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) partes.push(node.textContent);
    node.childNodes.forEach(visitar);
  }
  visitar(root);
  return partes.join(" ");
}
