import { Book } from '../types';
import { db } from './firebaseClient';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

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
 * Directly fetches a single book by ID, slug, or ISBN.
 * Useful for deep-link resolution without waiting for the full collection snapshot.
 */
export async function fetchSingleBook(identifier: string): Promise<Book | null> {
  if (!identifier || typeof identifier !== 'string') return null;
  const cleanId = identifier.trim();
  if (!cleanId) return null;

  try {
    // 1. Direct document lookup by ID
    const docRef = doc(db, 'books', cleanId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Book;
    }

    // 2. Lookup by slug
    const slugQ = query(collection(db, 'books'), where('slug', '==', cleanId));
    const slugSnap = await getDocs(slugQ);
    if (!slugSnap.empty) {
      const d = slugSnap.docs[0];
      return { id: d.id, ...d.data() } as Book;
    }

    // 3. Lookup by ISBN
    const isbnQ = query(collection(db, 'books'), where('isbn', '==', cleanId));
    const isbnSnap = await getDocs(isbnQ);
    if (!isbnSnap.empty) {
      const d = isbnSnap.docs[0];
      return { id: d.id, ...d.data() } as Book;
    }

    // 4. Fallback to API endpoint if Firestore is unreachable or indexing pending
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.books)) {
          const found = json.books.find((b: any) => 
            b.id === cleanId || 
            b.slug === cleanId || 
            b.isbn === cleanId ||
            (b.title && b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanId.toLowerCase())
          );
          if (found) return found as Book;
        }
      }
    } catch (_) {}

    return null;
  } catch (err) {
    console.warn('Notice while fetching book by identifier:', err);
    return null;
  }
}
