import React from 'react';
import { ViewMode, SiteCMSConfig } from '../types';
import { Phone, Mail, MapPin, ShieldCheck, Award } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: ViewMode) => void;
  onOpenAuthModal?: (tab?: 'author' | 'admin') => void;
  siteCMS?: SiteCMSConfig;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAuthModal, siteCMS }) => {
  const brandName = siteCMS?.brandName || 'Faqih Publishing';
  const legalName = siteCMS?.footerLegalBadgeText || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing';
  const isbnBadgeText = siteCMS?.footerBadgeText || '240+ ISBN Terbit';
  const rawFooterDesc = siteCMS?.footerDescription || 'Penerbit Buku Indie & Jasa Self Publishing Profesional terdepan di Indonesia. Kami mendampingi penulis menerbitkan karya berkualitas ber-ISBN resmi dengan distribusi Shopee, Tokopedia, Google Play Books, dan Website Resmi.';
  const footerDesc = rawFooterDesc.replace(/perpustakaan nasional(\s*ri)?/gi, 'resmi').replace(/perpusnas(\s*ri)?/gi, 'resmi');
  const address = siteCMS?.footerAddress || siteCMS?.address || 'Gedung Faqih Publishing, Lt. 3, Jl. Malioboro No. 88, Yogyakarta';
  const phone = siteCMS?.footerPhone || siteCMS?.phone || '+62 812-3456-7890 (WA Redaksi)';
  const email = siteCMS?.footerEmail || siteCMS?.email || 'redaksi@faqihpublishing.com';
  const copyright = siteCMS?.footerCopyright || `© 2026 ${legalName}. Hak Cipta Dilindungi Undang-Undang.`;

  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-auto bg-white/10 backdrop-blur p-1 rounded-xl border border-sky-500/20 shadow-md flex items-center justify-center">
                <img 
                  src={siteCMS?.logoUrl || "/logo.png"} 
                  alt="Faqih Publishing Logo" 
                  className="h-10 w-auto object-contain"
                   
                />
              </div>
              <span className="font-serif text-2xl font-bold text-white">
                {brandName}
              </span>
            </div>
            
            <p className="text-sm text-slate-400 leading-relaxed pr-4">
              {footerDesc}
            </p>

            <div className="pt-2 flex items-center gap-4 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1 text-sky-400">
                <ShieldCheck className="w-4 h-4" /> {legalName}
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <Award className="w-4 h-4" /> {isbnBadgeText}
              </span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4 font-sans">
              Navigasi Utama
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-amber-400 transition-colors">
                  Beranda
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-amber-400 transition-colors">
                  Tentang Kami
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('packages')} className="hover:text-amber-400 transition-colors">
                  Paket Penerbitan
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('workflow')} className="hover:text-amber-400 transition-colors">
                  Cara Menerbitkan Buku
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-amber-400 transition-colors">
                  Katalog Buku
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Layanan & Informasi */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4 font-sans">
              Layanan Penulis
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onNavigate('submit-manuscript')} className="hover:text-amber-400 transition-colors text-left">
                  Kirim Naskah Online
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('packages')} className="hover:text-amber-400 transition-colors text-left">
                  Kalkulator Biaya Cetak
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('blog')} className="hover:text-amber-400 transition-colors text-left">
                  Artikel & Tips Menulis
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-amber-400 transition-colors text-left">
                  Tanya Jawab (FAQ)
                </button>
              </li>
              {siteCMS?.enablePRDMenu && (
                <li>
                  <button onClick={() => onNavigate('prd-document')} className="text-amber-400 font-semibold hover:underline text-left">
                    Dokumen PRD Lengkap
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 4: Kontak Redaksi */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4 font-sans">
              Kontak & Alamat
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{email}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4 border-t border-slate-900 mt-6">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <button onClick={() => onNavigate('privacy')} className="hover:text-slate-300 transition-colors">
              Kebijakan Privasi
            </button>
            <button onClick={() => onNavigate('terms')} className="hover:text-slate-300 transition-colors">
              Syarat & Ketentuan
            </button>
            <button 
              onClick={() => {
                if (onOpenAuthModal) {
                  onOpenAuthModal('admin');
                } else {
                  onNavigate('admin-dashboard');
                }
              }} 
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-500/20 text-slate-400 hover:text-amber-300 border border-slate-800 hover:border-amber-500/40 transition-all font-semibold flex items-center gap-1.5"
              id="btn-footer-admin-login"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Login Admin Redaksi</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
