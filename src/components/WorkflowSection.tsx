import React, { useState } from 'react';
import { PublishingStandardsSection } from './PublishingStandardsSection';
import { 
  MessageSquare, 
  Send, 
  Edit3, 
  Palette, 
  FileCode, 
  CheckCircle, 
  BookMarked, 
  ShoppingBag, 
  Printer, 
  Truck, 
  TrendingUp,
  ArrowRight
} from 'lucide-react';

export const WorkflowSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      number: '01',
      title: 'Customer Chat / Konsultasi',
      icon: <MessageSquare className="w-5 h-5" />,
      role: 'Customer & Tim Success',
      desc: 'Penulis menghubungi redaksi melalui WhatsApp atau form website untuk berkonsultasi mengenai genre, estimasi jumlah halaman, dan pilihan paket penerbitan.'
    },
    {
      number: '02',
      title: 'Kirim Naskah',
      icon: <Send className="w-5 h-5" />,
      role: 'Penulis',
      desc: 'Penulis mengunggah draf naskah berupa file .docx/.pdf lengkap dengan sinopsis, biodata penulis, dan preferensi desain.'
    },
    {
      number: '03',
      title: 'Editing Naskah',
      icon: <Edit3 className="w-5 h-5" />,
      role: 'Owner & Editor Senior',
      desc: 'Pemeriksaan ejaan (EBI), perbaikan struktur kalimat, serta penyelarasan gaya bahasa agar naskah siap terbit tanpa mengubah substansi.'
    },
    {
      number: '04',
      title: 'Desain Cover',
      icon: <Palette className="w-5 h-5" />,
      role: 'Tim Desain Grafis',
      desc: 'Perancangan konsep sampul depan, punggung buku, dan sampul belakang sesuai dengan atmosfer isi buku dan target pembaca.'
    },
    {
      number: '05',
      title: 'Layout Isi Buku',
      icon: <FileCode className="w-5 h-5" />,
      role: 'Tim Layout Artist',
      desc: 'Pengaturan font, margin, ornamen bab, running header, dan nomor halaman sesuai dengan standar estetika buku cetak profesional.'
    },
    {
      number: '06',
      title: 'Approval Penulis',
      icon: <CheckCircle className="w-5 h-5" />,
      role: 'Penulis',
      desc: 'Penulis meninjau berkas dummy digital (PDF cover & isi) untuk memberikan persetujuan final sebelum diajukan ke Perpusnas.'
    },
    {
      number: '07',
      title: 'Pengajuan ISBN',
      icon: <BookMarked className="w-5 h-5" />,
      role: 'Tim Admin ISBN',
      desc: 'Pengurusan nomor unik ISBN & Barcode resmi terdaftar di Perpustakaan Nasional Republik Indonesia.'
    },
    {
      number: '08',
      title: 'Upload Marketplace',
      icon: <ShoppingBag className="w-5 h-5" />,
      role: 'Tim Marketplace',
      desc: 'Pendaftaran dan pembuatan etalase produk di Shopee, Tokopedia, dan katalog website resmi Faqih Publishing.'
    },
    {
      number: '09',
      title: 'Cetak Vendor Pihak 3',
      icon: <Printer className="w-5 h-5" />,
      role: 'Vendor Percetakan Mitra',
      desc: 'Pengiriman file cetak presisi tinggi ke vendor percetakan offset/POD terpercaya untuk dicetak dengan kertas bookpaper premium.'
    },
    {
      number: '10',
      title: 'Pengiriman ke Penulis',
      icon: <Truck className="w-5 h-5" />,
      role: 'Tim Logistik',
      desc: 'Buku jadi dikemas rapi dengan bubble wrap tebal dan dikirimkan langsung ke alamat tujuan penulis.'
    },
    {
      number: '11',
      title: 'Pemasaran & Selesai',
      icon: <TrendingUp className="w-5 h-5" />,
      role: 'Marketing & Penulis',
      desc: 'Promosi media sosial berjalan, stok dijual di toko online, dan penulis dapat memantau laporan royalti bulanan.'
    }
  ];

  return (
    <section className="py-20 bg-slate-950 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            Workflow Operasional
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
            11 Tahap Mudah Menerbitkan Buku
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Proses penerbitan kami dirancang sangat sistematis dan transparan. Anda dapat memantau posisi proyek buku Anda kapan pun melalui Portal Penulis Faqih Publishing.
          </p>
        </div>

        {/* Workflow Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Step List */}
          <div className="lg:col-span-7 space-y-3">
            {steps.map((step, idx) => {
              const isSelected = activeStep === idx;
              return (
                <div
                  key={step.number}
                  onClick={() => setActiveStep(idx)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-lg'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs ${
                      isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {step.number}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        {step.title}
                      </h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        Penanggung Jawab: {step.role}
                      </p>
                    </div>
                  </div>

                  <ArrowRight className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-slate-600'}`} />
                </div>
              );
            })}
          </div>

          {/* Right: Detailed Card */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="p-8 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
              
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-mono font-bold text-amber-400 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20">
                  LANGKAH {steps[activeStep].number} DARI 11
                </span>
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  {steps[activeStep].icon}
                </div>
              </div>

              <h3 className="font-serif text-2xl font-bold text-white mb-3">
                {steps[activeStep].title}
              </h3>

              <div className="mb-4 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 inline-block border border-slate-700">
                Penanggung Jawab: {steps[activeStep].role}
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-8">
                {steps[activeStep].desc}
              </p>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Catatan Operasional Penerbit:
                </p>
                <p className="text-xs text-slate-300">
                  Faqih Publishing menggunakan sistem vendor percetakan pihak ketiga berkualitas tinggi untuk mencetak buku tepat jumlah dengan biaya efisien.
                </p>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* ISBN vs QRCBN Standards Section */}
      <PublishingStandardsSection />
    </section>
  );
};
