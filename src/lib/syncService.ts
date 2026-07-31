import { db } from './firebaseClient';
import { collection, getDocs, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { INITIAL_BOOKS, INITIAL_PROJECTS, INITIAL_PACKAGES, DEFAULT_SITE_CMS } from '../data/mockData';

// Recursive helper to clean object properties before saving to Firestore (Firestore setDoc throws error on undefined)
function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) return null as any;
  if (Array.isArray(data)) {
    return data.map(item => sanitizeForFirestore(item)) as any;
  }
  if (typeof data === 'object') {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned;
  }
  return data;
}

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

      // If database is completely empty, seed initial data
      if (booksSnap.empty && projectsSnap.empty && packagesSnap.empty) {
        await this.seedInitialData();
        const [bS, prS, paS, rS, cS] = await Promise.all([
          getDocs(collection(db, 'books')),
          getDocs(collection(db, 'book_projects')),
          getDocs(collection(db, 'publishing_packages')),
          getDocs(collection(db, 'royalty_records')),
          getDocs(collection(db, 'site_cms_config'))
        ]);
        return {
          books: bS.docs.map(d => ({ id: d.id, ...d.data() })) as any,
          projects: prS.docs.map(d => ({ id: d.id, ...d.data() })) as any,
          packages: paS.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) as any,
          royalties: rS.docs.map(d => ({ id: d.id, ...d.data() })) as any,
          cms: (cS.docs.length > 0 ? { id: cS.docs[0].id, ...cS.docs[0].data() } : DEFAULT_SITE_CMS) as any
        };
      }

      return {
        books: booksSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,
        projects: projectsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,
        packages: packagesSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) as any,
        royalties: royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,
        cms: (cmsSnap.docs.length > 0 ? { id: cmsSnap.docs[0].id, ...cmsSnap.docs[0].data() } : DEFAULT_SITE_CMS) as any
      };
    } catch (e) {
      console.error('Firebase pull error:', e);
      return null;
    }
  }

  static subscribe(onUpdate: (data: { books: any[]; projects: any[]; packages: any[]; royalties: any[]; cms: any }) => void) {
    let currentBooks: any[] = [];
    let currentProjects: any[] = [];
    let currentPackages: any[] = [];
    let currentRoyalties: any[] = [];
    let currentCms: any = DEFAULT_SITE_CMS;

    const notify = () => {
      onUpdate({
        books: currentBooks,
        projects: currentProjects,
        packages: currentPackages,
        royalties: currentRoyalties,
        cms: currentCms
      });
    };

    const unsubBooks = onSnapshot(
      collection(db, 'books'),
      (snap) => {
        currentBooks = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        notify();
      },
      (err) => console.warn('Firestore books listener error:', err)
    );

    const unsubProjects = onSnapshot(
      collection(db, 'book_projects'),
      (snap) => {
        currentProjects = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        notify();
      },
      (err) => console.warn('Firestore projects listener error:', err)
    );

    const unsubPackages = onSnapshot(
      collection(db, 'publishing_packages'),
      (snap) => {
        currentPackages = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
        notify();
      },
      (err) => console.warn('Firestore packages listener error:', err)
    );

    const unsubRoyalties = onSnapshot(
      collection(db, 'royalty_records'),
      (snap) => {
        currentRoyalties = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        notify();
      },
      (err) => console.warn('Firestore royalties listener error:', err)
    );

    const unsubCms = onSnapshot(
      collection(db, 'site_cms_config'),
      (snap) => {
        if (!snap.empty) {
          const docSnap = snap.docs[0];
          currentCms = { id: docSnap.id, ...docSnap.data() };
          notify();
        }
      },
      (err) => console.warn('Firestore CMS listener error:', err)
    );

    return () => {
      unsubBooks();
      unsubProjects();
      unsubPackages();
      unsubRoyalties();
      unsubCms();
    };
  }

  static async seedInitialData() {
    try {
      const promises = [];
      for (const book of INITIAL_BOOKS) {
        promises.push(setDoc(doc(db, 'books', String(book.id)), sanitizeForFirestore(book)));
      }
      for (const proj of INITIAL_PROJECTS) {
        promises.push(setDoc(doc(db, 'book_projects', String(proj.id)), sanitizeForFirestore(proj)));
      }
      for (let i = 0; i < INITIAL_PACKAGES.length; i++) {
        const pkg = { ...INITIAL_PACKAGES[i], order: i };
        promises.push(setDoc(doc(db, 'publishing_packages', String(pkg.id)), sanitizeForFirestore(pkg)));
      }
      promises.push(setDoc(doc(db, 'site_cms_config', 'default'), sanitizeForFirestore(DEFAULT_SITE_CMS)));
      await Promise.all(promises);
    } catch (e) {
      console.error('Error seeding initial data:', e);
    }
  }

  static async push(newData: any, _oldData?: any) {
    try {
      const promises = [];
      if (newData.books) {
        promises.push(this.syncTable('books', newData.books));
      }
      if (newData.projects) {
        promises.push(this.syncTable('book_projects', newData.projects));
      }
      if (newData.packages) {
        promises.push(this.syncTable('publishing_packages', newData.packages));
      }
      if (newData.royalties) {
        promises.push(this.syncTable('royalty_records', newData.royalties));
      }
      if (newData.cms) {
        const cmsData = sanitizeForFirestore({ id: 'default', ...newData.cms });
        promises.push(setDoc(doc(db, 'site_cms_config', cmsData.id), cmsData, { merge: true }));
      }
      await Promise.all(promises);
      return true;
    } catch (e) {
      console.error('Firebase push error:', e);
      return false;
    }
  }

  private static async syncTable(tableName: string, newItems: any[]) {
    try {
      const snapshot = await getDocs(collection(db, tableName));
      const existingIds = new Set(snapshot.docs.map(d => d.id));
      const newItemsMap = new Map(newItems.map(item => [String(item.id), sanitizeForFirestore(item)]));

      const promises = [];
      for (const [id, item] of newItemsMap) {
        promises.push(setDoc(doc(db, tableName, id), item));
      }

      for (const existingId of existingIds) {
        if (!newItemsMap.has(existingId)) {
          promises.push(deleteDoc(doc(db, tableName, existingId)));
        }
      }

      await Promise.all(promises);
    } catch (e) {
      console.error(`Error syncing table ${tableName}:`, e);
    }
  }
}
