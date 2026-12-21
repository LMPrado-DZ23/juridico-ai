import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    let receivedLiveUpdate = false;
    const unsubscribe = NetInfo.addEventListener((state) => {
      receivedLiveUpdate = true;
      if (mounted) setIsOnline(state.isConnected === true);
    });

    void NetInfo.fetch().then(
      (state) => {
        if (mounted && !receivedLiveUpdate) {
          setIsOnline(state.isConnected === true);
        }
      },
      () => undefined,
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return {
    isOnline,
    isKnown: isOnline !== null,
    status: isOnline === null ? "unknown" : isOnline ? "online" : "offline",
  } as const;
}
