import React from 'react';
import { ViewMode } from '../types';
import { INITIAL_TESTIMONIALS } from '../data/mockData';
import { ShieldCheck, Award, Heart, BookOpen, Users, CheckCircle2, Star } from 'lucide-react';

import { SiteCMSConfig } from "../types";
interface AboutPageProps {
  onNavigate: (view: ViewMode) => void;
  siteCMS?: SiteCMSConfig;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, siteCMS }) => {
  const title = siteCMS?.aboutTitle || 'CV Faqih Karya Publishing';
  const description = (siteCMS?.aboutDescription ? siteCMS.aboutDescription.replace(/perpusnas(\s*ri)?/gi, 'resmi').replace(/perpustakaan nasional(\s*ri)?/gi, 'resmi') : 'Faqih Publishing (CV Faqih Karya Publishing) adalah penerbit buku indie & mitra self-publishing profesional yang berkomitmen memperluas literasi Indonesia dengan menerbitkan karya-karya berbobot dan ber-ISBN resmi terdaftar.');
  const visionTitle = siteCMS?.aboutVisionTitle || 'Menjadi Ekosistem Penerbitan Indie Terdepan';
  const visionDesc = siteCMS?.aboutVisionDesc || 'Menjadi wadah penerbitan mandiri paling terpercaya di Asia Tenggara yang memberikan keadilan royalti, kualitas artistik tinggi, dan kemudahan akses ISBN bagi seluruh penulis.';
  const missionList = (siteCMS?.aboutMissionList || [
    'Mendampingi proses penulisan dan editing naskah dengan standar EBI baku.',
    'Memfasilitasi pengurusan ISBN dan barcode resmi secara cepat dan akurat.',
    'Membangun jalur distribusi toko online yang transparan bagi penulis.'
  ]).map(m => m.replace(/perpusnas(\s*ri)?/gi, 'resmi').replace(/perpustakaan nasional(\s*ri)?/gi, 'resmi'));
  const legalCompany = siteCMS?.aboutLegalCompany || 'CV Faqih Karya Publishing';
  const legalIsbnId = siteCMS?.aboutLegalIsbnId || 'ID-623-FAQIH';
  const legalNib = siteCMS?.aboutLegalNib || '912030491208';
  const testimonials = siteCMS?.testimonials || INITIAL_TESTIMONIALS;
  const teamMembers = siteCMS?.aboutTeamMembers || [
    { name: 'Aradhana Putra, M.Psi.', role: 'Chief Executive & Editor-in-Chief', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300' },
    { name: 'Dian Permana, S.S.', role: 'Senior Content & Substantive Editor', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300' },
    { name: 'Siti Nurhaliza, M.Pd.', role: 'Senior Illustrator & Layout Artist', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300' }
  ];

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="h-16 w-auto bg-white/10 backdrop-blur p-2 rounded-2xl border border-sky-500/20 shadow-xl inline-flex items-center justify-center">
              <img 
                src={siteCMS?.logoUrl || "/logo.png"} 
                alt="Logo Faqih Publishing" 
                className="h-12 w-auto object-contain"
              />
            </div>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20">
            Company Profile Resmi
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            {title}
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            {description}
          </p>
        </div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <span className="text-xs font-bold uppercase text-amber-400">Visi Perusahaan</span>
            <h3 className="font-serif text-2xl font-bold text-white">{visionTitle}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {visionDesc}
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <span className="text-xs font-bold uppercase text-amber-400">Misi Utama</span>
            <ul className="space-y-2 text-xs text-slate-300">
              {missionList.map((m, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Legality & Credibility Section */}
        <div className="p-8 sm:p-10 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-amber-400" />
            <div>
              <h3 className="font-serif text-2xl font-bold text-white">Legalitas Resmi Penerbit</h3>
              <p className="text-xs text-slate-400">Terdaftar resmi di Kementerian Hukum & HAM dan Perpustakaan Nasional RI.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block">Badan Hukum Resmi</span>
              <span className="font-bold text-white">{legalCompany}</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block">ID Anggota Penerbit Resmi</span>
              <span className="font-bold text-sky-400">{legalIsbnId}</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block">NIB & Izin Usaha</span>
              <span className="font-bold text-emerald-400">{legalNib}</span>
            </div>
          </div>
        </div>

        {/* Team Editorial Board */}
        <div className="space-y-6">
          <h3 className="font-serif text-2xl font-bold text-white text-center">Tim Redaksi & Kurator Naskah</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {teamMembers.map((member, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
                <div className="w-20 h-20 rounded-full overflow-hidden mx-auto border-2 border-amber-500/50">
                  <img src={member.img} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-white text-base">{member.name}</h4>
                  <p className="text-xs text-amber-400">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="space-y-6">
          <h3 className="font-serif text-2xl font-bold text-white text-center">Apa Kata Para Penulis Kami?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map(t => (
              <div key={t.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(t.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
                </div>
                <p className="text-xs text-slate-300 italic leading-relaxed font-serif">"{t.quote}"</p>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-800">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <h5 className="font-bold text-white text-xs">{t.name}</h5>
                    <p className="text-[10px] text-slate-400">{t.authorTitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
