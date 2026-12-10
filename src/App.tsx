import React, { useState, useEffect, Component, ErrorInfo, ReactNode, lazy, Suspense } from 'react';
import { ViewMode, Book, BookProject, SiteCMSConfig, PublishingPackage, UserSession, Article, BookOrder } from './types';
import { INITIAL_BOOKS, INITIAL_PROJECTS, DEFAULT_SITE_CMS, INITIAL_PACKAGES, INITIAL_ARTICLES, INITIAL_ROYALTY_RECORDS, INITIAL_ORDERS } from './data/mockData';
import { SyncService } from './lib/syncService';
import { sortBooksNewestFirst, fetchSingleBook, extractBookIdentifierFromUrl, isBookMatch, getBookSlug } from './lib/bookUtils';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { WhyChooseUs } from './components/WhyChooseUs';
import { WorkflowSection } from './components/WorkflowSection';
import { PackagesSection } from './components/PackagesSection';
import { AuthModal } from './components/AuthModal';
import { CartModal, CartItem } from './components/CartModal';
import { NotificationHost } from './components/NotificationHost';
import { useTheme } from './context/ThemeContext';

// Code-split heavy views and modals to dramatically reduce initial bundle size
const CatalogPage = lazy(() => import('./components/CatalogPage').then(m => ({ default: m.CatalogPage })));
const BookDetailPage = lazy(() => import('./components/BookDetailPage').then(m => ({ default: m.BookDetailPage })));
const KirimNaskahPage = lazy(() => import('./components/KirimNaskahPage').then(m => ({ default: m.KirimNaskahPage })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AuthorDashboard = lazy(() => import('./components/AuthorDashboard').then(m => ({ default: m.AuthorDashboard })));
const PRDViewer = lazy(() => import('./components/PRDViewer').then(m => ({ default: m.PRDViewer })));
const BlogSection = lazy(() => import('./components/BlogSection').then(m => ({ default: m.BlogSection })));
const FAQSection = lazy(() => import('./components/FAQSection').then(m => ({ default: m.FAQSection })));
const AboutPage = lazy(() => import('./components/AboutPage').then(m => ({ default: m.AboutPage })));
const SampleChapterModal = lazy(() => import('./components/SampleChapterModal').then(m => ({ default: m.SampleChapterModal })));
const CheckoutModal = lazy(() => import('./components/CheckoutModal').then(m => ({ default: m.CheckoutModal })));

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
    <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
    <p className="font-serif text-base font-bold text-white">Memuat Halaman...</p>
    <p className="text-slate-400 text-xs mt-1">Mohon tunggu sebentar</p>
  </div>
);

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught in App ErrorBoundary:', error, errorInfo);
  }

  private handleReset = () => {
    try {
      const keys = ['faqih_cms', 'faqih_books', 'faqih_projects', 'faqih_packages', 'faqih_royalties', 'faqih_articles', 'faqih_orders', 'faqih_cart'];
      keys.forEach(k => localStorage.removeItem(k));
    } catch (e) {
      console.error(e);
    }
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto text-2xl font-bold">
              ⚠️
            </div>
            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-white">Terjadi Kendala Aplikasi</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Aplikasi telah memulihkan diri secara otomatis dari kendala teknis. Klik tombol di bawah untuk kembali ke halaman utama atau reset cache.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-400 text-left overflow-auto max-h-24">
              {this.state.error?.message || 'Unknown render error'}
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.href = '/';
                }}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20"
              >
                Kembali ke Beranda
              </button>
              <button
                onClick={this.handleReset}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700"
              >
                Reset Cache LocalStorage & Refresh
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const { theme, isDark } = useTheme();
  const [currentView, setCurrentView] = useState<ViewMode>(() => {
    try {
      if (extractBookIdentifierFromUrl()) return 'book-detail';
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');
      if (viewParam) return viewParam as ViewMode;

      const savedSession = localStorage.getItem('faqih_user_session');
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed.role === 'admin' || parsed.role === 'superadmin') return 'admin-dashboard';
        if (parsed.role === 'author') return 'author-dashboard';
      }
      return 'home';
    } catch (e) {
      return 'home';
    }
  });

  
  // Initialize state with localStorage cache backup and cloud sync (sorted newest first)
  const [books, setBooks] = useState<Book[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_books');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return sortBooksNewestFirst(parsed);
      }
      return sortBooksNewestFirst(INITIAL_BOOKS);
    } catch (e) {
      return sortBooksNewestFirst(INITIAL_BOOKS);
    }
  });
  const [projects, setProjects] = useState<BookProject[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_projects');
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch (e) {
      return INITIAL_PROJECTS;
    }
  });
  const [siteCMS, setSiteCMS] = useState<SiteCMSConfig>(() => {
    try {
      const saved = localStorage.getItem('faqih_cms');
      return saved ? JSON.parse(saved) : DEFAULT_SITE_CMS;
    } catch (e) {
      return DEFAULT_SITE_CMS;
    }
  });
  const [packages, setPackages] = useState<PublishingPackage[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_packages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
        }
      }
      return INITIAL_PACKAGES;
    } catch (e) {
      return INITIAL_PACKAGES;
    }
  });
  const [royalties, setRoyalties] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_royalties');
      return saved ? JSON.parse(saved) : INITIAL_ROYALTY_RECORDS;
    } catch (e) {
      return INITIAL_ROYALTY_RECORDS;
    }
  });
  const [orders, setOrders] = useState<BookOrder[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch (e) {
      return INITIAL_ORDERS;
    }
  });

  const handleUpdateOrders = async (updatedOrders: BookOrder[]) => {
    setOrders(updatedOrders);
    try {
      localStorage.setItem('faqih_orders', JSON.stringify(updatedOrders));
    } catch (e) {}
    await SyncService.push({ orders: updatedOrders });
  };

  const handleCompleteOrder = async (newOrder: BookOrder) => {
    setOrders(prev => {
      const updated = [newOrder, ...prev];
      try {
        localStorage.setItem('faqih_orders', JSON.stringify(updated));
      } catch (e) {}
      SyncService.push({ orders: updated }).catch(err => console.error(err));
      return updated;
    });
  };
  const [articles, setArticles] = useState<Article[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_articles');
      return saved ? JSON.parse(saved) : INITIAL_ARTICLES;
    } catch (e) {
      return INITIAL_ARTICLES;
    }
  });

  const handleUpdateArticles = async (updatedArticles: Article[]) => {
    setArticles(updatedArticles);
    try {
      localStorage.setItem('faqih_articles', JSON.stringify(updatedArticles));
    } catch (e) {}
    await SyncService.push({ articles: updatedArticles });
  };

  const [userSession, setUserSession] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem('faqih_user_session') || sessionStorage.getItem('faqih_user_session');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.role) return parsed;
      }
    } catch (e) {}
    return { role: 'guest' };
  });
  const [preselectedPackage, setPreselectedPackage] = useState<string | undefined>(undefined);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'author' | 'admin'>('author');

  const [selectedBook, setSelectedBook] = useState<Book | null>(() => {
    try {
      // 1. Check if server pre-injected the requested book
      if (typeof window !== 'undefined' && (window as any).__INITIAL_BOOK__) {
        return (window as any).__INITIAL_BOOK__ as Book;
      }

      const bookIdentifier = extractBookIdentifierFromUrl();
      const saved = localStorage.getItem('faqih_books');
      const pool: Book[] = saved ? JSON.parse(saved) : INITIAL_BOOKS;
      if (bookIdentifier && Array.isArray(pool)) {
        const found = pool.find(b => isBookMatch(b, bookIdentifier));
        if (found) return found;
        // CRITICAL FIX: If URL requested a specific book, NEVER return pool[0]!
        // Return null so loading spinner displays until exact book is matched.
        return null;
      }
      return pool[0] || null;
    } catch (e) {
      return null;
    }
  });
  const [sampleModalBook, setSampleModalBook] = useState<Book | null>(null);

  // Shopping Cart & Checkout State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const handleAddToCart = (book: Book) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.book.id === book.id);
      let updated: CartItem[];
      if (existing) {
        updated = prev.map(item =>
          item.book.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        updated = [...prev, { book, quantity: 1 }];
      }
      try { localStorage.setItem('faqih_cart', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (bookId: string, delta: number) => {
    setCartItems(prev => {
      const updated = prev
        .map(item => {
          if (item.book.id === bookId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
      try { localStorage.setItem('faqih_cart', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
  };

  const handleRemoveCartItem = (bookId: string) => {
    setCartItems(prev => {
      const updated = prev.filter(item => item.book.id !== bookId);
      try { localStorage.setItem('faqih_cart', JSON.stringify(updated)); } catch (e) {}
      return updated;
    });
  };

  const handleBuyNow = (book: Book) => {
    setCartItems([{ book, quantity: 1 }]);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Real-time subscription to Central Cloud Database (handles initial load and real-time updates)
  useEffect(() => {
    let isMounted = true;

    // Fast local API hydration (sub-50ms) to ensure instant rendering without waiting for Firestore
    fetch('/api/data')
      .then(res => res.ok ? res.json() : null)
      .then(apiData => {
        if (!isMounted || !apiData) return;
        if (Array.isArray(apiData.books) && apiData.books.length > 0) {
          const sorted = sortBooksNewestFirst(apiData.books as Book[]);
          setBooks(sorted);
          try { localStorage.setItem('faqih_books', JSON.stringify(sorted)); } catch (e) {}

          const targetId = extractBookIdentifierFromUrl();
          if (targetId) {
            const match = sorted.find(b => isBookMatch(b, targetId));
            if (match) {
              setSelectedBook(match);
              setCurrentView('book-detail');
            }
          }
        }
        if (apiData.cms) {
          setSiteCMS(prev => ({ ...prev, ...apiData.cms }));
        }
      })
      .catch(err => console.warn('Fast API hydration notice:', err));

    // Setup real-time Firestore listener with granular entity callbacks
    const unsubscribe = SyncService.subscribe({
      onBooks: (newBooks) => {
        if (!isMounted) return;
        const sorted = sortBooksNewestFirst(newBooks);
        setBooks(sorted);
        try { localStorage.setItem('faqih_books', JSON.stringify(sorted)); } catch (e) {}

        const activeBookIdentifier = extractBookIdentifierFromUrl();
        if (activeBookIdentifier) {
          const match = sorted.find(b => isBookMatch(b, activeBookIdentifier));
          if (match) {
            setSelectedBook(match);
            setCurrentView('book-detail');
          }
          // If activeBookIdentifier is in URL, NEVER overwrite with sorted[0]!
          return;
        }

        setSelectedBook(prev => (prev && sorted.some(b => b.id === prev.id)) ? (sorted.find(b => b.id === prev.id) || prev) : (sorted[0] || null));
      },
      onProjects: (newProjects) => {
        if (!isMounted) return;
        setProjects(newProjects);
        try { localStorage.setItem('faqih_projects', JSON.stringify(newProjects)); } catch (e) {}
      },
      onPackages: (newPackages) => {
        if (!isMounted) return;
        setPackages(newPackages);
        try { localStorage.setItem('faqih_packages', JSON.stringify(newPackages)); } catch (e) {}
      },
      onRoyalties: (newRoyalties) => {
        if (!isMounted) return;
        setRoyalties(newRoyalties);
        try { localStorage.setItem('faqih_royalties', JSON.stringify(newRoyalties)); } catch (e) {}
      },
      onArticles: (newArticles) => {
        if (!isMounted) return;
        setArticles(newArticles);
        try { localStorage.setItem('faqih_articles', JSON.stringify(newArticles)); } catch (e) {}
      },
      onOrders: (newOrders) => {
        if (!isMounted) return;
        setOrders(newOrders);
        try { localStorage.setItem('faqih_orders', JSON.stringify(newOrders)); } catch (e) {}
      },
      onCms: (newCms) => {
        if (!isMounted) return;
        setSiteCMS(newCms);
        try { localStorage.setItem('faqih_cms', JSON.stringify(newCms)); } catch (e) {}
      }
    });

    return () => {
      isMounted = false;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Handle local changes and push to server & localStorage
  const handleUpdateBooks = async (newBooks: Book[]) => {
    setBooks(newBooks);
    try { localStorage.setItem('faqih_books', JSON.stringify(newBooks)); } catch (e) {}
    await SyncService.push({ books: newBooks });
  };
  const handleUpdateProjects = async (newProjects: BookProject[]) => {
    setProjects(newProjects);
    try { localStorage.setItem('faqih_projects', JSON.stringify(newProjects)); } catch (e) {}
    await SyncService.push({ projects: newProjects });
  };
  const handleUpdatePackages = async (newPkgs: PublishingPackage[]) => {
    const pkgsWithOrder = newPkgs.map((pkg, idx) => ({ ...pkg, order: idx }));
    setPackages(pkgsWithOrder);
    try { localStorage.setItem('faqih_packages', JSON.stringify(pkgsWithOrder)); } catch (e) {}
    await SyncService.push({ packages: pkgsWithOrder });
  };
  const handleUpdateRoyalties = async (newRoyalties: any[]) => {
    setRoyalties(newRoyalties);
    try { localStorage.setItem('faqih_royalties', JSON.stringify(newRoyalties)); } catch (e) {}
    await SyncService.push({ royalties: newRoyalties });
  };
  const handleUpdateSiteCMS = async (newCMS: SiteCMSConfig) => {
    setSiteCMS(newCMS);
    try { localStorage.setItem('faqih_cms', JSON.stringify(newCMS)); } catch (e) {}
    await SyncService.push({ cms: newCMS });
  };

  const handleDeleteProject = async (projectId: string) => {
    const nextProjects = projects.filter(p => p.id !== projectId);
    const nextBooks = books.filter(b => b.projectId !== projectId);
    const nextRoyalties = royalties.filter(r => r.projectId !== projectId && r.id !== `roy-print-${projectId}`);

    setProjects(nextProjects);
    setBooks(nextBooks);
    setRoyalties(nextRoyalties);

    try {
      localStorage.setItem('faqih_projects', JSON.stringify(nextProjects));
      localStorage.setItem('faqih_books', JSON.stringify(nextBooks));
      localStorage.setItem('faqih_royalties', JSON.stringify(nextRoyalties));
    } catch (e) {}

    // Explicitly delete from cloud database
    await SyncService.deleteDoc('book_projects', projectId);
    for (const b of books.filter(b => b.projectId === projectId)) {
      await SyncService.deleteDoc('books', b.id);
    }

    await SyncService.push({
      projects: nextProjects,
      books: nextBooks,
      royalties: nextRoyalties
    });
  };

  const handleDeleteAuthorAccount = async (authorEmailOrName: string) => {
    const target = authorEmailOrName.trim().toLowerCase();
    const removedProjects = projects.filter(
      p => p.authorEmail?.trim().toLowerCase() === target || p.authorName?.trim().toLowerCase() === target
    );
    const nextProjects = projects.filter(
      p => p.authorEmail?.trim().toLowerCase() !== target && p.authorName?.trim().toLowerCase() !== target
    );
    const nextBooks = books.filter(
      b => b.authorEmail?.trim().toLowerCase() !== target && b.authorName?.trim().toLowerCase() !== target
    );
    const nextRoyalties = royalties.filter(
      r => r.authorEmail?.trim().toLowerCase() !== target && r.authorName?.trim().toLowerCase() !== target
    );

    setProjects(nextProjects);
    setBooks(nextBooks);
    setRoyalties(nextRoyalties);

    try {
      localStorage.setItem('faqih_projects', JSON.stringify(nextProjects));
      localStorage.setItem('faqih_books', JSON.stringify(nextBooks));
      localStorage.setItem('faqih_royalties', JSON.stringify(nextRoyalties));
    } catch (e) {}

    for (const p of removedProjects) {
      await SyncService.deleteDoc('book_projects', p.id);
    }

    await SyncService.push({
      projects: nextProjects,
      books: nextBooks,
      royalties: nextRoyalties
    });
  };

  const handleDeleteOrder = async (orderId: string) => {
    const next = orders.filter(o => o.id !== orderId);
    setOrders(next);
    try { localStorage.setItem('faqih_orders', JSON.stringify(next)); } catch (e) {}
    await SyncService.deleteDoc('book_orders', orderId);
    await SyncService.push({ orders: next });
  };

  const handleDeleteRoyalty = async (royaltyId: string) => {
    const next = royalties.filter(r => r.id !== royaltyId);
    setRoyalties(next);
    try { localStorage.setItem('faqih_royalties', JSON.stringify(next)); } catch (e) {}
    await SyncService.deleteDoc('royalty_records', royaltyId);
    await SyncService.push({ royalties: next });
  };



  // Dynamically update favicon
  useEffect(() => {
    if (siteCMS?.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = siteCMS.faviconUrl;
    }
  }, [siteCMS?.faviconUrl]);

  // Scroll to top on view transition
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  // Active deep linking & URL synchronization effect
  useEffect(() => {
    try {
      const bookIdentifier = extractBookIdentifierFromUrl();
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');

      if (bookIdentifier) {
        // 1. If selectedBook already matches this param, ensure view is book-detail
        if (selectedBook && isBookMatch(selectedBook, bookIdentifier)) {
          if (currentView !== 'book-detail') {
            setCurrentView('book-detail');
          }
          return;
        }

        // 2. Check loaded books
        const found = books.find(b => isBookMatch(b, bookIdentifier));
        if (found) {
          setSelectedBook(found);
          if (currentView !== 'book-detail') {
            setCurrentView('book-detail');
          }
          return;
        }

        // 3. Directly fetch the single book from Firestore without waiting
        let isCurrent = true;
        fetchSingleBook(bookIdentifier).then(directBook => {
          if (!isCurrent || !directBook) return;
          setSelectedBook(directBook);
          setCurrentView('book-detail');
          setBooks(prev => {
            if (prev.some(b => b.id === directBook.id)) return prev;
            return sortBooksNewestFirst([directBook, ...prev]);
          });
        }).catch(err => console.warn('Direct book fetch warning:', err));

        return () => {
          isCurrent = false;
        };
      } else if (viewParam) {
        if (currentView !== (viewParam as ViewMode)) {
          setCurrentView(viewParam as ViewMode);
        }
      }
    } catch (e) {
      console.error('Deep link effect notice:', e);
    }
  }, [books, selectedBook, currentView]);

  // Support browser Back and Forward navigation buttons
  useEffect(() => {
    const handlePopState = () => {
      try {
        const bookIdentifier = extractBookIdentifierFromUrl();
        const params = new URLSearchParams(window.location.search);
        const viewParam = params.get('view');

        if (bookIdentifier) {
          const match = books.find(b => isBookMatch(b, bookIdentifier));
          if (match) {
            setSelectedBook(match);
            setCurrentView('book-detail');
          } else {
            fetchSingleBook(bookIdentifier).then(directBook => {
              if (directBook) {
                setSelectedBook(directBook);
                setCurrentView('book-detail');
              }
            });
          }
        } else if (viewParam) {
          setCurrentView(viewParam as ViewMode);
        } else {
          setCurrentView('home');
        }
      } catch (e) {
        console.error('Popstate navigation error:', e);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [books]);

  const handleNavigate = (view: ViewMode) => {
    // If navigating to admin or author dashboard without login, prompt auth
    if (view === 'admin-dashboard' && userSession.role !== 'admin' && userSession.role !== 'superadmin') {
      setAuthModalTab('admin');
      setAuthModalOpen(true);
      return;
    }
    if (view === 'author-dashboard' && userSession.role !== 'author') {
      setAuthModalTab('author');
      setAuthModalOpen(true);
      return;
    }
    setCurrentView(view);
    try {
      if (view !== 'book-detail') {
        const newUrl = view === 'home' ? '/' : `/?view=${view}`;
        window.history.pushState({ view }, '', newUrl);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenAuthModal = (tab: 'author' | 'admin' = 'author') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const handleLoginSuccess = (session: UserSession) => {
    setUserSession(session);
    try { localStorage.setItem('faqih_user_session', JSON.stringify(session)); } catch (e) {}
    setAuthModalOpen(false);
    if (session.role === 'admin' || session.role === 'superadmin') {
      setCurrentView('admin-dashboard');
    } else if (session.role === 'author') {
      setCurrentView('author-dashboard');
    }
  };

  const handleLogout = () => {
    setUserSession({ role: 'guest' });
    try {
      localStorage.removeItem('faqih_user_session');
      sessionStorage.removeItem('faqih_user_session');
      sessionStorage.removeItem('faqih_admin_token');
    } catch (e) {}
    setCurrentView('home');
  };

  const handleSelectBook = (book: Book) => {
    setSelectedBook(book);
    setCurrentView('book-detail');
    try {
      const slug = getBookSlug(book);
      const newUrl = `/buku/${encodeURIComponent(slug)}`;
      window.history.pushState({ bookId: book.id, slug }, '', newUrl);
    } catch (e) {
      console.error(e);
    }
  };

  const handleProjectCreated = (newProject: BookProject) => {
    const updated = [newProject, ...projects];
    setProjects(updated);
    try { localStorage.setItem('faqih_projects', JSON.stringify(updated)); } catch (e) {}
    SyncService.push({ projects: updated }).catch(err => console.error('Sync push error:', err));

    // Automatically authenticate author session with generated credentials
    const newSession: UserSession = {
      role: 'author',
      email: newProject.authorEmail,
      authorName: newProject.authorName,
      projectNumber: newProject.projectNumber
    };
    setUserSession(newSession);
    try { localStorage.setItem('faqih_user_session', JSON.stringify(newSession)); } catch (e) {}
  };

  const handleUpdateProjectStatus = (projectId: string, newStatus: any) => {
    const next = projects.map(p => p.id === projectId ? { ...p, status: newStatus } : p);
    setProjects(next);
    try { localStorage.setItem('faqih_projects', JSON.stringify(next)); } catch (e) {}
    SyncService.push({ projects: next }).catch(err => console.error('Sync push error:', err));
  };

  const handleUpdateProjectDetails = (updatedProject: BookProject) => {
    const next = projects.map(p => p.id === updatedProject.id ? updatedProject : p);
    setProjects(next);
    try { localStorage.setItem('faqih_projects', JSON.stringify(next)); } catch (e) {}
    SyncService.push({ projects: next }).catch(err => console.error('Sync push error:', err));
  };

  const handleUpdateUserProfile = (updatedSession: Partial<UserSession>, updatedProjects: BookProject[]) => {
    setUserSession(prev => {
      const nextSession = { ...prev, ...updatedSession };
      try { localStorage.setItem('faqih_user_session', JSON.stringify(nextSession)); } catch (e) {}
      return nextSession;
    });
    setProjects(updatedProjects);
    try { localStorage.setItem('faqih_projects', JSON.stringify(updatedProjects)); } catch (e) {}
    SyncService.push({ projects: updatedProjects }).catch(err => console.error('Sync push error:', err));
  };


  return (
    <ErrorBoundary>
      <div className={`min-h-screen font-sans flex flex-col selection:bg-amber-500 selection:text-slate-950 transition-colors duration-200 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}>
        
        {/* Navigation Header */}
        <Navbar
          currentView={currentView}
          siteCMS={siteCMS}
          userSession={userSession}
          cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
          onOpenCart={() => setIsCartOpen(true)}
          onNavigate={handleNavigate}
          onOpenSubmitModal={() => handleNavigate('submit-manuscript')}
          onOpenAuthModal={handleOpenAuthModal}
          onLogout={handleLogout}
        />

      {/* Main Page Router */}
      <main className="flex-grow">
        <Suspense fallback={<PageLoader />}>
        
        {/* HOME VIEW */}
        {currentView === 'home' && (
          <>
            <Hero onNavigate={handleNavigate} siteCMS={siteCMS} books={books} projects={projects} onSelectBook={handleSelectBook} />
            <WhyChooseUs />
            <WorkflowSection siteCMS={siteCMS} />
            {(siteCMS?.showPackagesSection ?? true) && (
              <PackagesSection
                onNavigate={handleNavigate}
                onSelectPackage={(pkgName) => {
                  setPreselectedPackage(pkgName);
                  handleNavigate('submit-manuscript');
                }}
                packages={packages}
                siteCMS={siteCMS}
              />
            )}
            
            {/* Catalog Preview Section */}
            <div className="py-20 bg-slate-950 border-b border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
                      Portofolio Terbitan
                    </span>
                    <h2 className="font-serif text-3xl font-bold text-white mt-2">
                      Katalog Buku Pilihan Faqih Publishing
                    </h2>
                  </div>

                  <button
                    onClick={() => handleNavigate('catalog')}
                    className="text-xs font-bold text-amber-400 hover:underline"
                  >
                    Lihat Seluruh Katalog ({books.length} Buku) →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {books.slice(0, 4).map(b => (
                    <div
                      key={b.id}
                      onClick={() => handleSelectBook(b)}
                      className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 cursor-pointer transition-all group"
                    >
                      <img src={b.coverImage} alt={b.title} className="w-full aspect-[3/4] object-cover rounded-xl mb-3 group-hover:scale-105 transition-transform" />
                      <h4 className="font-serif font-bold text-sm text-white line-clamp-1 group-hover:text-amber-400">{b.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Oleh {b.authorName}</p>
                      <p className="text-xs font-bold text-amber-400 mt-2">Rp {(b.discountPrice || b.price).toLocaleString('id-ID')}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </>
        )}

        {/* ABOUT VIEW */}
        {currentView === 'about' && (
          <AboutPage onNavigate={handleNavigate} siteCMS={siteCMS} />
        )}

        {/* PACKAGES VIEW */}
        {currentView === 'packages' && (
          <PackagesSection
            onNavigate={handleNavigate}
            onSelectPackage={(pkgName) => {
              setPreselectedPackage(pkgName);
              handleNavigate('submit-manuscript');
            }}
            packages={packages}
            siteCMS={siteCMS}
          />
        )}

        {/* WORKFLOW VIEW */}
        {currentView === 'workflow' && (
          <WorkflowSection siteCMS={siteCMS} />
        )}

        {/* CATALOG VIEW */}
        {currentView === 'catalog' && (
          <CatalogPage
            books={books}
            onSelectBook={handleSelectBook}
            onNavigate={handleNavigate}
            onOpenSampleModal={(b) => setSampleModalBook(b)}
            onAddToCart={handleAddToCart}
          />
        )}

        {/* BOOK DETAIL VIEW */}
        {currentView === 'book-detail' && (
          selectedBook ? (
            <BookDetailPage
              book={selectedBook}
              allBooks={books}
              onSelectBook={handleSelectBook}
              onNavigate={handleNavigate}
              onOpenSampleModal={(b) => setSampleModalBook(b)}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onUpdateBooks={handleUpdateBooks}
              siteCMS={siteCMS}
            />
          ) : (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center bg-slate-950">
              <div className="w-10 h-10 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-white font-serif text-lg font-bold">Memuat Detail Buku...</p>
              <p className="text-slate-400 text-xs mt-1">Mengambil data resmi dari katalog penerbitan</p>
            </div>
          )
        )}

        {/* KIRIM NASKAH VIEW */}
        {currentView === 'submit-manuscript' && (
          <KirimNaskahPage
            onNavigate={handleNavigate}
            onProjectCreated={handleProjectCreated}
            siteCMS={siteCMS}
            userSession={userSession}
            projects={projects}
            packages={packages}
            initialPackage={preselectedPackage}
          />
        )}

        {/* AUTHOR DASHBOARD */}
        {currentView === 'author-dashboard' && userSession.role === 'author' && (
          <AuthorDashboard
            royalties={royalties}
            orders={orders}
            books={books}
            siteCMS={siteCMS}
            session={userSession}
            projects={projects}
            packages={packages}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            onUpdateProjectDetails={handleUpdateProjectDetails}
            onUpdateUserProfile={handleUpdateUserProfile}
          />
        )}

        {/* ADMIN PORTAL DASHBOARD (CMS & PMS) */}
        {currentView === 'admin-dashboard' && (userSession.role === 'admin' || userSession.role === 'superadmin') && (
          <AdminDashboard
            projects={projects}
            books={books}
            packages={packages}
            royalties={royalties}
            siteCMS={siteCMS}
            articles={articles}
            orders={orders}
            userSession={userSession}
            onNavigate={handleNavigate}
            onUpdateProjectStatus={handleUpdateProjectStatus}
            onUpdateProjectDetails={handleUpdateProjectDetails}
            onUpdateSiteCMS={handleUpdateSiteCMS}
            onUpdateBooks={handleUpdateBooks}
            onUpdatePackages={handleUpdatePackages}
            onUpdateRoyalties={handleUpdateRoyalties}
            onUpdateArticles={handleUpdateArticles}
            onUpdateOrders={handleUpdateOrders}
            onDeleteProject={handleDeleteProject}
            onDeleteAuthorAccount={handleDeleteAuthorAccount}
            onDeleteOrder={handleDeleteOrder}
            onDeleteRoyalty={handleDeleteRoyalty}
            onLogout={handleLogout}
          />
        )}

        {/* PRD DOCUMENT VIEWER (Only visible if enabled in CMS) */}
        {currentView === 'prd-document' && siteCMS.enablePRDMenu && (
          <PRDViewer siteCMS={siteCMS} />
        )}

        {/* BLOG VIEW */}
        {currentView === 'blog' && (
          <BlogSection onNavigate={handleNavigate} articles={articles} />
        )}

        {/* FAQ VIEW */}
        {currentView === 'faq' && (
          <FAQSection siteCMS={siteCMS} />
        )}

        {/* PRIVACY & TERMS */}
        {(currentView === 'privacy' || currentView === 'terms') && (
          <div className="py-20 max-w-4xl mx-auto px-4 text-xs text-slate-300 leading-relaxed space-y-4">
            <h1 className="font-serif text-2xl font-bold text-white mb-4">
              Kebijakan Privasi & Syarat Ketentuan Penerbitan
            </h1>
            <p>1. Seluruh naskah yang diunggah ke CV Faqih Karya Publishing terjamin kerahasiaannya dan tidak akan disebarluaskan kepada pihak mana pun tanpa persetujuan penulis.</p>
            <p>2. Hak Cipta karya tetap 100% milik penulis sesuai UU No. 28 Tahun 2014 tentang Hak Cipta.</p>
            <p>3. Permohonan ISBN diterbitkan secara resmi oleh Perpustakaan Nasional Republik Indonesia.</p>
          </div>
        )}

        </Suspense>
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} onOpenAuthModal={handleOpenAuthModal} siteCMS={siteCMS} />

      {/* Auth Modal for Author & Admin Login */}
      <AuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        projects={projects}
        siteCMS={siteCMS}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Sample Chapter Reader Modal */}
      {sampleModalBook && (
        <Suspense fallback={null}>
          <SampleChapterModal
            book={sampleModalBook}
            onClose={() => setSampleModalBook(null)}
            onAddToCart={handleAddToCart}
          />
        </Suspense>
      )}

      {/* Shopping Cart Modal */}
      <CartModal
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onNavigate={handleNavigate}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Professional Marketplace Checkout Modal */}
      {isCheckoutOpen && (
        <Suspense fallback={null}>
          <CheckoutModal
            isOpen={isCheckoutOpen}
            items={cartItems}
            siteCMS={siteCMS}
            onClose={() => setIsCheckoutOpen(false)}
            onCompleteOrder={handleCompleteOrder}
            onSuccessOrder={() => {
              setCartItems([]);
              try { localStorage.removeItem('faqih_cart'); } catch (e) {}
            }}
          />
        </Suspense>
      )}

      {/* Global Toast & Confirm Dialog Host */}
      <NotificationHost />

    </div>
    </ErrorBoundary>
  );
}
