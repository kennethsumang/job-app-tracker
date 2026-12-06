import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

/**
 * Storage contract expected by `@better-auth/expo`'s `expoClient` plugin.
 */
export interface BetterAuthExpoStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  getItemAsync: (key: string) => Promise<string | null>
  setItemAsync: (key: string, value: string) => Promise<void>
}

const SECURE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
}

/**
 * Hardware-backed encrypted storage adapter for Better Auth session cookies.
 *
 * - iOS: Keychain Services (`WHEN_UNLOCKED_THIS_DEVICE_ONLY` — inaccessible
 *   while locked and excluded from device-to-device backups).
 * - Android: EncryptedSharedPreferences via Android Keystore (`app.json` sets
 *   `configureAndroidBackup: false`).
 * - Web: No-op fallback because browsers manage HttpOnly cookies natively.
 */
export const secureStorage: BetterAuthExpoStorage = {
  getItem(key: string): string | null {
    if (Platform.OS === 'web') {
      return null
    }
    return SecureStore.getItem(key, SECURE_STORE_OPTIONS)
  },

  setItem(key: string, value: string): void {
    if (Platform.OS === 'web') {
      return
    }
    SecureStore.setItem(key, value, SECURE_STORE_OPTIONS)
  },

  async getItemAsync(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return null
    }
    return SecureStore.getItemAsync(key, SECURE_STORE_OPTIONS)
  },

  async setItemAsync(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      return
    }
    await SecureStore.setItemAsync(key, value, SECURE_STORE_OPTIONS)
  },
}

/**
 * Explicitly purges persisted `@better-auth/expo` keys from Keychain/Keystore
 * on sign-out or `401 Unauthorized` to guarantee no stale session remains on
 * the device.
 */
export async function clearAuthStorage(storagePrefix: string): Promise<void> {
  if (Platform.OS === 'web') {
    return
  }

  const keys = [`${storagePrefix}_cookie`, `${storagePrefix}_session_data`]

  await Promise.all(
    keys.map((key) =>
      SecureStore.deleteItemAsync(key, SECURE_STORE_OPTIONS).catch(() => {
        // Ignore missing-key errors during cleanup.
      }),
    ),
  )
}
