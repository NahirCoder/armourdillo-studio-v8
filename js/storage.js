window.ArmourDillo = window.ArmourDillo || {};

(function (AD) {
  const DB_NAME = 'ArmourDilloStudioV8DB';
  const STORE = 'assets';
  const SETTINGS_KEY = 'armourdillo_v8_settings';

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  AD.Storage = {
    async saveItem(key, value) {
      try {
        const db = await openDB();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(value, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        });
      } catch (e) {
        try {
          if (typeof value === 'string') localStorage.setItem('ad_v8_' + key, value);
        } catch (err) {}
        return false;
      }
    },

    async loadItem(key) {
      try {
        const db = await openDB();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE, 'readonly');
          const req = tx.objectStore(STORE).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        });
      } catch (e) {
        try {
          return localStorage.getItem('ad_v8_' + key);
        } catch (err) {
          return null;
        }
      }
    },

    saveSettings(obj) {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(obj));
      } catch (e) {}
    },

    loadSettings() {
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }
  };
})(window.ArmourDillo);