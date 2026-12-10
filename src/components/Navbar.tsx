import React, { useState } from 'react';
import { ViewMode, SiteCMSConfig, UserSession } from '../types';
import { 
  BookOpen, 
  Send, 
  LayoutDashboard, 
  FileText, 
  Menu, 
  X, 
  MessageSquare, 
  Search,
  Sparkles,
  Award,
  BookMarked,
  User,
  ShieldCheck,
  LogIn,
  LogOut,
  ShoppingBag
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  currentView: ViewMode;
  siteCMS: SiteCMSConfig;
  userSession: UserSession;
  cartCount?: number;
  onOpenCart?: () => void;
  onNavigate: (view: ViewMode) => void;
  onOpenSubmitModal: () => void;
  onOpenAuthModal: (tab?: 'author' | 'admin') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  siteCMS,
  userSession,
  cartCount = 0,
  onOpenCart,
  onNavigate,
  onOpenSubmitModal,
  onOpenAuthModal,
  onLogout
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Build nav items dynamically based on siteCMS.navMenuItems if available, or fallback
  const navItems = siteCMS?.navMenuItems && siteCMS.navMenuItems.length > 0
    ? siteCMS.navMenuItems
    : [
        { id: '1', label: 'Beranda', view: 'home' as ViewMode, enabled: true },
        { id: '2', label: 'Tentang Kami', view: 'about' as ViewMode, enabled: siteCMS?.navMenuVisibility?.about ?? true },
        { id: '3', label: 'Paket & Biaya', view: 'packages' as ViewMode, enabled: siteCMS?.navMenuVisibility?.packages ?? true },
        { id: '4', label: 'Alur Penerbitan', view: 'workflow' as ViewMode, enabled: siteCMS?.navMenuVisibility?.workflow ?? true },
        { id: '5', label: 'Katalog Buku', view: 'catalog' as ViewMode, enabled: siteCMS?.navMenuVisibility?.catalog ?? true },
        { id: '6', label: 'Artikel', view: 'blog' as ViewMode, enabled: siteCMS?.navMenuVisibility?.blog ?? true },
        { id: '7', label: 'FAQ', view: 'faq' as ViewMode, enabled: siteCMS?.navMenuVisibility?.faq ?? true },
        { id: '8', label: 'Dokumen PRD', view: 'prd-document' as ViewMode, enabled: siteCMS?.enablePRDMenu ?? false, badge: 'PRD' },
      ];

  const visibleNavItems = navItems.filter((item) => item.enabled);

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <button
            type="button"
            className="flex items-center gap-3 cursor-pointer group text-left bg-transparent border-0 p-0"
            onClick={() => onNavigate('home')}
            id="nav-logo"
            aria-label="Kembali ke Beranda Faqih Publishing"
          >
            <div className="h-12 w-auto bg-white/10 backdrop-blur p-1 rounded-xl border border-sky-500/20 shadow-md group-hover:scale-105 transition-transform flex items-center justify-center">
              <img 
                src={siteCMS?.logoUrl || "/logo.png"} 
                alt="Faqih Publishing Logo" 
                className="h-10 w-auto object-contain"
                width={40}
                height={40}
                loading="eager"
                decoding="sync"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-extrabold tracking-tight text-white group-hover:text-sky-400 transition-colors">
                  {siteCMS.brandName || 'Faqih'}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                  Publishing
                </span>
              </div>
              <p className="text-[11px] text-slate-400 tracking-wide font-medium">
                {siteCMS.companyLegalName || 'CV Faqih Karya Publishing'}
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {visibleNavItems.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => onNavigate(item.view)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                  id={`nav-item-${item.view}`}
                >
                  {item.label}
                  {item.badge && (
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Buttons (Desktop xl+) */}
          <div className="hidden xl:flex items-center gap-3">
            
            {/* User Session Status & Portal Button */}
            {userSession.role === 'admin' || userSession.role === 'superadmin' ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('admin-dashboard')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    currentView === 'admin-dashboard'
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                  }`}
                  id="btn-admin-portal"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>{userSession.role === 'superadmin' ? 'Super Admin CMS' : 'Panel Admin Redaksi'}</span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 transition-colors"
                  title="Logout Admin"
                  id="btn-logout-nav"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : userSession.role === 'author' ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('author-dashboard')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    currentView === 'author-dashboard'
                      ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-md'
                      : 'bg-sky-500/10 text-sky-300 border-sky-500/30 hover:bg-sky-500/20'
                  }`}
                  id="btn-author-portal"
                >
                  <User className="w-4 h-4 text-sky-400" />
                  <span>Portal Penulis ({userSession.authorName || 'Aktif'})</span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 transition-colors"
                  title="Logout Penulis"
                  id="btn-logout-author"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuthModal('author')}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 transition-colors"
                  id="btn-login-author"
                  title="Portal Login Penulis"
                >
                  <User className="w-3.5 h-3.5 text-sky-400" />
                  <span>Login Penulis</span>
                </button>
              </div>
            )}

            {/* Cart Icon Button */}
            {onOpenCart && (
              <button
                onClick={onOpenCart}
                className="relative p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 transition-colors flex items-center justify-center"
                title="Keranjang Belanja Buku"
                id="btn-cart-nav"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-extrabold text-[10px] flex items-center justify-center font-mono shadow-md animate-pulse">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Theme Toggle Button (Dark / Light Mode) */}
            <ThemeToggle variant="icon" />

            {/* Kirim Naskah CTA */}
            <button
              onClick={() => onNavigate('submit-manuscript')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-md shadow-amber-500/20 hover:shadow-amber-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              id="btn-kirim-naskah-nav"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Naskah</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex xl:hidden items-center gap-2">
            {/* Mobile Theme Toggle */}
            <ThemeToggle variant="icon" className="p-1.5" />

            {onOpenCart && (
              <button
                onClick={onOpenCart}
                className="relative p-2 rounded-lg bg-slate-800 text-amber-400 border border-slate-700"
                id="btn-cart-nav-mobile"
                aria-label="Buka Keranjang Belanja"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-bold text-[9px] flex items-center justify-center font-mono">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => {
                if (userSession.role === 'author') {
                  onNavigate('author-dashboard');
                } else if (userSession.role === 'admin' || userSession.role === 'superadmin') {
                  onNavigate('admin-dashboard');
                } else {
                  onOpenAuthModal('author');
                }
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg ${
                userSession.role === 'admin' || userSession.role === 'superadmin'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-sky-500 text-slate-950'
              }`}
              aria-label={userSession.role === 'guest' ? 'Login Penulis' : 'Buka Portal'}
            >
              {userSession.role === 'admin' || userSession.role === 'superadmin' ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5" />
                  <span>{userSession.role === 'author' ? 'Portal' : 'Penulis'}</span>
                </>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-2">
          {visibleNavItems.map((item) => (
            <button
              key={item.view}
              onClick={() => {
                onNavigate(item.view);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between ${
                currentView === item.view
                  ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
          
          {/* Mobile Mode Switcher (Dark & Light) */}
          <div className="pt-3 pb-1 border-t border-slate-800">
            <ThemeToggle variant="row" />
          </div>

          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            {userSession.role === 'admin' || userSession.role === 'superadmin' ? (
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    onNavigate('admin-dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{userSession.role === 'superadmin' ? 'Super Admin CMS' : 'Panel Admin Redaksi'}</span>
                </button>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar / Logout</span>
                </button>
              </div>
            ) : userSession.role === 'author' ? (
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    onNavigate('author-dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30"
                >
                  <User className="w-4 h-4" />
                  <span>Portal Penulis ({userSession.authorName || 'Aktif'})</span>
                </button>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar / Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  onOpenAuthModal('author');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30"
              >
                <User className="w-3.5 h-3.5" />
                <span>Login Penulis</span>
              </button>
            )}

            <button
              onClick={() => {
                onNavigate('submit-manuscript');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Naskah Baru</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
