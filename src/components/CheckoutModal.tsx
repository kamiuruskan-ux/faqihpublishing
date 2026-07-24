import React, { useState } from 'react';
import { CartItem, BookOrder } from '../types';
import { 
  X, 
  CheckCircle2, 
  Truck, 
  CreditCard, 
  ShieldCheck, 
  QrCode, 
  Building2, 
  MessageCircle, 
  Printer, 
  ArrowLeft,
  FileText,
  Upload,
  Copy,
  Check
} from 'lucide-react';

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems?: CartItem[];
  items?: CartItem[];
  onCompleteOrder?: (order: BookOrder) => void;
  onSuccessOrder?: (order?: BookOrder) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems: rawCartItems,
  items: rawItems,
  onCompleteOrder,
  onSuccessOrder
}) => {
  const list = rawCartItems || rawItems || [];

  if (!isOpen) return null;

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // Courier State
  const [courier, setCourier] = useState<'JNE' | 'J&T' | 'POS' | 'SiCepat'>('JNE');
  const [shippingCost, setShippingCost] = useState<number>(15000);

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'BCA' | 'Mandiri' | 'QRIS' | 'VA_BCA'>('BCA');

  // Proof of Payment
  const [paymentProofUrl, setPaymentProofUrl] = useState('');

  // Order Completed State
  const [completedOrder, setCompletedOrder] = useState<BookOrder | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);

  const subtotal = list.reduce((acc, item) => {
    const price = item.book.discountPrice || item.book.price;
    return acc + price * item.quantity;
  }, 0);

  const grandTotal = subtotal + shippingCost;

  const handleCourierChange = (selectedCourier: 'JNE' | 'J&T' | 'POS' | 'SiCepat') => {
    setCourier(selectedCourier);
    switch (selectedCourier) {
      case 'JNE':
        setShippingCost(15000);
        break;
      case 'J&T':
        setShippingCost(18000);
        break;
      case 'POS':
        setShippingCost(12000);
        break;
      case 'SiCepat':
        setShippingCost(22000);
        break;
    }
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !shippingAddress || !city) {
      alert('Mohon isi nama lengkap, nomor WhatsApp, dan alamat pengiriman!');
      return;
    }

    const orderId = `ORD-FAQIH-${Date.now().toString().slice(-6)}`;
    const newOrder: BookOrder = {
      id: orderId,
      invoiceNumber: orderId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress: `${shippingAddress}, ${city}, ${province} ${postalCode}`.trim(),
      province,
      city,
      postalCode,
      items: list,
      subtotal,
      courierCost: shippingCost,
      shippingCost,
      totalAmount: grandTotal,
      grandTotal,
      courier,
      paymentMethod,
      paymentProofUrl,
      paymentStatus: 'Pending',
      orderStatus: 'menunggu_pembayaran',
      createdAt: new Date().toISOString()
    };

    setCompletedOrder(newOrder);
    if (onCompleteOrder) onCompleteOrder(newOrder);
    if (onSuccessOrder) onSuccessOrder(newOrder);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full my-auto overflow-hidden flex flex-col shadow-2xl relative animate-scaleIn">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-base">
                {completedOrder ? 'Invois & Konfirmasi Pesanan Buku' : 'Checkout Pemesanan Buku'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {completedOrder ? `No. Transaksi: ${completedOrder.id}` : 'Lengkapi data pengiriman & pilih metode pembayaran'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {!completedOrder ? (
          <form onSubmit={handleCreateOrder} className="p-6 overflow-y-auto space-y-6 max-h-[80vh] text-xs">
            
            {/* Ringkasan Item */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <span className="font-bold text-amber-400 uppercase text-[10px] tracking-wider block border-b border-slate-800 pb-1">
                Daftar Buku Yang Dipesan ({list.length} Judul)
              </span>
              <div className="space-y-2">
                {list.map((item) => (
                  <div key={item.book.id} className="flex items-center justify-between text-slate-300">
                    <span className="truncate pr-2 max-w-xs font-serif font-medium">
                      {item.book.title} (x{item.quantity})
                    </span>
                    <span className="font-mono text-amber-400 font-bold shrink-0">
                      Rp {((item.book.discountPrice || item.book.price) * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 1: Customer Data */}
            <div className="space-y-3">
              <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                1. Data Pembeli & Tujuan Pengiriman
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Nama Lengkap Penerima *</label>
                  <input
                    type="text"
                    required
                    placeholder="Siti Aminah, M.Pd."
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">No. WhatsApp / HP *</label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-300 mb-1">Email (Untuk Bukti Resi & e-Invoice)</label>
                  <input
                    type="email"
                    placeholder="pembeli@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-300 mb-1">Alamat Lengkap Pengiriman *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Jalan, No. Rumah, RT/RW, Kelurahan, Kecamatan"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Kota / Kabupaten *</label>
                  <input
                    type="text"
                    required
                    placeholder="Surakarta / Yogyakarta / Jakarta"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Provinsi & Kode Pos</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Jawa Tengah"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-2/3 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="57126"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-1/3 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Courier Selection */}
            <div className="space-y-3">
              <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                2. Pilih Ekspedisi Pengiriman
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { name: 'JNE', cost: 15000, desc: 'Reguler (2-3 Hari)' },
                  { name: 'J&T', cost: 18000, desc: 'Express Speed' },
                  { name: 'POS', cost: 12000, desc: 'POS Hemat Indonesia' },
                  { name: 'SiCepat', cost: 22000, desc: 'BEST Next Day' }
                ].map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleCourierChange(c.name as any)}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      courier === c.name 
                        ? 'bg-amber-500/10 border-amber-500 text-white' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-xs text-white block">{c.name}</span>
                      <span className="text-[10px] text-slate-400 block">{c.desc}</span>
                    </div>
                    <span className="font-mono text-amber-400 font-bold mt-2 text-xs">
                      Rp {c.cost.toLocaleString('id-ID')}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Payment Method */}
            <div className="space-y-3">
              <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                3. Pilih Metode Pembayaran Resmi
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('BCA')}
                  className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    paymentMethod === 'BCA' 
                      ? 'bg-amber-500/10 border-amber-500 text-white' 
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-sky-400" />
                    <div>
                      <span className="font-bold text-xs text-white block">Transfer Bank BCA</span>
                      <span className="text-[10px] text-slate-400">783-091-8899 a.n. CV Faqih</span>
                    </div>
                  </div>
                  {paymentMethod === 'BCA' && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Mandiri')}
                  className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    paymentMethod === 'Mandiri' 
                      ? 'bg-amber-500/10 border-amber-500 text-white' 
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-amber-400" />
                    <div>
                      <span className="font-bold text-xs text-white block">Transfer Bank Mandiri</span>
                      <span className="text-[10px] text-slate-400">137-00-1928-0012</span>
                    </div>
                  </div>
                  {paymentMethod === 'Mandiri' && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('QRIS')}
                  className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    paymentMethod === 'QRIS' 
                      ? 'bg-amber-500/10 border-amber-500 text-white' 
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <QrCode className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="font-bold text-xs text-white block">QRIS Instan (GoPay/OVO/ShopeePay)</span>
                      <span className="text-[10px] text-slate-400">Scan QR All Bank & E-Wallet</span>
                    </div>
                  </div>
                  {paymentMethod === 'QRIS' && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('VA_BCA')}
                  className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    paymentMethod === 'VA_BCA' 
                      ? 'bg-amber-500/10 border-amber-500 text-white' 
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-purple-400" />
                    <div>
                      <span className="font-bold text-xs text-white block">Virtual Account BCA</span>
                      <span className="text-[10px] text-slate-400">Otomatis Verifikasi</span>
                    </div>
                  </div>
                  {paymentMethod === 'VA_BCA' && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                </button>
              </div>
            </div>

            {/* Total Summary */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal Buku:</span>
                <span className="font-mono text-white">Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Ongkos Kirim ({courier}):</span>
                <span className="font-mono text-white">Rp {shippingCost.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-800 text-white">
                <span>Total Pembayaran:</span>
                <span className="font-mono text-amber-400 text-base">Rp {grandTotal.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/20"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Buat Invois Pesanan (Rp {grandTotal.toLocaleString('id-ID')})</span>
            </button>
          </form>
        ) : (
          /* ORDER COMPLETED / INVOICE VIEW */
          <div className="p-6 overflow-y-auto space-y-6 max-h-[80vh] text-xs">
            
            <div className="text-center space-y-2 bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl">
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center mx-auto font-bold shadow-lg shadow-emerald-500/30">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="font-serif font-bold text-lg text-white">Invois Pesanan Berhasil Dibuat!</h4>
              <p className="text-xs text-emerald-300">
                Terima kasih, <strong>{completedOrder.customerName}</strong>. Silakan selesaikan pembayaran ke rekening resmi kami di bawah ini.
              </p>
            </div>

            {/* Invoice Detail Box */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 font-mono">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2 text-[11px]">
                <span className="text-slate-400">NO. INVOIS:</span>
                <span className="text-amber-400 font-bold">{completedOrder.id}</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">TOTAL TRANSFER:</span>
                <span className="text-white font-bold text-sm text-amber-400">
                  Rp {completedOrder.grandTotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Payment Destination */}
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
              <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px] block">
                Rekening Tujuan Pembayaran Resmi Redaksi:
              </span>

              {paymentMethod === 'BCA' && (
                <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div>
                    <p className="font-bold text-white text-xs">Bank BCA</p>
                    <p className="font-mono text-amber-400 font-bold text-sm">783-091-8899</p>
                    <p className="text-[10px] text-slate-400">a.n. CV Faqih Karya Publishing</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard('7830918899')}
                    className="p-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                  >
                    {copiedBank ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedBank ? 'Tercopy' : 'Salin'}</span>
                  </button>
                </div>
              )}

              {paymentMethod === 'Mandiri' && (
                <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div>
                    <p className="font-bold text-white text-xs">Bank Mandiri</p>
                    <p className="font-mono text-amber-400 font-bold text-sm">137-00-1928-0012</p>
                    <p className="text-[10px] text-slate-400">a.n. CV Faqih Karya Publishing</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard('1370019280012')}
                    className="p-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                  >
                    {copiedBank ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedBank ? 'Tercopy' : 'Salin'}</span>
                  </button>
                </div>
              )}

              {paymentMethod === 'QRIS' && (
                <div className="text-center p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <p className="font-bold text-emerald-400 text-xs">Kode QRIS Resmi Redaksi</p>
                  <div className="w-40 h-40 bg-white p-2 rounded-xl mx-auto flex items-center justify-center">
                    <QrCode className="w-32 h-32 text-slate-950" />
                  </div>
                  <p className="text-[10px] text-slate-400">Scan via GoPay, OVO, ShopeePay, DANA, BCA, Mandiri, dll.</p>
                </div>
              )}

              {paymentMethod === 'VA_BCA' && (
                <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div>
                    <p className="font-bold text-white text-xs">Virtual Account BCA</p>
                    <p className="font-mono text-purple-400 font-bold text-sm">88012-081234567890</p>
                    <p className="text-[10px] text-slate-400">Virtual Account Pemesanan Buku</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard('88012081234567890')}
                    className="p-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                  >
                    {copiedBank ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedBank ? 'Tercopy' : 'Salin'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Send Confirmation via WhatsApp */}
            <div className="space-y-3">
              <a
                href={`https://wa.me/6281234567890?text=${encodeURIComponent(
                  `Halo Admin Redaksi CV Faqih Karya Publishing,\n\nSaya telah membuat pesanan buku dengan rincian:\n- No. Invois: ${completedOrder.id}\n- Nama: ${completedOrder.customerName}\n- Telepon: ${completedOrder.customerPhone}\n- Total Pembayaran: Rp ${completedOrder.grandTotal.toLocaleString('id-ID')}\n- Ekspedisi: ${completedOrder.courier}\n\nBerikut bukti transfer / konfirmasi pesanan saya. Mohon segera diproses!`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
              >
                <MessageCircle className="w-5 h-5 fill-slate-950" />
                <span>Konfirmasi Pesanan via WhatsApp Direct</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4 text-amber-400" />
                <span>Cetak / Simpan Bukti Invois PDF</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
