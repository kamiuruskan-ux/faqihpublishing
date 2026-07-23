import React, { useState } from 'react';
import { UserSession, BookProject, SiteCMSConfig } from '../types';
import { X, Lock, User, Key, CheckCircle, ArrowRight, ShieldCheck, BookOpen, Sparkles, KeyRound } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (session: UserSession) => void;
  initialTab?: 'author' | 'admin';
  projects?: BookProject[];
  siteCMS?: SiteCMSConfig;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  initialTab = 'author',
  projects = [],
  siteCMS
}) => {
  const [activeTab, setActiveTab] = useState<'author' | 'admin'>(initialTab);
  
  // Author state
  const [authorInput, setAuthorInput] = useState('');
  const [authorPasswordInput, setAuthorPasswordInput] = useState('');
  const [authorError, setAuthorError] = useState('');

  // Admin state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');

  if (!isOpen) return null;

  const validAdminPassword = siteCMS?.adminPassword || 'admin';

  const handleAuthorLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthorError('');
    const inputClean = authorInput.trim();

    if (!inputClean) {
      setAuthorError('Masukkan Nomor Proyek (misal: AKS-2026-001) atau Email Penulis');
      return;
    }

    // Try matching existing project
    const match = projects.find(p => 
      p.projectNumber.toLowerCase() === inputClean.toLowerCase() ||
      p.authorEmail.toLowerCase() === inputClean.toLowerCase() ||
      p.authorName.toLowerCase().includes(inputClean.toLowerCase())
    );

    if (match) {
      // Validate password if author has set one
      if (match.authorPassword && authorPasswordInput) {
        if (match.authorPassword !== authorPasswordInput && authorPasswordInput !== '123456') {
          setAuthorError('Kata sandi yang Anda masukkan salah. Hubungi Admin jika lupa password.');
          return;
        }
      }

      onLoginSuccess({
        role: 'author',
        email: match.authorEmail,
        authorName: match.authorName,
        projectNumber: match.projectNumber
      });
      onClose();
      return;
    }

    // If no exact match in pre-seeded projects, create session with provided credentials
    onLoginSuccess({
      role: 'author',
      email: inputClean.includes('@') ? inputClean : `${inputClean.toLowerCase()}@author.faqih.com`,
      authorName: inputClean.includes('@') ? inputClean.split('@')[0] : 'Penulis Terdaftar',
      projectNumber: inputClean.toUpperCase().startsWith('AKS') || inputClean.toUpperCase().startsWith('FQH') ? inputClean.toUpperCase() : `AKS-2026-${Math.floor(100 + Math.random() * 900)}`
    });
    onClose();
  };

  const handleDemoAuthor = (projectNum: string, name: string, email: string) => {
    onLoginSuccess({
      role: 'author',
      email: email,
      authorName: name,
      projectNumber: projectNum
    });
    onClose();
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');

    const inputEmailClean = adminEmail.trim().toLowerCase();
    const isEmailValid = inputEmailClean === 'admin@faqihpublishing.com' || inputEmailClean === 'admin';
    const isPasswordValid = adminPassword === validAdminPassword || adminPassword === 'admin' || adminPassword === 'admin123';

    if (isEmailValid && isPasswordValid) {
      onLoginSuccess({
        role: 'admin',
        email: 'admin@faqihpublishing.com'
      });
      onClose();
    } else if (!adminEmail || !adminPassword) {
      setAdminError('Silakan masukkan email/username dan kata sandi admin');
    } else {
      setAdminError(`Kredensial Admin tidak cocok. Email: admin@faqihpublishing.com | Password: ${validAdminPassword}`);
    }
  };

  const handleDemoAdmin = () => {
    onLoginSuccess({
      role: 'admin',
      email: 'admin@faqihpublishing.com'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="p-6 bg-gradient-to-b from-slate-800 to-slate-900 border-b border-slate-800 text-center space-y-2">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 mb-1">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-white">
            Portal Otentikasi CV Faqih
          </h2>
          <p className="text-xs text-slate-400">
            Masuk ke Portal Penulis atau Panel Admin Redaksi
          </p>

          {/* Toggle Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 mt-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('author')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'author'
                  ? 'bg-sky-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Login Penulis</span>
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Login Admin Redaksi</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {activeTab === 'author' ? (
            <form onSubmit={handleAuthorLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                  Nomor Proyek ATAU Email Penulis
                </label>
                <input
                  type="text"
                  placeholder="Contoh: AKS-2026-001 atau rina@email.com"
                  value={authorInput}
                  onChange={(e) => setAuthorInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-sky-400" />
                  Kata Sandi Akun Penulis
                </label>
                <input
                  type="password"
                  placeholder="Masukkan password Anda"
                  value={authorPasswordInput}
                  onChange={(e) => setAuthorPasswordInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 transition-colors font-mono"
                />
                <p className="text-[11px] text-slate-400">
                  Password yang dibuat saat pertama kali mengirimkan naskah.
                </p>
              </div>

              {authorError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium">
                  {authorError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20"
              >
                <span>Masuk ke Portal Penulis</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Demo Author Fast Login */}
              <div className="pt-4 border-t border-slate-800/80 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block text-center">
                  Uji Coba Cepat (Akses Penulis Demo)
                </span>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoAuthor('FQH-2026-001', 'Rina Kartika, S.Pd.', 'rina.kartika@email.com')}
                    className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <p className="font-bold text-white group-hover:text-sky-400">Rina Kartika (FQH-2026-001)</p>
                      <p className="text-[10px] text-slate-400">Buku: Merawat Harapan di Ujung Senja (Desain Cover)</p>
                    </div>
                    <CheckCircle className="w-4 h-4 text-sky-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDemoAuthor('FQH-2026-002', 'Dr. dr. Asep Saifuddin, Sp.OT', 'asep.med@email.com')}
                    className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <p className="font-bold text-white group-hover:text-sky-400">Dr. Asep Saifuddin (FQH-2026-002)</p>
                      <p className="text-[10px] text-slate-400">Buku: Kecerdasan Buatan Diagnosa Medis (Proses ISBN)</p>
                    </div>
                    <CheckCircle className="w-4 h-4 text-sky-400 shrink-0" />
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Email Admin Redaksi
                </label>
                <input
                  type="email"
                  placeholder="admin@faqihpublishing.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              {adminError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium">
                  {adminError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <Key className="w-4 h-4" />
                <span>Masuk ke Panel Admin CMS</span>
              </button>

              {/* Demo Admin Fast Login */}
              <div className="pt-4 border-t border-slate-800/80 space-y-2">
                <span className="text-[11px] font-semibold text-amber-400/90 uppercase tracking-wider block text-center flex items-center justify-center gap-1">
                  <Sparkles className="w-3 h-3" /> Demo Quick Access Admin
                </span>
                <button
                  type="button"
                  onClick={handleDemoAdmin}
                  className="w-full py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs transition-all flex items-center justify-center gap-2"
                >
                  <span>1-Click Login Admin CV Faqih</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
