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

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setAuthorError('');
      setAdminError('');
    }
  }, [isOpen, initialTab]);
  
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
      if (match.authorPassword) {
        if (!authorPasswordInput || match.authorPassword !== authorPasswordInput) {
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

    const inputClean = adminEmail.trim().toLowerCase();
    const passwordClean = adminPassword.trim();

    if (!inputClean || !passwordClean) {
      setAdminError('Silakan masukkan email/username dan kata sandi');
      return;
    }

    const activeAdminPass = siteCMS?.adminPassword || 'admin';

    // Super Admin Credentials Check (requires configured admin password or default if unchanged)
    const isSuperAdminUser = inputClean === 'superadmin@faqihpublishing.com' || inputClean === 'superadmin';
    const isSuperAdminPass = passwordClean === activeAdminPass || (activeAdminPass === 'admin' && (passwordClean === 'superadmin123' || passwordClean === 'superadmin'));

    if (isSuperAdminUser && isSuperAdminPass) {
      onLoginSuccess({
        role: 'superadmin',
        email: 'superadmin@faqihpublishing.com'
      });
      onClose();
      return;
    }

    // Admin Credentials Check
    const isAdminUser = inputClean === 'admin@faqihpublishing.com' || inputClean === 'admin';
    const isAdminPass = passwordClean === activeAdminPass;

    if (isAdminUser && isAdminPass) {
      onLoginSuccess({
        role: 'admin',
        email: 'admin@faqihpublishing.com'
      });
      onClose();
      return;
    }

    setAdminError('Username, email, atau kata sandi tidak cocok. Silakan periksa kembali kredensial Anda.');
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
          <div className={`inline-flex items-center justify-center h-12 w-12 rounded-2xl border mb-1 ${
            activeTab === 'author' 
              ? 'bg-sky-500/10 border-sky-500/20 text-sky-400' 
              : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
          }`}>
            {activeTab === 'author' ? <User className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
          </div>
          <h2 className="font-serif text-2xl font-bold text-white">
            {activeTab === 'author' ? 'Portal Login Penulis' : 'Panel Admin & Super Admin'}
          </h2>
          <p className="text-xs text-slate-400">
            {activeTab === 'author' 
              ? 'Masuk menggunakan Nomor Proyek Naskah atau Email Penulis' 
              : 'Akses terbatas untuk Pengelola Redaksi & Super Admin'}
          </p>

          {/* Switch Tab Option */}
          <div className="grid grid-cols-2 gap-1 p-1 mt-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('author')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'author'
                  ? 'bg-sky-500 text-slate-950 shadow font-bold'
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
                  ? 'bg-amber-500 text-slate-950 shadow font-bold'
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

              {/* Instructions for Author */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-sky-500/20 space-y-1 text-xs">
                <p className="font-bold text-sky-400 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Akses Portal Penulis:
                </p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Masukkan Nomor Proyek Naskah yang Anda dapatkan saat mengirim naskah (misal: <span className="text-white font-mono font-bold">AKS-2026-101</span>) atau alamat email Anda beserta password akun penulis.
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Username ATAU Email Admin / Super Admin
                </label>
                <input
                  type="text"
                  placeholder="Masukkan email atau username admin"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Kata Sandi (Password)
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors font-mono"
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

            </form>
          )}
        </div>
      </div>
    </div>
  );
};
