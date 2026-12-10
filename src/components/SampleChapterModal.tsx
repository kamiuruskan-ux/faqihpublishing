import React from 'react';
import { Book, SiteCMSConfig } from '../types';
import { X, BookOpen, ShoppingBag, Download, MessageCircle } from 'lucide-react';

interface SampleChapterModalProps {
  book: Book | null;
  onClose: () => void;
  onAddToCart?: (book: Book) => void;
  siteCMS?: SiteCMSConfig;
}

export const SampleChapterModal: React.FC<SampleChapterModalProps> = ({ book, onClose, onAddToCart, siteCMS }) => {
  React.useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const cleanWaNumber = (siteCMS?.whatsappNumber || siteCMS?.phone || '6281234567890').replace(/\D/g, '') || '6281234567890';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau sampel buku ${book.title}`}
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl space-y-6 my-8 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Tutup pratinjau sampel"
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
          <img src={book.coverImage} alt={book.title} className="w-16 h-20 object-cover rounded-lg border border-slate-700" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
              Pratinjau Sampel Bab Pertama
            </span>
            <h3 className="font-serif text-xl font-bold text-white mt-1">{book.title}</h3>
            <p className="text-xs text-slate-400">Oleh {book.authorName} • ISBN: {book.isbn}</p>
          </div>
        </div>

        {/* Sample Chapter Body */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800/80 max-h-96 overflow-y-auto prose prose-invert max-w-none text-xs leading-relaxed font-serif text-slate-200 space-y-3">
          <h4 className="text-amber-300 font-bold text-sm mb-2">BAB I: AWAL PERJALANAN & PRATINJAU DRAF</h4>
          <p>{book.sampleChapterText || "Sampel teks bab pertama buku ini..."}</p>
          
          {book.samplePdfUrl && (
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-amber-400 font-sans font-bold flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> File PDF Pratinjau Tersedia
              </span>
              <a
                href={book.samplePdfUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold font-sans flex items-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh / Buka PDF Sampel</span>
              </a>
            </div>
          )}
        </div>

        {/* Modal Footer Buy CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div>
            <span className="text-[11px] text-slate-400 block">Suka dengan sampel ini?</span>
            <span className="font-serif font-extrabold text-amber-400 text-lg">
              Rp {(book.discountPrice || book.price).toLocaleString('id-ID')}
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {onAddToCart && (
              <button
                onClick={() => {
                  onAddToCart(book);
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs border border-amber-500/30 flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>+ Keranjang</span>
              </button>
            )}

            {book.shopeeUrl && book.shopeeUrl.trim() !== '' ? (
              <a
                href={book.shopeeUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Beli di Shopee</span>
              </a>
            ) : (
              <a
                href={book.whatsappBuyUrl || `https://wa.me/${cleanWaNumber}?text=Halo%20Redaksi,%20saya%20ingin%20pesan%20buku%20${encodeURIComponent(book.title)}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <MessageCircle className="w-4 h-4 fill-slate-950" />
                <span>Pesan Direct WA Redaksi</span>
              </a>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

