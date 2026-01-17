
import { getAllFromStore, addToStore, deleteFromStore, getFromStore, STORES, initDB } from './db.ts';
import { fetchConfigDual } from './services/api.ts';

export interface ApiKeyItem {
  id: string;
  key: string;
  label: string;
  status: 'active' | 'limited' | 'invalid';
  addedAt: string;
}

export interface ApiCallLog {
  id: string;
  purpose: string;
  timestamp: string;
  model: string;
  keyLabel?: string;
}

// Available models in fallback order
export const FALLBACK_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3-pro-preview',
  'gemini-flash-lite-latest'
];

// Tracks failed key+model combinations in the current session
const failedProviders = new Set<string>();

// Manual override state (in-memory)
let manualKeyId: string | null = null;

// Keep track of the rotation index in memory for the session
let lastUsedKeyIndex = -1;

// Cache for Server Key
let cachedServerKey: string | null = null;

export const getApiKeysFromDB = async (): Promise<ApiKeyItem[]> => {
  await initDB();
  const keys = await getAllFromStore(STORES.API_KEYS);
  return keys;
};

export const saveApiKeyToDB = async (key: string, label: string) => {
  await initDB();
  const cleanKey = key.trim();
  
  const existingKeys = await getAllFromStore(STORES.API_KEYS);
  const existing = existingKeys.find((k: any) => k.key === cleanKey);
  
  if (existing) {
      existing.status = 'active';
      existing.label = label.trim() || existing.label;
      await addToStore(STORES.API_KEYS, existing);
      failedProviders.delete(cleanKey);
      return await getApiKeysFromDB();
  }

  const newItem: ApiKeyItem = {
    id: Date.now().toString(),
    key: cleanKey,
    label: label.trim(),
    status: 'active',
    addedAt: new Date().toISOString()
  };
  await addToStore(STORES.API_KEYS, newItem);
  failedProviders.delete(cleanKey);
  return await getApiKeysFromDB();
};

export const removeApiKeyFromDB = async (id: string) => {
  await initDB();
  await deleteFromStore(STORES.API_KEYS, id);
  if (manualKeyId === id) {
    manualKeyId = null;
  }
  return await getApiKeysFromDB();
};

export const incrementTotalCalls = async (purpose: string = 'Unknown', modelUsed: string = 'Unknown', keySource: string = 'Unknown') => {
  await initDB();
  const stats = await getFromStore(STORES.STATS, 'global_stats') || { id: 'global_stats', total_api_calls: 0 };
  stats.total_api_calls += 1;
  await addToStore(STORES.STATS, stats);

  const logEntry: ApiCallLog = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    purpose,
    timestamp: new Date().toISOString(),
    model: modelUsed,
    keyLabel: keySource
  };
  await addToStore(STORES.API_CALL_LOGS, logEntry);

  return stats.total_api_calls;
};

export const getApiCallLogs = async (): Promise<ApiCallLog[]> => {
  await initDB();
  return await getAllFromStore(STORES.API_CALL_LOGS);
};

export const getTotalCalls = async () => {
  await initDB();
  const stats = await getFromStore(STORES.STATS, 'global_stats');
  return stats ? stats.total_api_calls : 0;
};

export const setManualKeyId = (id: string | null) => {
  manualKeyId = id;
};

export const getManualKeyId = () => manualKeyId;

export const markKeyAsFailed = async (key: string, type: 'limited' | 'invalid') => {
  const keys = await getApiKeysFromDB();
  const target = keys.find(k => k.key === key);
  
  if (target && target.id === manualKeyId) {
      manualKeyId = null; 
  }

  if (target) {
      target.status = type;
      await addToStore(STORES.API_KEYS, target);
  }
  
  failedProviders.add(key);
};

export const markProviderAsLimited = async (key: string, model: string) => {
    await markKeyAsFailed(key, 'limited');
};

// --- SECURE KEY FETCHING ---
const fetchServerKey = async (): Promise<string> => {
  if (cachedServerKey) return cachedServerKey;
  
  // Use Dual Fetch: 
  // 1. Try 'get_api_key' (maps to get_api_key.php on server)
  // 2. Fallback to Firestore 'config' collection, document 'api_key', field 'key'
  try {
      const result = await fetchConfigDual('get_api_key');
      
      // Handle PHP structure { "key": "..." } or Firebase structure { "key": "..." }
      if (result && result.key) {
          cachedServerKey = result.key;
          console.log("Master API Key loaded securely.");
          return result.key;
      }
  } catch (e) {
      console.error("Failed to fetch master key from any source", e);
  }
  return "";
};

export const getActiveProvider = async (): Promise<{ key: string, model: string, source: string, id?: string }> => {
  // Fetch Master Key from Server securely (with Firebase Backup)
  const masterKey = await fetchServerKey() || process.env.API_KEY || "";
  
  const dbKeys = await getApiKeysFromDB();
  
  const allKeys = [...dbKeys];
  if (masterKey && !allKeys.some(k => k.key === masterKey)) {
    allKeys.push({ id: 'master', key: masterKey, label: 'Server Key', status: 'active', addedAt: '' });
  }

  if (allKeys.length === 0) {
    return { key: masterKey, model: FALLBACK_MODELS[0], source: 'No Keys Found' };
  }

  // 1. Check for Manual Selection
  if (manualKeyId) {
      const selected = allKeys.find(k => k.id === manualKeyId);
      if (selected && selected.status !== 'invalid' && !failedProviders.has(selected.key)) {
          return {
              key: selected.key,
              model: FALLBACK_MODELS[0],
              source: `Manual: ${selected.label}`,
              id: selected.id
          };
      }
  }

  // 2. Filter out Invalid/Limited keys for rotation
  const activeKeys = allKeys.filter(k => k.status === 'active' && !failedProviders.has(k.key));
  
  const pool = activeKeys.length > 0 ? activeKeys : allKeys.filter(k => k.status !== 'invalid' && !failedProviders.has(k.key));

  if (pool.length === 0) {
      return { 
        key: masterKey, 
        model: FALLBACK_MODELS[0], 
        source: 'All Keys Failed' 
      };
  }

  // 3. Rotate
  lastUsedKeyIndex = (lastUsedKeyIndex + 1) % pool.length;
  const k = pool[lastUsedKeyIndex];

  return { 
    key: k.key, 
    model: FALLBACK_MODELS[0], 
    source: k.label || 'API Key',
    id: k.id
  };
};

export const resetFailedKeys = async () => {
  failedProviders.clear();
  lastUsedKeyIndex = -1;
  const keys = await getApiKeysFromDB();
  for (const k of keys) {
    if (k.status === 'limited') {
        k.status = 'active';
        await addToStore(STORES.API_KEYS, k);
    }
  }
  return await getApiKeysFromDB();
};
