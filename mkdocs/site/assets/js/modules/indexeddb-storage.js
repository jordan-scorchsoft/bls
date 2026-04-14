/**
 * IndexedDB Storage Manager
 * Provides a localStorage-like interface using IndexedDB for better storage capabilities
 * 
 * Part of the MkDocs Comment System
 * Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
 */

class IndexedDBStorage {
  constructor(dbName = 'mkdocs-comments-db', version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.db = null;
    this.initPromise = this.initDB();
    
    // Fallback to localStorage if IndexedDB is not available
    this.useLocalStorage = false;
  }

  async initDB() {
    try {
      if (!window.indexedDB) {
        console.warn('IndexedDB not available, falling back to localStorage');
        this.useLocalStorage = true;
        return null;
      }

      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.version);
        
        request.onerror = () => {
          console.warn('IndexedDB failed to open, falling back to localStorage:', request.error);
          this.useLocalStorage = true;
          resolve(null);
        };
        
        request.onsuccess = () => {
          this.db = request.result;
          resolve(this.db);
        };
        
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          
          // Create object store for key-value pairs
          if (!db.objectStoreNames.contains('storage')) {
            const store = db.createObjectStore('storage', { keyPath: 'key' });
            store.createIndex('key', 'key', { unique: true });
          }
        };
      });
    } catch (error) {
      console.warn('IndexedDB initialization failed, falling back to localStorage:', error);
      this.useLocalStorage = true;
      return null;
    }
  }

  async getItem(key) {
    if (this.useLocalStorage) {
      return localStorage.getItem(key);
    }

    try {
      await this.initPromise;
      if (!this.db) {
        return localStorage.getItem(key);
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['storage'], 'readonly');
        const store = transaction.objectStore('storage');
        const request = store.get(key);
        
        request.onsuccess = () => {
          resolve(request.result ? request.result.value : null);
        };
        
        request.onerror = () => {
          console.warn('IndexedDB getItem failed, trying localStorage:', request.error);
          resolve(localStorage.getItem(key));
        };
      });
    } catch (error) {
      console.warn('IndexedDB getItem error, falling back to localStorage:', error);
      return localStorage.getItem(key);
    }
  }

  async setItem(key, value) {
    if (this.useLocalStorage) {
      return localStorage.setItem(key, value);
    }

    try {
      await this.initPromise;
      if (!this.db) {
        return localStorage.setItem(key, value);
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['storage'], 'readwrite');
        const store = transaction.objectStore('storage');
        const request = store.put({ key, value });
        
        request.onsuccess = () => {
          resolve();
        };
        
        request.onerror = () => {
          console.warn('IndexedDB setItem failed, trying localStorage:', request.error);
          localStorage.setItem(key, value);
          resolve();
        };
      });
    } catch (error) {
      console.warn('IndexedDB setItem error, falling back to localStorage:', error);
      localStorage.setItem(key, value);
    }
  }

  async removeItem(key) {
    if (this.useLocalStorage) {
      return localStorage.removeItem(key);
    }

    try {
      await this.initPromise;
      if (!this.db) {
        return localStorage.removeItem(key);
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['storage'], 'readwrite');
        const store = transaction.objectStore('storage');
        const request = store.delete(key);
        
        request.onsuccess = () => {
          resolve();
        };
        
        request.onerror = () => {
          console.warn('IndexedDB removeItem failed, trying localStorage:', request.error);
          localStorage.removeItem(key);
          resolve();
        };
      });
    } catch (error) {
      console.warn('IndexedDB removeItem error, falling back to localStorage:', error);
      localStorage.removeItem(key);
    }
  }

  // Migrate existing localStorage data to IndexedDB
  async migrateFromLocalStorage() {
    if (this.useLocalStorage) return;

    try {
      const keys = ['mkdocs-comments', 'mkdocs-comment-counter', 'mkdocs-highlights-always-on', 'mkdocs-comment-view-mode'];
      
      for (const key of keys) {
        const value = localStorage.getItem(key);
        if (value !== null) {
          await this.setItem(key, value);
          console.log(`Migrated ${key} to IndexedDB`);
        }
      }
    } catch (error) {
      console.warn('Migration from localStorage failed:', error);
    }
  }
}

// Export for use in other modules
export default IndexedDBStorage;