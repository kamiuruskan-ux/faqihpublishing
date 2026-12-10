import React from 'react';
import { CartItem, ViewMode } from '../types';
import { 
  ShoppingBag, 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  BookOpen, 
  ShieldCheck, 
  Truck 
} from 'lucide-react';

export type { CartItem };

export interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems?: CartItem[];
  items?: CartItem[];
  onUpdateQuantity: (bookId: string, quantity: number) => void;
  onRemoveItem: (bookId: string) => void;
  onProceedToCheckout?: () => void;
  onCheckout?: () => void;
  onNavigate?: (view: ViewMode) => void;
}

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  cartItems: rawCartItems,
  items: rawItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onCheckout,
  onNavigate
}) => {
  const list = rawCartItems || rawItems || [];
  const handleCheckout = onCheckout || onProceedToCheckout || (() => {});

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = list.reduce((acc, item) => {
    const price = item.book.discountPrice || item.book.price;
    return acc + price * item.quantity;
  }, 0);

  const totalItemsCount = list.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-end p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border-l sm:border border-slate-800 w-full sm:max-w-md h-full sm:h-[92vh] sm:rounded-3xl flex flex-col shadow-2xl relative animate-slideInRight"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950 flex items-center justify-between sm:rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
                <span>Keranjang Belanja</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold font-mono">
                  {totalItemsCount}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Pemesanan Buku Resmi Faqih Publishing</p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Tutup keranjang belanja"
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Body */}
        <div className="p-5 overflow-y-auto flex-grow space-y-4">
          {list.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center mx-auto text-slate-500 border border-slate-700">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-white text-lg">Keranjang Anda Masih Kosong</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Jelajahi karya terbitan resmi CV Faqih Karya Publishing dan tambahkan buku pilihan Anda ke keranjang.
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  if (onNavigate) onNavigate('catalog');
                }}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20"
              >
                <BookOpen className="w-4 h-4" />
                <span>Lihat Katalog Buku Terbit</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {list.map((item) => {
                const itemPrice = item.book.discountPrice || item.book.price;
                return (
                  <div 
                    key={item.book.id}
                    className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex gap-3 items-center"
                  >
                    <img 
                      src={item.book.coverImage} 
                      alt={item.book.title} 
                      className="w-14 h-18 object-cover rounded-lg shrink-0 border border-slate-800"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-serif font-bold text-xs text-white truncate">
                        {item.book.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate">
                        Oleh {item.book.authorName}
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold font-mono text-amber-400">
                          Rp {(itemPrice * item.quantity).toLocaleString('id-ID')}
                        </span>

                        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
                          <button
                            onClick={() => onUpdateQuantity(item.book.id, -1)}
                            className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-mono font-bold text-white px-1">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.book.id, 1)}
                            className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.book.id)}
                      className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Hapus dari keranjang"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {list.length > 0 && (
          <div className="p-5 border-t border-slate-800 bg-slate-950 space-y-4 sm:rounded-b-3xl">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal ({totalItemsCount} buku):</span>
                <span className="font-mono text-white font-semibold">
                  Rp {subtotal.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estimasi Pengiriman:</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <Truck className="w-3 h-3" />
                  Kalkulasi di Checkout
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-800 text-white">
                <span>Total Estimasi:</span>
                <span className="font-mono text-amber-400 text-base">
                  Rp {subtotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                handleCheckout();
              }}
              className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 transform active:scale-95"
            >
              <span>Lanjut ke Checkout Pesanan</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Jaminan Bukti Kirim & ISBN Terbitan Resmi Redaksi</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
