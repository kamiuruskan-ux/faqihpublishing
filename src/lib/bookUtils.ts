import { Book } from '../types';
import { db } from './firebaseClient';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { INITIAL_BOOKS } from '../data/mockData';

/**
 * Converts a title to a URL-friendly slug.
 * e.g. "Hukum Pemerintahan Daerah" -> "hukum-pemerintahan-daerah"
 */
export function slugifyTitle(title?: string): string {
  if (!title) return '';
  return title
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD') // remove diacritics
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '') // remove non-alphanumeric except space and hyphen
    .replace(/[\s_]+/g, '-') // spaces and underscores to hyphens
    .replace(/-+/g, '-') // collapse multiple hyphens
    .replace(/^-+|-+$/g, ''); // trim hyphens from ends
}

/**
 * Gets a clean, specific slug for a book based on its title.
 */
export function getBookSlug(book: { title?: string; slug?: string; id?: string }): string {
  if (book.slug && book.slug.trim()) {
    return slugifyTitle(book.slug);
  }
  if (book.title && book.title.trim()) {
    return slugifyTitle(book.title);
  }
  return book.id || 'buku';
}

/**
 * Returns a human-friendly, SEO-friendly shareable URL for a book based on its title.
 * e.g. https://domain.com/buku/hukum-pemerintahan-daerah
 */
export function getBookShareableUrl(book: { title?: string; slug?: string; id?: string }): string {
  const slug = getBookSlug(book);
  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}/buku/${slug}`;
  }
  return `/buku/${slug}`;
}

/**
 * Extracts a book identifier (slug, title, or ID) from current window location.
 * Checks pathname (/buku/:slug or /book/:slug) and search params (?buku=..., ?book=..., ?slug=..., ?judul=...).
 */
export function extractBookIdentifierFromUrl(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    // 1. Check pathname: /buku/... or /book/...
    const path = window.location.pathname || '';
    const match = path.match(/^\/(?:buku|book)\/([^?#]+)/i);
    if (match && match[1]) {
      // Decode and clean up trailing slashes and edge whitespace
      const raw = decodeURIComponent(match[1]).trim().replace(/\/+$/, '');
      if (raw) return raw;
    }

    // 2. Check query parameters
    const params = new URLSearchParams(window.location.search);
    const paramVal = params.get('buku') || params.get('book') || params.get('slug') || params.get('judul');
    if (paramVal && paramVal.trim()) {
      return decodeURIComponent(paramVal).trim();
    }
  } catch (e) {
    console.warn('URL book extraction notice:', e);
  }

  return null;
}

/**
 * Checks if a book matches an identifier (slug, title, id, or ISBN).
 * Fully normalized: supports spaced hyphens, partial titles, and URL-encoded variants.
 */
export function isBookMatch(book: any, identifier: string): boolean {
  if (!book || !identifier) return false;

  const rawClean = decodeURIComponent(String(identifier)).trim();
  if (!rawClean) return false;

  const clean = rawClean.toLowerCase();
  const idSlug = slugifyTitle(rawClean);

  // 1. Direct ID match
  if (book.id) {
    const rawBookId = String(book.id).trim();
    const cleanBookId = rawBookId.toLowerCase();
    if (rawBookId === rawClean || cleanBookId === clean || slugifyTitle(rawBookId) === idSlug) {
      return true;
    }
  }

  // 2. Match by existing slug
  if (book.slug) {
    const bSlug = String(book.slug).trim().toLowerCase();
    const bSlugNorm = slugifyTitle(book.slug);
    if (
      bSlug === clean ||
      bSlugNorm === clean ||
      (idSlug && bSlugNorm === idSlug) ||
      (idSlug && bSlug === idSlug)
    ) {
      return true;
    }
  }

  // 3. Match by title slug & direct title comparison
  if (book.title) {
    const bTitle = String(book.title).trim().toLowerCase();
    const bTitleSlug = slugifyTitle(book.title);
    if (
      bTitle === clean ||
      bTitleSlug === clean ||
      (idSlug && bTitleSlug === idSlug)
    ) {
      return true;
    }
    // Substring / partial title match for cases like "sujud" or "hukum pemerintahan"
    if (idSlug && idSlug.length >= 4) {
      if (bTitleSlug.includes(idSlug) || idSlug.includes(bTitleSlug)) {
        return true;
      }
    }
  }

  // 4. Match by ISBN (digits only or exact)
  if (book.isbn) {
    const cleanIsbn = String(book.isbn).replace(/\D/g, '');
    const cleanIdDigits = rawClean.replace(/\D/g, '');
    if (book.isbn === rawClean || (cleanIsbn && cleanIdDigits && cleanIsbn === cleanIdDigits)) {
      return true;
    }
  }

  return false;
}

/**
 * Extracts a numeric creation timestamp from a Book object.
 * Checks createdTimestamp, createdAt ISO string, or numeric ID (e.g. book-1788203049802).
 */
export function getBookCreatedTime(book: any): number {
  if (!book) return 0;
  
  if (typeof book.createdTimestamp === 'number' && !isNaN(book.createdTimestamp) && book.createdTimestamp > 0) {
    return book.createdTimestamp;
  }
  
  if (book.createdAt) {
    const t = new Date(book.createdAt).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  
  if (typeof book.id === 'string') {
    // Check for timestamps in IDs like 'book-1788203049802' or '1788203049802'
    const numMatch = book.id.match(/\d{10,}/);
    if (numMatch) {
      const parsed = parseInt(numMatch[0], 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
  }
  
  return 0;
}

/**
 * Sorts books so that the newest inputted book appears first (descending order).
 */
export function sortBooksNewestFirst<T extends { id?: string }>(books: T[]): T[] {
  if (!Array.isArray(books)) return [];
  return [...books].sort((a, b) => {
    const timeA = getBookCreatedTime(a);
    const timeB = getBookCreatedTime(b);
    if (timeA !== timeB) {
      return timeB - timeA; // Descending: newest first
    }
    return String(b.id || '').localeCompare(String(a.id || ''));
  });
}

/**
 * Directly fetches a single book by ID, slug, title, or ISBN.
 * Immediate 0ms resolution via window.__INITIAL_BOOK__, INITIAL_BOOKS, or localStorage,
 * falling back to local server API (/api/data) and Firestore.
 */
export async function fetchSingleBook(identifier: string): Promise<Book | null> {
  if (!identifier || typeof identifier !== 'string') return null;
  const cleanId = identifier.trim();
  if (!cleanId) return null;

  try {
    // 0a. Pre-rendered / SSR injection check
    if (typeof window !== 'undefined') {
      const win = window as any;
      if (win.__INITIAL_BOOK__ && isBookMatch(win.__INITIAL_BOOK__, cleanId)) {
        return win.__INITIAL_BOOK__ as Book;
      }
    }

    // 0b. Instant check in INITIAL_BOOKS (0ms local resolution)
    if (Array.isArray(INITIAL_BOOKS)) {
      const mockMatch = INITIAL_BOOKS.find(b => isBookMatch(b, cleanId));
      if (mockMatch) return mockMatch;
    }

    // 0c. LocalStorage check
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = localStorage.getItem('faqih_books');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const found = parsed.find(b => isBookMatch(b, cleanId));
            if (found) return found as Book;
          }
        }
      } catch (_) {}
    }

    // 0d. Fast Local API Endpoint (/api/data)
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.books)) {
          const found = json.books.find((b: any) => isBookMatch(b, cleanId));
          if (found) return found as Book;
        }
      }
    } catch (_) {}

    // 1. Direct document lookup by ID in Firestore
    const docRef = doc(db, 'books', cleanId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Book;
    }

    // 2. Lookup by slug in Firestore
    const slugQ = query(collection(db, 'books'), where('slug', '==', cleanId));
    const slugSnap = await getDocs(slugQ);
    if (!slugSnap.empty) {
      const d = slugSnap.docs[0];
      return { id: d.id, ...d.data() } as Book;
    }

    // Also check slugifyTitle(cleanId) if cleanId had spaces or special chars
    const slugVariant = slugifyTitle(cleanId);
    if (slugVariant !== cleanId) {
      const slugQ2 = query(collection(db, 'books'), where('slug', '==', slugVariant));
      const slugSnap2 = await getDocs(slugQ2);
      if (!slugSnap2.empty) {
        const d = slugSnap2.docs[0];
        return { id: d.id, ...d.data() } as Book;
      }
    }

    // 3. Lookup by ISBN in Firestore
    const isbnQ = query(collection(db, 'books'), where('isbn', '==', cleanId));
    const isbnSnap = await getDocs(isbnQ);
    if (!isbnSnap.empty) {
      const d = isbnSnap.docs[0];
      return { id: d.id, ...d.data() } as Book;
    }

    // 4. Fallback: Search all Firestore books using comprehensive isBookMatch
    try {
      const allSnap = await getDocs(collection(db, 'books'));
      if (!allSnap.empty) {
        for (const docD of allSnap.docs) {
          const bData = { id: docD.id, ...docD.data() } as Book;
          if (isBookMatch(bData, cleanId)) {
            return bData;
          }
        }
      }
    } catch (_) {}

    return null;
  } catch (err) {
    console.warn('Notice while fetching book by identifier:', err);
    return null;
  }
}
