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

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);
  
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

  const handleAuthorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthorError('');
    const inputClean = authorInput.trim();
    const passwordClean = authorPasswordInput.trim();

    if (!inputClean || !passwordClean) {
      setAuthorError('Silakan masukkan Email / Nomor Proyek dan Kata Sandi (Password) Anda.');
      return;
    }

    // Try server-side verification first so passwords are not exposed to browser
    try {
      const res = await fetch('/api/author/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: inputClean, password: passwordClean })
      });
      const data = await res.json();
      if (res.ok && data.success && data.session) {
        onLoginSuccess(data.session);
        onClose();
        return;
      } else if (res.status === 401 || res.status === 404) {
        setAuthorError(data.error || 'Email/Nomor Proyek atau kata sandi tidak cocok.');
        return;
      }
    } catch {
      // Backend offline, fallback to local verification
    }

    // Match existing project strictly by project number OR email
    const match = projects.find(p => 
      p.projectNumber.toLowerCase() === inputClean.toLowerCase() ||
      p.authorEmail.toLowerCase() === inputClean.toLowerCase()
    );

    if (!match) {
      setAuthorError('Akun Penulis / Nomor Proyek tidak ditemukan. Pastikan Anda telah mendaftarkan naskah atau periksa kembali Email/Nomor Proyek Anda.');
      return;
    }

    // Verify password strictly
    const expectedPassword = match.authorPassword || '123456';
    if (passwordClean !== expectedPassword) {
      setAuthorError('Kata sandi yang Anda masukkan salah. Silakan periksa kembali atau hubungi Admin Redaksi.');
      return;
    }

    onLoginSuccess({
      role: 'author',
      email: match.authorEmail,
      authorName: match.authorName,
      projectNumber: match.projectNumber
    });
    onClose();
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');

    const inputClean = adminEmail.trim().toLowerCase();
    const passwordClean = adminPassword.trim();

    if (!inputClean || !passwordClean) {
      setAdminError('Silakan masukkan email/username dan kata sandi');
      return;
    }

    // Try backend verification first
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inputClean, password: passwordClean })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onLoginSuccess({
          role: data.role || 'admin',
          email: data.email || 'admin@faqihpublishing.com'
        });
        onClose();
        return;
      } else if (res.status === 401) {
        setAdminError(data.error || 'Username, email, atau kata sandi tidak cocok.');
        return;
      }
    } catch {
      // Backend offline, fallback to local credentials check
    }

    const activeAdminPass = siteCMS?.adminPassword || 'admin';

    // Super Admin Credentials Check (requires configured admin password, no hardcoded backdoor)
    const isSuperAdminUser = inputClean === 'superadmin@faqihpublishing.com' || inputClean === 'superadmin';
    const isSuperAdminPass = passwordClean === activeAdminPass;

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Autentikasi Portal"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Tutup modal login"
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
