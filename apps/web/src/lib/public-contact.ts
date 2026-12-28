export const PUBLIC_SITE_ORIGIN = "https://dz23juridico.com.br";
export const SUPPORT_EMAIL = "suporte@dz23juridico.com.br";

const publicPages = new Set([
  "/",
  "/areas-juridicas",
  "/precos",
  "/ajuda",
  "/demo",
  "/piloto",
  "/privacidade",
  "/termos",
]);

export function whatsappContactUrl(pathname = "/"): string {
  const page = publicPages.has(pathname) ? pathname : "/";
  const message = `Olá! Vim pelo site DZ23 Jurídico.IA (dz23juridico.com.br), página ${page}. Gostaria de atendimento.`;
  return `https://wa.me/5561981003000?text=${encodeURIComponent(message)}`;
}

export function whatsappPilotUrl(details: {
  nome: string;
  escritorio: string;
  email: string;
  area: string;
  tamanho: string;
}): string {
  const message = `Olá! Vim pelo site DZ23 Jurídico.IA, página /piloto. Gostaria de solicitar acesso ao piloto.\nNome: ${details.nome}\nEscritório: ${details.escritorio}\nE-mail profissional: ${details.email}\nÁrea: ${details.area}\nTamanho: ${details.tamanho}`;
  return `https://wa.me/5561981003000?text=${encodeURIComponent(message)}`;
}
