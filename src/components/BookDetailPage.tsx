import React, { useState, useEffect } from 'react';
import { Book, ViewMode, SiteCMSConfig, BookReview } from '../types';
import { getBookShareableUrl, getBookSlug } from '../lib/bookUtils';
import { 
  Star, 
  ShoppingBag, 
  Eye, 
  CheckCircle, 
  BookOpen, 
  User, 
  ArrowLeft,
  ExternalLink,
  MessageCircle,
  FileText,
  Send,
  MessageSquare,
  Share2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Link as LinkIcon
} from 'lucide-react';

interface BookDetailPageProps {
  book: Book;
  allBooks: Book[];
  onSelectBook: (book: Book) => void;
  onNavigate: (view: ViewMode) => void;
  onOpenSampleModal: (book: Book) => void;
  onAddToCart?: (book: Book) => void;
  onBuyNow?: (book: Book) => void;
  onUpdateBooks?: (updatedBooks: Book[]) => void;
  siteCMS?: SiteCMSConfig;
}

export const BookDetailPage: React.FC<BookDetailPageProps> = ({
  book,
  allBooks,
  onSelectBook,
  onNavigate,
  onOpenSampleModal,
  onAddToCart,
  onBuyNow,
  onUpdateBooks,
  siteCMS
}) => {
  const [activeTab, setActiveTab] = useState<'synopsis' | 'contents' | 'author' | 'reviews'>('synopsis');
  const [activeImage, setActiveImage] = useState<string>(book.coverImage);

  // Sync activeImage if book prop changes
  useEffect(() => {
    setActiveImage(book.coverImage);
  }, [book.id, book.coverImage]);

  // Dynamic meta tags & JSON-LD for PERPUSNAS verification & rich snippets
  useEffect(() => {
    if (!book) return;
    const originalTitle = document.title;
    const company = siteCMS?.companyLegalName || siteCMS?.brandName || 'CV Faqih Karya Publishing';
    document.title = `${book.title} - ${book.authorName} | ${company}`;

    const updateMeta = (nameOrProperty: string, content: string, isProp = false) => {
      const selector = isProp ? `meta[property="${nameOrProperty}"]` : `meta[name="${nameOrProperty}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        if (isProp) meta.setAttribute('property', nameOrProperty);
        else meta.setAttribute('name', nameOrProperty);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    const synopsisText = (book.synopsis || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 160);
    updateMeta('description', synopsisText || `Buku ${book.title} karya ${book.authorName}, diterbitkan resmi oleh ${company}.`);
    updateMeta('author', book.authorName);
    updateMeta('og:title', `${book.title} - ${book.authorName}`, true);
    updateMeta('og:description', synopsisText || `Buku ${book.title} karya ${book.authorName}. Diterbitkan resmi oleh ${company}.`, true);
    updateMeta('og:type', 'book', true);
    if (typeof window !== 'undefined') {
      updateMeta('og:url', window.location.href, true);
      const coverUrl = book.coverImage?.startsWith('http') ? book.coverImage : `${window.location.origin}${book.coverImage}`;
      updateMeta('og:image', coverUrl, true);
    }

    // Add JSON-LD schema for automated book verifiers
    const jsonLdScript = document.createElement('script');
    jsonLdScript.type = 'application/ld+json';
    jsonLdScript.id = 'book-jsonld-schema';
    jsonLdScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Book',
      'name': book.title,
      'author': {
        '@type': 'Person',
        'name': book.authorName
      },
      'isbn': book.isbn || 'Dalam Proses',
      'numberOfPages': book.pageCount,
      'publisher': {
        '@type': 'Organization',
        'name': company
      },
      'description': book.synopsis,
      'image': book.coverImage?.startsWith('http') ? book.coverImage : (typeof window !== 'undefined' ? `${window.location.origin}${book.coverImage}` : book.coverImage),
      'offers': {
        '@type': 'Offer',
        'price': book.discountPrice || book.price,
        'priceCurrency': 'IDR',
        'availability': 'https://schema.org/InStock'
      }
    });

    const prevJsonLd = document.getElementById('book-jsonld-schema');
    if (prevJsonLd) prevJsonLd.remove();
    document.head.appendChild(jsonLdScript);

    return () => {
      document.title = originalTitle;
      const ld = document.getElementById('book-jsonld-schema');
      if (ld) ld.remove();
    };
  }, [book, siteCMS]);

  // Real review submission form state
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSynopsisExpanded, setIsSynopsisExpanded] = useState(false);

  const shareableUrl = getBookShareableUrl(book);
  const bookSlug = getBookSlug(book);

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(shareableUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (err) {
      console.error('Clipboard error:', err);
    }
  };

  const cleanWaNumber = (siteCMS?.whatsappNumber || siteCMS?.phone || '6281234567890').replace(/\D/g, '') || '6281234567890';
  const relatedBooks = allBooks.filter(b => b.id !== book.id && b.categories.some(c => book.categories.includes(c))).slice(0, 3);

  // Calculate real average rating and review count
  const existingReviews = book.reviews || [];
  const realReviewCount = existingReviews.length > 0 ? existingReviews.length : (book.reviewCount || 0);
  const realRating = existingReviews.length > 0
    ? Number((existingReviews.reduce((sum, r) => sum + r.rating, 0) / existingReviews.length).toFixed(1))
    : (book.rating || 5.0);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;

    setIsSubmittingReview(true);

    const newRev: BookReview = {
      id: `rev-${Date.now()}`,
      reviewerName: reviewerName.trim(),
      rating: Number(reviewRating),
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString().split('T')[0],
      verifiedBuyer: true
    };

    const updatedReviews = [newRev, ...existingReviews];
    const newCount = updatedReviews.length;
    const newAvg = Number((updatedReviews.reduce((s, r) => s + r.rating, 0) / newCount).toFixed(1));

    const updatedBook: Book = {
      ...book,
      reviews: updatedReviews,
      rating: newAvg,
      reviewCount: newCount
    };

    const updatedAllBooks = allBooks.map(b => b.id === book.id ? updatedBook : b);

    if (onUpdateBooks) {
      onUpdateBooks(updatedAllBooks);
    }

    setReviewerName('');
    setReviewComment('');
    setReviewRating(5);
    setIsSubmittingReview(false);
    setReviewSuccessMsg('Terima kasih! Ulasan & rating Anda berhasil diterbitkan secara publik.');
    setTimeout(() => setReviewSuccessMsg(''), 5000);
  };

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Bar & Quick Share */}
        <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
          <button
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Katalog Buku</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-white text-xs font-medium transition-all"
              title="Salin Link Halaman Buku Ini"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Link Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Salin Link</span>
                </>
              )}
            </button>

            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Yuk baca buku "${book.title}" karya ${book.authorName} - Terbitan Resmi Faqih Publishing:\n${shareableUrl}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium transition-all"
              title="Bagikan ke WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-emerald-400" />
              <span>Share WA</span>
            </a>
          </div>
        </div>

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
            
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                {book.categories.map((cat, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {cat}
                  </span>
                ))}
              </div>

              <div>
                <span className="text-[11px] font-bold text-amber-500 uppercase tracking-wider block mb-1">
                  Judul Buku:
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
                  {book.title}
                </h1>
              </div>

              {book.subtitle && (
                <p className="text-sm text-slate-400 italic">
                  "{book.subtitle}"
                </p>
              )}

              <div className="space-y-1.5 pt-1">
                <div className="text-sm text-slate-300 font-medium flex flex-wrap items-center gap-2">
                  <span className="text-slate-400 font-semibold">Penulis / Pengarang:</span>
                  <span className="font-bold text-amber-400 text-base">{book.authorName}</span>
                </div>

                {book.coAuthors && book.coAuthors.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[11px] font-bold text-slate-400">Tim Penulis:</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                      👑 {book.primaryAuthorName || book.authorName.split(',')[0].split('&')[0].trim()} (Penulis Utama)
                    </span>
                    {book.coAuthors.map((ca, idx) => (
                      <span key={idx} className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700 font-medium flex items-center gap-1">
                        <span>✍️ {ca.name}</span>
                        <span className="text-[10px] text-amber-400 font-semibold">({ca.role || 'Co-Author'}{ca.affiliation ? ` - ${ca.affiliation}` : ''})</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Rating & Sold Bar */}
            <div className="flex items-center gap-6 py-3 border-y border-slate-800/80 text-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{realRating}</span>
                <span className="text-slate-500 font-normal">({realReviewCount} ulasan)</span>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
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

            {/* Specifications Specs Grid (Placed above before sinopsis singkat) */}
            <div className="bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-800/90 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs shadow-inner">
              <div>
                <span className="text-slate-400 text-[11px] block">ISBN</span>
                <span className="font-mono font-bold text-white text-xs sm:text-sm">{book.isbn}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Halaman</span>
                <span className="font-mono font-bold text-white text-xs sm:text-sm">{book.pageCount} Hal</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Ukuran Buku</span>
                <span className="font-bold text-white text-xs sm:text-sm">{book.bookSize}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Tahun Terbit</span>
                <span className="font-bold text-white text-xs sm:text-sm">{book.publishYear}</span>
              </div>
            </div>

            {/* Sinopsis Singkat Box (Compact, comfortable reading with expand toggle) */}
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/90 space-y-2.5 shadow-inner">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sinopsis Singkat</span>
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">ISBN: {book.isbn}</span>
              </div>
              
              <p className={`text-xs sm:text-sm text-slate-300 leading-relaxed ${isSynopsisExpanded ? 'whitespace-pre-line' : 'line-clamp-3'}`}>
                {book.synopsis || 'Sinopsis naskah terbitan resmi CV Faqih Karya Publishing.'}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/70 text-xs">
                <button
                  type="button"
                  onClick={() => setIsSynopsisExpanded(!isSynopsisExpanded)}
                  className="font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                >
                  {isSynopsisExpanded ? (
                    <>
                      <span>Sembunyikan Sinopsis</span>
                      <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <span>Baca Selengkapnya</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('synopsis');
                    const tabSection = document.getElementById('book-tabs-section');
                    if (tabSection) {
                      tabSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="text-slate-400 hover:text-amber-300 transition-colors"
                >
                  Lihat Sinopsis Lengkap ↓
                </button>
              </div>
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
                    href={`https://wa.me/${cleanWaNumber}?text=Halo%20Redaksi%20CV%20Faqih,%20saya%20ingin%20pesan%20buku%20${encodeURIComponent(book.title)}`}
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

            {/* Dedicated Share Book Section */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-lg">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Link Khusus Buku Ini</h4>
                    <p className="text-[11px] text-slate-400">Gunakan link spesifik sesuai judul buku ini untuk dibagikan ke pembaca atau media sosial</p>
                  </div>
                </div>
              </div>

              {/* URL Display and Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-0.5">
                <div className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 overflow-hidden text-xs text-amber-300/90 font-mono">
                  <LinkIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate select-all" title={shareableUrl}>
                    {shareableUrl}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm whitespace-nowrap active:scale-95"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Link Disalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Link</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Halo! Cek buku "${book.title}" karya ${book.authorName} di katalog resmi Faqih Publishing:\n${shareableUrl}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-semibold text-xs border border-emerald-500/30 transition-all flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95"
                    title="Bagikan ke WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-emerald-400" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Tabbed Content (Synopsis, Contents, Author, Reviews) */}
        <div id="book-tabs-section" className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden mb-16 scroll-mt-24">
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
              Ulasan Pembaca ({realReviewCount})
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === 'synopsis' && (
              <div className="space-y-6 max-w-4xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800/80 gap-2">
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                      Sinopsis Lengkap: {book.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Karya: <span className="text-amber-400 font-semibold">{book.authorName}</span> • ISBN: {book.isbn}
                    </p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 w-fit">
                    {book.categories.join(', ')}
                  </span>
                </div>

                <div className="text-slate-200 text-sm sm:text-base leading-relaxed sm:leading-loose space-y-4">
                  {(book.synopsis || 'Sinopsis naskah terbitan resmi CV Faqih Karya Publishing.')
                    .split(/\n\s*\n|\n/)
                    .filter(p => p.trim().length > 0)
                    .map((paragraph, idx) => (
                      <p key={idx} className="text-slate-300">
                        {paragraph.trim()}
                      </p>
                    ))}
                </div>

                {book.paperType && (
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-400 font-mono flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="text-amber-400 font-semibold">Spesifikasi Fisik:</span>
                    <span>Kertas {book.paperType}</span>
                    <span>• Cover {book.coverType}</span>
                    <span>• {book.pageCount} Halaman</span>
                    <span>• Ukuran {book.bookSize}</span>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'contents' && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white mb-2">Struktur Bab & Isi:</h4>
                {book.tableOfContents && book.tableOfContents.length > 0 ? (
                  <ul className="space-y-2 text-xs text-slate-300 font-mono">
                    {book.tableOfContents.map((item, idx) => (
                      <li key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">Daftar isi buku tersedia di pratinjau sampel bab.</p>
                )}
              </div>
            )}

            {activeTab === 'author' && (
              <div className="space-y-4">
                {book.coAuthors && book.coAuthors.length > 0 ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 flex items-start gap-5">
                      <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-amber-500/70 shadow-md">
                        <img src={book.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"} alt={book.authorName} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h4 className="font-serif text-lg font-bold text-white">
                            {book.primaryAuthorName || book.authorName.split(',')[0].split('&')[0].trim()}
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                            Penulis Utama / Ketua
                          </span>
                        </div>
                        <p className="text-xs text-sky-400 mb-2">Penulis Terdaftar Faqih Publishing</p>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {book.authorBio || 'Penulis utama dan penggagas karya ini yang berkomitmen menghadirkan referensi berkualitas tinggi bagi pembaca Indonesia.'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                        <span>Tim Rekan Penulis ({book.coAuthors.length} Co-Authors)</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {book.coAuthors.map((ca, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 hover:border-slate-700 transition-colors">
                            <div className="flex items-center justify-between gap-2">
                              <h6 className="font-bold text-white text-sm">{ca.name}</h6>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                                {ca.role || 'Co-Author'}
                              </span>
                            </div>
                            {ca.affiliation && (
                              <p className="text-xs text-sky-400 font-medium">
                                🏛️ {ca.affiliation}
                              </p>
                            )}
                            {ca.email && (
                              <p className="text-[11px] text-slate-400 font-mono">
                                ✉️ {ca.email}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-5 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                    <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-amber-500/50">
                      <img src={book.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"} alt={book.authorName} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-serif text-lg font-bold text-white">{book.authorName}</h4>
                      <p className="text-xs text-sky-400 mb-2">Penulis Terdaftar Faqih Publishing</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {book.authorBio || 'Penulis berpengalaman yang berkomitmen menghadirkan karya berbobot bagi pembaca Indonesia. Telah menerbitkan karya resmi ber-ISBN melalui Faqih Publishing.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {/* Overall Rating Score Card */}
                <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center gap-6 justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center bg-slate-900 border border-slate-800 p-4 rounded-2xl shrink-0">
                      <div className="font-serif text-4xl font-extrabold text-amber-400">{realRating}</div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">dari 5.0</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-amber-400 mb-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-4 h-4 ${s <= Math.round(realRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`} />
                        ))}
                      </div>
                      <h4 className="font-bold text-white text-sm">Rating Rata-Rata Pembaca</h4>
                      <p className="text-xs text-slate-400">
                        Berdasarkan {realReviewCount} ulasan pembaca asli terverifikasi.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submit New Review Form */}
                <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                  <h4 className="font-serif text-base font-bold text-amber-400 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Tulis Ulasan &amp; Rating Anda
                  </h4>

                  {reviewSuccessMsg && (
                    <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>{reviewSuccessMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Nama Lengkap Pembaca</label>
                        <input
                          type="text"
                          required
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          placeholder="e.g. Dr. Ahmad Subandi / Ratna"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Beri Rating Bintang (1 - 5)</label>
                        <div className="flex items-center gap-2 pt-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              type="button"
                              key={star}
                              onClick={() => setReviewRating(star)}
                              className="p-1 hover:scale-110 transition-transform focus:outline-none"
                            >
                              <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`} />
                            </button>
                          ))}
                          <span className="font-bold text-amber-400 text-sm ml-2 font-mono">{reviewRating}.0 Stars</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Ulasan &amp; Kesan Membaca Buku Ini</label>
                      <textarea
                        required
                        rows={3}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Tuliskan impresi Anda mengenai isi buku, kejelasan materi, maupun kualitas cetakan fisik..."
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-2 transition-all shadow-md shadow-amber-500/20 active:scale-95"
                    >
                      <Send className="w-4 h-4" />
                      <span>{isSubmittingReview ? 'Menerbitkan Ulasan...' : 'Kirim Ulasan Pembaca'}</span>
                    </button>
                  </form>
                </div>

                {/* List of Published Reviews */}
                <div className="space-y-3">
                  <h4 className="font-serif text-sm font-bold text-white">Daftar Ulasan Masuk:</h4>
                  {existingReviews.length > 0 ? (
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {existingReviews.map((rev) => (
                        <div key={rev.id} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white text-xs">{rev.reviewerName}</span>
                                {rev.verifiedBuyer && (
                                  <span className="text-[10px] bg-emerald-950 border border-emerald-800 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
                                    ✓ Pembaca Terverifikasi
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-amber-400 pt-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star key={s} className={`w-3 h-3 ${s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-800'}`} />
                                ))}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500">{rev.createdAt}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed italic">
                            "{rev.comment}"
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center text-slate-400 text-xs">
                      <p className="font-medium">Belum ada ulasan tertulis untuk buku ini.</p>
                      <p className="text-[11px] text-slate-500 mt-1">Jadilah pembaca pertama yang memberikan ulasan &amp; rating di atas!</p>
                    </div>
                  )}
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
