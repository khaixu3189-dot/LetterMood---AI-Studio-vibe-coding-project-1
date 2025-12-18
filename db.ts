
import { HandwritingProfile, Project } from './types';

const DB_NAME = 'VibeLetterDB';
const DB_VERSION = 2;

export class LocalDatabase {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('profiles')) {
          db.createObjectStore('profiles', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('projects')) {
          db.createObjectStore('projects', { keyPath: 'id' });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve();
      };

      request.onerror = () => reject('Failed to open database');
    });
  }

  async getAllProfiles(): Promise<HandwritingProfile[]> {
    return this.getAll<HandwritingProfile>('profiles');
  }

  async saveProfile(profile: HandwritingProfile): Promise<void> {
    return this.put('profiles', profile);
  }

  async getAllProjects(): Promise<Project[]> {
    return this.getAll<Project>('projects');
  }

  async saveProject(project: Project): Promise<void> {
    return this.put('projects', project);
  }

  async deleteProject(id: string): Promise<void> {
    return this.delete('projects', id);
  }

  private async getAll<T>(storeName: string): Promise<T[]> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(`Error fetching from ${storeName}`);
    });
  }

  private async put(storeName: string, data: any): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(`Error putting data into ${storeName}`);
    });
  }

  private async delete(storeName: string, id: string): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(`Error deleting data from ${storeName}`);
    });
  }
}

export const db = new LocalDatabase();
