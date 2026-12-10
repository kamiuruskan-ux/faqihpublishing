import React from 'react';
import { ViewMode, Book, SiteCMSConfig, BookProject } from '../types';
import { Send, MessageCircle, BookOpen, Star, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

interface HeroProps {
  onNavigate: (view: ViewMode) => void;
  siteCMS?: SiteCMSConfig;
  books?: Book[];
  projects?: BookProject[];
  featuredBook?: Book;
  onSelectBook?: (book: Book) => void;
}

export const Hero: React.FC<HeroProps> = ({ onNavigate, siteCMS, books, projects, featuredBook, onSelectBook }) => {
  // Select active bestseller book sorted by highest sales (soldCount) in the last month
  const sortedBooksBySales = React.useMemo(() => {
    if (!books || books.length === 0) return [];
    return [...books].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
  }, [books]);

  const activeBook = featuredBook || sortedBooksBySales[0] || (books && books.length > 0 ? books[0] : null);

  const displayTitle = activeBook?.title || 'Langkah Kecil Memeluk Hari';
  const displayAuthor = activeBook?.authorName || 'Aradhana Putra, M.Psi.';
  const displayCategory = activeBook?.category || 'Buku Pengembangan Diri';
  const displayIsbn = activeBook?.isbn || '978-623-98765-1-2';
  const displayCover = activeBook?.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800';
  const displaySoldCount = activeBook?.soldCount || 340;

  const showStats = siteCMS?.showStats ?? false;
  const statsMode = siteCMS?.statsMode || 'manual';

  // Calculate stats values
  const totalBooksCount = books?.length || 0;
  const totalAuthorsCount = projects ? new Set(projects.map(p => p.authorEmail || p.authorName)).size || projects.length : 0;
  const totalIsbnCount = books ? books.filter(b => b.isbn && b.isbn.trim() !== '' && b.isbn !== '-').length : 0;

  const statBooks = statsMode === 'auto' ? `${totalBooksCount > 0 ? totalBooksCount : '250'}+` : (siteCMS?.statBooksPublished || '250+');
  const statAuthors = statsMode === 'auto' ? `${totalAuthorsCount > 0 ? totalAuthorsCount : '180'}+` : (siteCMS?.statAuthorsRegistered || '180+');
  const statIsbn = statsMode === 'auto' ? `${totalIsbnCount > 0 ? totalIsbnCount : '240'}+` : (siteCMS?.statIsbnIssued || '240+');
  const statRating = statsMode === 'auto' ? '4.9' : (siteCMS?.statAuthorRating || '4.9');

  const handleBookClick = () => {
    if (activeBook && onSelectBook) {
      onSelectBook(activeBook);
    } else {
      onNavigate('catalog');
    }
  };

  return (
    <section className="relative bg-slate-950 text-white overflow-hidden pt-12 pb-20 border-b border-slate-800">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column - Main Copy */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Badge & Logo Showcase */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-semibold">
                <img 
                  src={siteCMS?.logoUrl || "/logo.png"} 
                  alt="Logo" 
                  className="h-5 w-auto object-contain"
                  
                />
                <span>{siteCMS?.companyLegalName || 'CV Faqih Karya Publishing'}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{siteCMS?.tagline || 'Penerbit Buku Indie & Self Publishing Terpercaya'}</span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
              {siteCMS?.heroHeadline || 'Wujudkan Impian Menerbitkan Buku Ber-ISBN Resmi'}
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
              {siteCMS?.heroSubheadline ? siteCMS.heroSubheadline.replace(/perpusnas(\s*ri)?/gi, 'resmi').replace(/perpustakaan nasional(\s*republik indonesia)?(\s*ri)?/gi, 'resmi') : 'Faqih Publishing membantu penulis, akademisi, dan praktisi merilis buku impian secara profesional. Dari editing EBI, desain cover elegan, layout indah, pengurusan ISBN dan barcode resmi, hingga cetak & distribusi marketplace.'}
            </p>

            {/* Key Value Bullets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-200 font-medium py-2 max-w-xl mx-auto lg:mx-0">
              {(siteCMS?.heroBullets && siteCMS.heroBullets.length > 0 ? siteCMS.heroBullets : [
                '100% Hak Cipta Tetap Milik Penulis',
                'ISBN Resmi & Barcode Terdaftar',
                'Didampingi Editor Senior & Layouter Pro',
                'Distribusi Shopee & Tokopedia'
              ]).map((bullet, idx) => (
                <div key={idx} className="flex items-center gap-2 justify-center lg:justify-start">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{bullet.replace(/perpusnas(\s*ri)?/gi, 'Resmi').replace(/perpustakaan nasional(\s*ri)?/gi, 'Resmi')}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => onNavigate('submit-manuscript')}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/25 transition-all transform hover:-translate-y-0.5"
                id="hero-btn-kirim-naskah"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Naskah Online</span>
              </button>

              <button
                onClick={() => onNavigate('packages')}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-all"
                id="hero-btn-paket"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Cek Paket & Biaya</span>
              </button>

              <a
                href={`https://wa.me/${(siteCMS?.whatsappNumber || siteCMS?.phone || '6281234567890').replace(/\D/g, '') || '6281234567890'}?text=Halo%20Redaksi%20Faqih%20Publishing,%20saya%20ingin%20konsultasi%20penerbitan%20buku`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Konsultasi WA</span>
              </a>
            </div>

            {/* Statistics Bar (Hidden by default, configurable in CMS) */}
            {showStats && (
              <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-800/80 animate-fadeIn">
                <div className="text-center lg:text-left">
                  <p className="font-serif text-2xl sm:text-3xl font-extrabold text-amber-400">{statBooks}</p>
                  <p className="text-xs text-slate-400 font-medium">Buku Terbit</p>
                </div>
                <div className="text-center lg:text-left">
                  <p className="font-serif text-2xl sm:text-3xl font-extrabold text-white">{statAuthors}</p>
                  <p className="text-xs text-slate-400 font-medium">Penulis Terdaftar</p>
                </div>
                <div className="text-center lg:text-left">
                  <p className="font-serif text-2xl sm:text-3xl font-extrabold text-amber-400">{statIsbn}</p>
                  <p className="text-xs text-slate-400 font-medium">ISBN Resmi</p>
                </div>
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-1 text-amber-400 font-serif text-2xl sm:text-3xl font-extrabold">
                    <span>{statRating}</span>
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">Rating Penulis</p>
                </div>
              </div>
            )}

          </div>

          {/* Right Column - Hero Visual Card / Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 p-6 rounded-2xl border border-slate-800 shadow-2xl">
              
              {/* Featured Book Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                  <span>Rilisan Bestseller Terbaru</span>
                  <span className="text-[10px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded font-mono font-extrabold">{displaySoldCount} Terjual/Bln</span>
                </span>
                <span className="text-xs text-slate-400 font-mono">ISBN: {displayIsbn}</span>
              </div>

              {/* Book Mockup Frame */}
              <div 
                className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border border-slate-700/60 group cursor-pointer"
                onClick={handleBookClick}
              >
                <img
                  src={displayCover}
                  alt={displayTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-6 flex flex-col justify-end space-y-1">
                  <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">{displayCategory}</span>
                  <h3 className="font-serif text-xl font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">{displayTitle}</h3>
                  <p className="text-xs text-slate-300"><span className="text-slate-400 font-semibold">Penulis:</span> {displayAuthor}</p>
                  {featuredBook?.synopsis && (
                    <p className="text-[11px] text-slate-300 line-clamp-2 pt-1 border-t border-slate-800/80">
                      <span className="text-amber-400 font-semibold">Sinopsis:</span> {featuredBook.synopsis}
                    </p>
                  )}
                </div>
              </div>

              {/* Floating Live Status Pill */}
              <div className="mt-4 p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <p className="text-xs font-bold text-white">Status Penerbitan Real-time</p>
                    <p className="text-[11px] text-slate-400">
                      {projects && projects.length > 0
                        ? `${projects.filter(p => p.status !== 'Selesai').length || projects.length} Proyek Naskah Aktif`
                        : 'Pantau Progres Naskah Anda Secara Langsung'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('author-dashboard')}
                  className="text-xs font-semibold text-amber-400 hover:underline flex items-center gap-1"
                >
                  Pantau <ArrowRight className="w-3 h-3" />
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
