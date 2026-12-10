import { notify } from '../lib/notify';
import React, { useState } from 'react';
import { CartItem, BookOrder, SiteCMSConfig } from '../types';
import { uploadToStorage } from '../lib/storageService';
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
import { RajaOngkirCalculator } from './RajaOngkirCalculator';

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems?: CartItem[];
  items?: CartItem[];
  siteCMS?: SiteCMSConfig;
  onCompleteOrder?: (order: BookOrder) => void;
  onSuccessOrder?: (order?: BookOrder) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems: rawCartItems,
  items: rawItems,
  siteCMS,
  onCompleteOrder,
  onSuccessOrder
}) => {
  const list = rawCartItems || rawItems || [];

  const cleanWaNumber = (siteCMS?.whatsappNumber || siteCMS?.phone || '6281234567890').replace(/\D/g, '') || '6281234567890';

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [kelurahan, setKelurahan] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // Courier State
  const [courier, setCourier] = useState<'JNE' | 'J&T' | 'POS' | 'Lion Parcel'>('JNE');
  const [shippingCost, setShippingCost] = useState<number>(15000);

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<string>('BCA');

  // Proof of Payment
  const [paymentProofUrl, setPaymentProofUrl] = useState('');

  // Order Completed State
  const [completedOrder, setCompletedOrder] = useState<BookOrder | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);

  // Shipping calculation function based on location & courier (origin: Kotagede, Yogyakarta)
  const calculateShippingFee = (
    cName: 'JNE' | 'J&T' | 'POS' | 'Lion Parcel',
    prov: string,
    ct: string,
    kel: string
  ): number => {
    const p = prov.trim().toLowerCase();
    const c = ct.trim().toLowerCase();
    const k = kel.trim().toLowerCase();

    // Calculate item weight (approx 0.35 kg per book)
    const totalQty = list.reduce((sum, item) => sum + item.quantity, 0) || 1;
    const weightKg = Math.max(1, Math.ceil(totalQty * 0.35));

    let baseRatePerKg = 15000;

    if (p.includes('yogyakarta') || p.includes('jogja') || p.includes('diy') || p.includes('d.i. yogyakarta')) {
      if (c.includes('kotagede') || k.includes('kotagede') || c.includes('kota yogyakarta') || c.includes('jogja') || c.includes('yogyakarta')) {
        baseRatePerKg = 8000; // Intra Kota Yogya / Kotagede
      } else {
        baseRatePerKg = 9000; // Sleman, Bantul, Kulon Progo, Gunungkidul
      }
    } else if (p.includes('jawa tengah') || p.includes('jateng') || c.includes('surakarta') || c.includes('solo') || c.includes('klaten') || c.includes('magelang') || c.includes('boyolali') || c.includes('purworejo')) {
      if (c.includes('klaten') || c.includes('solo') || c.includes('surakarta') || c.includes('magelang') || c.includes('boyolali') || c.includes('purworejo')) {
        baseRatePerKg = 11000; // Tetangga dekat Solo Raya
      } else {
        baseRatePerKg = 13000; // Semarang, Kudus, Tegal, Banyumas, Pekalongan, dll.
      }
    } else if (p.includes('jawa timur') || p.includes('jatim')) {
      baseRatePerKg = 16000; // Surabaya, Malang, Kediri, Madiun
    } else if (p.includes('jawa barat') || p.includes('jabar') || p.includes('dki') || p.includes('jakarta') || p.includes('banten')) {
      baseRatePerKg = 17000; // Jakarta, Bandung, Bogor, Bekasi, Tangerang
    } else if (p.includes('bali') || p.includes('lampung')) {
      baseRatePerKg = 22000;
    } else if (p.includes('sumatera selatan') || p.includes('sumsel') || p.includes('jambi') || p.includes('bengkulu') || p.includes('riau') || p.includes('sumatera barat') || p.includes('sumbar')) {
      baseRatePerKg = 26000;
    } else if (p.includes('sumatera utara') || p.includes('sumut') || p.includes('aceh') || p.includes('kalimantan')) {
      baseRatePerKg = 32000;
    } else if (p.includes('sulawesi') || p.includes('ntb')) {
      baseRatePerKg = 38000;
    } else if (p.includes('ntt') || p.includes('maluku')) {
      baseRatePerKg = 48000;
    } else if (p.includes('papua')) {
      baseRatePerKg = 70000;
    } else if (p.length > 0) {
      baseRatePerKg = 20000;
    }

    // Rural & district adjustment
    let subdistrictMod = 0;
    if (c.includes('kabupaten') || c.includes('kab.')) {
      subdistrictMod += 2000;
    }
    if (k.length > 0 && (k.includes('desa') || k.includes('dusun') || k.includes('pelosok'))) {
      subdistrictMod += 1000;
    }

    const singleKgCost = baseRatePerKg + subdistrictMod;
    const totalRawCost = singleKgCost * weightKg;

    switch (cName) {
      case 'POS':
        return Math.max(8000, Math.round((totalRawCost * 0.92) / 1000) * 1000);
      case 'JNE':
        return Math.max(9000, Math.round((totalRawCost * 1.0) / 1000) * 1000);
      case 'Lion Parcel':
        return Math.max(10000, Math.round((totalRawCost * 1.05) / 1000) * 1000);
      case 'J&T':
        return Math.max(10000, Math.round((totalRawCost * 1.10) / 1000) * 1000);
      default:
        return Math.round(totalRawCost / 1000) * 1000;
    }
  };

  // Recalculate shipping cost automatically when address or courier changes
  React.useEffect(() => {
    if (!isOpen) return;
    const cost = calculateShippingFee(courier, province, city, kelurahan);
    setShippingCost(cost);
  }, [isOpen, courier, province, city, kelurahan]);

  if (!isOpen) return null;

  const subtotal = list.reduce((acc, item) => {
    const price = item.book.discountPrice || item.book.price;
    return acc + price * item.quantity;
  }, 0);

  const grandTotal = subtotal + shippingCost;

  const handleCourierChange = (selectedCourier: 'JNE' | 'J&T' | 'POS' | 'Lion Parcel') => {
    setCourier(selectedCourier);
    setShippingCost(calculateShippingFee(selectedCourier, province, city, kelurahan));
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !shippingAddress || !city) {
      notify.alert('Mohon isi nama lengkap, nomor WhatsApp, dan alamat pengiriman!');
      return;
    }

    const orderId = `ORD-FAQIH-${Date.now().toString().slice(-6)}`;
    const fullAddrParts = [shippingAddress, kelurahan ? `Kel/Kec. ${kelurahan}` : '', city, province, postalCode].filter(Boolean);
    const fullAddr = fullAddrParts.join(', ');

    const newOrder: BookOrder = {
      id: orderId,
      invoiceNumber: orderId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress: fullAddr,
      kelurahan,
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
                  <label className="block font-semibold text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="pembeli@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-300 mb-1">Alamat Jalan & RT/RW *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Nama Jalan, Nomor Rumah, RT/RW, Patokan Alamat"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Kelurahan / Desa & Kecamatan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Kel. Purwosari, Kec. Laweyan"
                    value={kelurahan}
                    onChange={(e) => setKelurahan(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Kota / Kabupaten *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Kota Surakarta / Kab. Boyolali"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-300 mb-1">Provinsi & Kode Pos *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Jawa Tengah"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-2/3 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Kode Pos (57126)"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-1/3 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-center gap-2 text-amber-300 text-[11px]">
                  <Truck className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>
                    💡 Ongkos kirim dihitung otomatis secara real-time berdasarkan kelurahan/kecamatan, kota, dan provinsi tujuan Anda.
                  </span>
                </div>
              </div>
            </div>

            {/* Step 2: Courier Selection with Real-Time Calculator */}
            <div className="space-y-3">
              <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1 flex items-center justify-between">
                <span>2. Pilih Ekspedisi & Ongkos Kirim Real-Time</span>
                <span className="text-[10px] text-emerald-400 font-normal">Kalkulasi Otomatis Sesuai Berat & Tujuan</span>
              </h4>

              <RajaOngkirCalculator
                initialProvince={province || 'Jawa Tengah'}
                initialCity={city || 'Kota Surakarta'}
                initialDistrict={kelurahan || 'Laweyan'}
                itemCopies={list.reduce((sum, item) => sum + item.quantity, 0) || 1}
                weightGrams={list.reduce((sum, item) => sum + ((item.book.weightGrams || siteCMS?.defaultBookWeightGrams || 350) * item.quantity), 0) || (siteCMS?.defaultBookWeightGrams || 350)}
                compactMode={true}
                originCityName={siteCMS?.shippingOriginCity}
                onSelectCourierRate={(rate, addr) => {
                  setShippingCost(rate.cost);
                  if (rate.courierName.includes('JNE')) setCourier('JNE');
                  else if (rate.courierName.includes('J&T')) setCourier('J&T');
                  else if (rate.courierName.includes('POS')) setCourier('POS');
                  else setCourier('Lion Parcel');

                  if (addr.province) setProvince(prev => prev === addr.province ? prev : addr.province);
                  if (addr.city) setCity(prev => prev === addr.city ? prev : addr.city);
                  if (addr.district) setKelurahan(prev => prev === addr.district ? prev : addr.district);
                }}
              />
            </div>

            {/* Step 3: Payment Method */}
            <div className="space-y-3">
              <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                3. Pilih Metode Pembayaran Resmi
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  Array.isArray(siteCMS?.officialBankAccounts) && siteCMS.officialBankAccounts.length > 0
                    ? siteCMS.officialBankAccounts
                    : [
                        { id: 'bca', bankName: 'Bank BCA', accountNumber: siteCMS?.bankBcaNumber || '783-091-8899', accountHolder: siteCMS?.bankBcaHolder || 'CV Faqih Karya Publishing' },
                        { id: 'mandiri', bankName: 'Bank Mandiri', accountNumber: siteCMS?.bankMandiriNumber || '137-00-1928-0012', accountHolder: siteCMS?.bankMandiriHolder || 'CV Faqih Karya Publishing' },
                        { id: 'bri', bankName: 'Bank BRI', accountNumber: siteCMS?.bankBriNumber || '0112-01-002891-50-3', accountHolder: siteCMS?.bankBriHolder || 'CV Faqih Karya Publishing' }
                      ]
                ).map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setPaymentMethod(acc.id || acc.bankName)}
                    className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      paymentMethod === (acc.id || acc.bankName)
                        ? 'bg-amber-500/10 border-amber-500 text-white' 
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <span className="font-bold text-xs text-white block truncate">{acc.bankName}</span>
                        <span className="text-[10px] text-slate-400 block font-mono truncate">{acc.accountNumber}</span>
                      </div>
                    </div>
                    {paymentMethod === (acc.id || acc.bankName) && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                  </button>
                ))}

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
                    <QrCode className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-bold text-xs text-white block">QRIS Instan (GoPay/OVO/ShopeePay)</span>
                      <span className="text-[10px] text-slate-400">Scan QR All Bank & E-Wallet</span>
                    </div>
                  </div>
                  {paymentMethod === 'QRIS' && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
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

              {paymentMethod !== 'QRIS' ? (
                <div className="space-y-2">
                  {(
                    Array.isArray(siteCMS?.officialBankAccounts) && siteCMS.officialBankAccounts.length > 0
                      ? siteCMS.officialBankAccounts
                      : [
                          { id: 'bca', bankName: 'Bank BCA', accountNumber: siteCMS?.bankBcaNumber || '783-091-8899', accountHolder: siteCMS?.bankBcaHolder || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing' },
                          { id: 'mandiri', bankName: 'Bank Mandiri', accountNumber: siteCMS?.bankMandiriNumber || '137-00-1928-0012', accountHolder: siteCMS?.bankMandiriHolder || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing' },
                          { id: 'bri', bankName: 'Bank BRI', accountNumber: siteCMS?.bankBriNumber || '0112-01-002891-50-3', accountHolder: siteCMS?.bankBriHolder || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing' }
                        ]
                  ).map((acc) => (
                    <div key={acc.id} className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <p className="font-bold text-white text-xs">{acc.bankName}</p>
                        <p className="font-mono text-amber-400 font-bold text-sm">
                          {acc.accountNumber}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          a.n. {acc.accountHolder}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard((acc.accountNumber || '').replace(/\D/g, ''))}
                        className="p-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1 hover:bg-amber-400 transition"
                      >
                        {copiedBank ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copiedBank ? 'Tercopy' : 'Salin'}</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {paymentMethod === 'QRIS' && (
                <div className="text-center p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <p className="font-bold text-emerald-400 text-xs">Kode QRIS Resmi Redaksi</p>
                  {siteCMS?.qrisImageUrl ? (
                    <div className="bg-white p-3 rounded-2xl max-w-[220px] mx-auto border border-slate-700 shadow-lg space-y-2">
                      <img
                        src={siteCMS.qrisImageUrl}
                        alt="QRIS Resmi Redaksi"
                        className="w-full h-auto object-contain rounded-lg"
                      />
                      <p className="text-[10px] text-slate-950 font-bold font-mono">
                        a.n. {siteCMS.qrisAccountName || siteCMS.companyLegalName || 'CV Faqih Karya Publishing'}
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-900/80 rounded-xl border border-amber-500/30 text-amber-300 text-xs space-y-1">
                      <p className="font-bold">⚠️ Gambar QRIS Resmi Belum Diunggah Admin</p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Silakan selesaikan pembayaran melalui Transfer Bank Resmi di atas.
                      </p>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400">Scan via GoPay, OVO, ShopeePay, DANA, BCA, Mandiri, BRI, dll.</p>
                </div>
              )}
            </div>

            {/* Proof of Payment Upload Block */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200 text-xs">Unggah Bukti Transfer Pembayaran:</span>
                {completedOrder.transferReceiptUrl || completedOrder.paymentProofUrl ? (
                  <span className="text-emerald-400 font-bold text-[11px] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Terunggah
                  </span>
                ) : (
                  <span className="text-amber-400 text-[11px] font-medium">⚠️ Opsional (Bisa langsung via WA)</span>
                )}
              </div>

              {completedOrder.transferReceiptUrl || completedOrder.paymentProofUrl ? (
                <div className="p-3 bg-slate-900 rounded-xl border border-emerald-500/30 flex items-center justify-between text-xs">
                  <span className="text-emerald-300 font-mono truncate max-w-[200px]">
                    {completedOrder.transferReceiptUrl || completedOrder.paymentProofUrl}
                  </span>
                  <a
                    href={completedOrder.transferReceiptUrl || completedOrder.paymentProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[11px] hover:bg-emerald-400"
                  >
                    Lihat File
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={async (e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        try {
                          notify.alert("Mengunggah bukti transfer...");
                          const url = await uploadToStorage(file, `payments/order_${completedOrder.id}_${Date.now()}_${file.name}`);
                          const updated = {
                            ...completedOrder,
                            transferReceiptUrl: url,
                            paymentProofUrl: url,
                            paymentStatus: 'Paid' as const
                          };
                          setCompletedOrder(updated);
                          if (onCompleteOrder) {
                            onCompleteOrder(updated);
                          }
                          notify.alert("✓ Bukti transfer pembayaran berhasil diunggah!");
                        } catch (err) {
                          console.error(err);
                          notify.alert("Gagal mengunggah bukti transfer.");
                        }
                      }
                    }}
                    className="text-xs text-slate-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:bg-amber-500 file:text-slate-950 file:font-bold hover:file:bg-amber-400"
                  />
                </div>
              )}
            </div>

            {/* Send Confirmation via WhatsApp */}
            <div className="space-y-3">
              <a
                href={`https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(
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
