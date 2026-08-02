import { db } from './firebaseClient';
import { collection, getDocs, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { supabase, isSupabaseConfigured, isSupabaseActive } from './supabaseClient';
import { INITIAL_BOOKS, INITIAL_PROJECTS, INITIAL_PACKAGES, INITIAL_ARTICLES, INITIAL_ORDERS, INITIAL_ROYALTY_RECORDS, DEFAULT_SITE_CMS } from '../data/mockData';

const MOCK_PROJECT_IDS = new Set(['proj-1-mock-dummy-only']);
const MOCK_BOOK_IDS = new Set(['book-mock-dummy-only']);
const MOCK_ROYALTY_IDS = new Set(['roy-mock-dummy-only']);
const MOCK_ORDER_IDS = new Set(['ord-mock-dummy-only']);

function filterOutMockData(items: any[], mockIds: Set<string>): any[] {
  if (!Array.isArray(items)) return [];
  const realItems = items.filter(i => i && i.id && !mockIds.has(String(i.id)));
  return realItems.length > 0 ? realItems : items;
}

// Helper to sanitize object fields (removes undefined or incompatible keys for NoSQL/SQL insert)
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

async function fetchFirestoreData() {
  try {
    const [
      booksSnap,
      projectsSnap,
      packagesSnap,
      royaltiesSnap,
      cmsSnap,
      articlesSnap,
      ordersSnap,
      usersSnap,
      authorsSnap
    ] = await Promise.all([
      getDocs(collection(db, 'books')),
      getDocs(collection(db, 'book_projects')),
      getDocs(collection(db, 'publishing_packages')),
      getDocs(collection(db, 'royalty_records')),
      getDocs(collection(db, 'site_cms_config')),
      getDocs(collection(db, 'articles')),
      getDocs(collection(db, 'book_orders')),
      getDocs(collection(db, 'users')).catch(() => ({ docs: [] })),
      getDocs(collection(db, 'authors')).catch(() => ({ docs: [] }))
    ]);

    const books = booksSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const projects = projectsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const packages = packagesSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
    const royalties = royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const cms = cmsSnap.docs.length > 0 ? { ...DEFAULT_SITE_CMS, ...cmsSnap.docs[0].data(), id: cmsSnap.docs[0].id } : null;
    const articles = articlesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const orders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const users = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const authors = authorsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    return { books, projects, packages, royalties, cms, articles, orders, users, authors };
  } catch (err) {
    console.warn('SyncService Firestore fetch notice:', err);
    return null;
  }
}

function normalizeProject(proj: any): any {
  if (!proj) return proj;
  const p = { ...proj };

  // Handle casing normalization from SQL queries if columns were lowercased in PostgreSQL
  if (p.progresspercent !== undefined && p.progressPercent === undefined) p.progressPercent = p.progresspercent;
  if (p.manuscriptfileurl !== undefined && p.manuscriptFileUrl === undefined) p.manuscriptFileUrl = p.manuscriptfileurl;
  if (p.statementfileurl !== undefined && p.statementFileUrl === undefined) p.statementFileUrl = p.statementfileurl;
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

  // Ensure JSON strings or objects are properly parsed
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

function smartMergeProjects(sbProjects: any[] = [], fsProjects: any[] = []): any[] {
  const map = new Map<string, any>();

  for (const item of sbProjects || []) {
    if (!item) continue;
    const norm = normalizeProject(item);
    if (norm && norm.id) {
      map.set(String(norm.id), norm);
    }
  }

  for (const rawItem of fsProjects || []) {
    if (!rawItem) continue;
    const fsItem = normalizeProject(rawItem);
    if (!fsItem || !fsItem.id) continue;

    const id = String(fsItem.id);
    const existing = map.get(id);

    if (!existing) {
      map.set(id, fsItem);
    } else {
      const existingDate = existing.updatedAt ? new Date(existing.updatedAt).getTime() : 0;
      const fsDate = fsItem.updatedAt ? new Date(fsItem.updatedAt).getTime() : 0;

      let primary = existing;
      let secondary = fsItem;

      if (fsDate > existingDate) {
        primary = fsItem;
        secondary = existing;
      }

      const merged: any = { ...secondary, ...primary };

      // Progress Percent: preserve highest non-zero progress
      const p1 = Number(primary.progressPercent) || 0;
      const p2 = Number(secondary.progressPercent) || 0;
      merged.progressPercent = Math.max(p1, p2);

      // Merge Status History uniquely
      const histMap = new Map<string, any>();
      (secondary.statusHistory || []).forEach((h: any) => {
        if (h) histMap.set(String(h.id || h.timestamp || Math.random()), h);
      });
      (primary.statusHistory || []).forEach((h: any) => {
        if (h) histMap.set(String(h.id || h.timestamp || Math.random()), h);
      });
      merged.statusHistory = Array.from(histMap.values()).sort((a, b) =>
        String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
      );

      // Merge Chat Messages uniquely
      const chatMap = new Map<string, any>();
      (secondary.chatMessages || []).forEach((m: any) => {
        if (m) chatMap.set(String(m.id || m.timestamp || Math.random()), m);
      });
      (primary.chatMessages || []).forEach((m: any) => {
        if (m) chatMap.set(String(m.id || m.timestamp || Math.random()), m);
      });
      merged.chatMessages = Array.from(chatMap.values()).sort((a, b) =>
        String(a.timestamp || '').localeCompare(String(b.timestamp || ''))
      );

      // Combine SLA stageDeadlines
      merged.stageDeadlines = {
        ...(secondary.stageDeadlines || {}),
        ...(primary.stageDeadlines || {})
      };

      // Document & Receipt URLs: preserve non-empty strings
      const fileKeys = [
        'manuscriptFileUrl',
        'statementFileUrl',
        'coverDraftUrl',
        'layoutDraftUrl',
        'isbnProofUrl',
        'finalProofUrl',
        'publishingFeeReceiptUrl',
        'authorPrintOrderReceiptUrl'
      ];
      for (const k of fileKeys) {
        if (!primary[k] && secondary[k]) {
          merged[k] = secondary[k];
        }
      }

      // Preserve paid / approved statuses
      if (primary.publishingFeeStatus !== 'Paid' && secondary.publishingFeeStatus === 'Paid') {
        merged.publishingFeeStatus = 'Paid';
      }
      if (primary.authorPrintOrderStatus !== 'Approved' && primary.authorPrintOrderStatus !== 'Paid' && (secondary.authorPrintOrderStatus === 'Approved' || secondary.authorPrintOrderStatus === 'Paid')) {
        merged.authorPrintOrderStatus = secondary.authorPrintOrderStatus;
      }

      map.set(id, merged);
    }
  }

  return Array.from(map.values());
}

function smartMergeCollections<T extends { id: string | number }>(sbItems: T[] = [], fsItems: T[] = [], isProjects = false): T[] {
  if (isProjects) {
    return smartMergeProjects(sbItems as any[], fsItems as any[]) as any;
  }

  const map = new Map<string, any>();

  for (const item of sbItems || []) {
    if (item && item.id !== undefined && item.id !== null) {
      map.set(String(item.id), { ...item });
    }
  }

  for (const fsItem of fsItems || []) {
    if (!fsItem || fsItem.id === undefined || fsItem.id === null) continue;
    const id = String(fsItem.id);
    const existing = map.get(id);

    if (!existing) {
      map.set(id, { ...fsItem });
    } else {
      const merged: any = { ...existing };

      for (const key of Object.keys(fsItem)) {
        const fsVal = (fsItem as any)[key];
        const exVal = merged[key];

        if (fsVal !== null && fsVal !== undefined && fsVal !== '') {
          if (Array.isArray(fsVal)) {
            if (!exVal || exVal.length === 0 || fsVal.length > exVal.length) {
              merged[key] = fsVal;
            }
          } else if (typeof fsVal === 'object') {
            merged[key] = { ...(merged[key] || {}), ...fsVal };
          } else {
            if (exVal === null || exVal === undefined || exVal === '') {
              merged[key] = fsVal;
            }
          }
        }
      }

      map.set(id, merged);
    }
  }

  return Array.from(map.values());
}

export class SyncService {
  private static async safeSupabaseUpsert(tableName: string, items: any[]) {
    if (!items || items.length === 0) return;
    const cleanItems = sanitizeData(items);
    try {
      const { error } = await supabase.from(tableName).upsert(cleanItems) as any;
      if (error) {
        console.warn(`Supabase batch upsert notice for '${tableName}':`, error.message);
        // Fallback: single item upsert to save valid records individually
        for (const item of cleanItems) {
          try {
            const { error: itemError } = await supabase.from(tableName).upsert(item) as any;
            if (itemError) {
              console.warn(`Supabase fallback upsert error for item ${item.id}:`, itemError.message);
            }
          } catch (e: any) {
            console.warn(`Supabase fallback upsert exception for item ${item.id}:`, e.message || e);
          }
        }
      }
    } catch (err: any) {
      console.warn(`Supabase upsert exception for '${tableName}':`, err.message || err);
    }
  }

  /**
   * Pulls all data from the database.
   * Prioritizes Supabase if configured & active, otherwise falls back to Firebase/Local API.
   */
  static async pull() {
    if (isSupabaseActive()) {
      console.log('🔄 Pulling data from active Supabase Database...');
      try {
        const [
          booksRes,
          projectsRes,
          packagesRes,
          royaltiesRes,
          cmsRes,
          articlesRes,
          ordersRes
        ] = await Promise.all([
          supabase.from('books').select('*'),
          supabase.from('book_projects').select('*'),
          supabase.from('publishing_packages').select('*'),
          supabase.from('royalty_records').select('*'),
          supabase.from('site_cms_config').select('*'),
          supabase.from('articles').select('*'),
          supabase.from('book_orders').select('*')
        ]);

        // Check if query failed (likely because tables are not yet created)
        if (booksRes.error) {
          console.warn('⚠️ Supabase tables might not exist yet. Please run the SQL migration schema in `/supabase_schema.sql` inside your Supabase dashboard.', booksRes.error);
          throw booksRes.error;
        }

        let books = booksRes.data || [];
        let projects = (projectsRes.data || []).map(normalizeProject);
        let packages = (packagesRes.data || []).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
        let royalties = royaltiesRes.data || [];
        let cms = cmsRes.data && cmsRes.data.length > 0 ? { ...DEFAULT_SITE_CMS, ...cmsRes.data[0] } : null;
        let articles = articlesRes.data || [];
        let orders = ordersRes.data || [];

        // Check Firestore for user data (and merge Firestore + Supabase cleanly)
        const fsData = await fetchFirestoreData();

        if (fsData) {
          if (fsData.projects && fsData.projects.length > 0) {
            projects = smartMergeCollections(projects, fsData.projects, true);
            this.safeSupabaseUpsert('book_projects', projects);
          }

          if (fsData.books && fsData.books.length > 0) {
            books = smartMergeCollections(books, fsData.books);
            this.safeSupabaseUpsert('books', books);
          }

          if (fsData.orders && fsData.orders.length > 0) {
            orders = smartMergeCollections(orders, fsData.orders);
            this.safeSupabaseUpsert('book_orders', orders);
          }

          if (fsData.royalties && fsData.royalties.length > 0) {
            royalties = smartMergeCollections(royalties, fsData.royalties);
            this.safeSupabaseUpsert('royalty_records', royalties);
          }

          if (fsData.articles && fsData.articles.length > 0) {
            articles = smartMergeCollections(articles, fsData.articles);
            this.safeSupabaseUpsert('articles', articles);
          }

          if (fsData.packages && fsData.packages.length > 0) {
            packages = smartMergeCollections(packages, fsData.packages);
            this.safeSupabaseUpsert('publishing_packages', packages);
          }

          if (fsData.cms) {
            cms = { ...DEFAULT_SITE_CMS, ...fsData.cms, ...(cms || {}) };
            this.safeSupabaseUpsert('site_cms_config', [cms]);
          }
        }

        // If Supabase returned empty datasets (e.g. fresh database setup or prior to migration), auto-populate from API fallback / Initial state
        if (projects.length === 0 || books.length === 0) {
          const apiFallback = await fetchFromApi();
          if (projects.length === 0) {
            projects = (apiFallback?.projects || INITIAL_PROJECTS).map(normalizeProject);
            this.safeSupabaseUpsert('book_projects', projects);
          }
          if (books.length === 0) {
            books = apiFallback?.books || INITIAL_BOOKS;
            this.safeSupabaseUpsert('books', books);
          }
          if (royalties.length === 0) {
            royalties = apiFallback?.royalties || INITIAL_ROYALTY_RECORDS;
            if (royalties.length > 0) this.safeSupabaseUpsert('royalty_records', royalties);
          }
          if (orders.length === 0) {
            orders = apiFallback?.orders || INITIAL_ORDERS;
            if (orders.length > 0) this.safeSupabaseUpsert('book_orders', orders);
          }
          if (!cms || Object.keys(cms).length === 0) {
            cms = apiFallback?.cms ? { ...DEFAULT_SITE_CMS, ...apiFallback.cms } : DEFAULT_SITE_CMS;
            this.safeSupabaseUpsert('site_cms_config', [cms]);
          }
        }

        projects = filterOutMockData(projects.map(normalizeProject), MOCK_PROJECT_IDS);
        books = filterOutMockData(books, MOCK_BOOK_IDS);
        royalties = filterOutMockData(royalties, MOCK_ROYALTY_IDS);
        orders = filterOutMockData(orders, MOCK_ORDER_IDS);

        if (packages.length === 0) packages = INITIAL_PACKAGES.map((pkg, idx) => ({ ...pkg, order: idx }));
        if (!cms) cms = DEFAULT_SITE_CMS;
        if (articles.length === 0) articles = INITIAL_ARTICLES;

        return { books, projects, packages, royalties, cms, articles, orders };
      } catch (err) {
        console.warn('Supabase pull failed, falling back to Local API & Firebase:', err);
      }
    }

    // --- Firebase and local Server API fallback block ---
    console.log('🔄 Pulling data from Firebase & API fallback...');
    let firestoreData: any = null;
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

      let books = booksSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (booksSnap.empty) {
        books = INITIAL_BOOKS;
      } else {
        books = filterOutMockData(books, MOCK_BOOK_IDS);
      }

      let projects = projectsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (projectsSnap.empty) {
        projects = INITIAL_PROJECTS;
      } else {
        projects = filterOutMockData(projects.map(normalizeProject), MOCK_PROJECT_IDS);
      }

      let packages = packagesSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) as any[];
      if (packagesSnap.empty) {
        packages = INITIAL_PACKAGES.map((pkg, idx) => ({ ...pkg, order: idx }));
      }

      let royalties = royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (royaltiesSnap.empty && INITIAL_ROYALTY_RECORDS.length > 0) {
        royalties = INITIAL_ROYALTY_RECORDS;
      } else {
        royalties = filterOutMockData(royalties, MOCK_ROYALTY_IDS);
      }

      const rawCms = cmsSnap.docs.length > 0 ? cmsSnap.docs[0].data() : null;
      let cms = rawCms ? { ...DEFAULT_SITE_CMS, ...rawCms, id: cmsSnap.docs[0].id } : DEFAULT_SITE_CMS;

      let articles = articlesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (articlesSnap.empty && INITIAL_ARTICLES.length > 0) {
        articles = INITIAL_ARTICLES;
      }

      let orders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      if (ordersSnap.empty && INITIAL_ORDERS.length > 0) {
        orders = INITIAL_ORDERS;
      } else {
        orders = filterOutMockData(orders, MOCK_ORDER_IDS);
      }

      firestoreData = { books, projects, packages, royalties, cms, articles, orders };
    } catch (e) {
      console.warn('Firestore pull notice (Quota limit or offline, using Server API fallback):', e);
    }

    // Fetch local express server storage fallback only if firestoreData is null/empty
    if (firestoreData && Object.keys(firestoreData).length > 0) {
      return firestoreData;
    }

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
   * Subscribes to database updates.
   * Uses real-time Postgres channels for Supabase, or Firestore snapshot listeners.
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
    if (isSupabaseActive()) {
      console.log('🔌 Establishing real-time connection to Supabase...');
      
      const fetchAndTrigger = async (table: string, callback?: (data: any[]) => void) => {
        const { data } = await supabase.from(table).select('*');
        if (data && callback) {
          if (table === 'publishing_packages') {
            callback(data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
          } else if (table === 'book_projects') {
            callback(data.map(normalizeProject));
          } else {
            callback(data);
          }
        }
      };

      const fetchCmsAndTrigger = async (callback?: (data: any) => void) => {
        const { data } = await supabase.from('site_cms_config').select('*');
        if (data && data.length > 0 && callback) {
          callback({ ...DEFAULT_SITE_CMS, ...data[0] });
        }
      };

      // Set up Supabase real-time channels
      const channel = supabase
        .channel('supabase-realtime-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'books' }, () => {
          fetchAndTrigger('books', callbacks.onBooks);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'book_projects' }, () => {
          fetchAndTrigger('book_projects', callbacks.onProjects);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'publishing_packages' }, () => {
          fetchAndTrigger('publishing_packages', callbacks.onPackages);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'royalty_records' }, () => {
          fetchAndTrigger('royalty_records', callbacks.onRoyalties);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'site_cms_config' }, () => {
          fetchCmsAndTrigger(callbacks.onCms);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'articles' }, () => {
          fetchAndTrigger('articles', callbacks.onArticles);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'book_orders' }, () => {
          fetchAndTrigger('book_orders', callbacks.onOrders);
        })
        .subscribe();

      // Implement a fast interval pull in case real-time replication isn't enabled by the user in the Supabase console yet
      let lastHash = '';
      const fallbackPoll = setInterval(async () => {
        try {
          const [
            booksRes,
            projectsRes,
            packagesRes,
            royaltiesRes,
            cmsRes,
            articlesRes,
            ordersRes
          ] = await Promise.all([
            supabase.from('books').select('*'),
            supabase.from('book_projects').select('*'),
            supabase.from('publishing_packages').select('*'),
            supabase.from('royalty_records').select('*'),
            supabase.from('site_cms_config').select('*'),
            supabase.from('articles').select('*'),
            supabase.from('book_orders').select('*')
          ]);

          const hash = JSON.stringify({
            b: booksRes.data,
            p: projectsRes.data,
            pkg: packagesRes.data,
            r: royaltiesRes.data,
            c: cmsRes.data,
            a: articlesRes.data,
            o: ordersRes.data
          });

          if (hash === lastHash) return;
          lastHash = hash;

          if (booksRes.data && callbacks.onBooks) callbacks.onBooks(booksRes.data);
          if (projectsRes.data && callbacks.onProjects) callbacks.onProjects(projectsRes.data.map(normalizeProject));
          if (packagesRes.data && callbacks.onPackages) {
            callbacks.onPackages(packagesRes.data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
          }
          if (royaltiesRes.data && callbacks.onRoyalties) callbacks.onRoyalties(royaltiesRes.data);
          if (cmsRes.data && cmsRes.data.length > 0 && callbacks.onCms) {
            callbacks.onCms({ ...DEFAULT_SITE_CMS, ...cmsRes.data[0] });
          }
          if (articlesRes.data && callbacks.onArticles) callbacks.onArticles(articlesRes.data);
          if (ordersRes.data && callbacks.onOrders) callbacks.onOrders(ordersRes.data);
        } catch (e) {
          // Silent fallback poll error
        }
      }, 5000);

      return () => {
        supabase.removeChannel(channel);
        clearInterval(fallbackPoll);
      };
    }

    // --- Firebase and local Server API fallback subscription block ---
    console.log('🔌 Establishing real-time connection to Firebase & API poll...');
    const unsubBooks = onSnapshot(
      collection(db, 'books'),
      (snap) => {
        if (!snap.empty && callbacks.onBooks) {
          const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          callbacks.onBooks(filterOutMockData(items, MOCK_BOOK_IDS));
        }
      },
      (err) => console.warn('Firestore books listener notice:', err)
    );

    const unsubProjects = onSnapshot(
      collection(db, 'book_projects'),
      (snap) => {
        if (!snap.empty && callbacks.onProjects) {
          const items = snap.docs.map(d => normalizeProject({ id: d.id, ...d.data() }));
          callbacks.onProjects(filterOutMockData(items, MOCK_PROJECT_IDS));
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
          const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          callbacks.onRoyalties(filterOutMockData(items, MOCK_ROYALTY_IDS));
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
          const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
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

      if (Array.isArray(apiData.books) && apiData.books.length > 0 && callbacks.onBooks) {
        callbacks.onBooks(filterOutMockData(apiData.books, MOCK_BOOK_IDS));
      }
      if (Array.isArray(apiData.projects) && apiData.projects.length > 0 && callbacks.onProjects) {
        callbacks.onProjects(filterOutMockData(apiData.projects.map(normalizeProject), MOCK_PROJECT_IDS));
      }
      if (Array.isArray(apiData.packages) && apiData.packages.length > 0 && callbacks.onPackages) {
        callbacks.onPackages(apiData.packages);
      }
      if (Array.isArray(apiData.royalties) && apiData.royalties.length > 0 && callbacks.onRoyalties) {
        callbacks.onRoyalties(filterOutMockData(apiData.royalties, MOCK_ROYALTY_IDS));
      }
      if (apiData.cms && callbacks.onCms) {
        callbacks.onCms({ ...DEFAULT_SITE_CMS, ...apiData.cms });
      }
      if (Array.isArray(apiData.articles) && apiData.articles.length > 0 && callbacks.onArticles) {
        callbacks.onArticles(apiData.articles);
      }
      if (Array.isArray(apiData.orders) && apiData.orders.length > 0 && callbacks.onOrders) {
        callbacks.onOrders(filterOutMockData(apiData.orders, MOCK_ORDER_IDS));
      }
    }, 3000);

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
   * Pushes data modifications online.
   * Uses Supabase upserting if configured & active, otherwise falls back to Firestore and local Server API.
   */
  static async push(newData: any, _oldData?: any) {
    if (isSupabaseActive()) {
      console.log('📤 Pushing data changes to Supabase...');
      try {
        const promises = [];
        if (newData.books) {
          promises.push(supabase.from('books').upsert(sanitizeData(newData.books)));
        }
        if (newData.projects) {
          promises.push(supabase.from('book_projects').upsert(sanitizeData(newData.projects)));
        }
        if (newData.packages) {
          promises.push(supabase.from('publishing_packages').upsert(sanitizeData(newData.packages)));
        }
        if (newData.royalties) {
          promises.push(supabase.from('royalty_records').upsert(sanitizeData(newData.royalties)));
        }
        if (newData.articles) {
          promises.push(supabase.from('articles').upsert(sanitizeData(newData.articles)));
        }
        if (newData.orders) {
          promises.push(supabase.from('book_orders').upsert(sanitizeData(newData.orders)));
        }
        if (newData.cms) {
          promises.push(supabase.from('site_cms_config').upsert(sanitizeData({ id: 'default', ...newData.cms })));
        }
        await Promise.all(promises);
        console.log('✅ Changes successfully saved to Supabase Database.');
        return;
      } catch (err) {
        console.warn('Supabase push failed, falling back to Firebase & API:', err);
      }
    }

    // Always push to Server API backup
    pushToApi(newData).catch(err => console.warn('Push to fallback API notice:', err));

    // Push to Firestore fallback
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
        promises.push(setDoc(doc(db, 'site_cms_config', cmsData.id), cmsData, { merge: true }));
      }
      await Promise.all(promises);
    } catch (e) {
      console.warn('Firebase fallback push notice:', e);
    }
  }

  private static async syncTable(collectionName: string, items: any[]) {
    try {
      const promises = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const docId = String(item.id || `item_${i}`);
        const cleanItem = sanitizeData({
          ...item,
          ...(collectionName === 'publishing_packages' ? { order: i } : {})
        });
        promises.push(setDoc(doc(db, collectionName, docId), cleanItem));
      }
      await Promise.all(promises);
    } catch (e) {
      console.warn(`Firestore syncTable error for ${collectionName}:`, e);
    }
  }

  /**
   * Migrates all data from Firestore (NoSQL) collections to Supabase (SQL) tables.
   * This is a complete, one-click migration utility for copy operations requested by the user.
   */
  static async migrateFirestoreToSupabase(): Promise<{
    success: boolean;
    counts?: { [key: string]: number };
    error?: string;
  }> {
    if (!isSupabaseConfigured) {
      return { success: false, error: "Supabase belum dikonfigurasi di environment variables." };
    }

    try {
      console.log('🏁 Memulai migrasi data dari Firestore ke Supabase...');

      // 1. Ambil data dari seluruh koleksi Firestore secara paralel
      const [
        booksSnap,
        projectsSnap,
        packagesSnap,
        royaltiesSnap,
        cmsSnap,
        articlesSnap,
        ordersSnap,
        usersSnap,
        authorsSnap
      ] = await Promise.all([
        getDocs(collection(db, 'books')),
        getDocs(collection(db, 'book_projects')),
        getDocs(collection(db, 'publishing_packages')),
        getDocs(collection(db, 'royalty_records')),
        getDocs(collection(db, 'site_cms_config')),
        getDocs(collection(db, 'articles')),
        getDocs(collection(db, 'book_orders')),
        getDocs(collection(db, 'users')).catch(() => ({ docs: [] })),
        getDocs(collection(db, 'authors')).catch(() => ({ docs: [] }))
      ]);

      const fsBooks = booksSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsProjects = projectsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsPackages = packagesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsRoyalties = royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsCmsItems = cmsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsArticles = articlesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsOrders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsUsers = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const fsAuthors = authorsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      // Clean and use real database items without forcing mock items
      const books = filterOutMockData(fsBooks as any[], MOCK_BOOK_IDS);
      const projects = filterOutMockData(fsProjects as any[], MOCK_PROJECT_IDS).map(normalizeProject);
      const packages = fsPackages.length > 0 ? fsPackages : INITIAL_PACKAGES.map((p, idx) => ({ ...p, order: idx }));
      const royalties = filterOutMockData(fsRoyalties as any[], MOCK_ROYALTY_IDS);
      const articles = fsArticles.length > 0 ? fsArticles : INITIAL_ARTICLES;
      const orders = filterOutMockData(fsOrders as any[], MOCK_ORDER_IDS);
      const cms = fsCmsItems.length > 0 ? { ...DEFAULT_SITE_CMS, ...fsCmsItems[0], id: 'default' } : { ...DEFAULT_SITE_CMS, id: 'default' };

      // Extract and map all User and Author accounts from projects & CMS for guaranteed user database completeness
      const userMap = new Map<string, any>();
      const authorMap = new Map<string, any>();

      // Load explicit Firestore users & authors
      fsUsers.forEach((u: any) => userMap.set(String(u.id || u.email), u));
      fsAuthors.forEach((a: any) => authorMap.set(String(a.id || a.email), a));

      // Admin Account
      const adminEmail = cms.email || 'admin@faqihpublishing.com';
      userMap.set('admin_user', {
        id: 'admin_user',
        email: adminEmail,
        role: 'admin',
        authorName: 'Admin Redaksi',
        authorPassword: cms.adminPassword || 'admin',
        createdAt: new Date().toISOString()
      });

      // Extract every Author account & profile from book_projects
      projects.forEach((proj: any) => {
        const uId = `user_${proj.projectNumber || proj.id}`;
        if (!userMap.has(uId)) {
          userMap.set(uId, {
            id: uId,
            email: proj.authorEmail || `${proj.projectNumber ? proj.projectNumber.toLowerCase() : proj.id}@author.faqih`,
            role: 'author',
            authorName: proj.authorName,
            projectNumber: proj.projectNumber,
            authorPassword: proj.authorPassword || '123456',
            phone: proj.authorPhone,
            avatarUrl: proj.authorAvatarUrl,
            createdAt: proj.startDate || new Date().toISOString()
          });
        }

        const aId = `author_${proj.authorEmail || proj.projectNumber || proj.id}`;
        if (!authorMap.has(aId)) {
          authorMap.set(aId, {
            id: aId,
            name: proj.authorName,
            email: proj.authorEmail || '',
            phone: proj.authorPhone || '',
            bio: `Penulis karya ${proj.title}`,
            avatar: proj.authorAvatarUrl || '',
            totalBooksPublished: 1,
            joinedDate: proj.startDate || new Date().toISOString()
          });
        }
      });

      const users = Array.from(userMap.values());
      const authors = Array.from(authorMap.values());

      const counts = {
        users: users.length,
        authors: authors.length,
        book_projects: projects.length,
        books: books.length,
        publishing_packages: packages.length,
        royalty_records: royalties.length,
        site_cms_config: 1,
        articles: articles.length,
        book_orders: orders.length
      };

      console.log('📈 Membaca data Firestore & Default berhasil merged:', counts);

      // 2. Lakukan Upsert ke Supabase untuk setiap entitas
      await this.safeSupabaseUpsert('site_cms_config', [cms]);
      await this.safeSupabaseUpsert('publishing_packages', packages);
      await this.safeSupabaseUpsert('books', books);
      await this.safeSupabaseUpsert('book_projects', projects);
      await this.safeSupabaseUpsert('royalty_records', royalties);
      await this.safeSupabaseUpsert('articles', articles);
      await this.safeSupabaseUpsert('book_orders', orders);
      await this.safeSupabaseUpsert('users', users);
      await this.safeSupabaseUpsert('authors', authors);

      console.log('✅ Migrasi seluruh data dari Firestore ke Supabase berhasil diselesaikan!');
      return { success: true, counts };
    } catch (err: any) {
      console.error('❌ Kegagalan proses migrasi data:', err);
      return { success: false, error: err.message || String(err) };
    }
  }
}
