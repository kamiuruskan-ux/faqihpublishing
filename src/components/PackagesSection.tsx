import React, { useState } from 'react';
import { ViewMode, PublishingPackage, SiteCMSConfig } from '../types';
import { INITIAL_PACKAGES } from '../data/mockData';
import { Check, Sparkles, Send, Calculator, HelpCircle, DollarSign, BookOpen } from 'lucide-react';

interface PackagesSectionProps {
  onNavigate: (view: ViewMode) => void;
  onSelectPackage?: (packageName: string) => void;
  packages?: PublishingPackage[];
  siteCMS?: SiteCMSConfig;
}

export const PackagesSection: React.FC<PackagesSectionProps> = ({ onNavigate, onSelectPackage, packages, siteCMS }) => {
  const packagesToRender = packages && packages.length > 0 ? packages : INITIAL_PACKAGES;
  // Calculator States
  const [pages, setPages] = useState<number>(180);
  const [copies, setCopies] = useState<number>(50);
  const [bookSize, setBookSize] = useState<string>('14x20'); // '14x20' or '15.5x23'
  const [retailPrice, setRetailPrice] = useState<number>(79000);

  // Dynamic cost calculation formula from SiteCMSConfig or defaults
  const costA5 = siteCMS?.printBaseCostPerPageA5 ?? 120;
  const costB5 = siteCMS?.printBaseCostPerPageB5 ?? 160;
  const baseCostPerPage = bookSize === '14x20' ? costA5 : costB5;
  const coverPrintingCost = siteCMS?.printCoverCost ?? 8000; // softcover laminated
  const bindingCost = siteCMS?.printBindingCost ?? 6000; // lem panas perfect binding
  const unitPrintCost = Math.round((pages * baseCostPerPage) + coverPrintingCost + bindingCost);
  const totalPrintInvestment = unitPrintCost * copies;

  // Royalty / Profit calculation
  const profitPerDirectBook = Math.max(0, retailPrice - unitPrintCost);
  const totalDirectProfit = profitPerDirectBook * copies;

  const marketplaceFeePercent = siteCMS?.printMarketplaceFeePercent ?? 15;
  const marketplaceFee = Math.round(retailPrice * (marketplaceFeePercent / 100));
  const profitPerMarketplaceBook = Math.max(0, retailPrice - marketplaceFee - unitPrintCost);

  return (
    <section className="py-20 bg-slate-900 text-white border-b border-slate-800" id="packages">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            Pilihan Paket Terbit
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Paket Penerbitan & Simulasi Biaya Cetak
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Pilih paket terbit yang sesuai dengan anggaran dan kebutuhan Anda. Tanpa biaya tersembunyi, semua fasilitas tercantum secara jujur dan transparan.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          {packagesToRender.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-2xl p-8 flex flex-col justify-between transition-all relative ${
                pkg.popular
                  ? 'bg-slate-800 border-2 border-amber-500 shadow-2xl shadow-amber-500/10 lg:scale-105 z-10'
                  : 'bg-slate-900/90 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-bold text-xs shadow-md">
                  Paling Banyak Dipilih Penulis
                </div>
              )}

              <div>
                <h3 className="font-serif text-2xl font-bold text-white mb-2">{pkg.name}</h3>
                <p className="text-xs text-slate-300 min-h-[36px] leading-relaxed mb-6">{pkg.tagline}</p>

                <div className="mb-6 pb-6 border-b border-slate-700/80">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-slate-400 font-medium">Rp</span>
                    <span className="font-serif text-4xl font-extrabold text-white">
                      {pkg.price.toLocaleString('id-ID')}
                    </span>
                  </div>
                  {pkg.originalPrice && (
                    <span className="text-xs text-slate-500 line-through">
                      Rp {pkg.originalPrice.toLocaleString('id-ID')}
                    </span>
                  )}
                  <div className="mt-3 text-xs font-semibold text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20 inline-block">
                    {(pkg.includedCopiesBadgeText ? pkg.includedCopiesBadgeText.replace(/perpusnas(\s*ri)?/gi, 'Resmi') : `Termasuk ${pkg.includedCopies} Kopi Buku Cetak + ISBN Resmi`)}
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Fasilitas Termasuk:</p>
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    {pkg.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{feat.replace(/perpusnas(\s*ri)?/gi, 'Resmi').replace(/perpustakaan nasional(\s*ri)?/gi, 'Resmi')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <button
                  onClick={() => onSelectPackage ? onSelectPackage(pkg.name) : onNavigate('submit-manuscript')}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                    pkg.popular
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Pilih {pkg.name}</span>
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Interactive Printing & Royalty Calculator */}
        <div className="bg-slate-950 p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold text-white">Simulasi Biaya Cetak & Proyeksi Keuntungan</h3>
              <p className="text-xs text-slate-400">Hitung estimasi modal cetak ulang dan royalti penjualan buku Anda secara real-time.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Input Form */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Jumlah Halaman Buku ({pages} Halaman)
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="400"
                    step="10"
                    value={pages}
                    onChange={(e) => setPages(Number(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>50 Hal</span>
                    <span>200 Hal</span>
                    <span>400 Hal</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Jumlah Cetak ({copies} Eksemplar)
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="500"
                    step="10"
                    value={copies}
                    onChange={(e) => setCopies(Number(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>10 Kopi</span>
                    <span>250 Kopi</span>
                    <span>500 Kopi</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Ukuran Buku</label>
                  <select
                    value={bookSize}
                    onChange={(e) => setBookSize(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="14x20">14 x 20 cm (A5 Standar Novel)</option>
                    <option value="15.5x23">15.5 x 23 cm (B5 Standar Akademik)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Rencana Harga Jual Buku (HET)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs text-slate-500 font-bold">Rp</span>
                    <input
                      type="number"
                      step="5000"
                      value={retailPrice}
                      onChange={(e) => setRetailPrice(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 pl-9 text-xs font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Output Calculation Box */}
            <div className="lg:col-span-5 bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Hasil Rincian Kalkulasi:</h4>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Estimasi Biaya Cetak / Buku:</span>
                  <span className="font-mono font-bold text-white">Rp {unitPrintCost.toLocaleString('id-ID')}</span>
                </div>

                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Total Modal Cetak ({copies} kopi):</span>
                  <span className="font-mono font-bold text-amber-300">Rp {totalPrintInvestment.toLocaleString('id-ID')}</span>
                </div>

                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Keuntungan Bersih / Buku (Penjualan Mandiri):</span>
                  <span className="font-mono font-bold text-emerald-400">Rp {profitPerDirectBook.toLocaleString('id-ID')}</span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-[11px] text-emerald-300 font-medium">Potensi Keuntungan Bersih Penulis:</div>
                  <div className="font-serif text-2xl font-extrabold text-emerald-400 mt-1">
                    Rp {totalDirectProfit.toLocaleString('id-ID')}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">*Jika seluruh {copies} eksemplar terjual habis secara mandiri.</p>
                </div>
              </div>

              <button
                onClick={() => onNavigate('submit-manuscript')}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2"
              >
                <span>Cetak & Terbitkan Naskah Sekarang</span>
              </button>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
