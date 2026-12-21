import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;
    const subscribe = () => {
      if (!mounted || unsubscribe) return;
      unsubscribe = NetInfo.addEventListener((state) => {
        if (mounted) setIsOnline(state.isConnected === true);
      });
    };

    void NetInfo.fetch().then(
      (state) => {
        if (!mounted) return;
        setIsOnline(state.isConnected === true);
        subscribe();
      },
      subscribe,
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
