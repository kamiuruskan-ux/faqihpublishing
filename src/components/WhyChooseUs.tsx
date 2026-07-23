import React from 'react';
import { 
  ShieldCheck, 
  Award, 
  Sparkles, 
  DollarSign, 
  ShoppingBag, 
  Clock, 
  FileCheck2, 
  BookMarked 
} from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const reasons = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-amber-400" />,
      title: '100% Hak Cipta Milik Penulis',
      description: 'Seluruh hak cipta, royalti karya, dan naskah asli sepenuhnya milik Anda tanpa ikatan kontrak komersial yang merugikan.'
    },
    {
      icon: <Award className="w-6 h-6 text-amber-400" />,
      title: 'ISBN Resmi Perpusnas RI',
      description: 'Pengurusan nomor ISBN dan barcode resmi terdaftar langsung di Perpustakaan Nasional Republik Indonesia.'
    },
    {
      icon: <FileCheck2 className="w-6 h-6 text-amber-400" />,
      title: 'Editing & Layout Profesional',
      description: 'Didampingi tim editor EBI berpengalaman dan layouter spesialis buku cetak agar karya Anda bernilai tinggi.'
    },
    {
      icon: <ShoppingBag className="w-6 h-6 text-sky-400" />,
      title: 'Distribusi Toko Online',
      description: 'Buku Anda otomatis kami pasarkan di Tokopedia, Shopee, dan katalog website Faqih Publishing.'
    },
    {
      icon: <DollarSign className="w-6 h-6 text-amber-400" />,
      title: 'Royalti Hingga 100%',
      description: 'Dapatkan 100% keuntungan dari penjualan mandiri dan hingga 85%-90% dari hasil penjualan toko online marketplace.'
    },
    {
      icon: <Clock className="w-6 h-6 text-amber-400" />,
      title: 'Progres Operasional Transparan',
      description: 'Pantau status pengerjaan buku Anda secara real-time dari tahapan editing, layout, ISBN, hingga cetak vendor.'
    }
  ];

  return (
    <section className="py-20 bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            Keunggulan Kami
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Mengapa Memilih Faqih Publishing?
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Kami memahami betapa berharganya karya naskah Anda. Faqih Publishing hadir sebagai mitra penerbitan indie yang jujur, transparan, dan mengutamakan kualitas.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reasons.map((item, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:border-amber-500/40 transition-all hover:shadow-xl hover:shadow-amber-500/5 group"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <h3 className="font-serif text-lg font-bold text-white mb-2 group-hover:text-amber-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
