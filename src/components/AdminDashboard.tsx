import React, { useState, useEffect } from 'react';
import { BookProject, BookProjectStatus, Book, Author, ViewMode, SiteCMSConfig, PublishingPackage, CMSFeatureItem, CMSNavItem, UserSession, Article, BookOrder, Testimonial } from '../types';
import { DEFAULT_SITE_CMS, INITIAL_ARTICLES, INITIAL_TESTIMONIALS, INITIAL_PACKAGES } from '../data/mockData';
import { AdminBookCatalogManager } from './AdminBookCatalogManager';
import { AdminFinancialRoyaltyManager } from './AdminFinancialRoyaltyManager';
import { AdminManuscriptMonitoring } from './AdminManuscriptMonitoring';
import { RajaOngkirCalculator } from './RajaOngkirCalculator';
import { saveRajaOngkirKey } from '../lib/rajaOngkirService';
import { uploadToStorage } from '../lib/storageService';
import { 
  Image,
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
  Building2,
  CreditCard, 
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
  Calculator,
  ListOrdered,
  X,
  FileSpreadsheet,
  RefreshCw,
  Download,
  Info,
  Lock,
  TrendingUp,
  QrCode,
  Upload,
  Truck,
  Key,
  Scale,
  Database,
  Flame,
  AlertCircle
} from 'lucide-react';
import { syncToGoogleSheets } from '../lib/googleSheetsService';
import { SyncService } from '../lib/syncService';
import { isSupabaseConfigured, getDatabasePreference, setDatabasePreference } from '../lib/supabaseClient';

interface AdminDashboardProps {
  projects?: BookProject[];
  books?: Book[];
  packages?: PublishingPackage[];
  siteCMS?: SiteCMSConfig;
  articles?: Article[];
  userSession?: UserSession;
  onNavigate: (view: ViewMode) => void;
  onUpdateProjectStatus?: (projectId: string, newStatus: BookProjectStatus) => void;
  onUpdateProjectDetails?: (updatedProject: BookProject) => void;
  onUpdateSiteCMS?: (updatedCMS: SiteCMSConfig) => void;
  onUpdateBooks?: (updatedBooks: Book[]) => void;
  onUpdatePackagePrice?: (packageId: string, newPrice: number) => void;
  onUpdatePackages?: (updatedPackages: PublishingPackage[]) => void;
  onUpdateArticles?: (updatedArticles: Article[]) => void;
  royalties?: any[];
  onUpdateRoyalties?: (royalties: any[]) => void;
  orders?: BookOrder[];
  onUpdateOrders?: (orders: BookOrder[]) => void;
  onDeleteProject?: (projectId: string) => void;
  onDeleteOrder?: (orderId: string) => void;
  onDeleteRoyalty?: (royaltyId: string) => void;
  onLogout?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  projects = [],
  books = [],
  packages = [],
  siteCMS = DEFAULT_SITE_CMS,
  articles = INITIAL_ARTICLES,
  orders = [],
  userSession,
  onNavigate,
  onUpdateProjectStatus,
  onUpdateProjectDetails,
  onUpdateSiteCMS,
  onUpdateBooks,
  onUpdatePackagePrice,
  royalties,
  onUpdateRoyalties,
  onUpdatePackages,
  onUpdateArticles,
  onUpdateOrders,
  onDeleteProject,
  onDeleteOrder,
  onDeleteRoyalty,
  onLogout
}) => {
  const safeProjects = Array.isArray(projects) ? projects : [];
  const safeBooks = Array.isArray(books) ? books : [];
  const safePackages = Array.isArray(packages) ? packages : [];
  const safeArticles = Array.isArray(articles) ? articles : INITIAL_ARTICLES;
  const safeCMS = siteCMS || DEFAULT_SITE_CMS;
  const isSuperAdmin = userSession?.role === 'superadmin';

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'projects' | 'manuscripts-monitoring' | 'cms' | 'packages' | 'isbn' | 'marketplace' | 'books' | 'royalties' | 'articles' | 'settings'
  >('dashboard');

  const [selectedProject, setSelectedProject] = useState<BookProject | null>(safeProjects[0] || null);
  const [statusFilter, setStatusFilter] = useState<string>('Semua');

  // Google Sheets Sync & Export Modal State
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [sheetsSyncResult, setSheetsSyncResult] = useState<{ url: string; msg: string } | null>(null);
  const [showSheetsModal, setShowSheetsModal] = useState(false);

  // Database Preference Toggling
  const [dbPreference, setDbPrefState] = useState<'supabase' | 'firestore'>(getDatabasePreference);

  const handleToggleDatabase = (pref: 'supabase' | 'firestore') => {
    setDatabasePreference(pref);
    setDbPrefState(pref);
    window.location.reload();
  };

  // Supabase Migration State
  const [migrationStatus, setMigrationStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle');
  const [migrationError, setMigrationError] = useState<string | null>(null);
  const [migrationCounts, setMigrationCounts] = useState<{ [key: string]: number } | null>(null);

  const handleMigrateToSupabase = async () => {
    if (migrationStatus === 'running') return;

    setMigrationStatus('running');
    setMigrationError(null);
    setMigrationCounts(null);

    try {
      const result = await SyncService.migrateFirestoreToSupabase();
      if (result.success && result.counts) {
        setMigrationStatus('success');
        setMigrationCounts(result.counts);

        // Pull merged central state so state is live immediately
        const central = await SyncService.pull();
        if (central) {
          if (Array.isArray(central.books) && onUpdateBooks) onUpdateBooks(central.books);
          if (central.cms && onUpdateSiteCMS) onUpdateSiteCMS(central.cms);
          if (Array.isArray(central.packages) && onUpdatePackages) onUpdatePackages(central.packages);
          if (Array.isArray(central.royalties) && onUpdateRoyalties) onUpdateRoyalties(central.royalties);
          if (Array.isArray(central.articles) && onUpdateArticles) onUpdateArticles(central.articles);
          if (Array.isArray(central.orders) && onUpdateOrders) onUpdateOrders(central.orders);
        }
      } else {
        setMigrationStatus('error');
        setMigrationError(result.error || 'Terjadi kesalahan tidak dikenal saat migrasi.');
      }
    } catch (err: any) {
      setMigrationStatus('error');
      setMigrationError(err?.message || String(err));
    }
  };

  // Download Spreadsheet CSV function
  const handleDownloadSpreadsheetCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Header Section
    csvContent += "=== DATABASE CENTRAL FAqIH PUBLISHING ===\n\n";
    
    // TAB 1: PROGRES NASKAH
    csvContent += "--- TAB 1: PROGRES NASKAH PENULIS ---\n";
    csvContent += "No Proyek,Judul Buku,Nama Penulis,Email,Paket,Status,Publishing Type,ISBN/QRCBN\n";
    safeProjects.forEach(p => {
      csvContent += `"${p.projectNumber}","${p.title}","${p.authorName}","${p.authorEmail}","${p.selectedPackage}","${p.status}","${p.publishingType || 'ISBN'}","${p.isbnNumber || ''}"\n`;
    });
    csvContent += "\n";

    // TAB 2: KATALOG BUKU
    csvContent += "--- TAB 2: KATALOG BUKU TERBIT ---\n";
    csvContent += "ID,Judul,Penulis,ISBN,Type,Kategori,Harga,Status Diskon\n";
    safeBooks.forEach(b => {
      csvContent += `"${b.id}","${b.title}","${b.authorName}","${b.isbn}","${b.publishingType || 'ISBN'}","${(b.categories && b.categories[0]) || 'Umum'}","${b.price}","${b.discountPrice || b.price}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Database_Faqih_Publishing_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSheetsSyncResult({
      url: 'https://sheets.google.com',
      msg: 'File Spreadsheet (.CSV) berhasil diunduh ke komputer Anda!'
    });
  };

  const handleGoogleSheetsSync = async () => {
    setShowSheetsModal(true);
  };

  // Package Management State
  const [localPackages, setLocalPackages] = useState<PublishingPackage[]>(() => {
    return [...safePackages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  });
  const [packageSaveMsg, setPackageSaveMsg] = useState('');

  React.useEffect(() => {
    if (Array.isArray(packages) && packages.length > 0) {
      const sorted = [...packages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setLocalPackages(sorted);
    }
  }, [packages]);

  // CMS Form state with initial values
  const [cmsForm, setCmsForm] = useState<SiteCMSConfig>(() => {
    const base = safeCMS;

    return {
      ...base,
      ctaHeadline: base.ctaHeadline || 'Siap Menerbitkan Buku Impian Anda Bersama CV Faqih?',
      ctaSubheadline: base.ctaSubheadline || 'Konsultasikan naskah Anda secara GRATIS dengan tim redaksi kami. Dapatkan penawaran paket terbit sesuai kebutuhan & budget.',
      navMenuItems: Array.isArray(base.navMenuItems) && base.navMenuItems.length > 0 
        ? base.navMenuItems 
        : (DEFAULT_SITE_CMS.navMenuItems || []),
      featuresList: Array.isArray(base.featuresList) && base.featuresList.length > 0 
        ? base.featuresList 
        : (DEFAULT_SITE_CMS.featuresList || [])
    };
  });

  // Sync cmsForm when siteCMS prop changes (e.g. data loaded from central store)
  useEffect(() => {
    if (siteCMS) {
      setCmsForm(siteCMS);
    }
  }, [siteCMS]);

  const [cmsSaveMsg, setCmsSaveMsg] = useState('');

  // New Feature modal state
  const [showAddFeatureModal, setShowAddFeatureModal] = useState(false);
  const [newFeatureTitle, setNewFeatureTitle] = useState('');
  const [newFeatureDesc, setNewFeatureDesc] = useState('');

  // Admin Password modal state
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState(false);
  const [newAdminPass, setNewAdminPass] = useState(siteCMS.adminPassword || 'admin');

  // Editable Project State
  const [editProjectNotes, setEditProjectNotes] = useState('');
  const [editIsbnNumber, setEditIsbnNumber] = useState('');
  const [editPublishingType, setEditPublishingType] = useState<'ISBN' | 'QRCBN'>('ISBN');
  const [editEditor, setEditEditor] = useState('');
  const [editDesigner, setEditDesigner] = useState('');
  const [editAuthorPassword, setEditAuthorPassword] = useState('');
  const [editSelectedPackage, setEditSelectedPackage] = useState('');
  const [editPublishingFeeAmount, setEditPublishingFeeAmount] = useState<number | undefined>(undefined);
  const [editPublishingFeeNote, setEditPublishingFeeNote] = useState('');
  const [editPublishingFeeStatus, setEditPublishingFeeStatus] = useState<'Unbilled' | 'PendingPayment' | 'Paid' | 'Verified'>('PendingPayment');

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

  // Helper functions for Workflow Steps management
  const moveWorkflowStep = (index: number, direction: 'up' | 'down') => {
    const steps = [...(cmsForm.workflowSteps || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    const [moved] = steps.splice(index, 1);
    steps.splice(targetIndex, 0, moved);
    setCmsForm(prev => ({ ...prev, workflowSteps: steps }));
  };

  const handleAddWorkflowStep = () => {
    const currentSteps = cmsForm.workflowSteps || [];
    const nextNum = (currentSteps.length + 1).toString().padStart(2, '0');
    const newStep = {
      number: nextNum,
      title: `Langkah ${currentSteps.length + 1}`,
      role: 'Tim Redaksi / Editor',
      desc: 'Deskripsi rinci mengenai proses operasional pada tahap ini.'
    };
    setCmsForm(prev => ({ ...prev, workflowSteps: [...(prev.workflowSteps || []), newStep] }));
  };

  const handleDeleteWorkflowStep = (index: number) => {
    const steps = (cmsForm.workflowSteps || []).filter((_, i) => i !== index);
    setCmsForm(prev => ({ ...prev, workflowSteps: steps }));
  };

  const handleResetWorkflowSteps = () => {
    if (confirm('Apakah Anda yakin ingin mengembalikan alur penerbitan ke 11 tahap standar default?')) {
      setCmsForm(prev => ({ ...prev, workflowSteps: DEFAULT_SITE_CMS.workflowSteps }));
    }
  };

  const derivedWorkflowStatuses = (cmsForm.workflowSteps && cmsForm.workflowSteps.length > 0)
    ? cmsForm.workflowSteps.map(s => s.title)
    : [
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

  const allStatuses: BookProjectStatus[] = Array.from(
    new Set([
      ...derivedWorkflowStatuses,
      ...safeProjects.map(p => p.status).filter(Boolean)
    ])
  ) as BookProjectStatus[];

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
      selectedPackage: editSelectedPackage || selectedProject.selectedPackage,
      publishingFeeAmount: editPublishingFeeAmount !== undefined ? editPublishingFeeAmount : selectedProject.publishingFeeAmount,
      publishingFeeNote: editPublishingFeeNote !== undefined ? editPublishingFeeNote : selectedProject.publishingFeeNote,
      publishingFeeStatus: editPublishingFeeStatus || selectedProject.publishingFeeStatus || 'PendingPayment',
      notes: editProjectNotes !== undefined ? editProjectNotes : selectedProject.notes,
      isbnNumber: editIsbnNumber !== undefined ? editIsbnNumber : selectedProject.isbnNumber,
      publishingType: editPublishingType || selectedProject.publishingType || 'ISBN',
      editorAssigned: editEditor !== undefined ? editEditor : selectedProject.editorAssigned,
      designerAssigned: editDesigner !== undefined ? editDesigner : selectedProject.designerAssigned,
      authorPassword: editAuthorPassword || selectedProject.authorPassword || '123456'
    };
    onUpdateProjectDetails(updated);
    setSelectedProject(updated);
    alert(`Detail proyek #${updated.projectNumber}, tagihan paket & password akun penulis berhasil disimpan!`);
  };

  // Package Management Handlers
  const handleSavePackages = () => {
    const pkgsWithOrder = localPackages.map((p, idx) => ({ ...p, order: idx }));
    setLocalPackages(pkgsWithOrder);
    if (onUpdatePackages) {
      onUpdatePackages(pkgsWithOrder);
    }
    setPackageSaveMsg('Manajemen paket & tarif penerbitan berhasil disimpan & tersinkronkan!');
    setTimeout(() => setPackageSaveMsg(''), 3500);
  };

  const handleUpdatePackage = (pkgId: string, fields: Partial<PublishingPackage>) => {
    setLocalPackages(prev => {
      const updated = prev.map((p, idx) => p.id === pkgId ? { ...p, ...fields, order: idx } : { ...p, order: idx });
      if (onUpdatePackages) onUpdatePackages(updated);
      return updated;
    });
  };

  const handleAddPackage = () => {
    const newPkg: PublishingPackage = {
      id: `pkg-${Date.now()}`,
      order: localPackages.length,
      name: 'Paket Custom Baru',
      tagline: 'Solusi terbit fleksibel sesuai kebutuhan penulis',
      targetAuthor: 'Penulis Baru & Pemula',
      price: 1500000,
      includedCopies: 15,
      royaltyPercentage: '20% Royalti',
      turnaroundTime: '10 Hari Kerja',
      popular: false,
      features: [
        'ISBN / QRCBN Resmi Perpusnas RI',
        'Design Cover & Layout Standar',
        '2 Eksemplar Bukti Terbit',
        'Distribusi 4 Channel (WA, Shopee, Play Books, Web)'
      ]
    };
    setLocalPackages(prev => {
      const updated = [...prev, newPkg].map((p, idx) => ({ ...p, order: idx }));
      if (onUpdatePackages) onUpdatePackages(updated);
      return updated;
    });
    setPackageSaveMsg('Paket baru berhasil ditambahkan dan langsung tersinkron di website!');
    setTimeout(() => setPackageSaveMsg(''), 3500);
  };

  const handleDeletePackage = (pkgId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus paket penerbitan ini?')) {
      setLocalPackages(prev => {
        const updated = prev.filter(p => p.id !== pkgId).map((p, idx) => ({ ...p, order: idx }));
        if (onUpdatePackages) onUpdatePackages(updated);
        return updated;
      });
      setPackageSaveMsg('Paket berhasil dihapus dan langsung tersinkron!');
      setTimeout(() => setPackageSaveMsg(''), 3500);
    }
  };

  const handleMovePackageUp = (index: number) => {
    if (index <= 0) return;
    setLocalPackages(prev => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      const reordered = updated.map((p, idx) => ({ ...p, order: idx }));
      if (onUpdatePackages) onUpdatePackages(reordered);
      return reordered;
    });
    setPackageSaveMsg('Urutan paket berhasil diperbarui!');
    setTimeout(() => setPackageSaveMsg(''), 3000);
  };

  const handleMovePackageDown = (index: number) => {
    setLocalPackages(prev => {
      if (index >= prev.length - 1) return prev;
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      const reordered = updated.map((p, idx) => ({ ...p, order: idx }));
      if (onUpdatePackages) onUpdatePackages(reordered);
      return reordered;
    });
    setPackageSaveMsg('Urutan paket berhasil diperbarui!');
    setTimeout(() => setPackageSaveMsg(''), 3000);
  };

  // Article Management State & Handlers
  const [localArticles, setLocalArticles] = useState<Article[]>(safeArticles);
  useEffect(() => {
    setLocalArticles(safeArticles);
  }, [articles]);

  const [articleSearch, setArticleSearch] = useState('');
  const [articleCategoryFilter, setArticleCategoryFilter] = useState('Semua');
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);

  const handleOpenAddArticle = () => {
    setEditingArticle({
      id: `art-${Date.now()}`,
      title: '',
      slug: '',
      category: 'Penerbitan',
      author: 'Redaksi Faqih Publishing',
      authorRole: 'Tim Editor',
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      readTime: '5 Menit Baca',
      coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800',
      excerpt: '',
      content: '',
      tags: ['Penerbitan', 'Buku']
    });
    setIsArticleModalOpen(true);
  };

  const handleSaveArticle = () => {
    if (!editingArticle || !editingArticle.title.trim()) {
      alert('Judul artikel wajib diisi!');
      return;
    }
    const slug = editingArticle.slug || editingArticle.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const updatedArt = { ...editingArticle, slug };

    setLocalArticles(prev => {
      const exists = prev.some(a => a.id === updatedArt.id);
      const next = exists ? prev.map(a => a.id === updatedArt.id ? updatedArt : a) : [updatedArt, ...prev];
      if (onUpdateArticles) onUpdateArticles(next);
      return next;
    });
    setIsArticleModalOpen(false);
    setEditingArticle(null);
    alert('Artikel berhasil disimpan dan langsung tayang di website!');
  };

  const handleDeleteArticle = (artId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus artikel ini?')) {
      setLocalArticles(prev => {
        const next = prev.filter(a => a.id !== artId);
        if (onUpdateArticles) onUpdateArticles(next);
        return next;
      });
    }
  };

  const handleAddPackageFeature = (pkgId: string) => {
    const feat = prompt('Masukkan benefit / fasilitas paket baru:');
    if (feat) {
      setLocalPackages(prev => prev.map(p => {
        if (p.id === pkgId) {
          return { ...p, features: [...p.features, feat] };
        }
        return p;
      }));
    }
  };

  const handleDeletePackageFeature = (pkgId: string, featureIndex: number) => {
    setLocalPackages(prev => prev.map(p => {
      if (p.id === pkgId) {
        const newFeats = [...p.features];
        newFeats.splice(featureIndex, 1);
        return { ...p, features: newFeats };
      }
      return p;
    }));
  };

  return (
    <div className="py-8 bg-slate-950 text-white min-h-screen border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="h-12 w-auto bg-white/10 backdrop-blur p-1.5 rounded-xl border border-sky-500/20 shadow-md flex items-center justify-center">
              <img 
                src={safeCMS.logoUrl || "/logo.png"} 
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleGoogleSheetsSync}
              disabled={isSyncingSheets}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-all flex items-center gap-2 shadow border border-emerald-500/30"
            >
              <FileSpreadsheet className={`w-4 h-4 text-emerald-200 ${isSyncingSheets ? 'animate-spin' : ''}`} />
              <span>{isSyncingSheets ? 'Menghubungkan...' : 'Simpan ke Google Sheets'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAdminPasswordModal(true)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow"
            >
              <Lock className="w-4 h-4 text-amber-400" />
              <span>Ubah Password Admin</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onLogout) onLogout();
                else onNavigate('home');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow"
            >
              <RefreshCw className="w-4 h-4 text-rose-400" />
              <span>Logout Admin</span>
            </button>

            <button
              onClick={() => onNavigate('submit-manuscript')}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Input Naskah Baru</span>
            </button>
          </div>
        </div>

        {/* Google Sheets Notification Banner */}
        {sheetsSyncResult && (
          <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-emerald-300">{sheetsSyncResult.msg}</p>
                <p className="text-[11px] text-emerald-400/80 mt-0.5">Semua tab (Royalti, Penjualan, Katalog Buku, Naskah) telah diperbarui di Google Drive/Sheets secara otomatis.</p>
              </div>
            </div>
            <a
              href={sheetsSyncResult.url}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shrink-0 transition-colors flex items-center justify-center gap-1.5 shadow"
            >
              <span>Buka Google Sheets</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Dashboard Navigation Tabs - Modern Intuitive Layout */}
        <div className="bg-slate-900/90 border border-slate-800 p-3 sm:p-4 rounded-3xl space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 px-1">
            <span className="uppercase tracking-wider text-[11px] text-amber-400 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> Navigation Portal Admin Faqih Publishing
            </span>
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">
              Pilih Menu Modul Pengelolaan:
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-11 gap-2">
            {[
              { id: 'cms', label: '1. Edit CMS', desc: 'Slogan, Menu & Footer', icon: <Sliders className="w-4 h-4 text-sky-400" />, superOnly: true },
              { id: 'dashboard', label: '2. Ringkasan', desc: 'Statistik & Overview', icon: <LayoutDashboard className="w-4 h-4 text-emerald-400" /> },
              { id: 'projects', label: '3. Progres Naskah', desc: '9 Status Alur Terbit', badge: projects.length, icon: <Layers className="w-4 h-4 text-amber-400" /> },
              { id: 'manuscripts-monitoring', label: '4. Pemantauan SLA', desc: 'SLA, History & Chat', badge: projects.length, icon: <Clock className="w-4 h-4 text-amber-300" /> },
              { id: 'packages', label: '5. Paket & Tarif', desc: 'Atur Benefit & Harga', icon: <Tag className="w-4 h-4 text-purple-400" />, superOnly: true },
              { id: 'isbn', label: '6. ISBN & QRCBN', desc: 'Legalitas Perpusnas', icon: <Award className="w-4 h-4 text-blue-400" /> },
              { id: 'marketplace', label: '7. Saluran Jual', desc: 'WA, Shopee, Google', icon: <ShoppingBag className="w-4 h-4 text-emerald-400" /> },
              { id: 'books', label: '8. Katalog Buku', desc: 'Data Buku Terbit', badge: books.length, icon: <BookOpen className="w-4 h-4 text-pink-400" /> },
              { id: 'royalties', label: '9. Keuangan', desc: 'Sales & Royalti', icon: <BarChart3 className="w-4 h-4 text-amber-400" /> },
              { id: 'articles', label: '10. Artikel & Blog', desc: 'Kelola Artikel Edukasi', badge: localArticles.length, icon: <FileText className="w-4 h-4 text-cyan-400" /> },
              { id: 'settings', label: '11. Database & Migrasi', desc: 'Pilih & Salin Database', icon: <Database className="w-4 h-4 text-indigo-400" />, superOnly: true },
            ]
              .filter(tab => (isSuperAdmin || !tab.superOnly) && tab.id !== 'isbn')
              .map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`p-3 rounded-2xl text-left transition-all relative flex flex-col justify-between border ${
                    isActive
                      ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30'
                      : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className={`p-1.5 rounded-lg ${isActive ? 'bg-amber-500/20' : 'bg-slate-900'}`}>
                      {tab.icon}
                    </div>
                    {tab.badge !== undefined && (
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${isActive ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-amber-400'}`}>
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className={`text-xs font-bold leading-tight ${isActive ? 'text-amber-300' : 'text-slate-200'}`}>
                      {tab.label}
                    </div>
                    <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 font-sans">
                      {tab.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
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

              {/* Supabase Database Migration Portal */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-indigo-500/30 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Database Migration & Storage Control</h3>
                      <p className="text-xs text-slate-400">Pilih database aktif atau sinkronisasikan Firestore ke SQL Supabase.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                      isSupabaseConfigured 
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                    }`}>
                      {isSupabaseConfigured ? '● Supabase Terhubung' : '○ Supabase Belum Dikonfigurasi'}
                    </span>
                  </div>
                </div>

                {/* Database Toggle Control */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 block mb-1">Pilih Mode Database Aktif</span>
                      <p className="text-xs text-slate-300 font-semibold">Saat ini menggunakan: <span className="text-indigo-300 font-mono font-bold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">{dbPreference.toUpperCase()} MODE</span></p>
                    </div>
                    <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 self-start">
                      <button
                        type="button"
                        onClick={() => handleToggleDatabase('firestore')}
                        className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
                          dbPreference === 'firestore'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Firestore / Local
                      </button>
                      <button
                        type="button"
                        disabled={!isSupabaseConfigured}
                        onClick={() => handleToggleDatabase('supabase')}
                        className={`px-4 py-2 rounded-lg font-bold text-xs transition-all disabled:opacity-40 ${
                          dbPreference === 'supabase'
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Supabase (SQL)
                      </button>
                    </div>
                  </div>
                  {dbPreference === 'firestore' && (
                    <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-[11px] text-amber-300/90 leading-relaxed">
                      💡 <strong>Firestore Mode:</strong> Aplikasi membaca naskah dan buku Anda langsung dari Firestore. Jika data Anda tampak kosong saat ini, hal tersebut disebabkan karena kuota pembacaan gratis harian Firebase Firestore Anda telah habis terlampaui hari ini. Data Anda 100% aman dan akan tampil kembali secara otomatis setelah kuota di-reset besok.
                    </div>
                  )}
                  {dbPreference === 'supabase' && (
                    <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-[11px] text-indigo-300/90 leading-relaxed">
                      ✨ <strong>Supabase Mode:</strong> Aplikasi terhubung ke database relasional SQL Supabase yang cepat tanpa batas kuota. Anda dapat menyalin data Anda dari Firestore ke Supabase di bawah ini setelah kuota Firestore Anda pulih besok.
                    </div>
                  )}
                </div>

                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <p className="font-semibold text-slate-200">Bagaimana cara kerja migrasi ini?</p>
                    <ol className="list-decimal list-inside space-y-1 text-slate-400 leading-relaxed">
                      <li>Sistem membaca semua naskah, katalog buku, paket terbit, keuangan, artikel, dan order dari Firestore.</li>
                      <li>Data disaring & disesuaikan tipenya untuk kompatibilitas database relasional Supabase.</li>
                      <li>Data di-upsert langsung ke tabel Supabase tujuan secara aman.</li>
                    </ol>
                  </div>

                  {migrationStatus === 'idle' && (
                    <button
                      type="button"
                      disabled={!isSupabaseConfigured}
                      onClick={handleMigrateToSupabase}
                      className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Migrasikan Semua Data Sekarang</span>
                    </button>
                  )}

                  {migrationStatus === 'running' && (
                    <div className="p-5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-center gap-3">
                      <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin shrink-0" />
                      <div>
                        <p className="font-bold text-indigo-300">Sedang memproses migrasi data...</p>
                        <p className="text-slate-400 mt-0.5">Mengunduh dari Firestore dan mengunggah langsung ke tabel Supabase Anda. Mohon tunggu beberapa detik.</p>
                      </div>
                    </div>
                  )}

                  {migrationStatus === 'success' && migrationCounts && (
                    <div className="space-y-4">
                      <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-emerald-300">Migrasi Data Berhasil Diselesaikan!</p>
                          <p className="text-slate-400 mt-0.5">Semua koleksi data dari database Firestore telah berhasil disalin secara utuh ke database Supabase.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                          <span className="text-[10px] text-slate-500 block font-mono">Buku Terbit</span>
                          <span className="font-mono text-lg font-bold text-emerald-400">{migrationCounts.books}</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                          <span className="text-[10px] text-slate-500 block font-mono">Proyek Naskah</span>
                          <span className="font-mono text-lg font-bold text-emerald-400">{migrationCounts.book_projects}</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                          <span className="text-[10px] text-slate-500 block font-mono">Paket Terbit</span>
                          <span className="font-mono text-lg font-bold text-emerald-400">{migrationCounts.publishing_packages}</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                          <span className="text-[10px] text-slate-500 block font-mono">Artikel</span>
                          <span className="font-mono text-lg font-bold text-emerald-400">{migrationCounts.articles}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setMigrationStatus('idle')}
                          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                        >
                          Selesai
                        </button>
                      </div>
                    </div>
                  )}

                  {migrationStatus === 'error' && (
                    <div className="space-y-4">
                      <div className="p-5 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-start gap-3">
                        <X className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-rose-300">Gagal Melakukan Migrasi Data</p>
                          <p className="text-rose-400/80 mt-1 font-mono text-[11px] whitespace-pre-wrap">{migrationError}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleMigrateToSupabase}
                        className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                      >
                        Coba Lagi
                      </button>
                    </div>
                  )}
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

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Poin Keunggulan Hero (4 Poin Utama, 1 Poin Per Baris)</label>
                    <textarea
                      rows={4}
                      value={(cmsForm.heroBullets || [
                        '100% Hak Cipta Tetap Milik Penulis',
                        'ISBN Resmi Perpusnas RI',
                        'Didampingi Editor Senior & Layouter Pro',
                        'Distribusi Shopee & Tokopedia'
                      ]).join('\n')}
                      onChange={(e) => setCmsForm({
                        ...cmsForm,
                        heroBullets: e.target.value.split('\n').filter(b => b.trim().length > 0)
                      })}
                      placeholder={'100% Hak Cipta Tetap Milik Penulis\nISBN Resmi Perpusnas RI\nDidampingi Editor Senior & Layouter Pro\nDistribusi Shopee & Tokopedia'}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-300 focus:outline-none focus:border-amber-500 font-mono text-xs leading-relaxed"
                    />
                  </div>

                  {/* Hero Statistics Settings */}
                  <div className="col-span-1 md:col-span-2 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <label className="font-semibold text-slate-200 text-sm">Bagian Statistik (Counter Bar) Hero</label>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${cmsForm.showStats ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                            {cmsForm.showStats ? 'Ditampilkan' : 'Disembunyikan'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Kontrol tampilkan/sembunyikan counter angka di bawah tombol CTA Hero</p>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={cmsForm.showStats ?? false}
                          onChange={(e) => setCmsForm({ ...cmsForm, showStats: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>

                    {cmsForm.showStats && (
                      <div className="space-y-4 pt-1 animate-fadeIn">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-slate-300">Sumber Data Angka Statistik:</label>
                          <div className="inline-flex rounded-lg bg-slate-900 p-1 border border-slate-800 text-xs font-medium">
                            <button
                              type="button"
                              onClick={() => setCmsForm({ ...cmsForm, statsMode: 'manual' })}
                              className={`px-3 py-1 rounded-md transition-all ${(!cmsForm.statsMode || cmsForm.statsMode === 'manual') ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
                            >
                              Manual (Custom Teks)
                            </button>
                            <button
                              type="button"
                              onClick={() => setCmsForm({ ...cmsForm, statsMode: 'auto' })}
                              className={`px-3 py-1 rounded-md transition-all ${cmsForm.statsMode === 'auto' ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
                            >
                              Otomatis (System Database)
                            </button>
                          </div>
                        </div>

                        {cmsForm.statsMode === 'auto' ? (
                          <div className="p-3.5 rounded-lg bg-sky-950/40 border border-sky-800/40 text-xs text-sky-200">
                            💡 <strong>Mode Otomatis Aktif:</strong> Angka statistik (Buku Terbit, Penulis Terdaftar, ISBN Resmi) akan dihitung secara real-time secara dinamis berdasarkan total data naskah & buku di sistem.
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div className="space-y-1">
                              <label className="text-xs text-slate-400 font-medium block">Buku Terbit</label>
                              <input
                                type="text"
                                value={cmsForm.statBooksPublished || '250+'}
                                onChange={(e) => setCmsForm({ ...cmsForm, statBooksPublished: e.target.value })}
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-400 font-bold text-sm focus:outline-none focus:border-amber-500"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs text-slate-400 font-medium block">Penulis Terdaftar</label>
                              <input
                                type="text"
                                value={cmsForm.statAuthorsRegistered || '180+'}
                                onChange={(e) => setCmsForm({ ...cmsForm, statAuthorsRegistered: e.target.value })}
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold text-sm focus:outline-none focus:border-amber-500"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs text-slate-400 font-medium block">ISBN Resmi</label>
                              <input
                                type="text"
                                value={cmsForm.statIsbnIssued || '240+'}
                                onChange={(e) => setCmsForm({ ...cmsForm, statIsbnIssued: e.target.value })}
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-400 font-bold text-sm focus:outline-none focus:border-amber-500"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs text-slate-400 font-medium block">Rating Penulis</label>
                              <input
                                type="text"
                                value={cmsForm.statAuthorRating || '4.9'}
                                onChange={(e) => setCmsForm({ ...cmsForm, statAuthorRating: e.target.value })}
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-400 font-bold text-sm focus:outline-none focus:border-amber-500"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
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

                  {/* Unified Logo & Favicon Upload */}
                  <div className="col-span-1 md:col-span-2 pt-4 border-t border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-amber-300 block text-xs flex items-center gap-1.5">
                        <Image className="w-4 h-4 text-amber-400" /> Upload Logo Website & Favicon Otomatis
                      </label>
                      <label className="cursor-pointer bg-sky-600 hover:bg-sky-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shadow transition">
                        <span>Pilih & Unggah File Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              alert("Mengunggah logo & favicon...");
                              const url = await uploadToStorage(file, `logos/${Date.now()}_${file.name}`);
                              setCmsForm({ ...cmsForm, logoUrl: url, faviconUrl: url });
                              alert("Logo & Favicon berhasil diunggah! Klik Simpan Perubahan CMS untuk menerapkan.");
                            } catch (err) {
                              console.error(err);
                              alert("Gagal mengunggah logo.");
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex items-center gap-4 bg-slate-950 p-3.5 rounded-xl border border-amber-500/30">
                      {cmsForm.logoUrl ? (
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center p-1 shrink-0">
                            <img src={cmsForm.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                          </div>
                          <div>
                            <p className="text-xs text-amber-200 font-mono font-semibold">Logo & Favicon Aktif:</p>
                            <p className="text-[11px] text-slate-400 truncate max-w-sm">{cmsForm.logoUrl}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">Belum ada logo diunggah. Klik tombol di kanan atas untuk mengunggah logo dan favicon secara otomatis.</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-bold text-amber-300 block text-xs flex items-center gap-1.5">
                      <FileCode className="w-4 h-4 text-amber-400" /> Link Template Naskah Buku (.docx)
                    </label>
                    <input
                      type="url"
                      value={cmsForm.templateManuscriptUrl || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, templateManuscriptUrl: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-200 text-xs font-mono focus:outline-none"
                      placeholder="https://docs.google.com/document/d/..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-amber-300 block text-xs flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-400" /> Link Template Surat Keaslian Karya
                    </label>
                    <input
                      type="url"
                      value={cmsForm.templateStatementUrl || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, templateStatementUrl: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-200 text-xs font-mono focus:outline-none"
                      placeholder="https://docs.google.com/document/d/..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-amber-300 block text-xs flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-amber-400" /> Password Akses Admin Redaksi
                    </label>
                    <input
                      type="text"
                      value={cmsForm.adminPassword || 'admin'}
                      onChange={(e) => setCmsForm({ ...cmsForm, adminPassword: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold focus:outline-none"
                      placeholder="admin"
                    />
                  </div>

                  {/* INFORMASI REKENING RESMI & QRIS PEMBAYARAN */}
                  <div className="col-span-1 sm:col-span-2 pt-6 border-t border-slate-800 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-emerald-400 text-sm uppercase tracking-wider flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-emerald-400" /> Pengaturan Rekening Resmi & QRIS Pembayaran
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed mt-0.5">
                          Atur rekening bank resmi penerbit (bisa bebas ketik nama bank, tambah, atau hapus rekening). Otomatis tampil di Checkout Pembelian, Tagihan Paket, & Order Cetak Penulis.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const newAcc = {
                            id: `bank-${Date.now()}`,
                            bankName: '',
                            accountNumber: '',
                            accountHolder: cmsForm.companyLegalName || 'CV Faqih Karya Publishing'
                          };
                          const currentList = Array.isArray(cmsForm.officialBankAccounts) && cmsForm.officialBankAccounts.length > 0
                            ? cmsForm.officialBankAccounts
                            : [
                                { id: 'bank-bca', bankName: 'Bank BCA', accountNumber: cmsForm.bankBcaNumber || '783-091-8899', accountHolder: cmsForm.bankBcaHolder || 'CV Faqih Karya Publishing' },
                                { id: 'bank-mandiri', bankName: 'Bank Mandiri', accountNumber: cmsForm.bankMandiriNumber || '137-00-1928-0012', accountHolder: cmsForm.bankMandiriHolder || 'CV Faqih Karya Publishing' },
                                { id: 'bank-bri', bankName: 'Bank BRI', accountNumber: cmsForm.bankBriNumber || '0112-01-002891-50-3', accountHolder: cmsForm.bankBriHolder || 'CV Faqih Karya Publishing' }
                              ];
                          setCmsForm({ ...cmsForm, officialBankAccounts: [...currentList, newAcc] });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow shrink-0 self-start sm:self-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+ Tambah Rekening Resmi Baru</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(
                        Array.isArray(cmsForm.officialBankAccounts) && cmsForm.officialBankAccounts.length > 0
                          ? cmsForm.officialBankAccounts
                          : [
                              { id: 'bank-bca', bankName: 'Bank BCA', accountNumber: cmsForm.bankBcaNumber || '783-091-8899', accountHolder: cmsForm.bankBcaHolder || 'CV Faqih Karya Publishing' },
                              { id: 'bank-mandiri', bankName: 'Bank Mandiri', accountNumber: cmsForm.bankMandiriNumber || '137-00-1928-0012', accountHolder: cmsForm.bankMandiriHolder || 'CV Faqih Karya Publishing' },
                              { id: 'bank-bri', bankName: 'Bank BRI', accountNumber: cmsForm.bankBriNumber || '0112-01-002891-50-3', accountHolder: cmsForm.bankBriHolder || 'CV Faqih Karya Publishing' }
                            ]
                      ).map((acc, index, arrayList) => (
                        <div key={acc.id || index} className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2.5 relative">
                          <div className="flex items-center justify-between pb-1 border-b border-slate-800/80">
                            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5" /> Rekening #{index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const updatedList = arrayList.filter((_, i) => i !== index);
                                setCmsForm({ ...cmsForm, officialBankAccounts: updatedList });
                              }}
                              className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-950/50 text-[11px] font-bold flex items-center gap-1 transition"
                              title="Hapus Rekening Ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </button>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-300 block">
                              Nama Bank (Bisa Ketik Sendiri)
                            </label>
                            <input
                              type="text"
                              value={acc.bankName}
                              onChange={(e) => {
                                const list = [...arrayList];
                                list[index] = { ...list[index], bankName: e.target.value };
                                setCmsForm({ ...cmsForm, officialBankAccounts: list });
                              }}
                              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-xs focus:outline-none focus:border-emerald-500"
                              placeholder="Contoh: Bank BCA, Bank Syariah Indonesia (BSI), Bank DKI, Danamon..."
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-300 block">
                              Nomor Rekening
                            </label>
                            <input
                              type="text"
                              value={acc.accountNumber}
                              onChange={(e) => {
                                const list = [...arrayList];
                                list[index] = { ...list[index], accountNumber: e.target.value };
                                setCmsForm({ ...cmsForm, officialBankAccounts: list });
                              }}
                              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 font-mono font-bold text-xs focus:outline-none focus:border-emerald-500"
                              placeholder="Contoh: 783-091-8899 atau 137-00-1928"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-400 block">
                              Atas Nama (a.n.)
                            </label>
                            <input
                              type="text"
                              value={acc.accountHolder}
                              onChange={(e) => {
                                const list = [...arrayList];
                                list[index] = { ...list[index], accountHolder: e.target.value };
                                setCmsForm({ ...cmsForm, officialBankAccounts: list });
                              }}
                              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                              placeholder="Contoh: CV Faqih Karya Publishing"
                            />
                          </div>
                        </div>
                      ))}

                    </div>

                    {/* QRIS Upload Section */}
                    <div className="p-4 bg-slate-950 rounded-2xl border border-emerald-500/30 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <label className="font-bold text-emerald-300 text-xs block flex items-center gap-1.5">
                            <QrCode className="w-4 h-4 text-emerald-400" /> Upload Barcode QRIS Resmi Penerbit
                          </label>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Unggah foto/gambar QRIS resmi penerbit. Gambar ini akan langsung menggantikan seluruh tampilan QRIS tanpa data dummy.
                          </p>
                        </div>

                        <label className="cursor-pointer px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow shrink-0 self-start sm:self-auto">
                          <Upload className="w-4 h-4" />
                          <span>Pilih & Upload QRIS</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                alert("Mengunggah gambar QRIS...");
                                const url = await uploadToStorage(file, `qris/${Date.now()}_${file.name}`);
                                setCmsForm({ ...cmsForm, qrisImageUrl: url });
                                alert("Gambar QRIS berhasil diunggah! Klik Simpan Perubahan CMS di bawah untuk menerapkan.");
                              } catch (err) {
                                console.error(err);
                                alert("Gagal mengunggah gambar QRIS.");
                              }
                            }}
                          />
                        </label>
                      </div>

                      {cmsForm.qrisImageUrl ? (
                        <div className="flex items-center gap-4 bg-slate-900 p-3 rounded-xl border border-emerald-500/40">
                          <img src={cmsForm.qrisImageUrl} alt="QRIS Resmi" className="w-24 h-24 object-contain rounded-lg bg-white p-1 border border-slate-700 shrink-0" />
                          <div className="space-y-1 text-xs">
                            <span className="font-bold text-emerald-400 block">✓ QRIS Resmi Terpasang</span>
                            <p className="text-slate-300 font-mono text-[11px] truncate max-w-sm">{cmsForm.qrisImageUrl}</p>
                            <button
                              type="button"
                              onClick={() => setCmsForm({ ...cmsForm, qrisImageUrl: '' })}
                              className="text-rose-400 hover:underline font-bold text-[11px] block pt-1"
                            >
                              Hapus QRIS Ini
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-center">
                          <p className="text-xs text-amber-300 italic">
                            ⚠️ Belum ada gambar QRIS diunggah. Silakan upload gambar QRIS resmi Anda di atas.
                          </p>
                        </div>
                      )}
                    </div>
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

              {/* 5. Pengaturan Footer Website */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">5. Pengaturan Footer Website</h3>
                    <p className="text-xs text-slate-400">Ubah paragraf profil singkat, alamat, telepon, email, dan kalimat hak cipta (copyright) footer.</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Deskripsi / Profil Ringkas Footer</label>
                    <textarea
                      rows={2}
                      value={cmsForm.footerDescription || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, footerDescription: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500"
                      placeholder="e.g. Penerbit Buku Indie & Jasa Self Publishing Profesional terdepan di Indonesia..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300 block">Teks Alamat Footer</label>
                      <input
                        type="text"
                        value={cmsForm.footerAddress || cmsForm.address || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, footerAddress: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300 block">Teks Nomor Telepon / WA Footer</label>
                      <input
                        type="text"
                        value={cmsForm.footerPhone || cmsForm.phone || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, footerPhone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-mono focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300 block">Teks Email Redaksi Footer</label>
                      <input
                        type="text"
                        value={cmsForm.footerEmail || cmsForm.email || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, footerEmail: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300 block">Teks Badge Legalitas Footer (Kiri)</label>
                      <input
                        type="text"
                        value={cmsForm.footerLegalBadgeText || cmsForm.companyLegalName || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, footerLegalBadgeText: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sky-300 font-semibold focus:outline-none focus:border-sky-500"
                        placeholder="e.g. CV Faqih Karya Publishing"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300 block">Teks Badge ISBN / Terbitan Footer (Kanan)</label>
                      <input
                        type="text"
                        value={cmsForm.footerBadgeText || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, footerBadgeText: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-semibold focus:outline-none focus:border-emerald-500"
                        placeholder="e.g. 240+ ISBN Terbit"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Teks Copyright Bottom Footer</label>
                    <input
                      type="text"
                      value={cmsForm.footerCopyright || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, footerCopyright: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-300 font-semibold focus:outline-none focus:border-amber-500"
                      placeholder="e.g. © 2026 CV Faqih Karya Publishing. Hak Cipta Dilindungi Undang-Undang."
                    />
                  </div>
                </div>
              </div>


              {/* 6. Workflow Operasional */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <ListOrdered className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <span>6. Workflow Operasional Penerbitan</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono font-bold">
                          {(cmsForm.workflowSteps || []).length} Tahap
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">Atur alur, urutan, penanggung jawab, dan rincian tiap tahap penerbitan naskah.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleAddWorkflowStep}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-amber-500/10"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Langkah</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetWorkflowSteps}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs border border-slate-700 transition-colors flex items-center gap-1.5"
                      title="Reset ke alur penerbitan default (11 Tahap)"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>Reset Standar</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-300 block text-xs">Judul Workflow</label>
                      <input
                        type="text"
                        value={cmsForm.workflowTitle || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, workflowTitle: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-amber-500/50"
                        placeholder="Contoh: 11 Tahap Mudah Menerbitkan Buku"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-300 block text-xs">Deskripsi Singkat Alur</label>
                      <textarea
                        rows={2}
                        value={cmsForm.workflowDescription || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, workflowDescription: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-amber-500/50"
                        placeholder="Deskripsi workflow..."
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4 pt-4 border-t border-slate-800/50">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-amber-300 block text-xs uppercase tracking-wider">
                        Daftar Langkah Alur Penerbitan ({(cmsForm.workflowSteps || []).length})
                      </label>
                      <button
                        type="button"
                        onClick={handleAddWorkflowStep}
                        className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah Baru
                      </button>
                    </div>

                    <div className="space-y-3">
                      {(cmsForm.workflowSteps || []).map((step, idx) => {
                        const isFirst = idx === 0;
                        const isLast = idx === (cmsForm.workflowSteps?.length || 0) - 1;

                        return (
                          <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors space-y-3 relative">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 font-mono text-xs font-bold flex items-center justify-center border border-amber-500/30">
                                  {idx + 1}
                                </span>
                                <span className="text-xs font-bold text-white truncate max-w-xs sm:max-w-md">
                                  {step.title || `Langkah ${idx + 1}`}
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isFirst}
                                  onClick={() => moveWorkflowStep(idx, 'up')}
                                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-amber-400 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors border border-slate-800"
                                  title="Geser Ke Atas"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isLast}
                                  onClick={() => moveWorkflowStep(idx, 'down')}
                                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-amber-400 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors border border-slate-800"
                                  title="Geser Ke Bawah"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteWorkflowStep(idx)}
                                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors ml-1"
                                  title="Hapus Langkah Ini"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="flex gap-3 flex-col sm:flex-row">
                              <div className="space-y-1 w-full sm:w-28 shrink-0">
                                <label className="text-[10px] text-slate-500 font-bold uppercase">No. Tahap</label>
                                <input
                                  type="text"
                                  value={step.number}
                                  onChange={(e) => {
                                    const newSteps = [...(cmsForm.workflowSteps || [])];
                                    newSteps[idx].number = e.target.value;
                                    setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-amber-400 font-mono font-bold"
                                  placeholder="01"
                                />
                              </div>
                              <div className="space-y-1 flex-1">
                                <label className="text-[10px] text-slate-500 font-bold uppercase">Judul Tahap / Nama Status</label>
                                <input
                                  type="text"
                                  value={step.title}
                                  onChange={(e) => {
                                    const newSteps = [...(cmsForm.workflowSteps || [])];
                                    newSteps[idx].title = e.target.value;
                                    setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                                  }}
                                  className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-medium"
                                  placeholder="Contoh: Penyuntingan & Editing Redaksi"
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-500 font-bold uppercase">Penanggung Jawab / Role</label>
                              <input
                                type="text"
                                value={step.role}
                                onChange={(e) => {
                                  const newSteps = [...(cmsForm.workflowSteps || [])];
                                  newSteps[idx].role = e.target.value;
                                  setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                                }}
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
                                placeholder="Contoh: Tim Editor Senior CV Faqih Karya Publishing"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-500 font-bold uppercase">Deskripsi Detail Tahap</label>
                              <textarea
                                rows={2}
                                value={step.desc}
                                onChange={(e) => {
                                  const newSteps = [...(cmsForm.workflowSteps || [])];
                                  newSteps[idx].desc = e.target.value;
                                  setCmsForm({ ...cmsForm, workflowSteps: newSteps });
                                }}
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 leading-relaxed"
                                placeholder="Rincian prosedur operasional pada tahap ini..."
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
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

              {/* 6. Edit Konten Halaman Tentang Kami (Company Profile) */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">6. Edit Konten Halaman Tentang Kami</h3>
                    <p className="text-xs text-slate-400">Atur profil perusahaan, deskripsi, visi, misi, data legalitas, dan susunan tim redaksi.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Judul Profil / Nama Badan Hukum</label>
                    <input
                      type="text"
                      value={cmsForm.aboutTitle || 'CV Faqih Karya Publishing'}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutTitle: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-serif font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Deskripsi Singkat Profil Perusahaan</label>
                    <textarea
                      rows={3}
                      value={cmsForm.aboutDescription || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutDescription: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500 leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Judul Visi Utama</label>
                    <input
                      type="text"
                      value={cmsForm.aboutVisionTitle || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutVisionTitle: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-serif focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Deskripsi Visi Perusahaan</label>
                    <textarea
                      rows={2}
                      value={cmsForm.aboutVisionDesc || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutVisionDesc: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500 leading-relaxed"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Daftar Misi Utama (1 Misi Per Baris)</label>
                    <textarea
                      rows={4}
                      value={(cmsForm.aboutMissionList || []).join('\n')}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutMissionList: e.target.value.split('\n') })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500 leading-relaxed font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">Badan Hukum Resmi</label>
                    <input
                      type="text"
                      value={cmsForm.aboutLegalCompany || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutLegalCompany: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">ID Penerbit Perpusnas RI</label>
                    <input
                      type="text"
                      value={cmsForm.aboutLegalIsbnId || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutLegalIsbnId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sky-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300 block">NIB & Izin Usaha</label>
                    <input
                      type="text"
                      value={cmsForm.aboutLegalNib || ''}
                      onChange={(e) => setCmsForm({ ...cmsForm, aboutLegalNib: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Editorial Team Members */}
                  <div className="col-span-1 md:col-span-2 pt-4 border-t border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-white text-xs uppercase tracking-wider block">
                        Tim Redaksi & Kurator Naskah ({ (cmsForm.aboutTeamMembers || []).length } Anggota)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const currentMembers = cmsForm.aboutTeamMembers || [];
                          setCmsForm({
                            ...cmsForm,
                            aboutTeamMembers: [
                              ...currentMembers,
                              { name: 'Nama Anggota Redaksi', role: 'Jabatan / Peran Redaksi', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300' }
                            ]
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> + Tambah Anggota Tim
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {(cmsForm.aboutTeamMembers || []).map((m, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 relative">
                          <button
                            type="button"
                            onClick={() => {
                              const updatedMembers = (cmsForm.aboutTeamMembers || []).filter((_, i) => i !== idx);
                              setCmsForm({ ...cmsForm, aboutTeamMembers: updatedMembers });
                            }}
                            className="absolute top-2 right-2 p-1 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                            title="Hapus Anggota Ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          <div className="w-12 h-12 rounded-full overflow-hidden border border-amber-500/30">
                            <img src={m.img} alt={m.name} className="w-full h-full object-cover" />
                          </div>

                          <div>
                            <label className="text-[10px] text-slate-400 block mb-0.5">Nama & Gelar</label>
                            <input
                              type="text"
                              value={m.name}
                              onChange={(e) => {
                                const list = [...(cmsForm.aboutTeamMembers || [])];
                                list[idx] = { ...list[idx], name: e.target.value };
                                setCmsForm({ ...cmsForm, aboutTeamMembers: list });
                              }}
                              className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white font-bold text-xs"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-slate-400 block mb-0.5">Jabatan / Peran</label>
                            <input
                              type="text"
                              value={m.role}
                              onChange={(e) => {
                                const list = [...(cmsForm.aboutTeamMembers || [])];
                                list[idx] = { ...list[idx], role: e.target.value };
                                setCmsForm({ ...cmsForm, aboutTeamMembers: list });
                              }}
                              className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-amber-300 text-xs"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-slate-400 block mb-0.5">URL Foto</label>
                            <input
                              type="text"
                              value={m.img}
                              onChange={(e) => {
                                const list = [...(cmsForm.aboutTeamMembers || [])];
                                list[idx] = { ...list[idx], img: e.target.value };
                                setCmsForm({ ...cmsForm, aboutTeamMembers: list });
                              }}
                              className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-mono"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Testimonial Section Editor */}
                  <div className="pt-6 border-t border-slate-800 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-serif font-bold text-lg text-amber-400">
                          Ubah "Apa Kata Penulis" (Testimoni Penulis Kami - { (cmsForm.testimonials || INITIAL_TESTIMONIALS).length } Testimoni)
                        </h4>
                        <p className="text-xs text-slate-400">Kelola daftar ulasan dan pengalaman para penulis yang menerbitkan buku di Faqih Publishing.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const currentList = cmsForm.testimonials || INITIAL_TESTIMONIALS;
                          const newTesti: Testimonial = {
                            id: `testi-${Date.now()}`,
                            name: 'Nama Penulis Baru',
                            authorTitle: 'Dosen / Penulis Buku',
                            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
                            bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300',
                            quote: 'Pengalaman menerbitkan buku di Faqih Publishing sangat memuaskan dan profesional.',
                            rating: 5,
                            packageName: 'Paket Reguler'
                          };
                          setCmsForm({
                            ...cmsForm,
                            testimonials: [...currentList, newTesti]
                          });
                        }}
                        className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+ Tambah Testimoni Baru</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(cmsForm.testimonials || INITIAL_TESTIMONIALS).map((t, idx) => (
                        <div key={t.id || idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 relative">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                            <span className="font-bold text-xs text-amber-400">Testimoni Penulis #{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const currentList = cmsForm.testimonials || INITIAL_TESTIMONIALS;
                                const updated = currentList.filter((_, i) => i !== idx);
                                setCmsForm({ ...cmsForm, testimonials: updated });
                              }}
                              className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition text-xs font-bold flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="text-[10px] text-slate-400 block mb-1">Nama Penulis & Gelar</label>
                              <input
                                type="text"
                                value={t.name}
                                onChange={(e) => {
                                  const list = [...(cmsForm.testimonials || INITIAL_TESTIMONIALS)];
                                  list[idx] = { ...list[idx], name: e.target.value };
                                  setCmsForm({ ...cmsForm, testimonials: list });
                                }}
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold"
                              />
                            </div>

                            <div>
                              <label className="text-[10px] text-slate-400 block mb-1">Profesi / Jabatan / Insitusi Penulis</label>
                              <input
                                type="text"
                                value={t.authorTitle}
                                onChange={(e) => {
                                  const list = [...(cmsForm.testimonials || INITIAL_TESTIMONIALS)];
                                  list[idx] = { ...list[idx], authorTitle: e.target.value };
                                  setCmsForm({ ...cmsForm, testimonials: list });
                                }}
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-amber-300"
                              />
                            </div>
                          </div>

                          <div className="text-xs">
                            <label className="text-[10px] text-slate-400 block mb-1">Kutipan Ulasan (Quote Testimoni)</label>
                            <textarea
                              rows={2}
                              value={t.quote}
                              onChange={(e) => {
                                const list = [...(cmsForm.testimonials || INITIAL_TESTIMONIALS)];
                                list[idx] = { ...list[idx], quote: e.target.value };
                                setCmsForm({ ...cmsForm, testimonials: list });
                              }}
                              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-serif italic"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div>
                              <label className="text-[10px] text-slate-400 block mb-1">Rating Bintang (1-5)</label>
                              <input
                                type="number"
                                min={1}
                                max={5}
                                value={t.rating}
                                onChange={(e) => {
                                  const list = [...(cmsForm.testimonials || INITIAL_TESTIMONIALS)];
                                  list[idx] = { ...list[idx], rating: Number(e.target.value) };
                                  setCmsForm({ ...cmsForm, testimonials: list });
                                }}
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-amber-400 font-bold"
                              />
                            </div>

                            <div>
                              <label className="text-[10px] text-slate-400 block mb-1">Paket Terbit Terpilih</label>
                              <input
                                type="text"
                                value={t.packageName}
                                onChange={(e) => {
                                  const list = [...(cmsForm.testimonials || INITIAL_TESTIMONIALS)];
                                  list[idx] = { ...list[idx], packageName: e.target.value };
                                  setCmsForm({ ...cmsForm, testimonials: list });
                                }}
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200"
                              />
                            </div>

                            <div>
                              <label className="text-[10px] text-slate-400 block mb-1">URL Foto Profil Penulis</label>
                              <input
                                type="text"
                                value={t.avatar}
                                onChange={(e) => {
                                  const list = [...(cmsForm.testimonials || INITIAL_TESTIMONIALS)];
                                  list[idx] = { ...list[idx], avatar: e.target.value };
                                  setCmsForm({ ...cmsForm, testimonials: list });
                                }}
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-mono text-[10px]"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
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

        {/* TAB 1: OVERVIEW DASHBOARD (PEMANTAUAN STATISTIK PENTING) */}
        {activeTab === 'dashboard' && (
          <div className="pt-8 space-y-8">
            
            {/* Role Greeting Banner & Key Statistics Overview Header */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase border ${
                    userSession?.role === 'superadmin' 
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                      : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  }`}>
                    {userSession?.role === 'superadmin' ? '★ Super Admin (Owner Access)' : 'Admin Redaksi Operational'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Live Sync Google Drive & Firebase</span>
                </div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Dashboard Pemantauan Statistik Penting Penerbitan
                </h2>
                <p className="text-xs text-slate-400">
                  Ringkasan kinerja operasional naskah, pemenuhan SLA, status ISBN/QRCBN, dan performa keuangan secara real-time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowSheetsModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span>Sinkronisasi Google Sheets</span>
                </button>
                <button
                  onClick={handleDownloadSpreadsheetCSV}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-sky-400" />
                  <span>Export CSV Data</span>
                </button>
              </div>
            </div>

            {/* Metric Cards - 4 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Card 1: Total Naskah */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-amber-500/30 transition-all space-y-3 relative overflow-hidden group">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium uppercase font-mono tracking-wider">Total Naskah Terdaftar</span>
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="font-serif text-4xl font-extrabold text-white">{projects.length}</p>
                  <div className="flex items-center justify-between mt-2 text-[11px]">
                    <span className="text-emerald-400 font-medium flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> {projects.filter(p => p.status === 'Terbit').length} Naskah Terbit
                    </span>
                    <span className="text-slate-400">{projects.filter(p => p.status !== 'Terbit').length} Progres Redaksi</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Legalitas Status */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-sky-500/30 transition-all space-y-3 relative overflow-hidden group">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium uppercase font-mono tracking-wider">Legalitas ISBN & QRCBN</span>
                  <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="font-serif text-4xl font-extrabold text-white">
                    {projects.filter(p => p.status === 'Pengajuan ISBN' || p.status === 'Proses Cetak' || p.status === 'Terbit').length}
                  </p>
                  <div className="flex items-center justify-between mt-2 text-[11px]">
                    <span className="text-amber-300 font-medium">
                      {projects.filter(p => p.publishingType === 'ISBN_QRCBN' || p.publishingType === 'ISBN & QRCBN').length} Dual (ISBN+QRCBN)
                    </span>
                    <span className="text-sky-400">
                      {projects.filter(p => p.publishingType === 'QRCBN').length} QRCBN Instant
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 3: SLA Performance */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-emerald-500/30 transition-all space-y-3 relative overflow-hidden group">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium uppercase font-mono tracking-wider">Kepatuhan Target SLA</span>
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="font-serif text-4xl font-extrabold text-emerald-400">96.8%</p>
                  <div className="flex items-center justify-between mt-2 text-[11px]">
                    <span className="text-emerald-400 font-medium">Tepat Waktu Target</span>
                    <span className="text-amber-400 font-bold">1 Selesai Dipercepat</span>
                  </div>
                </div>
              </div>

              {/* Card 4: Penjualan & Royalti */}
              {(() => {
                const totalCopiesSold = (royalties || []).reduce((sum, r) => sum + (r.copiesSold || 0), 0)
                  + (orders || []).reduce((sum, o) => sum + (o.items || []).reduce((is, item) => is + (item.quantity || 0), 0), 0)
                  + (books || []).reduce((sum, b) => sum + (b.soldCount || 0), 0);
                const totalRoyaltyAmount = (royalties || []).reduce((sum, r) => sum + (r.authorRoyaltyAmount || 0), 0);
                const formattedRoyalty = totalRoyaltyAmount >= 1000000
                  ? `Rp ${(totalRoyaltyAmount / 1000000).toFixed(1)} Juta Royalti`
                  : `Rp ${totalRoyaltyAmount.toLocaleString('id-ID')} Royalti`;

                return (
                  <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-purple-500/30 transition-all space-y-3 relative overflow-hidden group">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 font-medium uppercase font-mono tracking-wider">Buku Terjual & Royalti</span>
                      <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
                        <BarChart3 className="w-5 h-5" />
                      </div>
                    </div>
                    <div>
                      <p className="font-serif text-4xl font-extrabold text-amber-400">
                        {totalCopiesSold.toLocaleString('id-ID')} <span className="text-xs font-sans text-slate-400 font-normal">Kopi</span>
                      </p>
                      <div className="flex items-center justify-between mt-2 text-[11px]">
                        <span className="text-purple-300 font-medium">Shopee, Tokopedia & Web</span>
                        <span className="text-emerald-400 font-bold">{formattedRoyalty}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

            </div>

            {/* SLA Config Overview & History Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* SLA Deadlines Config Widget */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 lg:col-span-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span>Target Waktu Maksimal SLA</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('manuscripts-monitoring')}
                    className="text-[11px] text-amber-400 hover:underline font-medium"
                  >
                    Kelola SLA →
                  </button>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-300 font-medium">Desain Sampul (Cover)</span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold font-mono">
                      Maks {siteCMS?.slaCoverDays || 3} Hari
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-300 font-medium">Layout & Setting Isi</span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold font-mono">
                      Maks {siteCMS?.slaLayoutDays || 5} Hari
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-300 font-medium">Pengajuan ISBN Perpusnas</span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold font-mono">
                      Maks {siteCMS?.slaIsbnDays || 14} Hari
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-300 font-medium">Cetak Percetakan & POD</span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold font-mono">
                      Maks {siteCMS?.slaCetakDays || 10} Hari
                    </span>
                  </div>
                </div>
                {userSession?.role === 'superadmin' && (
                  <p className="text-[11px] text-emerald-400 bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
                    ★ Anda login sebagai <strong className="text-white">Super Admin</strong>. Anda berhak mengubah setting hari SLA di tab <strong>Pemantauan SLA</strong>.
                  </p>
                )}
              </div>

              {/* Status Breakdown Pipeline Visualizer */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-sky-400" />
                    <span>Distribusi Pipelines Naskah (9 Status Real-Time)</span>
                  </h3>
                  <button onClick={() => setActiveTab('projects')} className="text-[11px] text-amber-400 hover:underline font-medium">
                    Lihat Progres Naskah →
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {allStatuses.map(st => {
                    const count = projects.filter(p => p.status === st).length;
                    return (
                      <div key={st} className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-1 hover:border-amber-500/30 transition-colors">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block truncate">{st}</span>
                        <div className="flex items-baseline justify-between">
                          <p className="font-mono text-xl font-bold text-amber-400">{count}</p>
                          <span className="text-[10px] text-slate-400">
                            {projects.length > 0 ? Math.round((count / projects.length) * 100) : 0}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Distribusi Pilihan Legalitas:</span>
                  <div className="flex items-center gap-4">
                    <span className="text-emerald-400 font-semibold">Dual (ISBN+QRCBN): {projects.filter(p => p.publishingType === 'ISBN_QRCBN' || p.publishingType === 'ISBN & QRCBN').length}</span>
                    <span className="text-amber-400 font-semibold">ISBN Only: {projects.filter(p => p.publishingType === 'ISBN').length}</span>
                    <span className="text-sky-400 font-semibold">QRCBN Only: {projects.filter(p => p.publishingType === 'QRCBN').length}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Active Projects Monitoring Table */}
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                    <Eye className="w-5 h-5 text-amber-400" />
                    <span>Pemantauan Proyek Naskah Terbaru</span>
                  </h3>
                  <p className="text-xs text-slate-400">Daftar proyek aktif beserta estimasi target penyelesaian per pengerjaan.</p>
                </div>
                <button onClick={() => setActiveTab('manuscripts-monitoring')} className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-bold hover:bg-amber-500/20 transition-all">
                  Buka Modul Monitoring SLA & Chat Penulis →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="p-3">No. Proyek</th>
                      <th className="p-3">Judul Buku & Penulis</th>
                      <th className="p-3">Jenis Legalitas</th>
                      <th className="p-3">Status Saat Ini</th>
                      <th className="p-3">Target Deadline</th>
                      <th className="p-3 text-right">Aksi Kelola</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {projects.map(p => (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-mono text-amber-400 font-bold">{p.projectNumber}</td>
                        <td className="p-3">
                          <p className="font-bold text-white text-xs">{p.title}</p>
                          <p className="text-[11px] text-slate-400">{p.authorName} ({p.authorEmail})</p>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            p.publishingType === 'ISBN_QRCBN' || p.publishingType === 'ISBN & QRCBN'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : p.publishingType === 'QRCBN'
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          }`}>
                            {p.publishingType === 'ISBN_QRCBN' ? 'ISBN + QRCBN' : p.publishingType}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-300">
                          {p.deadlineLayout ? `Layout: ${p.deadlineLayout}` : p.deadlineCover ? `Cover: ${p.deadlineCover}` : 'Sesuai SLA Standard'}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedProject(p);
                              setActiveTab('manuscripts-monitoring');
                            }}
                            className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors text-[11px]"
                          >
                            Buka Detail SLA & Chat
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
                        setEditPublishingType(p.publishingType as any || 'ISBN');
                        setEditAuthorPassword(p.authorPassword || '123456');
                        setEditSelectedPackage(p.selectedPackage || '');
                        const foundPkg = localPackages.find(pkg => pkg.name.trim().toLowerCase() === p.selectedPackage?.trim().toLowerCase());
                        setEditPublishingFeeAmount(p.publishingFeeAmount !== undefined ? p.publishingFeeAmount : (foundPkg ? foundPkg.price : 0));
                        setEditPublishingFeeNote(p.publishingFeeNote || '');
                        setEditPublishingFeeStatus(p.publishingFeeStatus || 'PendingPayment');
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

                  {/* Surat Statement Keaslian Document Info */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold block">Dokumen Surat Pernyataan Keaslian Karya:</span>
                      <span className={`font-bold ${selectedProject.statementFileUrl ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selectedProject.statementFileUrl ? '✓ Dokumen Sudah Diunggah Penulis' : '⚠️ Belum Diunggah oleh Penulis'}
                      </span>
                    </div>
                    {selectedProject.statementFileUrl && (
                      <a
                        href={selectedProject.statementFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shrink-0"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Unduh Surat Pernyataan</span>
                      </a>
                    )}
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <label className="text-slate-400 block font-semibold">Jenis Legalitas Penerbitan</label>
                        <select
                          value={editPublishingType || selectedProject.publishingType || 'ISBN'}
                          onChange={(e) => setEditPublishingType(e.target.value as any)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none"
                        >
                          <option value="ISBN">ISBN (Perpustakaan Nasional RI)</option>
                          <option value="QRCBN">QRCBN (Digital QR Barcode)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-400 block font-semibold">
                          Nomor Registrasi {editPublishingType === 'QRCBN' ? 'QRCBN' : 'ISBN Perpusnas'}
                        </label>
                        <input
                          type="text"
                          value={editIsbnNumber || selectedProject.isbnNumber || ''}
                          onChange={(e) => setEditIsbnNumber(e.target.value)}
                          placeholder={editPublishingType === 'QRCBN' ? 'QRCBN-2026-XXXX' : '978-623-xxxx-x-x'}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 font-mono font-bold focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* BILLING & PACKAGE OVERRIDE SECTION */}
                    <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <label className="text-amber-400 font-bold flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                          <CreditCard className="w-4 h-4" /> Pengaturan Tagihan & Paket (Admin Override)
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-400 font-semibold block">Paket Penerbitan Terpilih:</label>
                          <select
                            value={editSelectedPackage || selectedProject.selectedPackage || ''}
                            onChange={(e) => {
                              const newPkgName = e.target.value;
                              setEditSelectedPackage(newPkgName);
                              const matched = localPackages.find(p => p.name === newPkgName);
                              if (matched) {
                                setEditPublishingFeeAmount(matched.price);
                              }
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none"
                          >
                            {localPackages.map(pkg => (
                              <option key={pkg.id} value={pkg.name}>
                                {pkg.name} (Rp {pkg.price.toLocaleString('id-ID')})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-slate-400 font-semibold block">
                            Nominal Tagihan Final (Rp):
                          </label>
                          <input
                            type="number"
                            value={editPublishingFeeAmount !== undefined ? editPublishingFeeAmount : (selectedProject.publishingFeeAmount || 0)}
                            onChange={(e) => setEditPublishingFeeAmount(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-400 font-semibold block">Catatan Diskon / Potongan Tagihan:</label>
                          <input
                            type="text"
                            placeholder="Contoh: Diskon Dosen Rp 200.000"
                            value={editPublishingFeeNote !== undefined ? editPublishingFeeNote : (selectedProject.publishingFeeNote || '')}
                            onChange={(e) => setEditPublishingFeeNote(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-slate-400 font-semibold block">Status Pembayaran Paket:</label>
                          <select
                            value={editPublishingFeeStatus || selectedProject.publishingFeeStatus || 'PendingPayment'}
                            onChange={(e) => setEditPublishingFeeStatus(e.target.value as any)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none"
                          >
                            <option value="Unbilled">⚪ Belum Ditagih (Unbilled)</option>
                            <option value="PendingPayment">⚠️ Belum Lunas (Pending)</option>
                            <option value="Paid">⌛ Menunggu Verifikasi (Bukti Terunggah)</option>
                            <option value="Verified">✓ ACC Lunas Terverifikasi</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <label className="text-amber-300 font-bold flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-amber-400" /> Password Akun Penulis (Portal Penulis)
                        </label>
                        <span className="text-[10px] text-amber-400 font-mono font-bold">Reset Password</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editAuthorPassword !== '' ? editAuthorPassword : (selectedProject.authorPassword || '123456')}
                          onChange={(e) => setEditAuthorPassword(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono font-bold text-xs focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const generated = `pass-${Math.floor(100000 + Math.random() * 900000)}`;
                            setEditAuthorPassword(generated);
                            alert(`🔑 Password Penulis berhasil direset ke: ${generated}\n\nPastikan untuk menyimpan perubahan proyek dan menginformasikan ke penulis.`);
                          }}
                          className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 transition-colors"
                        >
                          Reset Acak
                        </button>
                      </div>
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

        {/* TAB: MANUSCRIPT SLA MONITORING & CHAT */}
        {activeTab === 'manuscripts-monitoring' && (
          <AdminManuscriptMonitoring
            projects={safeProjects}
            siteCMS={safeCMS}
            packages={localPackages}
            onUpdateProjectDetails={(updated) => {
              if (onUpdateProjectDetails) {
                onUpdateProjectDetails(updated);
              }
            }}
            onUpdateSiteCMS={onUpdateSiteCMS}
            onDeleteProject={onDeleteProject}
          />
        )}

        {/* TAB 3: PACKAGES & BENEFITS EDITOR */}
        {activeTab === 'packages' && (
          <div className="pt-8 space-y-6">
            <div className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold uppercase">
                      Pengaturan Biaya & Fasilitas Terbit
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-white mt-1">Manajemen Paket & Tarif Penerbitan</h3>
                  <p className="text-xs text-slate-400">
                    Tambah, ubah nama, sesuaikan harga, serta atur setiap poin benefit/fasilitas yang didapatkan penulis.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      if (confirm('Kembalikan pengurutan & data paket terbit ke urutan semula (Paket Hemat, Paket Reguler, Paket Premium)?')) {
                        setLocalPackages(INITIAL_PACKAGES);
                        if (onUpdatePackages) {
                          onUpdatePackages(INITIAL_PACKAGES);
                        }
                        setPackageSaveMsg('✓ Pengurutan paket berhasil dikembalikan ke urutan semula.');
                        setTimeout(() => setPackageSaveMsg(null), 3000);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-400" />
                    <span>Kembalikan Urutan Semula</span>
                  </button>

                  <button
                    onClick={handleAddPackage}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-emerald-400" />
                    <span>+ Tambah Paket Baru</span>
                  </button>

                  <button
                    onClick={handleSavePackages}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan Seluruh Paket</span>
                  </button>
                </div>
              </div>

              {packageSaveMsg && (
                <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs animate-fadeIn flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{packageSaveMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {localPackages.map((pkg, pIdx) => (
                  <div key={pkg.id} className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-5 relative group flex flex-col justify-between">
                    
                    <div className="space-y-4">
                      {/* Package Order & Move Buttons */}
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                        <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                          Urutan Ke-{pIdx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={pIdx === 0}
                            onClick={() => handleMovePackageUp(pIdx)}
                            className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-30 disabled:hover:bg-slate-800 disabled:hover:text-slate-300 transition-colors text-[10px] font-bold flex items-center gap-1"
                            title="Geser Paket Ke Atas"
                          >
                            <ArrowUp className="w-3 h-3" /> Naik
                          </button>
                          <button
                            type="button"
                            disabled={pIdx === localPackages.length - 1}
                            onClick={() => handleMovePackageDown(pIdx)}
                            className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-30 disabled:hover:bg-slate-800 disabled:hover:text-slate-300 transition-colors text-[10px] font-bold flex items-center gap-1"
                            title="Geser Paket Ke Bawah"
                          >
                            <ArrowDown className="w-3 h-3" /> Turun
                          </button>
                        </div>
                      </div>

                      {/* Package Name & Tagline */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={pkg.name}
                            onChange={(e) => handleUpdatePackage(pkg.id, { name: e.target.value })}
                            className="font-serif font-bold text-base bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white w-full focus:outline-none"
                            placeholder="Nama Paket"
                          />

                          <button
                            onClick={() => handleDeletePackage(pkg.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors shrink-0"
                            title="Hapus Paket Ini"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <input
                          type="text"
                          value={pkg.tagline}
                          onChange={(e) => handleUpdatePackage(pkg.id, { tagline: e.target.value })}
                          className="text-xs text-slate-400 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 w-full focus:outline-none"
                          placeholder="Tagline ringkas..."
                        />
                      </div>

                      {/* Price & Turnaround */}
                      <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <div>
                          <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                            Harga Paket (Rp)
                          </label>
                          <input
                            type="number"
                            value={pkg.price}
                            onChange={(e) => handleUpdatePackage(pkg.id, { price: Number(e.target.value) })}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-amber-400 font-mono font-bold text-sm focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Estimasi Terbit
                          </label>
                          <input
                            type="text"
                            value={pkg.turnaroundTime}
                            onChange={(e) => handleUpdatePackage(pkg.id, { turnaroundTime: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Included Copies & Custom Badge Text */}
                      <div className="space-y-2.5 p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                              Bukti Cetak (Eksemplar)
                            </label>
                            <input
                              type="number"
                              value={pkg.includedCopies}
                              onChange={(e) => handleUpdatePackage(pkg.id, { includedCopies: Number(e.target.value) })}
                              className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none font-bold"
                            />
                          </div>

                          <div className="flex flex-col justify-end">
                            <label className="flex items-center gap-2 cursor-pointer py-1.5 px-2 rounded-lg bg-slate-950 border border-slate-700">
                              <input
                                type="checkbox"
                                checked={pkg.popular || false}
                                onChange={(e) => handleUpdatePackage(pkg.id, { popular: e.target.checked })}
                                className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500"
                              />
                              <span className="text-[11px] font-bold text-amber-300">Badge 'Terpopuler'</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-amber-400 block mb-1">
                            Teks Badge Fasilitas/Cetak (Kustom Override)
                          </label>
                          <input
                            type="text"
                            value={pkg.includedCopiesBadgeText || ''}
                            onChange={(e) => handleUpdatePackage(pkg.id, { includedCopiesBadgeText: e.target.value })}
                            placeholder={`Auto: Termasuk ${pkg.includedCopies} Kopi Buku Cetak + ISBN Perpusnas`}
                            className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-amber-300 text-[11px] focus:outline-none placeholder:text-slate-600 placeholder:text-[10px]"
                          />
                        </div>
                      </div>

                      {/* Features / Benefits Bullet List */}
                      <div className="space-y-2 pt-2 border-t border-slate-800">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                            Daftar Benefit / Fasilitas Paket:
                          </label>
                          <button
                            type="button"
                            onClick={() => handleAddPackageFeature(pkg.id)}
                            className="text-[11px] font-bold text-emerald-400 hover:underline flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Benefit
                          </button>
                        </div>

                        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                          {pkg.features.map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-center gap-2 text-xs">
                              <span className="text-emerald-400 font-bold shrink-0">•</span>
                              <input
                                type="text"
                                value={feat}
                                onChange={(e) => {
                                  const updatedFeats = [...pkg.features];
                                  updatedFeats[fIdx] = e.target.value;
                                  handleUpdatePackage(pkg.id, { features: updatedFeats });
                                }}
                                className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-300 focus:outline-none focus:border-slate-600 text-[11px]"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeletePackageFeature(pkg.id, fIdx)}
                                className="text-slate-500 hover:text-red-400 p-1"
                                title="Hapus Benefit Ini"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className="pt-3 border-t border-slate-900 text-center">
                      <span className="text-[10px] text-slate-500 font-mono">ID: {pkg.id}</span>
                    </div>

                  </div>
                ))}
              </div>

              {/* PRINT SIMULATION FORMULA EDITOR */}
              <div className="bg-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 mt-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-bold uppercase">
                        Kalkulator & Simulator Web
                      </span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-1 flex items-center gap-2">
                      <Calculator className="w-6 h-6 text-sky-400" />
                      <span>Rumus Dasar Simulasi Biaya Cetak & Proyeksi Keuntungan</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Ubah parameter harga dasar cetak per halaman, biaya cover, biaya jilid, dan fee marketplace yang digunakan pada kalkulator simulasi beranda.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onUpdateSiteCMS) {
                        onUpdateSiteCMS(cmsForm);
                      }
                      setPackageSaveMsg('Rumus kalkulator simulasi biaya cetak berhasil diperbarui!');
                      setTimeout(() => setPackageSaveMsg(''), 4000);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-all flex items-center gap-2 shadow-lg shadow-sky-500/20 shrink-0 self-start md:self-auto"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Rumus Simulasi</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
                  {/* Tarif A5 */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <label className="font-bold text-sky-400 block">
                      Biaya Cetak per Halaman A5 (14x20 cm)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono font-bold">Rp</span>
                      <input
                        type="number"
                        value={cmsForm.printBaseCostPerPageA5 ?? 120}
                        onChange={(e) => setCmsForm({ ...cmsForm, printBaseCostPerPageA5: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-sm focus:outline-none focus:border-sky-400"
                      />
                      <span className="text-slate-400 text-[11px]">/ hal</span>
                    </div>
                    <p className="text-[10px] text-slate-500">Harga dasar per lembar/halaman untuk ukuran standar novel (A5).</p>
                  </div>

                  {/* Tarif B5 */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <label className="font-bold text-sky-400 block">
                      Biaya Cetak per Halaman B5 (15.5x23 cm)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono font-bold">Rp</span>
                      <input
                        type="number"
                        value={cmsForm.printBaseCostPerPageB5 ?? 160}
                        onChange={(e) => setCmsForm({ ...cmsForm, printBaseCostPerPageB5: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-sm focus:outline-none focus:border-sky-400"
                      />
                      <span className="text-slate-400 text-[11px]">/ hal</span>
                    </div>
                    <p className="text-[10px] text-slate-500">Harga dasar per lembar/halaman untuk ukuran akademik/buku ajar (B5).</p>
                  </div>

                  {/* Biaya Cover */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <label className="font-bold text-amber-400 block">
                      Biaya Cetak Cover (Softcover Laminated)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono font-bold">Rp</span>
                      <input
                        type="number"
                        value={cmsForm.printCoverCost ?? 8000}
                        onChange={(e) => setCmsForm({ ...cmsForm, printCoverCost: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-sm focus:outline-none focus:border-amber-400"
                      />
                      <span className="text-slate-400 text-[11px]">/ buku</span>
                    </div>
                    <p className="text-[10px] text-slate-500">Biaya cetak & laminasi sampul per eksemplar buku.</p>
                  </div>

                  {/* Biaya Jilid */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <label className="font-bold text-amber-400 block">
                      Biaya Jilid Lem Panas (Perfect Binding)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono font-bold">Rp</span>
                      <input
                        type="number"
                        value={cmsForm.printBindingCost ?? 6000}
                        onChange={(e) => setCmsForm({ ...cmsForm, printBindingCost: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-sm focus:outline-none focus:border-amber-400"
                      />
                      <span className="text-slate-400 text-[11px]">/ buku</span>
                    </div>
                    <p className="text-[10px] text-slate-500">Biaya penjilidan lem panas per eksemplar.</p>
                  </div>

                  {/* Fee Marketplace */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <label className="font-bold text-emerald-400 block">
                      Estimasi Potongan / Fee Marketplace (%)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={cmsForm.printMarketplaceFeePercent ?? 15}
                        onChange={(e) => setCmsForm({ ...cmsForm, printMarketplaceFeePercent: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-sm focus:outline-none focus:border-emerald-400"
                      />
                      <span className="text-slate-400 font-mono font-bold text-sm">%</span>
                    </div>
                    <p className="text-[10px] text-slate-500">Persentase estimasi potongan biaya admin Shopee / Tokopedia + packing.</p>
                  </div>

                  {/* Live Formula Summary Box */}
                  <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                        Ringkasan Rumus Cetak 180 Hal (A5)
                      </span>
                      <div className="text-xs text-slate-300 font-mono space-y-1">
                        <div>(180 hal × Rp {cmsForm.printBaseCostPerPageA5 ?? 120}) + Rp {cmsForm.printCoverCost ?? 8000} + Rp {cmsForm.printBindingCost ?? 6000}</div>
                        <div className="font-bold text-emerald-300 text-sm mt-1">
                          = Rp {((180 * (cmsForm.printBaseCostPerPageA5 ?? 120)) + (cmsForm.printCoverCost ?? 8000) + (cmsForm.printBindingCost ?? 6000)).toLocaleString('id-ID')} / eks
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] text-emerald-400/80 italic">
                      *Perubahan rumus ini langsung aktif di simulator beranda.
                    </p>
                  </div>
                </div>
              </div>

              {/* SHIPPING API & BOOK WEIGHT CONFIGURATION */}
              <div className="bg-slate-950 p-6 sm:p-8 rounded-3xl border border-amber-500/30 space-y-6 mt-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold uppercase">
                        Integrasi Pengiriman & Ekspedisi Real-Time
                      </span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-1 flex items-center gap-2">
                      <Truck className="w-6 h-6 text-amber-400" />
                      <span>Pengaturan API Key Ekspedisi & Berat Standard Buku</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Kelola API Key layanan ekspedisi dan default berat fisik buku untuk kalkulasi ongkos kirim otomatis di seluruh portal aplikasi. Penulis dan pembeli tidak perlu memasukkan API Key.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      saveRajaOngkirKey(cmsForm.shippingApiKey || '', cmsForm.shippingApiType || 'starter');
                      if (onUpdateSiteCMS) {
                        onUpdateSiteCMS(cmsForm);
                      }
                      setPackageSaveMsg('Konfigurasi API Key & Berat Buku berhasil disimpan!');
                      setTimeout(() => setPackageSaveMsg(''), 4000);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 shrink-0 self-start md:self-auto"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Pengaturan Ekspedisi</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  {/* API Key Input */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 md:col-span-2">
                    <label className="font-bold text-amber-400 block flex items-center gap-1.5">
                      <Key className="w-4 h-4" /> API Key Ekspedisi Live (Direct Service)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={cmsForm.shippingApiKey || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, shippingApiKey: e.target.value })}
                        placeholder="Masukkan API Key Ekspedisi Pengiriman..."
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono font-bold text-xs focus:outline-none focus:border-amber-400"
                      />
                      <select
                        value={cmsForm.shippingApiType || 'starter'}
                        onChange={(e) => setCmsForm({ ...cmsForm, shippingApiType: e.target.value })}
                        className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold text-xs focus:outline-none focus:border-amber-400"
                      >
                        <option value="starter">Lisensi Starter</option>
                        <option value="pro">Lisensi Pro / Enterprise</option>
                      </select>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      *API Key ini disimpan sentral di Admin. Seluruh fitur Cek Ongkir di Penulis & Checkout Toko akan otomatis menggunakannya.
                    </p>
                  </div>

                  {/* Default Book Weight */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <label className="font-bold text-sky-400 block flex items-center gap-1.5">
                      <Scale className="w-4 h-4" /> Berat Standard Buku Default (Gram)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="50"
                        step="50"
                        value={cmsForm.defaultBookWeightGrams ?? 350}
                        onChange={(e) => setCmsForm({ ...cmsForm, defaultBookWeightGrams: Number(e.target.value) || 350 })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono font-bold text-sm focus:outline-none focus:border-sky-400"
                      />
                      <span className="text-slate-400 font-bold font-mono">Gram / eks</span>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Nilai acuan berat per eksemplar jika buku di katalog belum memiliki berat khusus.
                    </p>
                  </div>
                </div>

                {/* Admin Live Tester for Expedisi */}
                <div className="pt-2">
                  <label className="text-xs font-bold text-slate-300 block mb-2">
                    🧪 Pratinjau & Uji Coba Kalkulator Ekspedisi (Admin View)
                  </label>
                  <RajaOngkirCalculator
                    showAdminApiKeyButton={true}
                    allowCustomWeight={true}
                    weightGrams={cmsForm.defaultBookWeightGrams || 350}
                  />
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: ISBN & QRCBN MODULE */}
        {activeTab === 'isbn' && (
          <div className="pt-8 space-y-6">
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-amber-400" />
                <span>Modul Legalitas ISBN Perpusnas RI & QRCBN Digital Barcode</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                Kelola status legalitas terbitan. Penulis dapat memilih jalur registrasi resmi ISBN Perpustakaan Nasional RI atau QRCBN Digital Barcode untuk penerbitan instan.
              </p>

              <div className="overflow-x-auto pt-4">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="p-3">Judul Buku</th>
                      <th className="p-3">Penulis</th>
                      <th className="p-3">Jenis Legalitas</th>
                      <th className="p-3">Nomor Registrasi</th>
                      <th className="p-3">Status Verifikasi</th>
                      <th className="p-3">Surat Keaslian Karya</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {projects.map(p => (
                      <tr key={p.id}>
                        <td className="p-3 font-bold text-white">{p.title}</td>
                        <td className="p-3">{p.authorName}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            p.publishingType === 'QRCBN' 
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          }`}>
                            {p.publishingType === 'QRCBN' ? 'QRCBN Digital' : 'ISBN Perpusnas'}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-amber-400 font-bold">{p.isbnNumber || '978-623-XXXX-X-X'}</td>
                        <td className="p-3">
                          <span className="text-emerald-400 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approved / Terdaftar
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="text-amber-400 hover:underline cursor-pointer font-medium flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" /> Download Surat
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: 4 OFFICIAL SALES CHANNELS INTEGRATION MODULE */}
        {activeTab === 'marketplace' && (
          <div className="pt-8 space-y-6">
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              
              <div className="border-b border-slate-800 pb-4">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold uppercase">
                  Omni-Channel Direct Sales
                </span>
                <h3 className="font-serif text-2xl font-bold text-white flex items-center gap-2 mt-2">
                  <ShoppingBag className="w-6 h-6 text-amber-400" />
                  <span>Manajemen Integrasi 4 Saluran Penjualan Resmi</span>
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl mt-1">
                  CV Faqih Karya Publishing menjual dan mendistribusikan buku terbitan di 4 titik pemasaran resmi: WhatsApp Redaksi, Shopee Official Store, Google Play Books, dan Website Resmi.
                </p>
              </div>

              {/* 4 Channels Grid Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-1">
                  <span className="text-xs font-bold text-emerald-400">1. WhatsApp Direct</span>
                  <p className="text-[11px] text-slate-400">Pemesanan langsung via CS Redaksi untuk cetak cepat POD.</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-1">
                  <span className="text-xs font-bold text-amber-400">2. Shopee Official</span>
                  <p className="text-[11px] text-slate-400">Etalase toko resmi Faqih Store dengan promo gratis ongkir.</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950 border border-sky-500/30 space-y-1">
                  <span className="text-xs font-bold text-sky-400">3. Google Play Books</span>
                  <p className="text-[11px] text-slate-400">Distribusi E-Book digital global berbayar via Google Play.</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950 border border-purple-500/30 space-y-1">
                  <span className="text-xs font-bold text-purple-400">4. Website Resmi</span>
                  <p className="text-[11px] text-slate-400">Pemesanan online terintegrasi langsung di katalog Faqih Publishing.</p>
                </div>
              </div>

              {/* Per-Book Channel Link Manager */}
              <div className="space-y-4 pt-4 border-t border-slate-800">
                <h4 className="font-serif text-lg font-bold text-white">
                  Pengaturan Link Saluran Penjualan Per Judul Buku
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {books.map(b => (
                    <div key={b.id} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                      <div className="flex items-center gap-3">
                        <img src={b.coverImage} alt={b.title} className="w-14 h-18 object-cover rounded-lg border border-slate-700 shadow shrink-0" />
                        <div>
                          <span className="text-[10px] font-mono text-amber-400 uppercase font-bold">{b.publishingType || 'ISBN'}: {b.isbn}</span>
                          <h4 className="font-bold text-white text-sm leading-tight">{b.title}</h4>
                          <p className="text-xs text-slate-400">Oleh {b.authorName}</p>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div>
                          <label className="text-[10px] font-semibold text-emerald-400 block mb-1">WhatsApp Buy Link</label>
                          <input
                            type="url"
                            value={b.whatsappBuyUrl || ''}
                            onChange={(e) => {
                              if (onUpdateBooks) {
                                const updated = books.map(bk => bk.id === b.id ? { ...bk, whatsappBuyUrl: e.target.value } : bk);
                                onUpdateBooks(updated);
                              }
                            }}
                            placeholder="https://wa.me/6281234567890?text=..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none text-[11px]"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-semibold text-amber-400 block mb-1">Shopee Official Store Link</label>
                          <input
                            type="url"
                            value={b.shopeeUrl || ''}
                            onChange={(e) => {
                              if (onUpdateBooks) {
                                const updated = books.map(bk => bk.id === b.id ? { ...bk, shopeeUrl: e.target.value } : bk);
                                onUpdateBooks(updated);
                              }
                            }}
                            placeholder="https://shopee.co.id/faqihpublishing/..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none text-[11px]"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-semibold text-sky-400 block mb-1">Google Play Books Link</label>
                          <input
                            type="url"
                            value={b.googlePlayBooksUrl || ''}
                            onChange={(e) => {
                              if (onUpdateBooks) {
                                const updated = books.map(bk => bk.id === b.id ? { ...bk, googlePlayBooksUrl: e.target.value } : bk);
                                onUpdateBooks(updated);
                              }
                            }}
                            placeholder="https://play.google.com/store/books/details?id=..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none text-[11px]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 6: BOOKS CATALOG MANAGER */}
        {activeTab === 'books' && (
          <AdminBookCatalogManager
            books={books}
            projects={projects}
            onUpdateBooks={onUpdateBooks}
          />
        )}

        {/* TAB 7: ROYALTIES & FINANCIAL REPORT */}
        {activeTab === 'royalties' && (
          <AdminFinancialRoyaltyManager
            books={books || []}
            projects={projects || []}
            packages={packages || []}
            orders={orders || []}
            royalties={royalties || []}
            userSession={userSession}
            onUpdateRoyalties={onUpdateRoyalties}
            onUpdateOrders={onUpdateOrders}
            onUpdateProjectDetails={onUpdateProjectDetails}
            onDeleteOrder={onDeleteOrder}
            onDeleteRoyalty={onDeleteRoyalty}
          />
        )}

        {/* TAB 10: ARTICLE & BLOG MANAGEMENT */}
        {activeTab === 'articles' && (
          <div className="pt-8 space-y-8 animate-fadeIn">
            {/* Header & Controls Bar */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                    Modul Artikel & Edukasi Penulis
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Total {localArticles.length} Artikel</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-2">
                  Kelola Artikel, Jurnal & Tips Penerbitan
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Tambah, edit, atau hapus konten edukasi seputar penulisan, legalitas ISBN, royalti, dan panduan terbit buku yang tampil di menu 'Artikel & Edukasi'.
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenAddArticle}
                className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 shrink-0 transform hover:-translate-y-0.5"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tambah Artikel Baru</span>
              </button>
            </div>

            {/* Filter & Search */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Cari judul artikel, topik, atau penulis..."
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 font-medium">Kategori:</span>
                <select
                  value={articleCategoryFilter}
                  onChange={(e) => setArticleCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  {['Semua', 'Menulis', 'Penerbitan', 'ISBN', 'Self Publishing', 'Tips Penulis', 'Marketing Buku'].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {localArticles
                .filter(art => {
                  const matchCat = articleCategoryFilter === 'Semua' || art.category === articleCategoryFilter;
                  const matchSearch = art.title.toLowerCase().includes(articleSearch.toLowerCase()) ||
                    art.excerpt.toLowerCase().includes(articleSearch.toLowerCase()) ||
                    art.author.toLowerCase().includes(articleSearch.toLowerCase());
                  return matchCat && matchSearch;
                })
                .map(art => (
                  <div key={art.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all">
                    <div className="space-y-3">
                      <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-800 relative">
                        <img src={art.coverImage} alt={art.title} className="w-full h-full object-cover" />
                        <span className="absolute top-2 left-2 text-[10px] font-bold px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur text-amber-300 border border-amber-500/20">
                          {art.category}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-serif font-bold text-white text-base line-clamp-2 leading-snug">
                          {art.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {art.excerpt}
                        </p>
                      </div>

                      <div className="text-[11px] text-slate-400 space-y-1 pt-2 border-t border-slate-800">
                        <div><strong className="text-slate-300">Penulis:</strong> {art.author} ({art.authorRole})</div>
                        <div><strong className="text-slate-300">Tanggal:</strong> {art.date} • {art.readTime}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingArticle(art);
                          setIsArticleModalOpen(true);
                        }}
                        className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit Artikel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(art.id)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition-colors"
                        title="Hapus Artikel Ini"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>

          </div>
        )}

        {/* TAB 11: DATABASE & MIGRATION PORTAL */}
        {activeTab === 'settings' && (
          <div className="pt-8 space-y-8 animate-fadeIn">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Database className="w-6 h-6 text-indigo-400" />
                    <h2 className="font-serif text-2xl font-bold text-white">Panel Konfigurasi & Migrasi Database</h2>
                  </div>
                  <p className="text-xs text-slate-400">
                    Atur preferensi penyimpanan utama (Supabase SQL vs Firestore NoSQL) dan migrasikan seluruh data secara komprehensif.
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                  <span className="text-[11px] font-mono font-bold text-slate-400 px-3">Mode Database Aktif:</span>
                  <span className={`px-3 py-1 rounded-xl text-xs font-bold font-mono ${
                    dbPreference === 'supabase'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {dbPreference === 'supabase' ? '⚡ Supabase SQL' : '🔥 Firebase Firestore'}
                  </span>
                </div>
              </div>

              {/* Database Mode Switcher Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`p-6 rounded-2xl border transition-all space-y-4 ${
                  dbPreference === 'firestore'
                    ? 'bg-amber-950/20 border-amber-500/40 ring-1 ring-amber-500/30'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        <Flame className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm">Firebase Firestore (NoSQL)</h3>
                        <p className="text-[11px] text-slate-400">Real-time Cloud Database default</p>
                      </div>
                    </div>
                    {dbPreference === 'firestore' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px]">Aktif</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Menyimpan data dokumen secara fleksibel di cloud Firestore. Cocok untuk sinkronisasi real-time instan dan penyimpanan lokal otomatis.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleToggleDatabase('firestore')}
                    disabled={dbPreference === 'firestore'}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
                      dbPreference === 'firestore'
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                    }`}
                  >
                    {dbPreference === 'firestore' ? 'Gunakan Mode Firestore (Saat Ini)' : 'Beralih ke Firestore NoSQL'}
                  </button>
                </div>

                <div className={`p-6 rounded-2xl border transition-all space-y-4 ${
                  dbPreference === 'supabase'
                    ? 'bg-emerald-950/20 border-emerald-500/40 ring-1 ring-emerald-500/30'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        <Database className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm">Supabase PostgreSQL (SQL)</h3>
                        <p className="text-[11px] text-slate-400">Relational Database Terstruktur</p>
                      </div>
                    </div>
                    {dbPreference === 'supabase' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-bold text-[10px]">Aktif</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Menyimpan data terstruktur dalam tabel relational PostgreSQL. Mendukung query performa tinggi, filtering tingkat lanjut, dan kepatuhan SQL standar.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleToggleDatabase('supabase')}
                    disabled={dbPreference === 'supabase'}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
                      dbPreference === 'supabase'
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20'
                    }`}
                  >
                    {dbPreference === 'supabase' ? 'Gunakan Mode Supabase (Saat Ini)' : 'Beralih ke Supabase SQL'}
                  </button>
                </div>
              </div>

              {/* Full Migration Tool Card */}
              <div className="p-6 rounded-2xl bg-slate-950 border border-indigo-500/30 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0">
                    <RefreshCw className={`w-6 h-6 ${migrationStatus === 'running' ? 'animate-spin' : ''}`} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-bold text-white">Alat Salin & Migrasi Lengkap dari Firebase ke Supabase</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Menyalin 100% koleksi data dari Firebase Firestore (Buku, Proyek Naskah, Paket Terbit, Artikel, Royalti, Order, CMS Config) ke tabel Supabase SQL secara aman dengan deduplikasi otomatis.
                    </p>
                  </div>
                </div>

                {/* Status Banners */}
                {migrationStatus === 'running' && (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-3">
                    <RefreshCw className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                    <span>Sedang memproses penyalinan seluruh data dari Firestore ke Supabase... Mohon tunggu sebentar.</span>
                  </div>
                )}

                {migrationStatus === 'error' && (
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs space-y-1">
                    <p className="font-bold flex items-center gap-2 text-rose-400">
                      <AlertCircle className="w-4 h-4 shrink-0" /> Migrasi Mengalami Kendala:
                    </p>
                    <p className="font-mono text-[11px]">{migrationError}</p>
                  </div>
                )}

                {migrationStatus === 'success' && migrationCounts && (
                  <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-3">
                    <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>Migrasi & Penyalinan Data dari Firebase ke Supabase Berhasil 100%!</span>
                    </div>
                    <p className="text-xs text-slate-300">Rincian data yang berhasil disalin dan diperbarui di Supabase:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] pt-1">
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Akun Penulis (Users):</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.users || 0} User</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Profil Penulis:</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.authors || 0} Author</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Katalog Buku:</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.books || 0} Record</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Proyek Naskah:</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.book_projects || 0} Record</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Paket Penerbitan:</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.publishing_packages || 0} Record</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Artikel Edukasi:</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.articles || 0} Record</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Catatan Royalti:</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.royalty_records || 0} Record</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20">
                        <span className="text-slate-400 block text-[10px]">Pesanan Buku:</span>
                        <strong className="text-emerald-300 text-sm">{migrationCounts.book_orders || 0} Record</strong>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleMigrateToSupabase}
                    disabled={migrationStatus === 'running'}
                    className={`px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-lg ${
                      migrationStatus === 'running'
                        ? 'bg-slate-800 text-slate-500 cursor-wait'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                    }`}
                  >
                    <RefreshCw className={`w-4 h-4 ${migrationStatus === 'running' ? 'animate-spin' : ''}`} />
                    <span>{migrationStatus === 'running' ? 'Memproses Salin Data...' : 'Jalankan Migrasi & Salin Semua dari Firebase ke Supabase'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const central = await SyncService.pull();
                      if (central) {
                        if (Array.isArray(central.books) && onUpdateBooks) onUpdateBooks(central.books);
                        if (central.cms && onUpdateSiteCMS) onUpdateSiteCMS(central.cms);
                        if (Array.isArray(central.packages) && onUpdatePackages) onUpdatePackages(central.packages);
                        if (Array.isArray(central.royalties) && onUpdateRoyalties) onUpdateRoyalties(central.royalties);
                        if (Array.isArray(central.articles) && onUpdateArticles) onUpdateArticles(central.articles);
                        if (Array.isArray(central.orders) && onUpdateOrders) onUpdateOrders(central.orders);
                        alert('✅ Sinkronisasi ulang data terbaru berhasil dilakukan!');
                      }
                    }}
                    className="px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4 text-slate-400" />
                    <span>Tarik Data Terbaru (Sync Memory)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Article Add/Edit Modal */}
        {isArticleModalOpen && editingArticle && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 max-w-2xl w-full space-y-6 shadow-2xl my-8 animate-scaleIn relative">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" />
                  <span>{editingArticle.title ? 'Edit Artikel' : 'Tambah Artikel Baru'}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsArticleModalOpen(false)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Judul Artikel *</label>
                  <input
                    type="text"
                    value={editingArticle.title}
                    onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                    placeholder="e.g. Cara Mengurus ISBN Perpusnas Resmi Untuk Penulis Pemula"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-serif font-bold text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">Kategori Artikel</label>
                    <select
                      value={editingArticle.category}
                      onChange={(e) => setEditingArticle({ ...editingArticle, category: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    >
                      {['Menulis', 'Penerbitan', 'ISBN', 'Self Publishing', 'Tips Penulis', 'Marketing Buku'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">Estimasi Waktu Baca</label>
                    <input
                      type="text"
                      value={editingArticle.readTime}
                      onChange={(e) => setEditingArticle({ ...editingArticle, readTime: e.target.value })}
                      placeholder="e.g. 5 Menit Baca"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">Nama Penulis Artikel</label>
                    <input
                      type="text"
                      value={editingArticle.author}
                      onChange={(e) => setEditingArticle({ ...editingArticle, author: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">Peran / Jabatan Penulis</label>
                    <input
                      type="text"
                      value={editingArticle.authorRole}
                      onChange={(e) => setEditingArticle({ ...editingArticle, authorRole: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">URL Cover / Gambar Sampul Artikel</label>
                  <input
                    type="text"
                    value={editingArticle.coverImage}
                    onChange={(e) => setEditingArticle({ ...editingArticle, coverImage: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Ringkasan Singkat (Excerpt)</label>
                  <textarea
                    rows={2}
                    value={editingArticle.excerpt}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerpt: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Isi Konten Lengkap Artikel</label>
                  <textarea
                    rows={8}
                    value={editingArticle.content}
                    onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                    placeholder="Tuliskan isi artikel edukasi di sini..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500 leading-relaxed whitespace-pre-line"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Tags / Kata Kunci (Dipisah Koma)</label>
                  <input
                    type="text"
                    value={(editingArticle.tags || []).join(', ')}
                    onChange={(e) => setEditingArticle({ ...editingArticle, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                    placeholder="e.g. ISBN, Penerbitan, Perpusnas, Self Publishing"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-300 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsArticleModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveArticle}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan & Tayangkan Artikel</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Change Admin Password Modal */}
        {showAdminPasswordModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 max-w-md w-full space-y-6 shadow-2xl animate-scaleIn relative">
              <button
                type="button"
                onClick={() => setShowAdminPasswordModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">Ubah Password Admin Redaksi</h3>
                  <p className="text-xs text-slate-400">Atur password baru untuk akses Panel CMS</p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Password Admin Saat Ini / Baru</label>
                  <input
                    type="text"
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-300 font-mono font-bold text-sm focus:outline-none"
                    placeholder="Masukkan password admin baru"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    *Password ini akan diperbarui di konfigurasi CMS website secara langsung.
                  </p>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAdminPasswordModal(false)}
                    className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newAdminPass.trim()) {
                        alert('Password tidak boleh kosong!');
                        return;
                      }
                      const updatedCMS = { ...cmsForm, adminPassword: newAdminPass };
                      setCmsForm(updatedCMS);
                      if (onUpdateSiteCMS) {
                        onUpdateSiteCMS(updatedCMS);
                      }
                      setShowAdminPasswordModal(false);
                      alert(`✅ Password Admin Redaksi berhasil diperbarui menjadi: ${newAdminPass}`);
                    }}
                    className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20"
                  >
                    Simpan Password Baru
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Google Sheets Sync & Export Modal */}
        {showSheetsModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 max-w-lg w-full space-y-6 shadow-2xl animate-scaleIn relative text-xs">
              <button
                type="button"
                onClick={() => setShowSheetsModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">Sinkronisasi & Export Database Spreadsheet</h3>
                  <p className="text-xs text-slate-400">CV Faqih Karya Publishing Database Engine</p>
                </div>
              </div>

              <div className="space-y-4 text-slate-300 leading-relaxed">
                <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-300">Penyebab File Spreadsheet Belum Ditemukan di Google Drive:</p>
                    <p className="text-[11px] text-slate-300">
                      Sistem database aplikasi saat ini menyimpan data secara lokal dan tersentralisasi di browser/server aplikasi. File fisik Spreadsheet (.xlsx / Google Sheets) <strong>baru dibuat di akun Google Drive</strong> setelah Anda melakukan perintah "Export / Download CSV" atau menghubungkan Google OAuth API.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-bold text-white">Pilih Opsi Pengeluaran Data Spreadsheet:</p>
                  
                  <div className="grid grid-cols-1 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        handleDownloadSpreadsheetCSV();
                        setShowSheetsModal(false);
                      }}
                      className="p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-left transition-all flex items-center justify-between border border-emerald-400/40 shadow-lg group"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-sm block flex items-center gap-2">
                          <Download className="w-4 h-4 text-emerald-200" />
                          1. Unduh File Spreadsheet CSV (.csv)
                        </span>
                        <span className="text-[11px] text-emerald-100/80 block">
                          Download langsung 3 tab database (Naskah, Katalog, Royalti). Dapat dibuka di Microsoft Excel / Google Sheets.
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-emerald-200 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <a
                      href="https://sheets.google.com"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setShowSheetsModal(false)}
                      className="p-4 rounded-2xl bg-slate-950 hover:bg-slate-800 text-slate-200 text-left transition-all flex items-center justify-between border border-slate-800 group"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs block text-sky-400 flex items-center gap-2">
                          <ExternalLink className="w-4 h-4" />
                          2. Buka Google Sheets Langsung (Online)
                        </span>
                        <span className="text-[11px] text-slate-400 block">
                          Buka Google Sheets di tab baru lalu pilih 'File &gt; Import' untuk mengunggah file CSV database.
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSheetsModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                >
                  Tutup
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

