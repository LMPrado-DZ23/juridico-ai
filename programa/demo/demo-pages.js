// Folhas fictícias da prévia oficial. O visualizador compartilha esta fonte com os lotes de demonstração.
(function(root) {
  "use strict";
  const pages = {
    1:["Petição inicial","A autora comprou um refrigerador da ré e nunca conseguiu usá-lo de forma regular.","Pede a devolução do valor pago e a reparação dos danos."],
    12:["Documentos da autora","Declaração escolar de criança residente no mesmo endereço.","A família ficou cerca de dois meses sem refrigerador."],
    23:["Nota fiscal","Refrigerador, uma unidade. Valor pago: R$ 3.489,00.","Data da compra: 10/11/2025."],
    29:["Protocolo de atendimento","A cliente comunicou o defeito dentro de trinta dias.","Registro feito pela central da loja."],
    38:["Relatório de atendimento técnico","Em 02/12/2025, o aparelho não manteve a temperatura.","Feito reparo. A cliente recebeu uma via."],
    41:["Relatório de atendimento técnico","O aparelho apresenta o mesmo defeito do primeiro atendimento. Recomenda-se a troca do produto.","Visita de 14 de janeiro de 2026. Assinatura do técnico: ilegível."],
    57:["Fotografias","Imagens de alimentos descartados, sem data visível.","Não há nota de compra junto das imagens."],
    103:["Fatura do cartão","Parcela lançada após o pedido de cancelamento.","Página com leitura duvidosa. Confira a imagem original."],
    124:["Contestação","O defeito decorre de mau uso pela consumidora, que instalou o aparelho sem técnico.","A ré pede perícia."],
    391:["Ata da audiência","As partes não chegaram a acordo.","Aberto prazo para réplica."]
  };
  root.DZDemoPages=pages;
  if(typeof module!=="undefined" && module.exports) module.exports=pages;
})(typeof window!=="undefined"?window:globalThis);
