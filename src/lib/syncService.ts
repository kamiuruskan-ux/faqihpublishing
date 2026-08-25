import { db } from './firebaseClient';
import { collection, getDocs, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { INITIAL_BOOKS, INITIAL_PROJECTS, INITIAL_PACKAGES, INITIAL_ARTICLES, INITIAL_ORDERS, INITIAL_ROYALTY_RECORDS, DEFAULT_SITE_CMS } from '../data/mockData';

const MOCK_PROJECT_IDS = new Set(['proj-1-mock-dummy-only']);
const MOCK_BOOK_IDS = new Set(['book-mock-dummy-only']);
const MOCK_ROYALTY_IDS = new Set(['roy-mock-dummy-only']);
const MOCK_ORDER_IDS = new Set(['ord-mock-dummy-only']);

// Global in-memory document hash cache to prevent redundant Firestore setDoc writes
const itemCacheMap = new Map<string, string>();

function cacheDocHash(collectionName: string, docId: string, itemData: any): string {
  const hash = JSON.stringify(itemData);
  itemCacheMap.set(`${collectionName}:${docId}`, hash);
  return hash;
}

function isDocUnchanged(collectionName: string, docId: string, itemData: any): boolean {
  const hash = JSON.stringify(itemData);
  return itemCacheMap.get(`${collectionName}:${docId}`) === hash;
}

function filterOutMockData(items: any[], mockIds: Set<string>): any[] {
  if (!Array.isArray(items)) return [];
  return items.filter(i => i && i.id && !mockIds.has(String(i.id)));
}

// Helper to sanitize object fields (removes undefined or incompatible keys for NoSQL insert)
function sanitizeData<T>(data: T): T {
  if (data === null || data === undefined) return null as any;
  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item)) as any;
  }
  if (typeof data === 'object') {
    // Check if it's a Firestore Timestamp or Date object
    if (typeof (data as any).toDate === 'function') {
      try {
        return (data as any).toDate().toISOString() as any;
      } catch (e) {
        // fallback
      }
    }
    if ('seconds' in (data as any) && typeof (data as any).seconds === 'number') {
      return new Date((data as any).seconds * 1000).toISOString() as any;
    }
    if (data instanceof Date) {
      return data.toISOString() as any;
    }

    const cleaned: any = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        if (key === 'id') {
          cleaned[key] = String(value);
        } else {
          cleaned[key] = sanitizeData(value);
        }
      }
    }
    return cleaned;
  }
  return data;
}

async function fetchFromApi() {
  try {
    const res = await fetch('/api/data');
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('SyncService API fetch notice:', e);
  }
  return null;
}

async function pushToApi(data: any) {
  try {
    await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sanitizeData(data)),
    });
  } catch (e) {
    console.warn('SyncService API push notice:', e);
  }
}

function normalizeProject(proj: any): any {
  if (!proj) return proj;
  const p = { ...proj };

  if (p.progresspercent !== undefined && p.progressPercent === undefined) p.progressPercent = p.progresspercent;
  if (p.manuscriptfileurl !== undefined && p.manuscriptFileUrl === undefined) p.manuscriptFileUrl = p.manuscriptfileurl;
  if (p.statementfileurl !== undefined && p.statementFileUrl === undefined) p.statementFileUrl = p.statementfileurl;
  if (p.statementfilename !== undefined && p.statementFileName === undefined) p.statementFileName = p.statementfilename;
  if (p.statementuploadedat !== undefined && p.statementUploadedAt === undefined) p.statementUploadedAt = p.statementuploadedat;
  if (p.statementexpiresat !== undefined && p.statementExpiresAt === undefined) p.statementExpiresAt = p.statementexpiresat;
  if (p.coverdrafturl !== undefined && p.coverDraftUrl === undefined) p.coverDraftUrl = p.coverdrafturl;
  if (p.layoutdrafturl !== undefined && p.layoutDraftUrl === undefined) p.layoutDraftUrl = p.layoutdrafturl;
  if (p.isbnproofurl !== undefined && p.isbnProofUrl === undefined) p.isbnProofUrl = p.isbnproofurl;
  if (p.finalproofurl !== undefined && p.finalProofUrl === undefined) p.finalProofUrl = p.finalproofurl;
  if (p.publishingfeereceipturl !== undefined && p.publishingFeeReceiptUrl === undefined) p.publishingFeeReceiptUrl = p.publishingfeereceipturl;
  if (p.publishingfeestatus !== undefined && p.publishingFeeStatus === undefined) p.publishingFeeStatus = p.publishingfeestatus;
  if (p.publishingfeeamount !== undefined && p.publishingFeeAmount === undefined) p.publishingFeeAmount = p.publishingfeeamount;
  if (p.publishingfeenote !== undefined && p.publishingFeeNote === undefined) p.publishingFeeNote = p.publishingfeenote;
  if (p.authorprintorderreceipturl !== undefined && p.authorPrintOrderReceiptUrl === undefined) p.authorPrintOrderReceiptUrl = p.authorprintorderreceipturl;
  if (p.authorprintorderstatus !== undefined && p.authorPrintOrderStatus === undefined) p.authorPrintOrderStatus = p.authorprintorderstatus;
  if (p.authorprintordercopies !== undefined && p.authorPrintOrderCopies === undefined) p.authorPrintOrderCopies = p.authorprintordercopies;
  if (p.authorprintordertotalamount !== undefined && p.authorPrintOrderTotalAmount === undefined) p.authorPrintOrderTotalAmount = p.authorprintordertotalamount;
  if (p.authorprintorderaddress !== undefined && p.authorPrintOrderAddress === undefined) p.authorPrintOrderAddress = p.authorprintorderaddress;
  if (p.stagedeadlines !== undefined && p.stageDeadlines === undefined) p.stageDeadlines = p.stagedeadlines;
  if (p.currentstagedeadline !== undefined && p.currentStageDeadline === undefined) p.currentStageDeadline = p.currentstagedeadline;
  if (p.deadlinecover !== undefined && p.deadlineCover === undefined) p.deadlineCover = p.deadlinecover;
  if (p.deadlinelayout !== undefined && p.deadlineLayout === undefined) p.deadlineLayout = p.deadlinelayout;
  if (p.statushistory !== undefined && p.statusHistory === undefined) p.statusHistory = p.statushistory;
  if (p.chatmessages !== undefined && p.chatMessages === undefined) p.chatMessages = p.chatmessages;
  if (p.authorname !== undefined && p.authorName === undefined) p.authorName = p.authorname;
  if (p.authoremail !== undefined && p.authorEmail === undefined) p.authorEmail = p.authoremail;
  if (p.authorphone !== undefined && p.authorPhone === undefined) p.authorPhone = p.authorphone;
  if (p.authorpassword !== undefined && p.authorPassword === undefined) p.authorPassword = p.authorpassword;
  if (p.projectnumber !== undefined && p.projectNumber === undefined) p.projectNumber = p.projectnumber;
  if (p.updatedat !== undefined && p.updatedAt === undefined) p.updatedAt = p.updatedat;

  if (typeof p.stageDeadlines === 'string') {
    try { p.stageDeadlines = JSON.parse(p.stageDeadlines); } catch (e) { p.stageDeadlines = {}; }
  }
  if (!p.stageDeadlines || typeof p.stageDeadlines !== 'object') p.stageDeadlines = {};

  if (typeof p.statusHistory === 'string') {
    try { p.statusHistory = JSON.parse(p.statusHistory); } catch (e) { p.statusHistory = []; }
  }
  if (!Array.isArray(p.statusHistory)) p.statusHistory = [];

  if (typeof p.chatMessages === 'string') {
    try { p.chatMessages = JSON.parse(p.chatMessages); } catch (e) { p.chatMessages = []; }
  }
  if (!Array.isArray(p.chatMessages)) p.chatMessages = [];

  p.progressPercent = typeof p.progressPercent === 'number' ? p.progressPercent : Number(p.progressPercent) || 0;

  return p;
}

export class SyncService {
  /**
   * Pulls all data from Firebase Firestore (default database), falling back to local Server API if Firestore is unavailable.
   */
  static async pull() {
    console.log('🔥 Pulling data from Firebase Firestore (Default Database)...');
    try {
      const [
        booksSnap,
        projectsSnap,
        packagesSnap,
        royaltiesSnap,
        cmsSnap,
        articlesSnap,
        ordersSnap
      ] = await Promise.all([
        getDocs(collection(db, 'books')),
        getDocs(collection(db, 'book_projects')),
        getDocs(collection(db, 'publishing_packages')),
        getDocs(collection(db, 'royalty_records')),
        getDocs(collection(db, 'site_cms_config')),
        getDocs(collection(db, 'articles')),
        getDocs(collection(db, 'book_orders'))
      ]);

      const isDbInitialized = !cmsSnap.empty || !projectsSnap.empty || !booksSnap.empty || !royaltiesSnap.empty;

      let books = booksSnap.docs.map(d => {
        const data = { id: d.id, ...d.data() };
        cacheDocHash('books', d.id, sanitizeData(data));
        return data;
      }) as any[];
      if (booksSnap.empty && !isDbInitialized) {
        books = INITIAL_BOOKS;
      } else {
        books = filterOutMockData(books, MOCK_BOOK_IDS);
      }

      let projects = projectsSnap.docs.map(d => {
        const data = normalizeProject({ id: d.id, ...d.data() });
        cacheDocHash('book_projects', d.id, sanitizeData(data));
        return data;
      }) as any[];
      if (projectsSnap.empty && !isDbInitialized) {
        projects = INITIAL_PROJECTS;
      } else {
        projects = filterOutMockData(projects, MOCK_PROJECT_IDS);
      }

      let packages = packagesSnap.docs.map(d => {
        const data = { id: d.id, ...d.data() };
        cacheDocHash('publishing_packages', d.id, sanitizeData(data));
        return data;
      }).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) as any[];
      if (packagesSnap.empty && !isDbInitialized) {
        packages = INITIAL_PACKAGES.map((pkg, idx) => ({ ...pkg, order: idx }));
      }

      let royalties = royaltiesSnap.docs.map(d => {
        const data = { id: d.id, ...d.data() };
        cacheDocHash('royalty_records', d.id, sanitizeData(data));
        return data;
      }) as any[];
      if (royaltiesSnap.empty && !isDbInitialized) {
        royalties = INITIAL_ROYALTY_RECORDS;
      } else {
        royalties = filterOutMockData(royalties, MOCK_ROYALTY_IDS);
      }

      const rawCms = cmsSnap.docs.length > 0 ? cmsSnap.docs[0].data() : null;
      let cms = rawCms ? { ...DEFAULT_SITE_CMS, ...rawCms, id: cmsSnap.docs[0].id } : DEFAULT_SITE_CMS;
      cacheDocHash('site_cms_config', 'default', sanitizeData(cms));

      let articles = articlesSnap.docs.map(d => {
        const data = { id: d.id, ...d.data() };
        cacheDocHash('articles', d.id, sanitizeData(data));
        return data;
      }) as any[];
      if (articlesSnap.empty && !isDbInitialized) {
        articles = INITIAL_ARTICLES;
      }

      let orders = ordersSnap.docs.map(d => {
        const data = { id: d.id, ...d.data() };
        cacheDocHash('book_orders', d.id, sanitizeData(data));
        return data;
      }) as any[];
      if (ordersSnap.empty && !isDbInitialized) {
        orders = INITIAL_ORDERS;
      } else {
        orders = filterOutMockData(orders, MOCK_ORDER_IDS);
      }

      return { books, projects, packages, royalties, cms, articles, orders };
    } catch (e) {
      console.warn('Firestore pull notice (Quota limit or offline, using Server API fallback):', e);
    }

    // Fetch local express server storage fallback
    const apiData = await fetchFromApi();
    if (apiData) {
      return {
        books: filterOutMockData(apiData.books || INITIAL_BOOKS, MOCK_BOOK_IDS),
        projects: filterOutMockData((apiData.projects || INITIAL_PROJECTS).map(normalizeProject), MOCK_PROJECT_IDS),
        packages: apiData.packages || INITIAL_PACKAGES.map((pkg, idx) => ({ ...pkg, order: idx })),
        royalties: filterOutMockData(apiData.royalties || INITIAL_ROYALTY_RECORDS, MOCK_ROYALTY_IDS),
        cms: apiData.cms ? { ...DEFAULT_SITE_CMS, ...apiData.cms } : DEFAULT_SITE_CMS,
        articles: apiData.articles || INITIAL_ARTICLES,
        orders: filterOutMockData(apiData.orders || INITIAL_ORDERS, MOCK_ORDER_IDS),
      };
    }

    return null;
  }

  /**
   * Subscribes to real-time database updates from Firebase Firestore and API poll.
   */
  static subscribe(callbacks: {
    onBooks?: (books: any[]) => void;
    onProjects?: (projects: any[]) => void;
    onPackages?: (packages: any[]) => void;
    onRoyalties?: (royalties: any[]) => void;
    onCms?: (cms: any) => void;
    onArticles?: (articles: any[]) => void;
    onOrders?: (orders: any[]) => void;
  }) {
    console.log('🔥 Establishing real-time connection to Firebase Firestore (Default Database)...');
    
    const unsubBooks = onSnapshot(
      collection(db, 'books'),
      (snap) => {
        if (callbacks.onBooks) {
          const items = snap.docs.map(d => {
            const data = { id: d.id, ...d.data() };
            cacheDocHash('books', d.id, sanitizeData(data));
            return data;
          });
          callbacks.onBooks(filterOutMockData(items, MOCK_BOOK_IDS));
        }
      },
      (err) => console.warn('Firestore books listener notice:', err)
    );

    const unsubProjects = onSnapshot(
      collection(db, 'book_projects'),
      (snap) => {
        if (callbacks.onProjects) {
          const items = snap.docs.map(d => {
            const data = normalizeProject({ id: d.id, ...d.data() });
            cacheDocHash('book_projects', d.id, sanitizeData(data));
            return data;
          });
          callbacks.onProjects(filterOutMockData(items, MOCK_PROJECT_IDS));
        }
      },
      (err) => console.warn('Firestore projects listener notice:', err)
    );

    const unsubPackages = onSnapshot(
      collection(db, 'publishing_packages'),
      (snap) => {
        if (callbacks.onPackages) {
          const pkgs = snap.docs.map(d => {
            const data = { id: d.id, ...d.data() };
            cacheDocHash('publishing_packages', d.id, sanitizeData(data));
            return data;
          }).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
          callbacks.onPackages(pkgs);
        }
      },
      (err) => console.warn('Firestore packages listener notice:', err)
    );

    const unsubRoyalties = onSnapshot(
      collection(db, 'royalty_records'),
      (snap) => {
        if (callbacks.onRoyalties) {
          const items = snap.docs.map(d => {
            const data = { id: d.id, ...d.data() };
            cacheDocHash('royalty_records', d.id, sanitizeData(data));
            return data;
          });
          callbacks.onRoyalties(filterOutMockData(items, MOCK_ROYALTY_IDS));
        }
      },
      (err) => console.warn('Firestore royalties listener notice:', err)
    );

    const unsubCms = onSnapshot(
      collection(db, 'site_cms_config'),
      (snap) => {
        if (callbacks.onCms) {
          const docSnap = snap.docs[0];
          const cmsData = docSnap ? { ...DEFAULT_SITE_CMS, ...docSnap.data(), id: docSnap.id } : DEFAULT_SITE_CMS;
          if (docSnap) cacheDocHash('site_cms_config', 'default', sanitizeData(cmsData));
          callbacks.onCms(cmsData);
        }
      },
      (err) => console.warn('Firestore CMS listener notice:', err)
    );

    const unsubArticles = onSnapshot(
      collection(db, 'articles'),
      (snap) => {
        if (callbacks.onArticles) {
          const items = snap.docs.map(d => {
            const data = { id: d.id, ...d.data() };
            cacheDocHash('articles', d.id, sanitizeData(data));
            return data;
          });
          callbacks.onArticles(items);
        }
      },
      (err) => console.warn('Firestore articles listener notice:', err)
    );

    const unsubOrders = onSnapshot(
      collection(db, 'book_orders'),
      (snap) => {
        if (callbacks.onOrders) {
          const items = snap.docs.map(d => {
            const data = { id: d.id, ...d.data() };
            cacheDocHash('book_orders', d.id, sanitizeData(data));
            return data;
          });
          callbacks.onOrders(filterOutMockData(items, MOCK_ORDER_IDS));
        }
      },
      (err) => console.warn('Firestore orders listener notice:', err)
    );

    let lastApiHash = '';
    const pollInterval = setInterval(async () => {
      const apiData = await fetchFromApi();
      if (!apiData) return;
      
      const currentHash = JSON.stringify(apiData);
      if (currentHash === lastApiHash) return;
      lastApiHash = currentHash;

      if (Array.isArray(apiData.books) && callbacks.onBooks) {
        callbacks.onBooks(filterOutMockData(apiData.books, MOCK_BOOK_IDS));
      }
      if (Array.isArray(apiData.projects) && callbacks.onProjects) {
        callbacks.onProjects(filterOutMockData(apiData.projects.map(normalizeProject), MOCK_PROJECT_IDS));
      }
      if (Array.isArray(apiData.packages) && callbacks.onPackages) {
        callbacks.onPackages(apiData.packages);
      }
      if (Array.isArray(apiData.royalties) && callbacks.onRoyalties) {
        callbacks.onRoyalties(filterOutMockData(apiData.royalties, MOCK_ROYALTY_IDS));
      }
      if (apiData.cms && callbacks.onCms) {
        callbacks.onCms({ ...DEFAULT_SITE_CMS, ...apiData.cms });
      }
      if (Array.isArray(apiData.articles) && callbacks.onArticles) {
        callbacks.onArticles(apiData.articles);
      }
      if (Array.isArray(apiData.orders) && callbacks.onOrders) {
        callbacks.onOrders(filterOutMockData(apiData.orders, MOCK_ORDER_IDS));
      }
    }, 30000);

    return () => {
      unsubBooks();
      unsubProjects();
      unsubPackages();
      unsubRoyalties();
      unsubCms();
      unsubArticles();
      unsubOrders();
      clearInterval(pollInterval);
    };
  }

  /**
   * Pushes data modifications to Firebase Firestore (default database) and Server API backup.
   */
  static async push(newData: any, _oldData?: any) {
    console.log('🔥 Pushing data changes to Firebase Firestore...');

    // Always push to Server API backup
    pushToApi(newData).catch(err => console.warn('Push to fallback API notice:', err));

    // Push to Firestore primary database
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
        const cmsData = sanitizeData({ id: 'default', ...newData.cms });
        if (!isDocUnchanged('site_cms_config', 'default', cmsData)) {
          cacheDocHash('site_cms_config', 'default', cmsData);
          promises.push(setDoc(doc(db, 'site_cms_config', cmsData.id), cmsData, { merge: true }));
        }
      }
      await Promise.all(promises);
      console.log('✅ Changes successfully saved to Firebase Firestore.');
    } catch (e) {
      console.warn('Firebase Firestore push notice:', e);
    }
  }

  private static async syncTable(collectionName: string, items: any[]) {
    try {
      const promises: Promise<any>[] = [];
      let skippedCount = 0;
      let writeCount = 0;
      let deleteCount = 0;

      const currentItemIds = new Set(
        items.map((item, idx) => String(item.id || `item_${idx}`))
      );

      // Check existing documents in Firestore to delete any removed items
      try {
        const existingSnap = await getDocs(collection(db, collectionName));
        for (const docSnap of existingSnap.docs) {
          if (!currentItemIds.has(docSnap.id)) {
            console.log(`🔥 Deleting removed doc '${docSnap.id}' from Firestore collection '${collectionName}'`);
            deleteCount++;
            itemCacheMap.delete(`${collectionName}:${docSnap.id}`);
            promises.push(deleteDoc(doc(db, collectionName, docSnap.id)));
          }
        }
      } catch (err) {
        console.warn(`Notice checking existing docs for deletion in '${collectionName}':`, err);
      }

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const docId = String(item.id || `item_${i}`);
        const cleanItem = sanitizeData({
          ...item,
          ...(collectionName === 'publishing_packages' ? { order: i } : {})
        });

        if (isDocUnchanged(collectionName, docId, cleanItem)) {
          skippedCount++;
          continue;
        }

        cacheDocHash(collectionName, docId, cleanItem);
        writeCount++;
        promises.push(setDoc(doc(db, collectionName, docId), cleanItem));
      }

      if (promises.length > 0) {
        await Promise.all(promises);
        console.log(`🔥 Sync complete for '${collectionName}': ${writeCount} updated, ${deleteCount} deleted, ${skippedCount} skipped.`);
      }
    } catch (e: any) {
      console.warn(`Firestore syncTable error for ${collectionName}:`, e?.message || e);
    }
  }
}
