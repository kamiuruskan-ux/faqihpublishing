import React, { useState } from 'react';
import { Book, ViewMode } from '../types';
import { 
  Star, 
  ShoppingBag, 
  Eye, 
  CheckCircle, 
  BookOpen, 
  User, 
  Share2, 
  ArrowLeft,
  ExternalLink,
  MessageCircle,
  FileText
} from 'lucide-react';

interface BookDetailPageProps {
  book: Book;
  allBooks: Book[];
  onSelectBook: (book: Book) => void;
  onNavigate: (view: ViewMode) => void;
  onOpenSampleModal: (book: Book) => void;
  onAddToCart?: (book: Book) => void;
  onBuyNow?: (book: Book) => void;
}

export const BookDetailPage: React.FC<BookDetailPageProps> = ({
  book,
  allBooks,
  onSelectBook,
  onNavigate,
  onOpenSampleModal,
  onAddToCart,
  onBuyNow
}) => {
  const [activeTab, setActiveTab] = useState<'synopsis' | 'contents' | 'author' | 'reviews'>('synopsis');
  const [activeImage, setActiveImage] = useState<string>(book.coverImage);

  const relatedBooks = allBooks.filter(b => b.id !== book.id && b.categories.some(c => book.categories.includes(c))).slice(0, 3);

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Button */}
        <button
          onClick={() => onNavigate('catalog')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Buku</span>
        </button>

        {/* Main Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          
          {/* Gallery Left */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
              <img
                src={activeImage}
                alt={book.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500 text-slate-950 shadow">
                  ISBN Resmi Perpusnas
                </span>
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {book.galleryImages && book.galleryImages.length > 0 && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveImage(book.coverImage)}
                  className={`w-20 h-24 rounded-lg overflow-hidden border-2 transition-all ${
                    activeImage === book.coverImage ? 'border-amber-500 scale-105' : 'border-slate-800 opacity-60'
                  }`}
                >
                  <img src={book.coverImage} alt="Cover" className="w-full h-full object-cover" />
                </button>
                {book.galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-24 rounded-lg overflow-hidden border-2 transition-all ${
                      activeImage === img ? 'border-amber-500 scale-105' : 'border-slate-800 opacity-60'
                    }`}
                  >
                    <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Right */}
          <div className="lg:col-span-7 space-y-6">
            
            <div>
              <div className="flex items-center gap-2 mb-2">
                {book.categories.map((cat, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {cat}
                  </span>
                ))}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2 leading-tight">
                {book.title}
              </h1>

              {book.subtitle && (
                <p className="text-sm text-slate-400 italic mb-3">
                  "{book.subtitle}"
                </p>
              )}

              <p className="text-sm text-slate-300 font-medium flex items-center gap-2">
                <span>Penulis:</span>
                <span className="font-bold text-amber-400">{book.authorName}</span>
              </p>
            </div>

            {/* Rating & Sold Bar */}
            <div className="flex items-center gap-6 py-3 border-y border-slate-800/80 text-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{book.rating}</span>
                <span className="text-slate-500 font-normal">({book.reviewCount} ulasan)</span>
              </div>
              <div className="text-slate-400">
                Terjual: <strong className="text-white font-mono">{book.soldCount} kopi</strong>
              </div>
              <div className="text-slate-400">
                Stok: <strong className="text-emerald-400 font-mono">{book.stockCount} tersedia</strong>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block mb-1">Harga Resmi Penerbit (HET)</span>
                <div className="font-serif text-3xl font-extrabold text-amber-400">
                  Rp {(book.discountPrice || book.price).toLocaleString('id-ID')}
                </div>
                {book.discountPrice && (
                  <span className="text-xs text-slate-500 line-through">
                    Rp {book.price.toLocaleString('id-ID')}
                  </span>
                )}
              </div>

              <button
                onClick={() => onOpenSampleModal(book)}
                className="px-4 py-2.5 rounded-xl bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30 font-semibold text-xs transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>Baca Sampel Bab</span>
              </button>
            </div>

            {/* Direct Marketplace Purchase Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => onAddToCart && onAddToCart(book)}
                className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs border border-amber-500/30 flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/5 active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-amber-400" />
                <span>+ Tambah Ke Keranjang</span>
              </button>

              <button
                onClick={() => onBuyNow ? onBuyNow(book) : (onAddToCart && onAddToCart(book))}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Beli Sekarang / Checkout Web</span>
              </button>
            </div>

            {/* Official External Sales Channels Grid */}
            <div className="space-y-3 pt-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Channel Store External & Toko Resmi:
                </p>
                <span className="text-[10px] text-slate-400 font-mono">
                  *Link kosong otomatis dinonaktifkan
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Channel 1: WhatsApp Direct */}
                {book.whatsappBuyUrl && book.whatsappBuyUrl.trim() !== '' ? (
                  <a
                    href={book.whatsappBuyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20"
                  >
                    <MessageCircle className="w-4 h-4 fill-slate-950" />
                    <span>Pesan Direct via WhatsApp</span>
                  </a>
                ) : (
                  <a
                    href={`https://wa.me/6281234567890?text=Halo%20Redaksi%20CV%20Faqih,%20saya%20ingin%20pesan%20buku%20${encodeURIComponent(book.title)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20"
                  >
                    <MessageCircle className="w-4 h-4 fill-slate-950" />
                    <span>Pesan Direct WhatsApp Redaksi</span>
                  </a>
                )}

                {/* Channel 2: Shopee Official */}
                {book.shopeeUrl && book.shopeeUrl.trim() !== '' ? (
                  <a
                    href={book.shopeeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-500/20"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Shopee Official Store</span>
                  </a>
                ) : (
                  <button
                    disabled
                    title="Tautan Shopee belum dimasukkan saat pengunggah buku"
                    className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed opacity-50"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Shopee Store (Belum Ditautkan)</span>
                  </button>
                )}

                {/* Channel 3: Google Play Books */}
                {book.googlePlayBooksUrl && book.googlePlayBooksUrl.trim() !== '' ? (
                  <a
                    href={book.googlePlayBooksUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md shadow-sky-500/20"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>E-Book Google Play Books</span>
                  </a>
                ) : (
                  <button
                    disabled
                    title="Tautan Google Play Books belum dimasukkan saat pengunggahan buku"
                    className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed opacity-50"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Google Play Books (Belum Ditautkan)</span>
                  </button>
                )}

                {/* Channel 4: Tokopedia / Official Website */}
                {book.tokopediaUrl && book.tokopediaUrl.trim() !== '' ? (
                  <a
                    href={book.tokopediaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Tokopedia Official Store</span>
                  </a>
                ) : (
                  <button
                    onClick={() => onAddToCart && onAddToCart(book)}
                    className="p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-2"
                  >
                    <FileText className="w-4 h-4 text-amber-400" />
                    <span>Order Direct Website</span>
                  </button>
                )}
              </div>
            </div>

            {/* Unique Share Link Box */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-amber-400" /> Tautan Khusus Buku (Siap Bagikan)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Buka langsung buku ini</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Bagikan link langsung buku <strong className="text-white">"{book.title}"</strong> ke pembaca, penulis, atau media sosial.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}${window.location.pathname}?book=${book.id}`}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none select-all"
                />
                <button
                  onClick={() => {
                    const shareUrl = `${window.location.origin}${window.location.pathname}?book=${book.id}`;
                    navigator.clipboard.writeText(shareUrl);
                    alert(`✅ Link Tautan Buku Berhasil Disalin!\n\n${shareUrl}\n\nSiap dibagikan ke WhatsApp, Media Sosial, atau Orang Lain.`);
                  }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Salin Link Buku</span>
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Yuk baca dan dapatkan buku "${book.title}" karya ${book.authorName} di Faqih Publishing:\n${window.location.origin}${window.location.pathname}?book=${book.id}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shrink-0 transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-slate-950" />
                  <span>Share WA</span>
                </a>
              </div>
            </div>

            {/* Specifications Specs Grid */}
            <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-500 block">ISBN</span>
                <span className="font-mono font-bold text-white">{book.isbn}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Halaman</span>
                <span className="font-mono font-bold text-white">{book.pageCount} Hal</span>
              </div>
              <div>
                <span className="text-slate-500 block">Ukuran Buku</span>
                <span className="font-bold text-white">{book.bookSize}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Tahun Terbit</span>
                <span className="font-bold text-white">{book.publishYear}</span>
              </div>
            </div>

          </div>

        </div>

        {/* Tabbed Content (Synopsis, Contents, Author, Reviews) */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden mb-16">
          <div className="flex border-b border-slate-800 overflow-x-auto">
            <button
              onClick={() => setActiveTab('synopsis')}
              className={`px-6 py-4 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'synopsis'
                  ? 'border-amber-500 text-amber-400 bg-slate-800/50'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Sinopsis Lengkap
            </button>
            <button
              onClick={() => setActiveTab('contents')}
              className={`px-6 py-4 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'contents'
                  ? 'border-amber-500 text-amber-400 bg-slate-800/50'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Daftar Isi Buku
            </button>
            <button
              onClick={() => setActiveTab('author')}
              className={`px-6 py-4 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'author'
                  ? 'border-amber-500 text-amber-400 bg-slate-800/50'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Profil Penulis
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-6 py-4 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'border-amber-500 text-amber-400 bg-slate-800/50'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Ulasan Pembaca ({book.reviewCount})
            </button>
          </div>

          <div className="p-8">
            {activeTab === 'synopsis' && (
              <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4">
                <p>{book.synopsis}</p>
                {book.paperType && (
                  <p className="text-xs text-slate-400 font-mono pt-2">
                    Spesifikasi Fisik: {book.paperType}, {book.coverType}.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'contents' && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white mb-2">Struktur Bab & Isi:</h4>
                {book.tableOfContents && book.tableOfContents.length > 0 ? (
                  <ul className="space-y-2 text-xs text-slate-300 font-mono">
                    {book.tableOfContents.map((item, idx) => (
                      <li key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between">
                        <span>{item}</span>
                        <span className="text-slate-500">Hal {15 + (idx * 24)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">Daftar isi buku tersedia di pratinjau sampel bab.</p>
                )}
              </div>
            )}

            {activeTab === 'author' && (
              <div className="flex items-start gap-5 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-amber-500/50">
                  <img src={book.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"} alt={book.authorName} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-white">{book.authorName}</h4>
                  <p className="text-xs text-sky-400 mb-2">Penulis Terdaftar Faqih Publishing</p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Penulis berpengalaman yang berkomitmen menghadirkan karya berbobot bagi pembaca Indonesia. Telah menerbitkan karya resmi ber-ISBN melalui Faqih Publishing.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                  <div className="flex items-center gap-1 text-amber-400 font-bold mb-1">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span>5.0 / 5.0 Rating Pembaca</span>
                  </div>
                  <p className="text-slate-400">"Kertas bookpaper sangat nyaman di mata, tidak bikin lelah membaca. Cover halus doff spot UV." — Review Terverifikasi Pembaca Shopee</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Books */}
        {relatedBooks.length > 0 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-white mb-6">
              Buku Terkait dalam Kategori Sama
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedBooks.map(rb => (
                <div
                  key={rb.id}
                  onClick={() => onSelectBook(rb)}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 cursor-pointer transition-all group flex items-center gap-4"
                >
                  <img src={rb.coverImage} alt={rb.title} className="w-16 h-20 object-cover rounded-lg shrink-0" />
                  <div>
                    <h4 className="font-serif text-sm font-bold text-white group-hover:text-amber-400 line-clamp-1">{rb.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">Oleh {rb.authorName}</p>
                    <p className="text-xs font-bold text-amber-400 mt-1">Rp {(rb.discountPrice || rb.price).toLocaleString('id-ID')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
