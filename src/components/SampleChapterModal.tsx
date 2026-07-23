import React from 'react';
import { Book } from '../types';
import { X, BookOpen, Star, ShoppingBag } from 'lucide-react';

interface SampleChapterModalProps {
  book: Book | null;
  onClose: () => void;
}

export const SampleChapterModal: React.FC<SampleChapterModalProps> = ({ book, onClose }) => {
  if (!book) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl space-y-6 my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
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
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800/80 max-h-96 overflow-y-auto prose prose-invert max-w-none text-xs leading-relaxed font-serif text-slate-200">
          <h4 className="text-amber-300 font-bold text-sm mb-3">BAB I: AWAL PERJALANAN</h4>
          <p>{book.sampleChapterText}</p>
          <p className="pt-2 italic text-slate-400">
            "Ketika langkah pertama telah kau jejakkan di atas jalan sunyi ini, jangan pernah berpaling. Sebab setiap bab dari kehidupanmu adalah lembaran abadi yang layak dibaca dunia..."
          </p>
        </div>

        {/* Modal Footer Buy CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div>
            <span className="text-[11px] text-slate-400 block">Suka dengan sampel ini?</span>
            <span className="font-serif font-extrabold text-amber-400 text-lg">
              Rp {(book.discountPrice || book.price).toLocaleString('id-ID')}
            </span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <a
              href={book.shopeeUrl || 'https://shopee.co.id'}
              target="_blank"
              rel="noreferrer"
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Beli Buku Fisik Lengkap</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};
