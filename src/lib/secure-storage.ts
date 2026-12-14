import * as SecureStore from 'expo-secure-store';

const CHUNK_SIZE = 1800;
const memoryFallback = new Map<string, string>();
let rememberMeEnabled = true;

export function setRememberMePreference(remember: boolean): void {
  rememberMeEnabled = remember;
}

export function getRememberMePreference(): boolean {
  return rememberMeEnabled;
}

async function deleteSecureChunks(key: string): Promise<void> {
  const chunkCountRaw = await SecureStore.getItemAsync(`${key}__chunks`);
  if (chunkCountRaw !== null) {
    const chunkCount = Number.parseInt(chunkCountRaw, 10);
    if (Number.isFinite(chunkCount) && chunkCount > 0) {
      for (let i = 0; i < chunkCount; i += 1) {
        await SecureStore.deleteItemAsync(`${key}__chunk_${i}`);
      }
    }
    await SecureStore.deleteItemAsync(`${key}__chunks`);
  }
  await SecureStore.deleteItemAsync(key);
}

/**
 * Chunked SecureStore adapter for Supabase Auth sessions.
 * When Remember Me is enabled, splits values > 1800 bytes across numbered keys.
 * When Remember Me is disabled, keeps the session in memory only.
 */
export const secureStorageAdapter = {
  async getItem(key: string): Promise<string | null> {
    if (!rememberMeEnabled && memoryFallback.has(key)) {
      return memoryFallback.get(key) ?? null;
    }

    const chunkCountRaw = await SecureStore.getItemAsync(`${key}__chunks`);
    if (chunkCountRaw === null) {
      const direct = await SecureStore.getItemAsync(key);
      return direct ?? memoryFallback.get(key) ?? null;
    }

    const chunkCount = Number.parseInt(chunkCountRaw, 10);
    if (!Number.isFinite(chunkCount) || chunkCount <= 0) {
      return null;
    }

    const chunks: string[] = [];
    for (let i = 0; i < chunkCount; i += 1) {
      const part = await SecureStore.getItemAsync(`${key}__chunk_${i}`);
      if (part === null) {
        return null;
      }
      chunks.push(part);
    }
    return chunks.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    await deleteSecureChunks(key);
    memoryFallback.delete(key);

    if (!rememberMeEnabled) {
      memoryFallback.set(key, value);
      return;
    }

    if (value.length <= CHUNK_SIZE) {
      await SecureStore.setItemAsync(key, value);
      return;
    }

    const totalChunks = Math.ceil(value.length / CHUNK_SIZE);
    for (let i = 0; i < totalChunks; i += 1) {
      const slice = value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      await SecureStore.setItemAsync(`${key}__chunk_${i}`, slice);
    }
    await SecureStore.setItemAsync(`${key}__chunks`, String(totalChunks));
  },

  async removeItem(key: string): Promise<void> {
    memoryFallback.delete(key);
    await deleteSecureChunks(key);
  },
};
