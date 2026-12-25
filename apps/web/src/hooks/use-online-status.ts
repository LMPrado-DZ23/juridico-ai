import { useEffect, useState } from "react";

/**
 * Informa se o navegador está conectado. Usado para o estado RQ-14 "offline":
 * nenhuma aprovação, liberação ou exportação pode ser concluída sem conexão.
 */
export function useOnlineStatus(): boolean {
  // O servidor não conhece o estado de rede do navegador. Começamos online
  // para que a primeira árvore renderizada seja idêntica no SSR e no cliente;
  // o estado real é lido somente após a hidratação.
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const aoFicarOnline = () => setOnline(true);
    const aoFicarOffline = () => setOnline(false);

    setOnline(navigator.onLine);
    window.addEventListener("online", aoFicarOnline);
    window.addEventListener("offline", aoFicarOffline);

    return () => {
      window.removeEventListener("online", aoFicarOnline);
      window.removeEventListener("offline", aoFicarOffline);
    };
  }, []);

  return online;
}
