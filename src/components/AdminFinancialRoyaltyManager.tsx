import React, { useState } from 'react';
import { Book, RoyaltyRecord } from '../types';
import { 
  BarChart3, 
  DollarSign, 
  ShoppingBag, 
  MessageCircle, 
  BookOpen, 
  Globe, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  FileText, 
  Plus, 
  Send, 
  X, 
  Download,
  CreditCard,
  Search
} from 'lucide-react';

interface AdminFinancialRoyaltyManagerProps {
  books?: Book[];
  royalties?: RoyaltyRecord[];
  onUpdateRoyalties?: (royalties: RoyaltyRecord[]) => void;
}

export const AdminFinancialRoyaltyManager: React.FC<AdminFinancialRoyaltyManagerProps> = ({ books = [], royalties = [], onUpdateRoyalties }) => {
  const royaltyRecords = royalties || [];
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [selectedRecordForPayout, setSelectedRecordForPayout] = useState<RoyaltyRecord | null>(null);

  // New Record Form Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [bookSearchQuery, setBookSearchQuery] = useState<string>('');
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [channel, setChannel] = useState<'whatsapp' | 'shopee' | 'google_play' | 'website' | 'harga_penulis' | 'konsinyasi'>('shopee');
  const [copiesSold, setCopiesSold] = useState<number>(50);
  const [unitPrice, setUnitPrice] = useState<number>(75000);
  const [royaltyRate, setRoyaltyRate] = useState<number>(20); // 20%
  const [bankAccount, setBankAccount] = useState('BCA - 8830192831 a.n. Penulis');

  // Aggregated totals
  const totalGrossRevenue = royaltyRecords.reduce((sum, r) => sum + r.totalGrossRevenue, 0);
  const totalAuthorRoyalty = royaltyRecords.reduce((sum, r) => sum + r.authorRoyaltyAmount, 0);
  const totalPublisherNet = royaltyRecords.reduce((sum, r) => sum + r.publisherNetProfit, 0);
  const totalCopiesSold = royaltyRecords.reduce((sum, r) => sum + r.copiesSold, 0);

  // Channel breakdowns
  const getChannelStats = (c: string) => {
    const list = royaltyRecords.filter(r => r.channel === c);
    const copies = list.reduce((sum, r) => sum + r.copiesSold, 0);
    const gross = list.reduce((sum, r) => sum + r.totalGrossRevenue, 0);
    const royalty = list.reduce((sum, r) => sum + r.authorRoyaltyAmount, 0);
    return { copies, gross, royalty };
  };

  const waStats = getChannelStats('whatsapp');
  const shopeeStats = getChannelStats('shopee');
  const gpStats = getChannelStats('google_play');
  const webStats = getChannelStats('website');

  const filteredRecords = royaltyRecords.filter(r => {
    if (statusFilter === 'Semua') return true;
    return r.payoutStatus === statusFilter;
  });

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName || !bookTitle) return;

    const gross = copiesSold * unitPrice;
    const authorAmount = gross * (royaltyRate / 100);
    const publisherProfit = gross - authorAmount - (gross * 0.15); // minus estimated COGS

    const foundBook = books.find(b => b.id === selectedBookId || b.title.toLowerCase() === bookTitle.toLowerCase());

    const newRec: RoyaltyRecord = {
      id: `roy-${Date.now()}`,
      projectId: foundBook?.projectId || 'p1',
      authorName,
      authorEmail: authorEmail.trim() || foundBook?.authorEmail || `${authorName.toLowerCase().replace(/\s+/g, '')}@email.com`,
      bookTitle,
      channel,
      copiesSold,
      unitPrice,
      totalGrossRevenue: gross,
      authorRoyaltyAmount: authorAmount,
      publisherNetProfit: Math.max(0, publisherProfit),
      payoutStatus: 'Menunggu Pencairan',
      payoutDate: '-',
      bankAccountDetails: bankAccount
    };

    onUpdateRoyalties?.([newRec, ...royaltyRecords]);
    setShowAddModal(false);
    alert('Rekam penjualan & royalti baru berhasil ditambahkan!');
  };

  const handleExecutePayout = (recId: string) => {
    const today = new Date().toISOString().split('T')[0];
    onUpdateRoyalties?.(royaltyRecords.map(r => {
      if (r.id === recId) {
        return {
          ...r,
          payoutStatus: 'Lunas Ditransfer',
          payoutDate: today
        };
      }
      return r;
    }));
    setSelectedRecordForPayout(null);
    alert('Status pembayaran royalti berhasil diubah menjadi Lunas Ditransfer!');
  };

  return (
    <div className="space-y-8 pt-4">
      
      {/* Top Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              Laporan Keuangan & Royalti Pro
            </span>
            <span className="text-xs text-slate-400 font-mono">CV Faqih Karya Publishing</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Transparansi Royalti 4 Saluran Penjualan
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Rekapitulasi penjualan omni-channel (WhatsApp, Shopee, Google Play Books, & Website Resmi) dengan pencairan royalti terverifikasi.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Input Penjualan / Royalti Baru</span>
        </button>
      </div>

      {/* KPI Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Omset */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Omset Kotor 4 Channel</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-2xl font-bold text-emerald-400">
            Rp {totalGrossRevenue.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-slate-500">Volume Total: {totalCopiesSold} eksemplar</p>
        </div>

        {/* Total Royalti Penulis */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Pool Royalti Hak Penulis</span>
            <BarChart3 className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-2xl font-bold text-amber-400">
            Rp {totalAuthorRoyalty.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-amber-400/80">Siap & telah ditransfer ke bank</p>
        </div>

        {/* Profit Net Penerbit */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Net Profit Penerbit (Margin)</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <p className="font-serif text-2xl font-bold text-sky-400">
            Rp {totalPublisherNet.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-slate-500">Setelah dikurangi COGS & Royalti</p>
        </div>

        {/* Status Transfer */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Status Pencairan</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-xl font-bold text-white">
            {royaltyRecords.filter(r => r.payoutStatus === 'Lunas Ditransfer').length} Lunas / {royaltyRecords.length} Transaksi
          </p>
          <p className="text-[11px] text-emerald-400">100% On-time payout policy</p>
        </div>

      </div>

      {/* 4 Channels Performance Breakdown */}
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
          <Globe className="w-5 h-5 text-amber-400" />
          <span>Performa Penjualan Berdasarkan 4 Channel Resmi</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* WA Direct */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-emerald-400 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" /> 1. WhatsApp Direct
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-bold px-2 py-0.5 rounded">
                Direct Chat
              </span>
            </div>
            <div className="text-xs space-y-1">
              <p className="text-slate-400">Terjual: <strong className="text-white font-mono">{waStats.copies} buku</strong></p>
              <p className="text-slate-400">Omset: <strong className="text-emerald-400 font-serif font-bold">Rp {waStats.gross.toLocaleString('id-ID')}</strong></p>
              <p className="text-slate-400">Royalti: <strong className="text-amber-400 font-mono font-bold">Rp {waStats.royalty.toLocaleString('id-ID')}</strong></p>
            </div>
          </div>

          {/* Shopee */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4" /> 2. Shopee Official
              </span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono font-bold px-2 py-0.5 rounded">
                Marketplace
              </span>
            </div>
            <div className="text-xs space-y-1">
              <p className="text-slate-400">Terjual: <strong className="text-white font-mono">{shopeeStats.copies} buku</strong></p>
              <p className="text-slate-400">Omset: <strong className="text-emerald-400 font-serif font-bold">Rp {shopeeStats.gross.toLocaleString('id-ID')}</strong></p>
              <p className="text-slate-400">Royalti: <strong className="text-amber-400 font-mono font-bold">Rp {shopeeStats.royalty.toLocaleString('id-ID')}</strong></p>
            </div>
          </div>

          {/* Google Play */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-sky-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> 3. Google Play Books
              </span>
              <span className="text-[10px] bg-sky-500/20 text-sky-300 font-mono font-bold px-2 py-0.5 rounded">
                E-Book Reader
              </span>
            </div>
            <div className="text-xs space-y-1">
              <p className="text-slate-400">Terjual: <strong className="text-white font-mono">{gpStats.copies} e-book</strong></p>
              <p className="text-slate-400">Omset: <strong className="text-emerald-400 font-serif font-bold">Rp {gpStats.gross.toLocaleString('id-ID')}</strong></p>
              <p className="text-slate-400">Royalti: <strong className="text-amber-400 font-mono font-bold">Rp {gpStats.royalty.toLocaleString('id-ID')}</strong></p>
            </div>
          </div>

          {/* Website */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-amber-400" /> 4. Website Resmi
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-300 font-mono font-bold px-2 py-0.5 rounded">
                Direct Web
              </span>
            </div>
            <div className="text-xs space-y-1">
              <p className="text-slate-400">Terjual: <strong className="text-white font-mono">{webStats.copies} buku</strong></p>
              <p className="text-slate-400">Omset: <strong className="text-emerald-400 font-serif font-bold">Rp {webStats.gross.toLocaleString('id-ID')}</strong></p>
              <p className="text-slate-400">Royalti: <strong className="text-amber-400 font-mono font-bold">Rp {webStats.royalty.toLocaleString('id-ID')}</strong></p>
            </div>
          </div>

        </div>
      </div>

      {/* Royalty Ledger Table */}
      <div className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-white">
              Buku Kas & Ledger Pencairan Royalti Penulis
            </h3>
            <p className="text-xs text-slate-400">
              Daftar rincian transaksi hak royalti per karya beserta nomor rekening bank penerima.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-white focus:outline-none"
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu Pencairan">Menunggu Pencairan</option>
              <option value="Proses Bank">Proses Bank</option>
              <option value="Lunas Ditransfer">Lunas Ditransfer</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Penulis & Judul Buku</th>
                <th className="p-3">Channel</th>
                <th className="p-3">Terjual</th>
                <th className="p-3">Omset Kotor</th>
                <th className="p-3">Hak Royalti Penulis</th>
                <th className="p-3">Rekening Bank</th>
                <th className="p-3">Status Transfer</th>
                <th className="p-3 text-right">Aksi Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredRecords.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-3">
                    <div className="font-bold text-white">{r.authorName}</div>
                    <div className="text-[11px] text-slate-400 italic">"{r.bookTitle}"</div>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-950 border border-slate-800">
                      {r.channel}
                    </span>
                  </td>
                  <td className="p-3 font-mono font-bold text-white">{r.copiesSold} Kopi</td>
                  <td className="p-3 font-mono text-slate-300">Rp {r.totalGrossRevenue.toLocaleString('id-ID')}</td>
                  <td className="p-3 font-mono font-extrabold text-amber-400">Rp {r.authorRoyaltyAmount.toLocaleString('id-ID')}</td>
                  <td className="p-3 font-mono text-[11px] text-slate-400">{r.bankAccountDetails}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                      r.payoutStatus === 'Lunas Ditransfer'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    }`}>
                      {r.payoutStatus}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {r.payoutStatus !== 'Lunas Ditransfer' ? (
                      <button
                        onClick={() => setSelectedRecordForPayout(r)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] transition-colors"
                      >
                        Transfer Royalti
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-mono">Tgl: {r.payoutDate}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout Modal / Receipt Confirmation */}
      {selectedRecordForPayout && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl relative my-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <h3 className="font-serif font-bold text-white text-base">
                  Konfirmasi Transfer Royalti
                </h3>
              </div>
              <button
                onClick={() => setSelectedRecordForPayout(null)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-400">Penerima Royalti:</span>
                <span className="font-bold text-white">{selectedRecordForPayout.authorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Buku:</span>
                <span className="text-slate-200">"{selectedRecordForPayout.bookTitle}"</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2">
                <span className="text-slate-400">Nominal Transfer:</span>
                <span className="font-mono font-bold text-amber-400 text-sm">
                  Rp {selectedRecordForPayout.authorRoyaltyAmount.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Rekening Tujuan:</span>
                <span className="font-mono text-emerald-400 font-bold">{selectedRecordForPayout.bankAccountDetails}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedRecordForPayout(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={() => handleExecutePayout(selectedRecordForPayout.id)}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>Tandai Lunas Ditransfer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl relative my-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 sticky top-0 bg-slate-900 z-10 pt-1">
              <h3 className="font-serif font-bold text-white text-base">
                Tambah Catatan Penjualan & Royalti
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRecord} className="space-y-4">
              {books.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-bold text-amber-300">Pilih Buku Dari Katalog Terbitan *</label>
                    <span className="text-[10px] text-slate-400">
                      {books.filter(b => 
                        b.title.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        b.authorName.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        (b.isbn && b.isbn.toLowerCase().includes(bookSearchQuery.toLowerCase()))
                      ).length} dari {books.length} buku
                    </span>
                  </div>

                  {/* Search Field */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Cari judul buku, nama penulis, atau ISBN..."
                      value={bookSearchQuery}
                      onChange={(e) => setBookSearchQuery(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Filtered Dropdown */}
                  <select
                    value={selectedBookId}
                    onChange={(e) => {
                      const bId = e.target.value;
                      setSelectedBookId(bId);
                      const found = books.find(b => b.id === bId);
                      if (found) {
                        setBookTitle(found.title);
                        setAuthorName(found.authorName);
                        setUnitPrice(found.discountPrice || found.price);
                        if (found.authorEmail) {
                          setAuthorEmail(found.authorEmail);
                        }
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-semibold text-xs focus:outline-none"
                  >
                    <option value="">-- Pilih Judul Buku dari Hasil Pencarian --</option>
                    {books
                      .filter(b => 
                        b.title.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        b.authorName.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        (b.isbn && b.isbn.toLowerCase().includes(bookSearchQuery.toLowerCase()))
                      )
                      .map(b => (
                        <option key={b.id} value={b.id}>
                          [{b.publishingType || 'ISBN'}] {b.title} - {b.authorName} (Rp {(b.discountPrice || b.price).toLocaleString('id-ID')})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Judul Buku *</label>
                <input
                  type="text"
                  required
                  placeholder="Merawat Harapan di Ujung Senja"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Nama Penulis *</label>
                  <input
                    type="text"
                    required
                    placeholder="Rina Kartika, S.Pd."
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Email Penulis (Agar Tersinkron) *</label>
                  <input
                    type="email"
                    placeholder="penulis@email.com"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-400 font-mono text-xs focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    Data terjual akan otomatis tampil di Portal Penulis pemilik email ini.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Saluran Penjualan</label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  >
                    <option value="whatsapp">WhatsApp Direct Order</option>
                    <option value="shopee">Shopee / Tokopedia Official</option>
                    <option value="google_play">Google Play Books (E-Book)</option>
                    <option value="website">Website Resmi Direct</option>
                    <option value="harga_penulis">Harga Penulis / Bulk Order</option>
                    <option value="konsinyasi">Konsinyasi / Toko Buku Offline</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Jumlah Eksemplar Terjual *</label>
                  <input
                    type="number"
                    min={1}
                    value={copiesSold}
                    onChange={(e) => setCopiesSold(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Harga Per Eksemplar (Rp)</label>
                  <input
                    type="number"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Persentase Royalti Penulis (%)</label>
                  <input
                    type="number"
                    value={royaltyRate}
                    onChange={(e) => setRoyaltyRate(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-400 font-bold focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Calculation Preview Box */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Omset Kotor ({copiesSold} eksemplar):</span>
                  <span className="font-mono text-white font-bold">Rp {(copiesSold * unitPrice).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800/60 pt-1.5">
                  <span className="text-amber-300 font-bold">Hak Royalti Penulis ({royaltyRate}%):</span>
                  <span className="font-mono text-amber-400 font-bold">
                    Rp {((copiesSold * unitPrice) * (royaltyRate / 100)).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Rekening Bank Penulis</label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Simpan Rekam Royalti</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
