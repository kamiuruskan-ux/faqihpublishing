import React, { useState, useEffect } from 'react';
import { ViewMode, Book, BookProject, SiteCMSConfig, PublishingPackage, UserSession } from './types';
import { INITIAL_BOOKS, INITIAL_PROJECTS, DEFAULT_SITE_CMS, INITIAL_PACKAGES } from './data/mockData';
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

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  
  // Initialize state with localStorage persistence if available
  const [books, setBooks] = useState<Book[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_books_v1');
      return saved ? JSON.parse(saved) : INITIAL_BOOKS;
    } catch {
      return INITIAL_BOOKS;
    }
  });

  const [projects, setProjects] = useState<BookProject[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_projects_v1');
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [siteCMS, setSiteCMS] = useState<SiteCMSConfig>(() => {
    try {
      const saved = localStorage.getItem('faqih_cms_v1');
      return saved ? JSON.parse(saved) : DEFAULT_SITE_CMS;
    } catch {
      return DEFAULT_SITE_CMS;
    }
  });

  const [packages, setPackages] = useState<PublishingPackage[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_packages_v1');
      return saved ? JSON.parse(saved) : INITIAL_PACKAGES;
    } catch {
      return INITIAL_PACKAGES;
    }
  });
  const [userSession, setUserSession] = useState<UserSession>({ role: 'guest' });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'author' | 'admin'>('author');

  const [selectedBook, setSelectedBook] = useState<Book | null>(INITIAL_BOOKS[0]);
  const [sampleModalBook, setSampleModalBook] = useState<Book | null>(null);

  // Sync state to localStorage whenever modified
  useEffect(() => {
    try {
      localStorage.setItem('faqih_cms_v1', JSON.stringify(siteCMS));
    } catch (e) {
      console.error(e);
    }
  }, [siteCMS]);

  useEffect(() => {
    try {
      localStorage.setItem('faqih_books_v1', JSON.stringify(books));
    } catch (e) {
      console.error(e);
    }
  }, [books]);

  useEffect(() => {
    try {
      localStorage.setItem('faqih_projects_v1', JSON.stringify(projects));
    } catch (e) {
      console.error(e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem('faqih_packages_v1', JSON.stringify(packages));
    } catch (e) {
      console.error(e);
    }
  }, [packages]);

  // Scroll to top on view transition
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  // Deep linking for specific books via URL parameter ?book=id or ?book=slug
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const bookParam = params.get('book');
      const viewParam = params.get('view');

      if (bookParam) {
        const found = books.find(b => b.id === bookParam || b.slug === bookParam || b.isbn === bookParam);
        if (found) {
          setSelectedBook(found);
          setCurrentView('book-detail');
          return;
        }
      }

      if (viewParam) {
        setCurrentView(viewParam as ViewMode);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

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
    setProjects(prev => [newProject, ...prev]);
  };

  const handleUpdateProjectStatus = (projectId: string, newStatus: any) => {
    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, status: newStatus } : p));
  };

  const handleUpdateProjectDetails = (updatedProject: BookProject) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };

  return (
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
            <Hero onNavigate={handleNavigate} />
            <WhyChooseUs />
            <WorkflowSection />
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
          <AboutPage onNavigate={handleNavigate} />
        )}

        {/* PACKAGES VIEW */}
        {currentView === 'packages' && (
          <PackagesSection onNavigate={handleNavigate} packages={packages} />
        )}

        {/* WORKFLOW VIEW */}
        {currentView === 'workflow' && (
          <WorkflowSection />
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
          />
        )}

        {/* AUTHOR DASHBOARD */}
        {currentView === 'author-dashboard' && userSession.role === 'author' && (
          <AuthorDashboard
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
            onUpdateSiteCMS={(newCMS) => setSiteCMS(newCMS)}
            onUpdateBooks={(newBooks) => setBooks(newBooks)}
            onUpdatePackages={(newPkgs) => setPackages(newPkgs)}
            onLogout={handleLogout}
          />
        )}

        {/* PRD DOCUMENT VIEWER (Only visible if enabled in CMS) */}
        {currentView === 'prd-document' && siteCMS.enablePRDMenu && (
          <PRDViewer />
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
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Sample Chapter Reader Modal */}
      <SampleChapterModal
        book={sampleModalBook}
        onClose={() => setSampleModalBook(null)}
      />

    </div>
  );
}
