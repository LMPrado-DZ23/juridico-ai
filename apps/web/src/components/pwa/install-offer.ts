export interface InstallOffer extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// A oferta é válida somente nesta execução da aplicação e nunca é persistida.
let currentOffer: InstallOffer | null = null;

export function getInstallOffer() {
  return currentOffer;
}

export function consumeInstallOffer(offer: InstallOffer) {
  if (currentOffer === offer) currentOffer = null;
}

export function captureInstallOffers() {
  const capture = (event: Event) => {
    event.preventDefault();
    currentOffer = event as InstallOffer;
  };
  const complete = () => {
    currentOffer = null;
  };
  window.addEventListener("beforeinstallprompt", capture);
  window.addEventListener("appinstalled", complete);
  return () => {
    window.removeEventListener("beforeinstallprompt", capture);
    window.removeEventListener("appinstalled", complete);
    currentOffer = null;
  };
}
