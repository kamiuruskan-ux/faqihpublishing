import { db } from './firebaseClient';
import { collection, getDocs, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { INITIAL_BOOKS, INITIAL_PROJECTS, INITIAL_PACKAGES, INITIAL_ARTICLES, INITIAL_ORDERS, INITIAL_ROYALTY_RECORDS, DEFAULT_SITE_CMS } from '../data/mockData';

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
      const [booksSnap, projectsSnap, packagesSnap, royaltiesSnap, cmsSnap, articlesSnap, ordersSnap] = await Promise.all([
        getDocs(collection(db, 'books')),
        getDocs(collection(db, 'book_projects')),
        getDocs(collection(db, 'publishing_packages')),
        getDocs(collection(db, 'royalty_records')),
        getDocs(collection(db, 'site_cms_config')),
        getDocs(collection(db, 'articles')),
        getDocs(collection(db, 'book_orders'))
      ]);

      const seedPromises: Promise<any>[] = [];

      // Books
      let books = booksSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (booksSnap.empty) {
        books = INITIAL_BOOKS;
        for (const item of INITIAL_BOOKS) {
          seedPromises.push(setDoc(doc(db, 'books', String(item.id)), sanitizeForFirestore(item)));
        }
      }

      // Projects
      let projects = projectsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (projectsSnap.empty) {
        projects = INITIAL_PROJECTS;
        for (const item of INITIAL_PROJECTS) {
          seedPromises.push(setDoc(doc(db, 'book_projects', String(item.id)), sanitizeForFirestore(item)));
        }
      }

      // Packages
      let packages = packagesSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) as any[];
      if (packagesSnap.empty) {
        packages = INITIAL_PACKAGES.map((pkg, idx) => ({ ...pkg, order: idx }));
        for (let i = 0; i < INITIAL_PACKAGES.length; i++) {
          const item = { ...INITIAL_PACKAGES[i], order: i };
          seedPromises.push(setDoc(doc(db, 'publishing_packages', String(item.id)), sanitizeForFirestore(item)));
        }
      }

      // Royalties
      let royalties = royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (royaltiesSnap.empty && INITIAL_ROYALTY_RECORDS.length > 0) {
        royalties = INITIAL_ROYALTY_RECORDS;
        for (const item of INITIAL_ROYALTY_RECORDS) {
          seedPromises.push(setDoc(doc(db, 'royalty_records', String(item.id)), sanitizeForFirestore(item)));
        }
      }

      // CMS
      const rawCms = cmsSnap.docs.length > 0 ? cmsSnap.docs[0].data() : null;
      let cms = rawCms ? { ...DEFAULT_SITE_CMS, ...rawCms, id: cmsSnap.docs[0].id } : DEFAULT_SITE_CMS;
      if (cmsSnap.empty) {
        seedPromises.push(setDoc(doc(db, 'site_cms_config', 'default'), sanitizeForFirestore(DEFAULT_SITE_CMS)));
      }

      // Articles
      let articles = articlesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (articlesSnap.empty && INITIAL_ARTICLES.length > 0) {
        articles = INITIAL_ARTICLES;
        for (const item of INITIAL_ARTICLES) {
          seedPromises.push(setDoc(doc(db, 'articles', String(item.id)), sanitizeForFirestore(item)));
        }
      }

      // Orders
      let orders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (ordersSnap.empty && INITIAL_ORDERS.length > 0) {
        orders = INITIAL_ORDERS;
        for (const item of INITIAL_ORDERS) {
          seedPromises.push(setDoc(doc(db, 'book_orders', String(item.id)), sanitizeForFirestore(item)));
        }
      }

      if (seedPromises.length > 0) {
        Promise.all(seedPromises).catch(err => console.warn('Background seed error:', err));
      }

      return { books, projects, packages, royalties, cms, articles, orders };
    } catch (e) {
      console.warn('Firebase pull notice (offline or limit):', e);
      return null;
    }
  }

  static subscribe(callbacks: {
    onBooks?: (books: any[]) => void;
    onProjects?: (projects: any[]) => void;
    onPackages?: (packages: any[]) => void;
    onRoyalties?: (royalties: any[]) => void;
    onCms?: (cms: any) => void;
    onArticles?: (articles: any[]) => void;
    onOrders?: (orders: any[]) => void;
  }) {
    const unsubBooks = onSnapshot(
      collection(db, 'books'),
      (snap) => {
        if (!snap.empty && callbacks.onBooks) {
          callbacks.onBooks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.warn('Firestore books listener notice:', err)
    );

    const unsubProjects = onSnapshot(
      collection(db, 'book_projects'),
      (snap) => {
        if (!snap.empty && callbacks.onProjects) {
          callbacks.onProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.warn('Firestore projects listener notice:', err)
    );

    const unsubPackages = onSnapshot(
      collection(db, 'publishing_packages'),
      (snap) => {
        if (!snap.empty && callbacks.onPackages) {
          const pkgs = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
          callbacks.onPackages(pkgs);
        }
      },
      (err) => console.warn('Firestore packages listener notice:', err)
    );

    const unsubRoyalties = onSnapshot(
      collection(db, 'royalty_records'),
      (snap) => {
        if (!snap.empty && callbacks.onRoyalties) {
          callbacks.onRoyalties(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.warn('Firestore royalties listener notice:', err)
    );

    const unsubCms = onSnapshot(
      collection(db, 'site_cms_config'),
      (snap) => {
        if (!snap.empty && callbacks.onCms) {
          const docSnap = snap.docs[0];
          callbacks.onCms({ ...DEFAULT_SITE_CMS, ...docSnap.data(), id: docSnap.id });
        }
      },
      (err) => console.warn('Firestore CMS listener notice:', err)
    );

    const unsubArticles = onSnapshot(
      collection(db, 'articles'),
      (snap) => {
        if (!snap.empty && callbacks.onArticles) {
          callbacks.onArticles(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.warn('Firestore articles listener notice:', err)
    );

    const unsubOrders = onSnapshot(
      collection(db, 'book_orders'),
      (snap) => {
        if (!snap.empty && callbacks.onOrders) {
          callbacks.onOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.warn('Firestore orders listener notice:', err)
    );

    return () => {
      unsubBooks();
      unsubProjects();
      unsubPackages();
      unsubRoyalties();
      unsubCms();
      unsubArticles();
      unsubOrders();
    };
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
      if (newData.articles) {
        promises.push(this.syncTable('articles', newData.articles));
      }
      if (newData.orders) {
        promises.push(this.syncTable('book_orders', newData.orders));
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
