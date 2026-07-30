import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Search, MessageCircle } from 'lucide-react';
import { SiteCMSConfig } from '../types';

interface FAQSectionProps {
  siteCMS?: SiteCMSConfig;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ siteCMS }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchTerm, setSearchTerm] = useState('');

  const waRaw = siteCMS?.whatsappNumber || siteCMS?.phone || '6281234567890';
  const cleanWaNumber = waRaw.replace(/\D/g, '') || '6281234567890';

  const faqs = [
    {
      q: 'Apakah buku yang diterbitkan di Faqih Publishing terdaftar ISBN resmi Perpusnas?',
      a: 'Ya, 100% karya buku yang diterbitkan melalui Faqih Publishing mendapatkan nomor registrasi ISBN dan barcode digital resmi yang diterbitkan oleh Perpustakaan Nasional Republik Indonesia (Perpusnas RI).'
    },
    {
      q: 'Apakah hak cipta buku tetap menjadi milik penulis?',
      a: 'Tentu saja. Faqih Publishing tidak pernah mengambil alih hak cipta karya Anda. Penulis bebas mencetak ulang, mengubah isi, atau menghentikan distribusi kapan pun dikehendaki.'
    },
    {
      q: 'Berapa persentase royalti yang diterima penulis dari penjualan toko online?',
      a: 'Penulis berhak mendapatkan hingga 100% dari hasil penjualan mandiri (langsung ke pembaca) dan 80% - 90% dari hasil penjualan di marketplace official Shopee & Tokopedia Faqih Store.'
    },
    {
      q: 'Berapa lama proses pengerjaan dari kirim naskah hingga buku terbit?',
      a: 'Rata-rata proses membutuhkan waktu 10 hingga 21 hari kerja, tergantung kelengkapan draf naskah dan kecepatan approval draf desain dari penulis.'
    },
    {
      q: 'Bagaimana jika saya tidak memiliki desain cover sendiri?',
      a: 'Tim desainer grafis profesional Faqih Publishing akan membantu membuatkan 2-3 opsi konsep desain cover khusus yang disesuaikan dengan isi dan tema buku Anda.'
    },
    {
      q: 'Apakah ada minimal cetak di penerbit Faqih Publishing?',
      a: 'Tidak ada batasan minimal yang memberatkan. Melalui Paket Hemat kami, Anda sudah bisa mencetak mulai dari 5 eksemplar saja dengan kualitas cetak offset/POD premium.'
    }
  ];

  const filteredFaqs = faqs.filter(f => 
    f.q.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.a.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="py-16 bg-slate-950 text-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            Pusat Bantuan
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Pertanyaan yang Sering Diajukan (FAQ)
          </h1>
          <p className="text-slate-400 text-sm">
            Temukan jawaban cepat seputar legalitas ISBN, royalti penjualan, proses editing EBI, hingga pengiriman buku.
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-xl mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            placeholder="Ketik kata kunci pertanyaan (misal: ISBN, royalti, cetak)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-white rounded-2xl pl-11 pr-4 py-3 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-6 text-left font-serif font-bold text-base text-white flex items-center justify-between gap-4 hover:text-amber-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-5 h-5 text-amber-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />}
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-800/80">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* WhatsApp Help Banner */}
        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4">
          <h3 className="font-serif text-xl font-bold text-white">Masih Memiliki Pertanyaan Lain?</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Tim konsultan redaksi Faqih Publishing siap menjawab dan mendampingi Anda hingga buku terbit.
          </p>
          <a
            href={`https://wa.me/${cleanWaNumber}?text=Halo%20Faqih%20Publishing,%20saya%20ingin%20bertanya%20mengenai%20penerbitan`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat WhatsApp Redaksi ({siteCMS?.whatsappNumber || siteCMS?.phone || '+62 812-3456-7890'})</span>
          </a>
        </div>

      </div>
    </div>
  );
};
