import React, { useState, useMemo } from 'react';
import { Book, ViewMode } from '../types';
import { Search, Filter, Star, Eye, ShoppingCart, ArrowUpDown, ChevronLeft, ChevronRight, ShoppingBag, ExternalLink, BookOpen } from 'lucide-react';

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
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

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
        book.isbn.includes(searchTerm);
      
      const matchesCategory = selectedCategory === 'Semua' || book.categories.includes(selectedCategory);
      const matchesAuthor = selectedAuthor === 'Semua' || book.authorName === selectedAuthor;

      return matchesSearch && matchesCategory && matchesAuthor;
    }).sort((itemA, itemB) => {
      const a = itemA.book;
      const b = itemB.book;

      if (sortBy === 'newest') {
        const timeA = (a as any).createdTimestamp || ((a as any).createdAt ? new Date((a as any).createdAt).getTime() : 0);
        const timeB = (b as any).createdTimestamp || ((b as any).createdAt ? new Date((b as any).createdAt).getTime() : 0);
        if (timeA && timeB && timeA !== timeB) {
          return timeB - timeA;
        }
        // If timestamps match or are undefined, respect the input array position (index 0 is latest input)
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
  }, [filteredBooks, currentPage]);

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-10 text-center lg:text-left space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Katalog Buku Terbitan Faqih Publishing
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Jelajahi koleksi buku karya penulis indie dan akademisi berkualitas. Dapatkan edisi cetak fisik ber-ISBN resmi melalui toko online kami.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl mb-10 space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Search Input */}
            <div className="md:col-span-5 relative">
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
            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
              >
                <option value="newest">Terbaru</option>
                <option value="rating">Rating Tertinggi</option>
                <option value="price-asc">Harga: Rendah ke Tinggi</option>
                <option value="price-desc">Harga: Tinggi ke Rendah</option>
              </select>
            </div>

          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
            <span>Menampilkan <strong>{filteredBooks.length}</strong> judul buku terbitan</span>
            {(searchTerm || selectedCategory !== 'Semua' || selectedAuthor !== 'Semua') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('Semua');
                  setSelectedAuthor('Semua');
                  setSortBy('newest');
                }}
                className="text-amber-400 hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>

        </div>

        {/* Book Grid */}
        {paginatedBooks.length === 0 ? (
          <div className="text-center py-20 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-white">Katalog Buku Masih Kosong</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
              Belum ada buku terbitan di katalog. Anda dapat menerbitkan naskah baru atau menambahkan buku terbit langsung melalui Panel Admin Redaksi.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {paginatedBooks.map((book) => (
              <div
                key={book.id}
                className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-amber-500/40 transition-all hover:shadow-xl hover:shadow-amber-500/5 flex flex-col justify-between group"
              >
                <div>
                  {/* Book Image */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-slate-950 cursor-pointer"
                       onClick={() => onSelectBook(book)}>
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1">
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

                  {/* Book Content Info */}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-mono">{book.categories[0]}</span>
                      <div className="flex items-center gap-1 text-amber-400">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span className="font-bold">{book.rating}</span>
                      </div>
                    </div>

                    <h3 
                      onClick={() => onSelectBook(book)}
                      className="font-serif text-lg font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1 cursor-pointer"
                    >
                      {book.title}
                    </h3>

                    <p className="text-xs text-slate-400 font-medium">
                      Oleh {book.authorName}
                    </p>

                    <p className="text-xs text-slate-400 line-clamp-2 pt-1 leading-relaxed">
                      {book.synopsis}
                    </p>
                  </div>
                </div>

                {/* Footer Pricing & Buy Buttons */}
                <div className="p-5 pt-0 border-t border-slate-800/80 mt-2 space-y-3">
                  <div className="flex items-baseline justify-between">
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
                    <span className="text-[11px] text-slate-500 font-mono">ISBN: {book.isbn}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {onAddToCart ? (
                      <button
                        onClick={() => onAddToCart(book)}
                        className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>+ Keranjang</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onSelectBook(book)}
                        className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3 h-3 text-amber-400" />
                        <span>Detail Buku</span>
                      </button>
                    )}

                    {book.shopeeUrl && book.shopeeUrl.trim() !== '' ? (
                      <a
                        href={book.shopeeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Shopee</span>
                      </a>
                    ) : (
                      <button
                        onClick={() => onSelectBook(book)}
                        className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3 h-3 text-amber-400" />
                        <span>Detail Buku</span>
                      </button>
                    )}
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
