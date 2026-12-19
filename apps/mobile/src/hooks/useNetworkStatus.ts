import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (mounted) setIsOnline(state.isConnected === true);
    });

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
