import { supabase } from './supabaseClient';

export class SyncService {
  static async pull() {
    if (import.meta.env.VITE_SUPABASE_URL === undefined) {
      console.warn("Supabase credentials not found. Returning null.");
      return null;
    }

    try {
      const [booksRes, projectsRes, packagesRes, royaltiesRes, cmsRes] = await Promise.all([
        supabase.from('books').select('*'),
        supabase.from('book_projects').select('*'),
        supabase.from('publishing_packages').select('*'),
        supabase.from('royalty_records').select('*'),
        supabase.from('site_cms_config').select('*').limit(1).single()
      ]);

      return {
        books: booksRes.data || [],
        projects: projectsRes.data || [],
        packages: packagesRes.data || [],
        royalties: royaltiesRes.data || [],
        cms: cmsRes.data || null
      };
    } catch (e) {
      console.error('Supabase pull error:', e);
      return null;
    }
  }

  static async push(newData: any, oldData: any) {
    if (import.meta.env.VITE_SUPABASE_URL === undefined) {
      return false;
    }

    try {
      if (newData.books && oldData?.books) {
        await this.syncTable('books', newData.books, oldData.books);
      }
      if (newData.projects && oldData?.projects) {
        await this.syncTable('book_projects', newData.projects, oldData.projects);
      }
      if (newData.packages && oldData?.packages) {
        await this.syncTable('publishing_packages', newData.packages, oldData.packages);
      }
      if (newData.royalties && oldData?.royalties) {
        await this.syncTable('royalty_records', newData.royalties, oldData.royalties);
      }
      if (newData.cms) {
        // CMS is a single record, just upsert
        const cmsPayload = { id: 1, ...newData.cms };
        await supabase.from('site_cms_config').upsert(cmsPayload);
      }
      return true;
    } catch (e) {
      console.error('Supabase push error:', e);
      return false;
    }
  }

  private static async syncTable(tableName: string, newItems: any[], oldItems: any[]) {
    // Find inserted or updated items
    const oldItemsMap = new Map(oldItems.map(item => [item.id, item]));
    const itemsToUpsert = newItems.filter(newItem => {
      const oldItem = oldItemsMap.get(newItem.id);
      return !oldItem || JSON.stringify(oldItem) !== JSON.stringify(newItem);
    });

    // Find deleted items
    const newItemsIds = new Set(newItems.map(item => item.id));
    const itemsToDelete = oldItems.filter(oldItem => !newItemsIds.has(oldItem.id));

    if (itemsToUpsert.length > 0) {
      const { error } = await supabase.from(tableName).upsert(itemsToUpsert);
      if (error) console.error(`Upsert error in ${tableName}:`, error);
    }

    if (itemsToDelete.length > 0) {
      const deleteIds = itemsToDelete.map(i => i.id);
      const { error } = await supabase.from(tableName).delete().in('id', deleteIds);
      if (error) console.error(`Delete error in ${tableName}:`, error);
    }
  }
}
