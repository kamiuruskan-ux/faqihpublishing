import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { ViewMode, Book, BookProject, SiteCMSConfig, PublishingPackage, UserSession } from './types';
import { INITIAL_BOOKS, INITIAL_PROJECTS, DEFAULT_SITE_CMS, INITIAL_PACKAGES } from './data/mockData';
import { SyncService } from './lib/syncService';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { WhyChooseUs } from './components/WhyChooseUs';
import { WorkflowSection } from './components/WorkflowSection';
import { PackagesSection } from './components/PackagesSection';
import { CatalogPage } from './components/CatalogPage';
import { BookDetailPage } from './components/BookDetailPage';
import { KirimNaskahPage } from './components/KirimNaskahPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthorDashboard } from './components/AuthorDashboard';
import { AuthModal } from './components/AuthModal';
import { PRDViewer } from './components/PRDViewer';
import { BlogSection } from './components/BlogSection';
import { FAQSection } from './components/FAQSection';
import { AboutPage } from './components/AboutPage';
import { SampleChapterModal } from './components/SampleChapterModal';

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
      localStorage.clear();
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
              <h2 className="font-serif text-2xl font-bold text-white">Terjadi Kendala Sesi Admin</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Aplikasi telah memulihkan diri secara otomatis dari kendala sesi. Klik tombol di bawah untuk kembali ke halaman utama atau reset cache.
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
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  const [deepLinkProcessed, setDeepLinkProcessed] = useState(false);
  
  // Initialize state with central Google Spreadsheet Data Service cache
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [projects, setProjects] = useState<BookProject[]>(INITIAL_PROJECTS);
  const [siteCMS, setSiteCMS] = useState<SiteCMSConfig>(DEFAULT_SITE_CMS);
  const [packages, setPackages] = useState<PublishingPackage[]>(INITIAL_PACKAGES);
  const [royalties, setRoyalties] = useState<any[]>([]);

  const [userSession, setUserSession] = useState<UserSession>({ role: 'guest' });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'author' | 'admin'>('author');

  const [selectedBook, setSelectedBook] = useState<Book | null>(INITIAL_BOOKS[0] || null);
  const [sampleModalBook, setSampleModalBook] = useState<Book | null>(null);

  // Initial pull from Central Google Spreadsheet Data Service

  // Sync state to Central Cloud SQL Data Service and Poll for Real-time
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const central = await SyncService.pull();
        if (central && isMounted) {
          if (central.books) {
            setBooks(prev => JSON.stringify(prev) !== JSON.stringify(central.books) ? central.books : prev);
          }
          if (central.projects) {
            setProjects(prev => JSON.stringify(prev) !== JSON.stringify(central.projects) ? central.projects : prev);
          }
          if (central.packages) {
            setPackages(prev => JSON.stringify(prev) !== JSON.stringify(central.packages) ? central.packages : prev);
          }
          if (central.royalties) {
            setRoyalties(prev => JSON.stringify(prev) !== JSON.stringify(central.royalties) ? central.royalties : prev);
          }
          if (central.cms) {
            setSiteCMS(prev => JSON.stringify(prev) !== JSON.stringify(central.cms) ? central.cms : prev);
          }
        }
      } catch (err) {
        console.error('Central data sync error:', err);
      }
    }
    
    // Initial Load
    loadData();

    // Real-time Polling
    const interval = setInterval(loadData, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Handle local changes and push to server
  const handleUpdateBooks = async (newBooks: Book[]) => {
    setBooks(newBooks);
    await SyncService.push({ books: newBooks }, { books });
  };
  const handleUpdateProjects = async (newProjects: BookProject[]) => {
    setProjects(newProjects);
    await SyncService.push({ projects: newProjects }, { projects });
  };
  const handleUpdatePackages = async (newPkgs: PublishingPackage[]) => {
    setPackages(newPkgs);
    await SyncService.push({ packages: newPkgs }, { packages });
  };
    const handleUpdateRoyalties = async (newRoyalties: any[]) => {
    setRoyalties(newRoyalties);
    await SyncService.push({ royalties: newRoyalties }, { royalties });
  };
  const handleUpdateSiteCMS = async (newCMS: SiteCMSConfig) => {
    setSiteCMS(newCMS);
    await SyncService.push({ cms: newCMS }, { cms: siteCMS });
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

  // Deep linking for specific books via URL parameter ?book=id or ?book=slug
  useEffect(() => {
    if (deepLinkProcessed) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const bookParam = params.get('book');
      const viewParam = params.get('view');

      let handled = false;
      if (bookParam && books.length > 0) {
        const found = books.find(b => b.id === bookParam || b.slug === bookParam || b.isbn === bookParam);
        if (found) {
          setSelectedBook(found);
          setCurrentView('book-detail');
          handled = true;
        }
      } else if (bookParam && books.length === 0) {
        // Wait for books to load
        return;
      }

      if (viewParam && !handled) {
        setCurrentView(viewParam as ViewMode);
      }
      setDeepLinkProcessed(true);
    } catch (e) {
      console.error(e);
      setDeepLinkProcessed(true);
    }
  }, [books, deepLinkProcessed]);

  const handleNavigate = (view: ViewMode) => {
    // If navigating to admin or author dashboard without login, prompt auth
    if (view === 'admin-dashboard' && userSession.role !== 'admin') {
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
        const newUrl = view === 'home' ? window.location.pathname : `${window.location.pathname}?view=${view}`;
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
    setAuthModalOpen(false);
    if (session.role === 'admin') {
      setCurrentView('admin-dashboard');
    } else if (session.role === 'author') {
      setCurrentView('author-dashboard');
    }
  };

  const handleLogout = () => {
    setUserSession({ role: 'guest' });
    setCurrentView('home');
  };

  const handleSelectBook = (book: Book) => {
    setSelectedBook(book);
    setCurrentView('book-detail');
    try {
      const newUrl = `${window.location.pathname}?book=${encodeURIComponent(book.id)}`;
      window.history.pushState({ bookId: book.id }, '', newUrl);
    } catch (e) {
      console.error(e);
    }
  };

  const handleProjectCreated = (newProject: BookProject) => {
    setProjects(prev => {
      const updated = [newProject, ...prev];
      SyncService.push({ projects: updated }, { projects: prev });
      return updated;
    });

    // Automatically authenticate author session with generated credentials
    setUserSession({
      role: 'author',
      email: newProject.authorEmail,
      authorName: newProject.authorName,
      projectNumber: newProject.projectNumber
    });
  };

  const handleUpdateProjectStatus = (projectId: string, newStatus: any) => {
    setProjects(prev => {
      const next = prev.map(p => p.id === projectId ? { ...p, status: newStatus } : p);
      SyncService.push({ projects: next }, { projects: prev });
      return next;
    });
  };

  const handleUpdateProjectDetails = (updatedProject: BookProject) => {
    setProjects(prev => {
      const next = prev.map(p => p.id === updatedProject.id ? updatedProject : p);
      SyncService.push({ projects: next }, { projects: prev });
      return next;
    });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
        
        {/* Navigation Header */}
        <Navbar
          currentView={currentView}
          siteCMS={siteCMS}
          userSession={userSession}
          onNavigate={handleNavigate}
          onOpenSubmitModal={() => handleNavigate('submit-manuscript')}
          onOpenAuthModal={handleOpenAuthModal}
          onLogout={handleLogout}
        />

      {/* Main Page Router */}
      <main className="flex-grow">
        
        {/* HOME VIEW */}
        {currentView === 'home' && (
          <>
            <Hero onNavigate={handleNavigate} siteCMS={siteCMS} />
            <WhyChooseUs />
            <WorkflowSection siteCMS={siteCMS} />
            <PackagesSection onNavigate={handleNavigate} packages={packages} />
            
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
          <PackagesSection onNavigate={handleNavigate} packages={packages} />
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
          />
        )}

        {/* BOOK DETAIL VIEW */}
        {currentView === 'book-detail' && selectedBook && (
          <BookDetailPage
            book={selectedBook}
            allBooks={books}
            onSelectBook={handleSelectBook}
            onNavigate={handleNavigate}
            onOpenSampleModal={(b) => setSampleModalBook(b)}
          />
        )}

        {/* KIRIM NASKAH VIEW */}
        {currentView === 'submit-manuscript' && (
          <KirimNaskahPage
            onNavigate={handleNavigate}
            onProjectCreated={handleProjectCreated}
            siteCMS={siteCMS}
          />
        )}

        {/* AUTHOR DASHBOARD */}
        {currentView === 'author-dashboard' && userSession.role === 'author' && (
          <AuthorDashboard
            royalties={royalties}
            session={userSession}
            projects={projects}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}

        {/* ADMIN PORTAL DASHBOARD (CMS & PMS) */}
        {currentView === 'admin-dashboard' && userSession.role === 'admin' && (
          <AdminDashboard
            projects={projects}
            books={books}
            packages={packages}
            siteCMS={siteCMS}
            onNavigate={handleNavigate}
            onUpdateProjectStatus={handleUpdateProjectStatus}
            onUpdateProjectDetails={handleUpdateProjectDetails}
            onUpdateSiteCMS={handleUpdateSiteCMS}
            onUpdateBooks={handleUpdateBooks}
            onUpdatePackages={handleUpdatePackages}
            onUpdateRoyalties={handleUpdateRoyalties}
            onLogout={handleLogout}
          />
        )}

        {/* PRD DOCUMENT VIEWER (Only visible if enabled in CMS) */}
        {currentView === 'prd-document' && siteCMS.enablePRDMenu && (
          <PRDViewer siteCMS={siteCMS} />
        )}

        {/* BLOG VIEW */}
        {currentView === 'blog' && (
          <BlogSection onNavigate={handleNavigate} />
        )}

        {/* FAQ VIEW */}
        {currentView === 'faq' && (
          <FAQSection />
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

      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} siteCMS={siteCMS} />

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
      <SampleChapterModal
        book={sampleModalBook}
        onClose={() => setSampleModalBook(null)}
      />

    </div>
    </ErrorBoundary>
  );
}
