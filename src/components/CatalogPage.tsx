import React, { useState, useMemo } from 'react';
import { Book, ViewMode } from '../types';
import { 
  Search, 
  Star, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  ShoppingBag, 
  BookOpen, 
  FileText, 
  LayoutGrid, 
  List, 
  Tag, 
  Award,
  Check
} from 'lucide-react';
import { getBookCreatedTime } from '../lib/bookUtils';

interface CatalogPageProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
  onNavigate: (view: ViewMode) => void;
  onOpenSampleModal: (book: Book) => void;
  onAddToCart?: (book: Book) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  books,
  onSelectBook,
  onNavigate,
  onOpenSampleModal,
  onAddToCart
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedAuthor, setSelectedAuthor] = useState('Semua');
  const [sortBy, setSortBy] = useState<'newest' | 'rating' | 'price-asc' | 'price-desc'>('newest');
  const [viewLayout, setViewLayout] = useState<'grid' | 'list'>('grid');
  const [expandedSynopsis, setExpandedSynopsis] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = viewLayout === 'list' ? 6 : 9;

  const toggleSynopsis = (bookId: string) => {
    setExpandedSynopsis(prev => ({
      ...prev,
      [bookId]: !prev[bookId]
    }));
  };

  // Extract categories
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    books.forEach(b => b.categories.forEach(c => set.add(c)));
    return ['Semua', ...Array.from(set)];
  }, [books]);

  // Extract authors
  const allAuthors = useMemo(() => {
    const set = new Set<string>();
    books.forEach(b => set.add(b.authorName));
    return ['Semua', ...Array.from(set)];
  }, [books]);

  // Filter & Sort Logic
  const filteredBooks = useMemo(() => {
    // Map with original array index to preserve newest-first array order if timestamps are missing
    const indexed = books.map((book, idx) => ({ book, originalIndex: idx }));

    return indexed.filter(({ book }) => {
      const matchesSearch = 
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn.includes(searchTerm) ||
        (book.synopsis && book.synopsis.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'Semua' || book.categories.includes(selectedCategory);
      const matchesAuthor = selectedAuthor === 'Semua' || book.authorName === selectedAuthor;

      return matchesSearch && matchesCategory && matchesAuthor;
    }).sort((itemA, itemB) => {
      const a = itemA.book;
      const b = itemB.book;

      if (sortBy === 'newest') {
        const timeA = getBookCreatedTime(a);
        const timeB = getBookCreatedTime(b);
        if (timeA !== timeB) {
          return timeB - timeA;
        }
        return itemA.originalIndex - itemB.originalIndex;
      }
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price-asc') return (a.discountPrice || a.price) - (b.discountPrice || b.price);
      if (sortBy === 'price-desc') return (b.discountPrice || b.price) - (a.discountPrice || a.price);
      return 0;
    }).map(item => item.book);
  }, [books, searchTerm, selectedCategory, selectedAuthor, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage) || 1;
  const paginatedBooks = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredBooks.slice(start, start + itemsPerPage);
  }, [filteredBooks, currentPage, itemsPerPage]);

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header - Formal Publication Catalog Identification */}
        <div className="mb-10 space-y-3 border-b border-slate-800/80 pb-8">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              Katalog Terbitan Resmi Penerbit
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-medium">
              CV Faqih Karya Publishing
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Katalog Buku Terbitan
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Daftar publikasi karya buku resmi yang memuat informasi bibliografi lengkap mencakup 
            <strong className="text-white"> Judul Buku</strong>, 
            <strong className="text-amber-400"> Nama Penulis / Pengarang</strong>, 
            <strong className="text-white"> Sinopsis Buku</strong>, serta 
            <strong className="text-slate-200"> Legalitas Nomor Registrasi ISBN</strong>.
          </p>
        </div>

        {/* Filter & View Switcher Bar */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl mb-10 space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Search Input */}
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Cari judul buku, nama penulis, atau ISBN..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {/* Category Filter */}
            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                <option value="Semua">Semua Kategori</option>
                {allCategories.filter(c => c !== 'Semua').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Author Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedAuthor}
                onChange={(e) => {
                  setSelectedAuthor(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                <option value="Semua">Semua Penulis</option>
                {allAuthors.filter(a => a !== 'Semua').map(auth => (
                  <option key={auth} value={auth}>{auth}</option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
              >
                <option value="newest">Urutkan: Buku Terbaru</option>
                <option value="rating">Urutkan: Rating Tertinggi</option>
                <option value="price-asc">Harga: Rendah ke Tinggi</option>
                <option value="price-desc">Harga: Tinggi ke Rendah</option>
              </select>
            </div>

          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800 flex-wrap gap-3">
            <div className="flex items-center gap-4">
              <span>Menampilkan <strong>{filteredBooks.length}</strong> judul buku terbitan resmi</span>
              {(searchTerm || selectedCategory !== 'Semua' || selectedAuthor !== 'Semua') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('Semua');
                    setSelectedAuthor('Semua');
                    setSortBy('newest');
                  }}
                  className="text-amber-400 hover:underline font-medium"
                >
                  Reset Filter
                </button>
              )}
            </div>

            {/* View Mode Toggle: Grid vs Bibliografi List */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setViewLayout('grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewLayout === 'grid' 
                    ? 'bg-amber-500 text-slate-950 shadow-sm' 
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Tampilan Kartu Grid"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Kartu</span>
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewLayout === 'list' 
                    ? 'bg-amber-500 text-slate-950 shadow-sm' 
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Tampilan Bibliografi Lengkap"
              >
                <List className="w-3.5 h-3.5" />
                <span>Daftar Bibliografi Lengkap</span>
              </button>
            </div>
          </div>

        </div>

        {/* Empty State */}
        {paginatedBooks.length === 0 ? (
          <div className="text-center py-20 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-white">Katalog Buku Masih Kosong</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
              Tidak ada buku yang sesuai dengan kriteria pencarian Anda. Silakan coba kata kunci atau filter lain.
            </p>
          </div>
        ) : viewLayout === 'grid' ? (
          /* ========================================================== */
          /* GRID VIEW: Distinct Judul, Penulis, and Sinopsis on Cards */
          /* ========================================================== */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {paginatedBooks.map((book) => {
              const isExpanded = !!expandedSynopsis[book.id];
              return (
                <div
                  key={book.id}
                  className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-amber-500/40 transition-all hover:shadow-xl hover:shadow-amber-500/5 flex flex-col justify-between group"
                >
                  <div>
                    {/* Book Image */}
                    <div 
                      className="relative aspect-[3/4] overflow-hidden bg-slate-950 cursor-pointer"
                      onClick={() => onSelectBook(book)}
                    >
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950/80 text-amber-300 border border-slate-700/80 backdrop-blur-sm shadow">
                          ISBN: {book.isbn}
                        </span>
                        {book.isBestSeller && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500 text-slate-950 shadow">
                            Bestseller
                          </span>
                        )}
                        {book.isNewRelease && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500 text-slate-950 shadow">
                            Baru
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSampleModal(book);
                        }}
                        className="absolute bottom-3 right-3 p-2 rounded-lg bg-slate-900/90 text-amber-300 hover:text-white border border-slate-700/80 shadow text-xs font-semibold flex items-center gap-1 backdrop-blur-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Sampel Bab</span>
                      </button>
                    </div>

                    {/* Book Bibliographic Info */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-amber-400 font-semibold">
                          {book.categories[0]}
                        </span>
                        <div className="flex items-center gap-1 text-amber-400">
                          <Star className="w-3 h-3 fill-amber-400" />
                          <span className="font-bold">{book.rating}</span>
                        </div>
                      </div>

                      {/* 1. Cantuman Judul Buku */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-amber-500/90 uppercase tracking-wider block">
                          Judul Buku:
                        </span>
                        <h3 
                          onClick={() => onSelectBook(book)}
                          className="font-serif text-lg font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-2 cursor-pointer leading-snug"
                          title={book.title}
                        >
                          {book.title}
                        </h3>
                      </div>

                      {/* 2. Cantuman Nama Penulis */}
                      <div className="flex items-start gap-1.5 text-xs text-slate-300 pt-0.5">
                        <span className="font-semibold text-slate-400 shrink-0">Penulis:</span>
                        <span className="font-bold text-white">{book.authorName}</span>
                      </div>

                      {/* 3. Cantuman Sinopsis Buku */}
                      <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 mt-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-amber-400">
                          <span className="flex items-center gap-1.5">
                            <FileText className="w-3 h-3 text-amber-400" />
                            Sinopsis Buku:
                          </span>
                        </div>
                        <p className={`text-xs text-slate-300 leading-relaxed ${isExpanded ? '' : 'line-clamp-3'}`}>
                          {book.synopsis || 'Sinopsis naskah terbitan resmi CV Faqih Karya Publishing.'}
                        </p>
                        {book.synopsis && book.synopsis.length > 120 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSynopsis(book.id);
                            }}
                            className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold underline inline-block pt-1"
                          >
                            {isExpanded ? 'Tutup Sinopsis ▲' : 'Baca Sinopsis Selengkapnya ▼'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Footer Pricing & Buy Buttons */}
                  <div className="p-5 pt-0 border-t border-slate-800/80 mt-2 space-y-3">
                    <div className="flex items-baseline justify-between pt-3">
                      <div>
                        <div className="font-serif text-xl font-extrabold text-amber-400">
                          Rp {(book.discountPrice || book.price).toLocaleString('id-ID')}
                        </div>
                        {book.discountPrice && (
                          <span className="text-[11px] text-slate-500 line-through">
                            Rp {book.price.toLocaleString('id-ID')}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">ISBN: {book.isbn}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => onSelectBook(book)}
                        className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border border-slate-700"
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-400" />
                        <span>Detail Buku</span>
                      </button>

                      {onAddToCart ? (
                        <button
                          onClick={() => onAddToCart(book)}
                          className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>+ Keranjang</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => onSelectBook(book)}
                          className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors flex items-center justify-center gap-1"
                        >
                          <span>Pesan Buku</span>
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          /* ========================================================== */
          /* LIST / BIBLIOGRAPHIC VIEW: Formal Bibliographic Catalog    */
          /* ========================================================== */
          <div className="space-y-6 mb-12">
            {paginatedBooks.map((book) => (
              <div
                key={book.id}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition-all shadow-xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
              >
                {/* Book Cover Image Column */}
                <div className="md:col-span-3">
                  <div 
                    className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-md cursor-pointer group"
                    onClick={() => onSelectBook(book)}
                  >
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 left-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500 text-slate-950 shadow">
                        Terbit Resmi
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenSampleModal(book)}
                    className="w-full mt-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-amber-300 border border-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Baca Sampel Bab</span>
                  </button>
                </div>

                {/* Book Bibliographic Details Column */}
                <div className="md:col-span-9 space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                        {book.categories.join(', ')}
                      </span>
                      <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        ISBN: {book.isbn}
                      </span>
                    </div>

                    {/* 1. Judul Buku */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-bold text-amber-500 uppercase tracking-wider block">
                        Judul Buku:
                      </span>
                      <h2 
                        onClick={() => onSelectBook(book)}
                        className="font-serif text-2xl sm:text-3xl font-bold text-white hover:text-amber-400 transition-colors cursor-pointer leading-tight"
                      >
                        {book.title}
                      </h2>
                      {book.subtitle && (
                        <p className="text-xs sm:text-sm text-slate-400 italic">
                          "{book.subtitle}"
                        </p>
                      )}
                    </div>

                    {/* 2. Nama Penulis */}
                    <div className="flex items-center gap-2 pt-2 text-sm">
                      <span className="text-slate-400 font-semibold">Nama Penulis / Pengarang:</span>
                      <span className="font-bold text-amber-300 text-base">{book.authorName}</span>
                    </div>
                  </div>

                  {/* 3. Sinopsis Buku (Full text) */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 space-y-1.5 shadow-inner">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-amber-400" />
                      <span>Sinopsis Buku</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                      {book.synopsis || 'Sinopsis naskah terbitan resmi CV Faqih Karya Publishing.'}
                    </p>
                  </div>

                  {/* Bibliographic Specifications Table */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/70">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Nomor ISBN:</span>
                      <span className="font-mono font-bold text-slate-200">{book.isbn}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Tebal Halaman:</span>
                      <span className="font-bold text-slate-200">{book.pageCount ? `${book.pageCount} Hal` : '-'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Format Dimensi:</span>
                      <span className="font-bold text-slate-200">{book.bookSize || '14 x 20 cm'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Tahun Terbit:</span>
                      <span className="font-bold text-slate-200">{book.publishYear || '2026'}</span>
                    </div>
                  </div>

                  {/* Price & Action Buttons */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 flex-wrap gap-4">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Harga Resmi Penerbit</span>
                      <div className="font-serif text-2xl font-extrabold text-amber-400">
                        Rp {(book.discountPrice || book.price).toLocaleString('id-ID')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSelectBook(book)}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5 border border-slate-700"
                      >
                        <Eye className="w-4 h-4 text-amber-400" />
                        <span>Buka Halaman Khusus Buku</span>
                      </button>

                      {onAddToCart && (
                        <button
                          onClick={() => onAddToCart(book)}
                          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>+ Keranjang</span>
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xs text-slate-400 font-mono px-4">
              Halaman {currentPage} dari {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

