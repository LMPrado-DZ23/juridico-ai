import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => NetInfo.addEventListener((state) => setIsOnline(state.isConnected === true)), []);

  return {
    isOnline,
    isKnown: isOnline !== null,
    status: isOnline === null ? 'unknown' : isOnline ? 'online' : 'offline',
  } as const;
}
