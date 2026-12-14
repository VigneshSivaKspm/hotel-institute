const DB_NAME = 'grand_elite_ihmct_erp_db';
const DB_VERSION = 1;
const STORE_CORE = 'erp_core';
const STORE_SANDBOXES = 'hotel_sandboxes';
const CORE_KEY = 'institute_state';
const LS_FALLBACK_KEY = 'grand_elite_ihmct_fallback_v1';

let dbPromise = null;

function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_CORE)) {
          db.createObjectStore(STORE_CORE);
        }
        if (!db.objectStoreNames.contains(STORE_SANDBOXES)) {
          db.createObjectStore(STORE_SANDBOXES);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function loadCoreState() {
  const db = await openDatabase();
  if (!db) {
    try {
      const raw = localStorage.getItem(LS_FALLBACK_KEY);
      return raw ? JSON.parse(raw).core || null : null;
    } catch {
      return null;
    }
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CORE, 'readonly');
      const store = tx.objectStore(STORE_CORE);
      const req = store.get(CORE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveCoreState(coreState) {
  const db = await openDatabase();
  if (!db) {
    try {
      const existing = JSON.parse(localStorage.getItem(LS_FALLBACK_KEY) || '{}');
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify({ ...existing, core: coreState }));
    } catch {
      // Ignore quota errors in restricted fallback environments
    }
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CORE, 'readwrite');
      const store = tx.objectStore(STORE_CORE);
      store.put(coreState, CORE_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function loadAllSandboxes() {
  const db = await openDatabase();
  if (!db) {
    try {
      const raw = localStorage.getItem(LS_FALLBACK_KEY);
      return raw ? JSON.parse(raw).sandboxes || {} : {};
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SANDBOXES, 'readonly');
      const store = tx.objectStore(STORE_SANDBOXES);
      const result = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          result[cursor.key] = cursor.value;
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      cursorReq.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

export async function saveStudentSandbox(studentId, sandboxData) {
  const db = await openDatabase();
  if (!db) {
    try {
      const existing = JSON.parse(localStorage.getItem(LS_FALLBACK_KEY) || '{}');
      const sandboxes = existing.sandboxes || {};
      sandboxes[studentId] = sandboxData;
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify({ ...existing, sandboxes }));
    } catch {
      // Ignore quota errors
    }
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SANDBOXES, 'readwrite');
      const store = tx.objectStore(STORE_SANDBOXES);
      store.put(sandboxData, studentId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function saveAllSandboxes(sandboxesMap) {
  const db = await openDatabase();
  if (!db) {
    try {
      const existing = JSON.parse(localStorage.getItem(LS_FALLBACK_KEY) || '{}');
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify({ ...existing, sandboxes: sandboxesMap }));
    } catch {
      // Ignore
    }
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SANDBOXES, 'readwrite');
      const store = tx.objectStore(STORE_SANDBOXES);
      store.clear();
      Object.entries(sandboxesMap || {}).forEach(([studentId, data]) => {
        store.put(data, studentId);
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function clearAllDatabase() {
  const db = await openDatabase();
  try {
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // Ignore
  }
  if (!db) return true;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction([STORE_CORE, STORE_SANDBOXES], 'readwrite');
      tx.objectStore(STORE_CORE).clear();
      tx.objectStore(STORE_SANDBOXES).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}
