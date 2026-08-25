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

import { SiteCMSConfig } from '../types';

interface WorkflowSectionProps {
  siteCMS: SiteCMSConfig;
}

export const WorkflowSection: React.FC<WorkflowSectionProps> = ({ siteCMS }) => {

  const [activeStep, setActiveStep] = useState(0);

  
  const defaultSteps = [
    { number: '01', title: 'Konsultasi Naskah & Pilihan Paket', icon: <MessageSquare className="w-5 h-5" />, role: 'Penulis & Tim Redaksi CV Faqih Karya Publishing', desc: 'Penulis berkonsultasi langsung mengenai ide naskah, genre, estimasi tebal halaman, dan pemilihan paket terbit (Hemat, Reguler, atau Premium) via WhatsApp atau Portal Resmi.' },
    { number: '02', title: 'Pengiriman Naskah & Berkas Pendukung', icon: <Send className="w-5 h-5" />, role: 'Penulis', desc: 'Penulis mengunggah draf naskah lengkap (.docx / .pdf), sinopsis, biodata penulis, serta Surat Pernyataan Keaslian Karya bermaterai via Formulir Pengiriman Naskah.' },
    { number: '03', title: 'Penyuntingan & Editing Redaksi', icon: <Edit3 className="w-5 h-5" />, role: 'Tim Editor Senior CV Faqih Karya Publishing', desc: 'Pemeriksaan ejaan (EBI), koreksi tata bahasa, penyelarasan diksi, serta penyempurnaan keterbacaan naskah tanpa menggeser gagasan asli penulis.' },
    { number: '04', title: 'Perancangan Desain Sampul / Cover Kreatif', icon: <Palette className="w-5 h-5" />, role: 'Tim Desainer Grafis Profesional', desc: 'Pembuatan konsep visual cover depan, punggung buku, dan cover belakang yang estetis, menarik perhatian pasar, dan relevan dengan target pembaca.' },
    { number: '05', title: 'Tata Letak & Layouting Isi Presisi', icon: <FileCode className="w-5 h-5" />, role: 'Tim Layout Artist CV Faqih Karya Publishing', desc: 'Pengaturan jenis huruf (typography), margin proporsional, running header/footer, ornamen bab, dan penomoran halaman standar penerbitan nasional.' },
    { number: '06', title: 'Peninjauan & Persetujuan Penulis (Approval)', icon: <CheckCircle className="w-5 h-5" />, role: 'Penulis & Redaksi', desc: 'Penulis memeriksa draf dummy digital (file PDF layout & cover) untuk memberikan koreksi akhir dan persetujuan (acc cetak) sebelum masuk tahap pengajuan legalitas.' },
    { number: '07', title: 'Pengurusan Legalitas ISBN / QRCBN Perpusnas', icon: <BookMarked className="w-5 h-5" />, role: 'Tim Admin Legalitas CV Faqih Karya Publishing', desc: 'Pengajuan nomor ISBN resmi & barcode terdaftar di Perpustakaan Nasional RI atas nama penerbit CV Faqih Karya Publishing (atau opsi QRCBN terbit instan).' },
    { number: '08', title: 'Registrasi Marketplace & Katalog Digital', icon: <ShoppingBag className="w-5 h-5" />, role: 'Tim Marketing & Ecommerce Manager', desc: 'Pendaftaran etalase produk di Shopee, Tokopedia, Google Play Books, serta Katalog Online resmi CV Faqih Karya Publishing.' },
    { number: '09', title: 'Percetakan Cetak Presisi Tinggi (Offset & POD)', icon: <Printer className="w-5 h-5" />, role: 'Vendor Percetakan Mitra Terpercaya', desc: 'Pengiriman master file ke percetakan mitra offset/POD untuk dicetak menggunakan kertas Bookpaper/HVS premium dengan finishing cover Doff/Glossy Spot UV.' },
    { number: '10', title: 'Pengemasan & Pengiriman Produk (Ekspedisi)', icon: <Truck className="w-5 h-5" />, role: 'Tim Logistik & Kurir Ekspedisi', desc: 'Buku hasil cetak melewati kontrol kualitas (QC), dikemas aman menggunakan bubble wrap tebal, dan dikirimkan langsung ke alamat rumah/kantor penulis.' },
    { number: '11', title: 'Pemasaran, Laporan Penjualan & Transparansi Royalti', icon: <TrendingUp className="w-5 h-5" />, role: 'Penulis & Tim Keuangan CV Faqih Karya Publishing', desc: 'Promosi buku berjalan di kanal digital, penjualan buku dicatat otomatis di sistem database, dan penulis menerima laporan royalti berkala beserta pencairan langsung.' }
  ];

  const icons = [<MessageSquare className="w-5 h-5" key="1" />, <Send className="w-5 h-5" key="2" />, <Edit3 className="w-5 h-5" key="3" />, <Palette className="w-5 h-5" key="4" />, <FileCode className="w-5 h-5" key="5" />, <CheckCircle className="w-5 h-5" key="6" />, <BookMarked className="w-5 h-5" key="7" />, <ShoppingBag className="w-5 h-5" key="8" />, <Printer className="w-5 h-5" key="9" />, <Truck className="w-5 h-5" key="10" />, <TrendingUp className="w-5 h-5" key="11" />];

  const steps = (siteCMS.workflowSteps && siteCMS.workflowSteps.length > 0) ? siteCMS.workflowSteps.map((step, idx) => ({
    ...step,
    icon: icons[idx % icons.length]
  })) : defaultSteps;

  const safeActiveIndex = Math.min(activeStep, steps.length - 1 >= 0 ? steps.length - 1 : 0);
  const currentStep = steps[safeActiveIndex] || steps[0];


  return (
    <section className="py-20 bg-slate-950 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            Workflow Operasional
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {siteCMS.workflowTitle || '11 Tahap Mudah Menerbitkan Buku'}
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            {siteCMS.workflowDescription || 'Proses penerbitan kami dirancang sangat sistematis dan transparan. Anda dapat memantau posisi proyek buku Anda kapan pun melalui Portal Penulis Faqih Publishing.'}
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
                  LANGKAH {currentStep?.number} DARI {steps.length}
                </span>
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  {currentStep?.icon}
                </div>
              </div>

              <h3 className="font-serif text-2xl font-bold text-white mb-3">
                {currentStep?.title}
              </h3>

              <div className="mb-4 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 inline-block border border-slate-700">
                Penanggung Jawab: {currentStep?.role}
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-8">
                {currentStep?.desc}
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
      {(siteCMS?.showIsbnVsQrcbn ?? true) && (
        <PublishingStandardsSection />
      )}
    </section>
  );
};
