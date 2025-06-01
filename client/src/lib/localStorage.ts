import type { GratitudeEntry, UserProgress, Category } from "@shared/schema";

const STORAGE_KEYS = {
  GRATITUDE_ENTRIES: 'gratitude_entries',
  USER_PROGRESS: 'user_progress',
  CATEGORIES: 'categories',
  LAST_SYNC: 'last_sync'
};

export const localStorage = {
  // Gratitude entries
  getGratitudeEntries(): GratitudeEntry[] {
    try {
      const entries = window.localStorage.getItem(STORAGE_KEYS.GRATITUDE_ENTRIES);
      return entries ? JSON.parse(entries) : [];
    } catch {
      return [];
    }
  },

  saveGratitudeEntries(entries: GratitudeEntry[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.GRATITUDE_ENTRIES, JSON.stringify(entries));
    } catch (error) {
      console.error('Failed to save gratitude entries to localStorage:', error);
    }
  },

  addGratitudeEntry(entry: GratitudeEntry): void {
    const entries = this.getGratitudeEntries();
    entries.unshift(entry);
    this.saveGratitudeEntries(entries);
  },

  updateGratitudeEntry(id: number, updates: Partial<GratitudeEntry>): void {
    const entries = this.getGratitudeEntries();
    const index = entries.findIndex(entry => entry.id === id);
    if (index !== -1) {
      entries[index] = { ...entries[index], ...updates };
      this.saveGratitudeEntries(entries);
    }
  },

  deleteGratitudeEntry(id: number): void {
    const entries = this.getGratitudeEntries();
    const filtered = entries.filter(entry => entry.id !== id);
    this.saveGratitudeEntries(filtered);
  },

  // User progress
  getUserProgress(): UserProgress | null {
    try {
      const progress = window.localStorage.getItem(STORAGE_KEYS.USER_PROGRESS);
      return progress ? JSON.parse(progress) : null;
    } catch {
      return null;
    }
  },

  saveUserProgress(progress: UserProgress): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.USER_PROGRESS, JSON.stringify(progress));
    } catch (error) {
      console.error('Failed to save user progress to localStorage:', error);
    }
  },

  // Categories
  getCategories(): Category[] {
    try {
      const categories = window.localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return categories ? JSON.parse(categories) : [];
    } catch {
      return [];
    }
  },

  saveCategories(categories: Category[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (error) {
      console.error('Failed to save categories to localStorage:', error);
    }
  },

  // Sync management
  getLastSync(): Date | null {
    try {
      const lastSync = window.localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      return lastSync ? new Date(lastSync) : null;
    } catch {
      return null;
    }
  },

  setLastSync(date: Date): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.LAST_SYNC, date.toISOString());
    } catch (error) {
      console.error('Failed to save last sync time:', error);
    }
  },

  // Clear all data
  clearAll(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        window.localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  }
};
