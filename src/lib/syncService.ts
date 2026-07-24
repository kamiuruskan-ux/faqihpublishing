import { db } from './firebaseClient';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';

export class SyncService {
  static async pull() {
    try {
      const [booksSnap, projectsSnap, packagesSnap, royaltiesSnap, cmsSnap] = await Promise.all([
        getDocs(collection(db, 'books')),
        getDocs(collection(db, 'book_projects')),
        getDocs(collection(db, 'publishing_packages')),
        getDocs(collection(db, 'royalty_records')),
        getDocs(collection(db, 'site_cms_config'))
      ]);

      return {
        books: booksSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,
        projects: projectsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,
        packages: packagesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,
        royalties: royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,
        cms: (cmsSnap.docs.length > 0 ? { id: cmsSnap.docs[0].id, ...cmsSnap.docs[0].data() } : null) as any
      };
    } catch (e) {
      console.error('Firebase pull error:', e);
      return null;
    }
  }

  static async push(newData: any, oldData: any) {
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
        const docRef = doc(db, 'site_cms_config', newData.cms.id || 'default');
        await setDoc(docRef, newData.cms, { merge: true });
      }
      return true;
    } catch (e) {
      console.error('Firebase push error:', e);
      return false;
    }
  }

  private static async syncTable(tableName: string, newItems: any[], oldItems: any[]) {
    const oldItemsMap = new Map(oldItems.map(item => [item.id, item]));
    const itemsToUpsert = newItems.filter(newItem => {
      const oldItem = oldItemsMap.get(newItem.id);
      return !oldItem || JSON.stringify(oldItem) !== JSON.stringify(newItem);
    });

    const newItemsIds = new Set(newItems.map(item => item.id));
    const itemsToDelete = oldItems.filter(oldItem => !newItemsIds.has(oldItem.id));

    const promises = [];
    for (const item of itemsToUpsert) {
      const itemToSave = { ...item };
      const docId = itemToSave.id;
      // Make sure id isn't saved unnecessarily in data, or it's fine.
      promises.push(setDoc(doc(db, tableName, String(docId)), itemToSave));
    }

    for (const item of itemsToDelete) {
      promises.push(deleteDoc(doc(db, tableName, String(item.id))));
    }

    await Promise.all(promises);
  }
}
