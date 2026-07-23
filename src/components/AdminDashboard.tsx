import React, { useState } from 'react';
import { BookProject, BookProjectStatus, Book, Author, ViewMode, SiteCMSConfig, PublishingPackage, CMSFeatureItem, CMSNavItem } from '../types';
import { AdminBookCatalogManager } from './AdminBookCatalogManager';
import { AdminFinancialRoyaltyManager } from './AdminFinancialRoyaltyManager';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  UserCheck, 
  FileText, 
  Layers, 
  ShoppingBag, 
  Printer, 
  Award, 
  BarChart3, 
  ShieldAlert, 
  Settings, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  ChevronRight, 
  Edit, 
  Trash2,
  ExternalLink,
  MessageSquare,
  FileCode,
  Sparkles,
  Sliders,
  Eye,
  EyeOff,
  Save,
  Tag,
  ArrowUp,
  ArrowDown,
  GripVertical,
  RotateCcw,
  Layout,
  Type,
  ListOrdered
} from 'lucide-react';

interface AdminDashboardProps {
  projects: BookProject[];
  books: Book[];
  packages: PublishingPackage[];
  siteCMS: SiteCMSConfig;
  onNavigate: (view: ViewMode) => void;
  onUpdateProjectStatus?: (projectId: string, newStatus: BookProjectStatus) => void;
  onUpdateProjectDetails?: (updatedProject: BookProject) => void;
  onUpdateSiteCMS?: (updatedCMS: SiteCMSConfig) => void;
  onUpdateBooks?: (updatedBooks: Book[]) => void;
  onUpdatePackagePrice?: (packageId: string, newPrice: number) => void;
  onLogout?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  projects,
  books,
  packages,
  siteCMS,
  onNavigate,
  onUpdateProjectStatus,
  onUpdateProjectDetails,
  onUpdateSiteCMS,
  onUpdateBooks,
  onUpdatePackagePrice,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'projects' | 'cms' | 'packages' | 'isbn' | 'marketplace' | 'books' | 'royalties' | 'settings'
  >('cms');

  const [selectedProject, setSelectedProject] = useState<BookProject | null>(projects[0] || null);
  const [statusFilter, setStatusFilter] = useState<string>('Semua');

  // CMS Form state with initial values
  const [cmsForm, setCmsForm] = useState<SiteCMSConfig>(() => ({
    ...siteCMS,
    ctaHeadline: siteCMS.ctaHeadline || 'Siap Menerbitkan Buku Impian Anda Bersama CV Faqih?',
    ctaSubheadline: siteCMS.ctaSubheadline || 'Konsultasikan naskah Anda secara GRATIS dengan tim redaksi kami. Dapatkan penawaran paket terbit sesuai kebutuhan & budget.',
    navMenuItems: siteCMS.navMenuItems && siteCMS.navMenuItems.length > 0 
      ? siteCMS.navMenuItems 
      : [
          { id: 'nav-1', label: 'Beranda', view: 'home' as ViewMode, enabled: true },
          { id: 'nav-2', label: 'Tentang Kami', view: 'about' as ViewMode, enabled: siteCMS.navMenuVisibility?.about ?? true },
          { id: 'nav-3', label: 'Paket & Biaya', view: 'packages' as ViewMode, enabled: siteCMS.navMenuVisibility?.packages ?? true },
          { id: 'nav-4', label: 'Alur Penerbitan', view: 'workflow' as ViewMode, enabled: siteCMS.navMenuVisibility?.workflow ?? true },
          { id: 'nav-5', label: 'Katalog Buku', view: 'catalog' as ViewMode, enabled: siteCMS.navMenuVisibility?.catalog ?? true },
          { id: 'nav-6', label: 'Artikel & Edukasi', view: 'blog' as ViewMode, enabled: siteCMS.navMenuVisibility?.blog ?? true },
          { id: 'nav-7', label: 'FAQ', view: 'faq' as ViewMode, enabled: siteCMS.navMenuVisibility?.faq ?? true },
          { id: 'nav-8', label: 'Dokumen PRD', view: 'prd-document' as ViewMode, enabled: siteCMS.enablePRDMenu ?? false, badge: 'PRD' }
        ],
    featuresList: siteCMS.featuresList && siteCMS.featuresList.length > 0 
      ? siteCMS.featuresList 
      : [
          {
            id: 'feat-1',
            title: 'Legalitas ISBN Perpusnas RI',
            description: 'Pengurusan nomor ISBN resmi atas nama CV Faqih Karya Publishing yang terdaftar di database Perpustakaan Nasional.',
            iconName: 'Award',
            enabled: true
          },
          {
            id: 'feat-2',
            title: 'Layout & Cover Standar Gramedia',
            description: 'Tim desainer berpengalaman menata tata letak isi buku & konsep cover secara estetis dan profesional.',
            iconName: 'Sparkles',
            enabled: true
          },
          {
            id: 'feat-3',
            title: 'Distribusi Shopee & Tokopedia',
            description: 'Buku Anda dipasarkan secara online di Official Store marketplace Faqih Publishing dengan sistem POD.',
            iconName: 'ShoppingBag',
            enabled: true
          },
          {
            id: 'feat-4',
            title: 'Royalti Penulis Up to 100%',
            description: 'Skema royalti transparan dengan laporan penjualan bulanan dan pembayaran tepat waktu.',
            iconName: 'BarChart3',
            enabled: true
          }
        ]
  }));

  const [cmsSaveMsg, setCmsSaveMsg] = useState('');

  // New Feature modal state
  const [showAddFeatureModal, setShowAddFeatureModal] = useState(false);
  const [newFeatureTitle, setNewFeatureTitle] = useState('');
  const [newFeatureDesc, setNewFeatureDesc] = useState('');

  // Editable Project State
  const [editProjectNotes, setEditProjectNotes] = useState('');
  const [editIsbnNumber, setEditIsbnNumber] = useState('');
  const [editEditor, setEditEditor] = useState('');
  const [editDesigner, setEditDesigner] = useState('');

  // Helper functions for Navigation Item Reordering & Editing
  const moveNavItem = (index: number, direction: 'up' | 'down') => {
    const items = [...(cmsForm.navMenuItems || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const [moved] = items.splice(index, 1);
    items.splice(targetIndex, 0, moved);
    setCmsForm(prev => ({ ...prev, navMenuItems: items }));
  };

  const toggleNavItem = (id: string) => {
    const items = (cmsForm.navMenuItems || []).map(item => {
      if (item.id === id) {
        const nextState = !item.enabled;
        // Keep navMenuVisibility synced if mapped to a known view
        if (item.view === 'about' || item.view === 'packages' || item.view === 'workflow' || item.view === 'catalog' || item.view === 'blog' || item.view === 'faq') {
          setCmsForm(prev => ({
            ...prev,
            navMenuVisibility: {
              ...prev.navMenuVisibility,
              [item.view]: nextState
            }
          }));
        } else if (item.view === 'prd-document') {
          setCmsForm(prev => ({ ...prev, enablePRDMenu: nextState }));
        }
        return { ...item, enabled: nextState };
      }
      return item;
    });
    setCmsForm(prev => ({ ...prev, navMenuItems: items }));
  };

  const updateNavItemLabel = (id: string, newLabel: string) => {
    const items = (cmsForm.navMenuItems || []).map(item =>
      item.id === id ? { ...item, label: newLabel } : item
    );
    setCmsForm(prev => ({ ...prev, navMenuItems: items }));
  };

  // Helper functions for Features List Reordering & Editing
  const moveFeature = (index: number, direction: 'up' | 'down') => {
    const features = [...(cmsForm.featuresList || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= features.length) return;
    const [moved] = features.splice(index, 1);
    features.splice(targetIndex, 0, moved);
    setCmsForm(prev => ({ ...prev, featuresList: features }));
  };

  const toggleFeature = (id: string) => {
    const features = (cmsForm.featuresList || []).map(f =>
      f.id === id ? { ...f, enabled: !f.enabled } : f
    );
    setCmsForm(prev => ({ ...prev, featuresList: features }));
  };

  const updateFeature = (id: string, field: 'title' | 'description', val: string) => {
    const features = (cmsForm.featuresList || []).map(f =>
      f.id === id ? { ...f, [field]: val } : f
    );
    setCmsForm(prev => ({ ...prev, featuresList: features }));
  };

  const handleDeleteFeature = (id: string) => {
    const features = (cmsForm.featuresList || []).filter(f => f.id !== id);
    setCmsForm(prev => ({ ...prev, featuresList: features }));
  };

  const handleAddFeatureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeatureTitle.trim()) return;
    const newItem: CMSFeatureItem = {
      id: `feat-${Date.now()}`,
      title: newFeatureTitle,
      description: newFeatureDesc || 'Deskripsi keunggulan baru.',
      iconName: 'Sparkles',
      enabled: true
    };
    setCmsForm(prev => ({
      ...prev,
      featuresList: [...(prev.featuresList || []), newItem]
    }));
    setNewFeatureTitle('');
    setNewFeatureDesc('');
    setShowAddFeatureModal(false);
  };

  const allStatuses: BookProjectStatus[] = [
    'Draft',
    'Menunggu Editing',
    'Desain Cover',
    'Layout',
    'Approval Penulis',
    'Proses ISBN',
    'Upload Marketplace',
    'Cetak Vendor',
    'Selesai'
  ];

  const filteredProjects = projects.filter(p => {
    if (statusFilter === 'Semua') return true;
    return p.status === statusFilter;
  });

  const handleSaveCMS = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateSiteCMS) {
      onUpdateSiteCMS(cmsForm);
    }
    setCmsSaveMsg('Pengaturan website & susunan menu berhasil diperbarui!');
    setTimeout(() => setCmsSaveMsg(''), 3500);
  };

  const handleSaveProjectDetails = () => {
    if (!selectedProject || !onUpdateProjectDetails) return;
    const updated: BookProject = {
      ...selectedProject,
      notes: editProjectNotes || selectedProject.notes,
      isbnNumber: editIsbnNumber || selectedProject.isbnNumber,
      editorAssigned: editEditor || selectedProject.editorAssigned,
      designerAssigned: editDesigner || selectedProject.designerAssigned
    };
    onUpdateProjectDetails(updated);
    setSelectedProject(updated);
    alert('Detail proyek & catatan redaksi berhasil diperbarui!');
  };

  return (
    <div className="py-8 bg-slate-950 text-white min-h-screen border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="h-12 w-auto bg-white/10 backdrop-blur p-1.5 rounded-xl border border-sky-500/20 shadow-md flex items-center justify-center">
              <img 
                src="assets/Logo Faqih Publishing.png" 
                alt="Faqih Publishing Logo" 
                className="h-9 w-auto object-contain" 
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-sky-500 text-slate-950">
                  Faqih PMS v2.4 (CMS Active)
                </span>
                <span className="text-xs text-slate-400 font-mono">CV Faqih Karya Publishing</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                Panel Kontrol Admin & Redaksi
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('submit-manuscript')}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Input Naskah Baru</span>
            </button>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex border-b border-slate-800 overflow-x-auto py-4 gap-2 text-xs font-semibold">
          {[
            { id: 'cms', label: 'Manajemen Website & Menu (CMS)', icon: <Sliders className="w-4 h-4 text-sky-400" /> },
            { id: 'dashboard', label: 'Ringkasan Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
            { id: 'projects', label: 'Progres Naskah (9 Status)', icon: <Layers className="w-4 h-4" /> },
            { id: 'packages', label: 'Paket & Harga Terbit', icon: <Tag className="w-4 h-4" /> },
            { id: 'isbn', label: 'Modul ISBN Perpusnas', icon: <Award className="w-4 h-4" /> },
            { id: 'marketplace', label: 'Marketplace Shopee & Tokopedia', icon: <ShoppingBag className="w-4 h-4" /> },
            { id: 'books', label: 'Katalog Buku Terbit', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'royalties', label: 'Laporan Keuangan & Royalti', icon: <BarChart3 className="w-4 h-4" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 0: ENHANCED CONTENT EDITOR (CMS & MENU REORDER) */}
        {activeTab === 'cms' && (
          <div className="pt-8 space-y-8 animate-fadeIn">
            
            {/* Save Notification Banner */}
            {cmsSaveMsg && (
              <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{cmsSaveMsg}</span>
                </div>
                <span className="text-[10px] text-emerald-400/80 font-mono">Perubahan Live Aktif</span>
              </div>
            )}

            <form onSubmit={handleSaveCMS} className="space-y-8">
              
              {/* CMS Header Bar */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-bold uppercase tracking-wider">
                      Editor Konten Interaktif
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Live Sync Active</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-2">
                    Visual Content & Menu Reorder Editor
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                    Edit slogan landing page secara live, reorder & atur visibilitas menu topbar, serta susun ulang daftar keunggulan dengan antarmuka sortable.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCmsForm(siteCMS);
                      alert('Form CMS dikembalikan ke data awal!');
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 transform hover:-translate-y-0.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan Website</span>
                  </button>
                </div>
              </div>

              {/* 1. Live Slogans & Landing Page Headlines */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Type className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">1. Live Slogans & Teks Landing Page</h3>
                    <p className="text-xs text-slate-400">Atur headline utama, slogan brand, dan teks ajakan bertindak (CTA).</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Nama Brand Penerbit</label>
                    <input
                      type="text"
                      value={cmsForm.brandName}
                      onChange={(e) => setCmsForm({ ...cmsForm, brandName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-sky-500"
                      placeholder="e.g. Faqih Publishing"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Nama Badan Hukum Resmi (PT / CV)</label>
                    <input
                      type="text"
                      value={cmsForm.companyLegalName}
                      onChange={(e) => setCmsForm({ ...cmsForm, companyLegalName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold focus:outline-none focus:border-sky-500"
                      placeholder="e.g. CV Faqih Karya Publishing"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Tagline / Slogan Utama Website</label>
                    <input
                      type="text"
                      value={cmsForm.tagline}
                      onChange={(e) => setCmsForm({ ...cmsForm, tagline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-300 font-medium focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Judul Headline Hero (Banner Utama)</label>
                    <input
                      type="text"
                      value={cmsForm.heroHeadline}
                      onChange={(e) => setCmsForm({ ...cmsForm, heroHeadline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-serif text-sm focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Sub-Headline Paragraf Hero</label>
                    <textarea
                      rows={3}
                      value={cmsForm.heroSubheadline}
                      onChange={(e) => setCmsForm({ ...cmsForm, heroSubheadline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-sky-500 leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Judul Banner CTA Bottom</label>
                    <input
                      type="text"
                      value={cmsForm.ctaHeadline}
                      onChange={(e) => setCmsForm({ ...cmsForm, ctaHeadline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Sub-Headline Banner CTA</label>
                    <input
                      type="text"
                      value={cmsForm.ctaSubheadline}
                      onChange={(e) => setCmsForm({ ...cmsForm, ctaSubheadline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Sortable Navigation Menu Manager */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      <ListOrdered className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">2. Susunan Menu Navigasi & Visibilitas (Sortable)</h3>
                      <p className="text-xs text-slate-400">Gunakan tombol Panah Atas/Bawah untuk mengatur urutan menu di topbar, dan saklar untuk tampilkan/sembunyikan.</p>
                    </div>
                  </div>

                  <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-sky-300">
                    Menu Aktif: {(cmsForm.navMenuItems || []).filter(m => m.enabled).length} / {(cmsForm.navMenuItems || []).length}
                  </div>
                </div>

                <div className="space-y-3">
                  {(cmsForm.navMenuItems || []).map((navItem, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === (cmsForm.navMenuItems?.length || 0) - 1;

                    return (
                      <div
                        key={navItem.id}
                        className={`p-3 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          navItem.enabled
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-950/50 border-slate-900 text-slate-500 opacity-70'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="text-slate-600 cursor-grab active:cursor-grabbing p-1">
                            <GripVertical className="w-4 h-4" />
                          </div>

                          <span className="font-mono text-xs text-slate-500 w-6">#{idx + 1}</span>

                          {/* Editable Menu Label */}
                          <div className="flex-1 max-w-sm">
                            <input
                              type="text"
                              value={navItem.label}
                              onChange={(e) => updateNavItemLabel(navItem.id, e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                            />
                          </div>

                          {navItem.badge && (
                            <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold border border-sky-500/30">
                              {navItem.badge}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800/60">
                          {/* Move Buttons */}
                          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                            <button
                              type="button"
                              disabled={isFirst}
                              onClick={() => moveNavItem(idx, 'up')}
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                              title="Pindahkan ke atas"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={isLast}
                              onClick={() => moveNavItem(idx, 'down')}
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                              title="Pindahkan ke bawah"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Visibility Toggle Button */}
                          <button
                            type="button"
                            onClick={() => toggleNavItem(navItem.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                              navItem.enabled
                                ? 'bg-sky-500/10 text-sky-300 border-sky-500/30 hover:bg-sky-500/20'
                                : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                            }`}
                          >
                            {navItem.enabled ? (
                              <>
                                <Eye className="w-3.5 h-3.5 text-sky-400" />
                                <span>Tampil</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Sembunyi</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Sortable Feature Cards & Value Props Manager */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">3. Urutan Fitur & Keunggulan Layanan</h3>
                      <p className="text-xs text-slate-400">Atur urutan kartu keunggulan yang tampil di Landing Page. Tambahkan fitur baru secara fleksibel.</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddFeatureModal(true)}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Fitur Baru</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {(cmsForm.featuresList || []).map((feat, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === (cmsForm.featuresList?.length || 0) - 1;

                    return (
                      <div
                        key={feat.id}
                        className={`p-4 rounded-2xl border transition-all space-y-3 ${
                          feat.enabled
                            ? 'bg-slate-950 border-slate-800'
                            : 'bg-slate-950/50 border-slate-900 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="text-slate-600 p-1 cursor-grab">
                              <GripVertical className="w-4 h-4" />
                            </div>
                            <span className="font-mono text-xs text-slate-500">Fitur #{idx + 1}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Move Up / Move Down */}
                            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                              <button
                                type="button"
                                disabled={isFirst}
                                onClick={() => moveFeature(idx, 'up')}
                                className="p-1 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isLast}
                                onClick={() => moveFeature(idx, 'down')}
                                className="p-1 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Visibility Toggle */}
                            <button
                              type="button"
                              onClick={() => toggleFeature(feat.id)}
                              className={`p-1.5 rounded-lg border text-xs ${
                                feat.enabled
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                  : 'bg-slate-900 text-slate-500 border-slate-800'
                              }`}
                            >
                              {feat.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteFeature(feat.id)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs"
                              title="Hapus Fitur Ini"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Title & Description Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="sm:col-span-1 space-y-1">
                            <label className="text-[11px] font-semibold text-slate-400 block">Judul Keunggulan</label>
                            <input
                              type="text"
                              value={feat.title}
                              onChange={(e) => updateFeature(feat.id, 'title', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-semibold focus:outline-none focus:border-sky-500"
                            />
                          </div>
                          <div className="sm:col-span-2 space-y-1">
                            <label className="text-[11px] font-semibold text-slate-400 block">Deskripsi Penjelas</label>
                            <input
                              type="text"
                              value={feat.description}
                              onChange={(e) => updateFeature(feat.id, 'description', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 focus:outline-none focus:border-sky-500"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Official Contact & Redaksi Info */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">4. Kontak & Alamat Resmi Redaksi</h3>
                    <p className="text-xs text-slate-400">Pembaruan nomor WhatsApp penerimaan naskah dan email support.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Nomor WhatsApp Redaksi (Format: 628xxx)</label>
                    <input
                      type="text"
                      value={cmsForm.whatsappNumber}
                      onChange={(e) => setCmsForm({ ...cmsForm, whatsappNumber: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-mono font-semibold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Email Redaksi</label>
                    <input
                      type="email"
                      value={cmsForm.email}
                      onChange={(e) => setCmsForm({ ...cmsForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Alamat Gedung Penerbit</label>
                    <input
                      type="text"
                      value={cmsForm.address}
                      onChange={(e) => setCmsForm({ ...cmsForm, address: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              </div>

              {/* 5. Live Website Preview Box */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Layout className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-white">Pratinjau Tampilan Live Website</h3>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Simulasi Tampilan Desktop</span>
                </div>

                <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-6">
                  {/* Topbar Simulation */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-amber-400">{cmsForm.brandName || 'Faqih Publishing'}</span>
                      <span className="text-[10px] text-slate-500 font-mono">({cmsForm.companyLegalName})</span>
                    </div>

                    <div className="hidden md:flex items-center gap-3 text-[11px] font-medium text-slate-300">
                      {(cmsForm.navMenuItems || []).filter(m => m.enabled).map(item => (
                        <span key={item.id} className="px-2 py-0.5 rounded hover:bg-slate-800">
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Hero Simulation */}
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 text-center space-y-3">
                    <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 inline-block">
                      {cmsForm.tagline}
                    </span>
                    <h1 className="font-serif text-xl sm:text-2xl font-bold text-white leading-tight">
                      {cmsForm.heroHeadline}
                    </h1>
                    <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
                      {cmsForm.heroSubheadline}
                    </p>
                  </div>

                  {/* Features Grid Simulation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                    {(cmsForm.featuresList || []).filter(f => f.enabled).map((feat, i) => (
                      <div key={feat.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                        <span className="text-[10px] font-mono text-amber-400">#0{i + 1}</span>
                        <h4 className="text-xs font-bold text-white">{feat.title}</h4>
                        <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">{feat.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Submit Action */}
              <div className="flex items-center justify-end gap-4 pt-4">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transform hover:-translate-y-0.5"
                >
                  <Save className="w-5 h-5" />
                  <span>Simpan Perubahan Website Sekarang</span>
                </button>
              </div>

            </form>

            {/* Add Feature Modal */}
            {showAddFeatureModal && (
              <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 max-w-md w-full space-y-6 shadow-2xl animate-scaleIn">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <span>Tambah Keunggulan Baru</span>
                    </h3>
                    <button
                      onClick={() => setShowAddFeatureModal(false)}
                      className="text-slate-400 hover:text-white text-xs font-mono p-1"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleAddFeatureSubmit} className="space-y-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300 block">Judul Keunggulan / Fitur</label>
                      <input
                        type="text"
                        required
                        value={newFeatureTitle}
                        onChange={(e) => setNewFeatureTitle(e.target.value)}
                        placeholder="e.g. Layanan Express 7 Hari"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300 block">Deskripsi Penjelas Singkat</label>
                      <textarea
                        rows={3}
                        value={newFeatureDesc}
                        onChange={(e) => setNewFeatureDesc(e.target.value)}
                        placeholder="Deskripsikan secara detail keuntungan bagi penulis..."
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="pt-3 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowAddFeatureModal(false)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                      >
                        Tambah Fitur
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 1: OVERVIEW DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="pt-8 space-y-8">
            
            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400 font-medium">Proyek Naskah Aktif</span>
                <p className="font-serif text-3xl font-extrabold text-amber-400 mt-2">{projects.length}</p>
                <span className="text-[11px] text-emerald-400 mt-1 block">4 naskah disetujui minggu ini</span>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400 font-medium">Pengajuan ISBN Perpusnas</span>
                <p className="font-serif text-3xl font-extrabold text-white mt-2">12</p>
                <span className="text-[11px] text-amber-400 mt-1 block">2 resi menunggu approval</span>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400 font-medium">Order Cetak Vendor</span>
                <p className="font-serif text-3xl font-extrabold text-white mt-2">8</p>
                <span className="text-[11px] text-slate-400 mt-1 block">Vendor Offset & POD</span>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400 font-medium">Total Terjual (Kopi Buku)</span>
                <p className="font-serif text-3xl font-extrabold text-emerald-400 mt-2">1,310</p>
                <span className="text-[11px] text-emerald-400 mt-1 block">Royalti siap ditransfer</span>
              </div>
            </div>

            {/* Status Breakdown Pipeline */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <h3 className="font-serif text-xl font-bold text-white">
                Pipelines Proyek Naskah (9 Status Real-Time)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-3">
                {allStatuses.map(st => {
                  const count = projects.filter(p => p.status === st).length;
                  return (
                    <div key={st} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-center space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block truncate">{st}</span>
                      <p className="font-mono text-xl font-bold text-amber-400">{count}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Projects Quick Table */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-white">Monitoring Proyek Buku Terbaru</h3>
                <button onClick={() => setActiveTab('projects')} className="text-xs text-amber-400 hover:underline">
                  Lihat Semua Proyek →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="p-3">No. Proyek</th>
                      <th className="p-3">Judul Buku</th>
                      <th className="p-3">Penulis</th>
                      <th className="p-3">Paket</th>
                      <th className="p-3">Status Operasional</th>
                      <th className="p-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {projects.map(p => (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-mono text-amber-400 font-bold">{p.projectNumber}</td>
                        <td className="p-3 font-bold text-white">{p.title}</td>
                        <td className="p-3 text-slate-300">{p.authorName}</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">{p.selectedPackage}</span></td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => {
                              setSelectedProject(p);
                              setActiveTab('projects');
                            }}
                            className="text-amber-400 hover:underline font-semibold"
                          >
                            Edit Proyek
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: PROJECTS MANAGEMENT (9 STATUS) */}
        {activeTab === 'projects' && (
          <div className="pt-8 space-y-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Filter Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                >
                  <option value="Semua">Semua 9 Status</option>
                  {allStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <span className="text-xs text-slate-400">
                Menampilkan <strong>{filteredProjects.length}</strong> proyek
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Project List */}
              <div className="lg:col-span-5 space-y-3">
                {filteredProjects.map(p => {
                  const isSelected = selectedProject?.id === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelectedProject(p);
                        setEditProjectNotes(p.notes || '');
                        setEditIsbnNumber(p.isbnNumber || '');
                        setEditEditor(p.editorAssigned || '');
                        setEditDesigner(p.designerAssigned || '');
                      }}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs font-bold text-amber-400">{p.projectNumber}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-amber-300">
                          {p.status}
                        </span>
                      </div>
                      <h4 className="font-serif text-sm font-bold text-white">{p.title}</h4>
                      <p className="text-xs text-slate-400 mt-1">Penulis: {p.authorName}</p>
                    </div>
                  );
                })}
              </div>

              {/* Selected Project Status Editor */}
              {selectedProject && (
                <div className="lg:col-span-7 bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-amber-400">{selectedProject.projectNumber}</span>
                      <h3 className="font-serif text-2xl font-bold text-white">{selectedProject.title}</h3>
                      <p className="text-xs text-slate-400">Penulis: {selectedProject.authorName} ({selectedProject.authorEmail})</p>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-amber-500 text-slate-950 font-bold">
                      {selectedProject.selectedPackage}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2">
                        Ubah Status Operasional Proyek (9 Tahap):
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        {allStatuses.map(st => {
                          const isCurrent = selectedProject.status === st;
                          return (
                            <button
                              key={st}
                              onClick={() => {
                                if (onUpdateProjectStatus) {
                                  onUpdateProjectStatus(selectedProject.id, st);
                                }
                                setSelectedProject({ ...selectedProject, status: st });
                              }}
                              className={`p-2.5 rounded-xl border font-bold transition-all text-left ${
                                isCurrent
                                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-4 border-t border-slate-800">
                      <div className="space-y-1">
                        <label className="text-slate-400 block font-semibold">Editor Bertugas</label>
                        <input
                          type="text"
                          value={editEditor || selectedProject.editorAssigned || ''}
                          onChange={(e) => setEditEditor(e.target.value)}
                          placeholder="Dian Permana (Senior Editor)"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-400 block font-semibold">Desainer Cover & Layouter</label>
                        <input
                          type="text"
                          value={editDesigner || selectedProject.designerAssigned || ''}
                          onChange={(e) => setEditDesigner(e.target.value)}
                          placeholder="Fajri Art Studio"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1 text-xs">
                      <label className="text-slate-400 block font-semibold">Nomor Registrasi ISBN Perpusnas</label>
                      <input
                        type="text"
                        value={editIsbnNumber || selectedProject.isbnNumber || ''}
                        onChange={(e) => setEditIsbnNumber(e.target.value)}
                        placeholder="978-623-xxxx-x-x"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 font-mono font-bold focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1 text-xs">
                      <label className="text-slate-400 block font-semibold">Catatan Redaksi untuk Penulis (Muncul di Portal Penulis)</label>
                      <textarea
                        rows={3}
                        value={editProjectNotes || selectedProject.notes || ''}
                        onChange={(e) => setEditProjectNotes(e.target.value)}
                        placeholder="Tuliskan perkembangan naskah..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={handleSaveProjectDetails}
                      className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Perubahan Proyek & Notifikasi Penulis</span>
                    </button>

                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 3: PACKAGES & PRICES EDITOR */}
        {activeTab === 'packages' && (
          <div className="pt-8 space-y-6">
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="font-serif text-2xl font-bold text-white">Manajemen Paket & Tarif Penerbitan</h3>
                <p className="text-xs text-slate-400">Atur harga paket penerbitan buku secara langsung.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {packages.map(pkg => (
                  <div key={pkg.id} className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
                      {pkg.name}
                    </span>
                    <p className="text-xs text-slate-400">{pkg.tagline}</p>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-400 block">Harga Paket (Rp)</label>
                      <input
                        type="number"
                        defaultValue={pkg.price}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val > 0 && onUpdatePackagePrice) {
                            onUpdatePackagePrice(pkg.id, val);
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-amber-400 font-bold text-sm focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-400">
                      <p>• Cetak: {pkg.includedCopies} Eksemplar</p>
                      <p>• Pengerjaan: {pkg.turnaroundTime}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ISBN MODULE */}
        {activeTab === 'isbn' && (
          <div className="pt-8 space-y-6">
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-amber-400" />
                <span>Modul Integrasi & Pengajuan ISBN Perpusnas RI</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                Modul ini menyimpan draf berkas persyarat ISBN (Verso, Kata Pengantar, Daftar Isi, Sampel Bab, & Surat Keaslian Naskah) yang diunggah ke portal resmi Perpusnas RI.
              </p>

              <div className="overflow-x-auto pt-4">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="p-3">Judul Buku</th>
                      <th className="p-3">Penulis</th>
                      <th className="p-3">Nomor Resi ISBN</th>
                      <th className="p-3">Status Perpusnas</th>
                      <th className="p-3">Surat Keaslian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {projects.map(p => (
                      <tr key={p.id}>
                        <td className="p-3 font-bold text-white">{p.title}</td>
                        <td className="p-3">{p.authorName}</td>
                        <td className="p-3 font-mono text-amber-400 font-bold">{p.isbnNumber || 'R-2026-9912'}</td>
                        <td className="p-3"><span className="text-emerald-400 font-semibold">Approved / Terdaftar</span></td>
                        <td className="p-3"><span className="text-slate-400 underline cursor-pointer">Lihat Dokumen</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: MARKETPLACE MODULE */}
        {activeTab === 'marketplace' && (
          <div className="pt-8 space-y-6">
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-amber-400" />
                <span>Manajemen Integrasi Shopee & Tokopedia Official</span>
              </h3>
              <p className="text-xs text-slate-300 max-w-2xl">
                Atur link produk etalase Shopee & Tokopedia Faqih Store untuk setiap buku terbitan agar muncul di katalog web.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                {books.map(b => (
                  <div key={b.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-4">
                    <img src={b.coverImage} alt={b.title} className="w-16 h-20 object-cover rounded-lg" />
                    <div className="space-y-1 text-xs">
                      <h4 className="font-bold text-white">{b.title}</h4>
                      <p className="text-slate-400">ISBN: {b.isbn}</p>
                      <div className="flex items-center gap-2 pt-2">
                        <a href={b.shopeeUrl} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-amber-400 hover:underline flex items-center gap-1">
                          Shopee <ExternalLink className="w-3 h-3" />
                        </a>
                        <a href={b.tokopediaUrl} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-emerald-400 hover:underline flex items-center gap-1">
                          Tokopedia <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: BOOKS CATALOG MANAGER */}
        {activeTab === 'books' && (
          <AdminBookCatalogManager
            books={books}
            onUpdateBooks={onUpdateBooks}
          />
        )}

        {/* TAB 7: ROYALTIES & FINANCIAL REPORT */}
        {activeTab === 'royalties' && (
          <AdminFinancialRoyaltyManager />
        )}

      </div>
    </div>
  );
};

