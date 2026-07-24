// Centralized Database API Data Service for Faqih Publishing
// Manages push & pull operations for books, projects, royalties, and CMS config via Express API.

import { Book, BookProject, SiteCMSConfig, PublishingPackage, RoyaltyRecord } from '../types';
import { INITIAL_BOOKS, INITIAL_PROJECTS, INITIAL_PACKAGES, DEFAULT_SITE_CMS } from '../data/mockData';

export const INITIAL_ROYALTIES: RoyaltyRecord[] = [];

const STORAGE_KEY_BOOKS = 'faqih_central_books_v2';
const STORAGE_KEY_PROJECTS = 'faqih_central_projects_v2';
const STORAGE_KEY_ROYALTIES = 'faqih_central_royalties_v2';
const STORAGE_KEY_CMS = 'faqih_central_cms_v2';

export class GoogleSpreadsheetDataService {

  /**
   * Pulls central state from Cloud SQL API if available, or loads central cache.
   */
  public static async pullCentralData(): Promise<{
    books: Book[];
    projects: BookProject[];
    royalties: RoyaltyRecord[];
    cms: SiteCMSConfig;
  }> {
    try {
      const response = await fetch('/api/data');
      if (response.ok) {
        const data = await response.json();
        
        // Save to local cache for offline fallback
        if (data.books && data.books.length > 0) this.saveLocalCache(STORAGE_KEY_BOOKS, data.books);
        if (data.projects && data.projects.length > 0) this.saveLocalCache(STORAGE_KEY_PROJECTS, data.projects);
        if (data.royalties && data.royalties.length > 0) this.saveLocalCache(STORAGE_KEY_ROYALTIES, data.royalties);
        if (data.cms) this.saveLocalCache(STORAGE_KEY_CMS, data.cms);

        return {
          books: (data.books && data.books.length > 0) ? data.books : this.getLocalCache(STORAGE_KEY_BOOKS, INITIAL_BOOKS),
          projects: (data.projects && data.projects.length > 0) ? data.projects : this.getLocalCache(STORAGE_KEY_PROJECTS, INITIAL_PROJECTS),
          royalties: (data.royalties && data.royalties.length > 0) ? data.royalties : this.getLocalCache(STORAGE_KEY_ROYALTIES, INITIAL_ROYALTIES),
          cms: data.cms || this.getLocalCache(STORAGE_KEY_CMS, DEFAULT_SITE_CMS),
        };
      }
    } catch (err) {
      console.warn('API fetch failed, loading from local cache', err);
    }
    
    return {
      books: this.getLocalCache(STORAGE_KEY_BOOKS, INITIAL_BOOKS),
      projects: this.getLocalCache(STORAGE_KEY_PROJECTS, INITIAL_PROJECTS),
      royalties: this.getLocalCache(STORAGE_KEY_ROYALTIES, INITIAL_ROYALTIES),
      cms: this.getLocalCache(STORAGE_KEY_CMS, DEFAULT_SITE_CMS),
    };
  }

  /**
   * Pushes app state directly to Cloud SQL API and syncs local storage.
   */
  public static async pushCentralData(
    data: {
      books?: Book[];
      projects?: BookProject[];
      royalties?: RoyaltyRecord[];
      cms?: SiteCMSConfig;
    }
  ): Promise<{ success: boolean; message: string; spreadsheetUrl?: string }> {
    if (data.books) this.saveLocalCache(STORAGE_KEY_BOOKS, data.books);
    if (data.projects) this.saveLocalCache(STORAGE_KEY_PROJECTS, data.projects);
    if (data.royalties) this.saveLocalCache(STORAGE_KEY_ROYALTIES, data.royalties);
    if (data.cms) this.saveLocalCache(STORAGE_KEY_CMS, data.cms);

    try {
      const response = await fetch('/api/data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          // Add default fallback data from local storage if properties are not provided
          books: data.books || this.getLocalCache(STORAGE_KEY_BOOKS, INITIAL_BOOKS),
          projects: data.projects || this.getLocalCache(STORAGE_KEY_PROJECTS, INITIAL_PROJECTS),
          royalties: data.royalties || this.getLocalCache(STORAGE_KEY_ROYALTIES, INITIAL_ROYALTIES),
        }),
      });

      if (response.ok) {
        const result = await response.json();
        return {
          success: true,
          message: result.message || 'Data tersimpan tersentralisasi (Cloud SQL)!',
          spreadsheetUrl: 'Database Online'
        };
      }
    } catch (err) {
      console.error('API push error:', err);
    }

    return {
      success: true,
      message: 'Data tersimpan di cache lokal (Gagal ke Cloud SQL)',
      spreadsheetUrl: 'Offline'
    };
  }

  private static saveLocalCache(key: string, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Failed to save to central cache:', e);
    }
  }

  private static getLocalCache(key: string, defaultValue: any): any {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  }
}
