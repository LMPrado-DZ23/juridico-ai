import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;
    let eventGeneration = 0;
    const subscribe = () => {
      if (!mounted || unsubscribe) return;
      unsubscribe = NetInfo.addEventListener((state) => {
        if (mounted) {
          eventGeneration += 1;
          setIsOnline(state.isConnected === true);
        }
      });
    };

    subscribe();
    const fetchGeneration = eventGeneration;
    void NetInfo.fetch().then(
      (state) => {
        if (!mounted) return;
        if (eventGeneration === fetchGeneration) {
          setIsOnline(state.isConnected === true);
        }
      },
      () => {
        if (mounted && eventGeneration === fetchGeneration) setIsOnline(null);
      },
    );

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  return {
    isOnline,
    isKnown: isOnline !== null,
    status: isOnline === null ? "unknown" : isOnline ? "online" : "offline",
  } as const;
}
