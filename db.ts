
import { fetchDataDual, saveDataDual, deleteDataDual } from './services/api.ts';

export const DB_NAME = 'TranscriptionStudioDB';
export const DB_VERSION = 12;

export const STORES = {
  // CLIENT ONLY (Keep in IndexedDB for performance/offline)
  HISTORY: 'history',
  SEARCH_ANALYSIS: 'searchAnalysis',
  REPORTS: 'reports',
  API_KEYS: 'apiKeys', // Local user keys
  STATS: 'stats',
  API_CALL_LOGS: 'api_call_logs',
  
  // SERVER SYNCED (Use XAMPP + FIREBASE)
  APP_USERS: 'app_users',
  REGIONS: 'regions',
  SECTORS: 'sectors',
  BATTALIONS: 'battalions',
  BOPS: 'bops',
  PERSONNEL: 'personnel',
  USER_ENTRIES: 'user_entries',
  PERMISSIONS: 'permissions',
  ACTIVITY_LOGS: 'activity_logs',
  RANKS: 'ranks',
  STATUS_OPTIONS: 'status_options'
};

// Lists of stores that should utilize the Server API (Hierarchy & Redundancy)
const SERVER_STORES = [
  STORES.APP_USERS, STORES.REGIONS, STORES.SECTORS, 
  STORES.BATTALIONS, STORES.BOPS, STORES.PERSONNEL, 
  STORES.PERMISSIONS, STORES.ACTIVITY_LOGS, STORES.RANKS, 
  STORES.STATUS_OPTIONS
];

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      Object.values(STORES).forEach(store => {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'id' });
        }
      });
    };
  });
};

// --- UNIFIED DB FUNCTIONS ---

export const addToStore = async (storeName: string, data: any) => {
  // If it's a server-synced store, send to API (Dual Save)
  if (SERVER_STORES.includes(storeName)) {
      return saveDataDual(storeName, data);
  }

  // Otherwise, use IndexedDB (Local Browser Only)
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const getFromStore = async (storeName: string, id: string): Promise<any | undefined> => {
  // For server stores, we generally fetch all to filter locally in UI, 
  // but if needed to fetch one, we use the dual strategy on the whole list or specific implementation.
  // For simplicity/performance in this architecture, we fetch all from server stores usually.
  if (SERVER_STORES.includes(storeName)) {
      const all = await fetchDataDual(storeName);
      return all.find((item: any) => item.id === id);
  }

  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const getAllFromStore = async (storeName: string): Promise<any[]> => {
  // Hierarchy Fetch (Local Server -> Cloud)
  if (SERVER_STORES.includes(storeName)) {
      return fetchDataDual(storeName);
  }

  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => {
      const results = request.result;
      if (results.length > 0 && (results[0].timestamp || results[0].date)) {
        results.sort((a: any, b: any) => {
          const dateA = new Date(a.timestamp || a.date).getTime();
          const dateB = new Date(b.timestamp || b.date).getTime();
          return dateB - dateA;
        });
      }
      resolve(results);
    };
    request.onerror = () => reject(request.error);
  });
};

export const deleteFromStore = async (storeName: string, id: string) => {
  // Redundant Delete (Delete from both)
  if (SERVER_STORES.includes(storeName)) {
      return deleteDataDual(storeName, id);
  }

  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};
