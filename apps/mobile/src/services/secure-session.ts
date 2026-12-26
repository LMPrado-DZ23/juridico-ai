import * as SecureStore from 'expo-secure-store';
import { StoredSessionSchema } from '@dz23/contracts';

import type { Session } from '../domain/types';

const SESSION_KEY = 'dz23.session';

function parseValidSession(value: unknown): Session | null {
  const result = StoredSessionSchema.safeParse(value);
  if (!result.success || Date.parse(result.data.expiresAt) <= Date.now()) return null;
  return result.data;
}

/** Tokens devem usar Keychain (iOS) / Keystore (Android); AsyncStorage não é permitido. */
export async function readSession(): Promise<Session | null> {
  const raw = await SecureStore.getItemAsync(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    const session = parseValidSession(parsed);
    if (!session) {
      await clearSession();
      return null;
    }
    return session;
  } catch {
    await clearSession();
    return null;
  }
}

export async function saveSession(session: Session): Promise<void> {
  if (!parseValidSession(session)) throw new Error('Sessão inválida ou expirada.');
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
