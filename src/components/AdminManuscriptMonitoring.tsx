import { notify } from '../lib/notify';
import React, { useState, useMemo } from 'react';
import { BookProject, BookProjectStatus, SiteCMSConfig, ProjectStageHistory, ProjectChatMessage, StageSLAConfig, PublishingPackage, UserSession } from '../types';
import { uploadToStorage } from '../lib/storageService';
import { InvoiceModal, InvoiceData } from './InvoiceModal';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  MessageSquare,
  FileText,
  Upload,
  Send,
  User,
  Shield,
  Edit,
  History,
  Paperclip,
  ExternalLink,
  ChevronRight,
  Sliders,
  X,
  Plus,
  Search,
  Filter,
  Sparkles,
  FileCode,
  Eye,
  Check,
  AlertCircle,
  CreditCard,
  Printer,
  DollarSign,
  Receipt,
  Trash2,
  Save,
  Loader2,
  Users
} from 'lucide-react';

interface AdminManuscriptMonitoringProps {
  projects: BookProject[];
  siteCMS: SiteCMSConfig;
  packages?: PublishingPackage[];
  userSession?: UserSession;
  onUpdateProjectDetails: (updatedProject: BookProject) => void;
  onUpdateSiteCMS?: (updatedCMS: SiteCMSConfig) => void;
  onDeleteProject?: (projectId: string) => void;
  onDeleteAuthorAccount?: (authorEmailOrName: string) => void;
}

const STAGES: BookProjectStatus[] = [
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

export const AdminManuscriptMonitoring: React.FC<AdminManuscriptMonitoringProps> = ({
  projects,
  siteCMS,
  packages = [],
  userSession,
  onUpdateProjectDetails,
  onUpdateSiteCMS,
  onDeleteProject,
  onDeleteAuthorAccount
}) => {
  const isSuperAdmin = userSession?.role === 'superadmin';
  const stagesList = useMemo(() => {
    if (siteCMS?.workflowSteps && siteCMS.workflowSteps.length > 0) {
      return siteCMS.workflowSteps.map(s => s.title);
    }
    return STAGES;
  }, [siteCMS?.workflowSteps]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('Semua');
  const [selectedSLAFilter, setSelectedSLAFilter] = useState<'All' | 'Overdue' | 'Warning' | 'OnSchedule'>('All');

  // Modals state
  const [selectedProjectForDetail, setSelectedProjectForDetail] = useState<BookProject | null>(null);
  const [chatProject, setChatProject] = useState<BookProject | null>(null);
  const [chatInputText, setChatInputText] = useState('');
  const [chatFile, setChatFile] = useState<File | null>(null);

  // Invoice modal state for Admin
  const [invoiceModalData, setInvoiceModalData] = useState<InvoiceData | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // Attachment & Receipt preview modal state
  const [receiptPreviewModal, setReceiptPreviewModal] = useState<{ url: string; title: string } | null>(null);

  // Detail Modal Save state & feedback
  const [isDetailSaving, setIsDetailSaving] = useState(false);
  const [detailSaveSuccess, setDetailSaveSuccess] = useState(false);

  const handleSaveDetailChanges = () => {
    if (!selectedProjectForDetail) return;
    setIsDetailSaving(true);
    try {
      onUpdateProjectDetails(selectedProjectForDetail);
      setDetailSaveSuccess(true);
      setTimeout(() => {
        setDetailSaveSuccess(false);
      }, 3500);
    } catch (err) {
      console.error('Error saving project detail:', err);
      notify.alert('Gagal menyimpan perubahan. Silakan coba lagi.');
    } finally {
      setIsDetailSaving(false);
    }
  };

  const handleViewAdminInvoice = (project: BookProject, type: 'PUBLISHING_FEE' | 'AUTHOR_PRINT_ORDER') => {
    if (type === 'PUBLISHING_FEE') {
      const pkgMatch = packages.find(
        p => p.name.trim().toLowerCase() === project.selectedPackage?.trim().toLowerCase()
      );
      const catalogPrice = pkgMatch ? pkgMatch.price : 0;
      const finalPrice = project.publishingFeeAmount !== undefined ? project.publishingFeeAmount : catalogPrice;
      const hasDiscount = catalogPrice > 0 && finalPrice < catalogPrice;
      const discountAmt = hasDiscount ? catalogPrice - finalPrice : 0;

      const invoiceData: InvoiceData = {
        invoiceNumber: `INV-PKG/${project.projectNumber || 'FKP'}/${new Date().getFullYear()}/${(project.id || '').substring(0, 4).toUpperCase()}`,
        invoiceDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        verifiedDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        customerName: project.authorName,
        customerEmail: project.authorEmail,
        customerPhone: project.authorPhone,
        customerAddress: project.authorAddress,
        paymentMethod: 'Transfer / QRIS Resmi Redaksi',
        paymentStatus: 'VERIFIED',
        items: [
          {
            description: `Paket Penerbitan Buku "${project.selectedPackage || 'Reguler'}" (Layanan ISBN Perpusnas, Layout, Cover & Sertifikat Terbit)`,
            quantity: 1,
            unitPrice: catalogPrice > 0 ? catalogPrice : finalPrice,
            total: catalogPrice > 0 ? catalogPrice : finalPrice,
          }
        ],
        subtotal: catalogPrice > 0 ? catalogPrice : finalPrice,
        discount: discountAmt,
        discountNote: project.publishingFeeNote,
        totalAmount: finalPrice,
        paymentType: 'PUBLISHING_FEE',
        bookTitle: project.title,
        projectNumber: project.projectNumber,
        notes: project.publishingFeeNote || 'Pembayaran Paket Penerbitan Telah Diverifikasi Lunas oleh Tim Keuangan Redaksi.'
      };

      setInvoiceModalData(invoiceData);
      setIsInvoiceOpen(true);
    } else {
      const pricePerCopy = project.authorPrintPricePerCopy || 25000;
      const copies = project.authorPrintOrderCopies || 1;
      const totalAmt = project.authorPrintOrderTotalAmount || (copies * pricePerCopy);

      const invoiceData: InvoiceData = {
        invoiceNumber: `INV-PRINT/${project.projectNumber || 'FKP'}/${new Date().getFullYear()}/${Date.now().toString().slice(-4)}`,
        invoiceDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        verifiedDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        customerName: project.authorName,
        customerEmail: project.authorEmail,
        customerPhone: project.authorPhone,
        customerAddress: project.authorPrintOrderAddress || project.authorAddress,
        paymentMethod: 'Transfer / QRIS Resmi Redaksi',
        paymentStatus: 'VERIFIED',
        items: [
          {
            description: `Order Cetak Eksemplar Tambahan Penulis (Softcover Doff/Glossy, Bookpaper 72gsm)`,
            quantity: copies,
            unitPrice: pricePerCopy,
            total: totalAmt,
          }
        ],
        subtotal: totalAmt,
        totalAmount: totalAmt,
        paymentType: 'AUTHOR_PRINT_ORDER',
        bookTitle: project.title,
        projectNumber: project.projectNumber,
        notes: 'Order Cetak Eksemplar Tambahan Penulis Telah Diverifikasi Lunas & Dalam Antrean Percetakan.'
      };

      setInvoiceModalData(invoiceData);
      setIsInvoiceOpen(true);
    }
  };
  
  const [showSLACmsModal, setShowSLACmsModal] = useState(false);
  const [slaConfig, setSlaConfig] = useState<StageSLAConfig>(() => ({
    editingDays: siteCMS?.stageSLADefaults?.editingDays || 5,
    coverDays: siteCMS?.stageSLADefaults?.coverDays || 3,
    layoutDays: siteCMS?.stageSLADefaults?.layoutDays || 5,
    approvalDays: siteCMS?.stageSLADefaults?.approvalDays || 3,
    isbnDays: siteCMS?.stageSLADefaults?.isbnDays || 14,
    marketplaceDays: siteCMS?.stageSLADefaults?.marketplaceDays || 2,
    printingDays: siteCMS?.stageSLADefaults?.printingDays || 10
  }));

  // Update Status & Log History Modal state
  const [stageUpdateProject, setStageUpdateProject] = useState<BookProject | null>(null);
  const [nextStage, setNextStage] = useState<BookProjectStatus>('Draft');
  const [stageNote, setStageNote] = useState('');
  const [stageDocUrl, setStageDocUrl] = useState('');
  const [stageDocName, setStageDocName] = useState('');
  const [isUploadingStageDoc, setIsUploadingStageDoc] = useState(false);

  // Edit Deadline Modal state
  const [deadlineProject, setDeadlineProject] = useState<BookProject | null>(null);
  const [customDeadlineDate, setCustomDeadlineDate] = useState('');

  // Calculate SLA status helper
  const getSLAInfo = (project: BookProject) => {
    if (project.status === 'Selesai') {
      return { status: 'Completed', label: 'Terbit Selesai', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', daysLeft: 0 };
    }

    if (!project.currentStageDeadline) {
      return { status: 'OnSchedule', label: 'Tepat Waktu', color: 'bg-slate-800 text-slate-300 border-slate-700', daysLeft: 99 };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(project.currentStageDeadline);
    deadline.setHours(0, 0, 0, 0);

    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { status: 'Overdue', label: `Terlambat (${Math.abs(diffDays)} Hari)`, color: 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse', daysLeft: diffDays };
    } else if (diffDays <= 2) {
      return { status: 'Warning', label: `Mendekati Deadline (${diffDays} Hari)`, color: 'bg-amber-500/20 text-amber-300 border-amber-500/40', daysLeft: diffDays };
    } else {
      return { status: 'OnSchedule', label: `Sesuai SLA (${diffDays} Hari Tersisa)`, color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', daysLeft: diffDays };
    }
  };

  // Filter projects
  const filteredProjects = projects.filter(p => {
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.projectNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatusFilter === 'Semua' || p.status === selectedStatusFilter;

    if (!matchesSearch || !matchesStatus) return false;

    if (selectedSLAFilter === 'All') return true;
    const sla = getSLAInfo(p);
    return sla.status === selectedSLAFilter;
  });

  // Save SLA CMS Defaults
  const handleSaveSLADefaults = () => {
    if (onUpdateSiteCMS) {
      onUpdateSiteCMS({
        ...siteCMS,
        stageSLADefaults: slaConfig
      });
    }
    setShowSLACmsModal(false);
    notify.alert('Pengaturan Standar Waktu SLA berhasil diperbarui untuk seluruh naskah redaksi!');
  };

  // Handle stage update with history log
  const handleConfirmStageUpdate = () => {
    if (!stageUpdateProject) return;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    
    // Calculate new deadline based on SLA
    let slaDays = 3;
    if (nextStage === 'Menunggu Editing') slaDays = slaConfig.editingDays;
    else if (nextStage === 'Desain Cover') slaDays = slaConfig.coverDays;
    else if (nextStage === 'Layout') slaDays = slaConfig.layoutDays;
    else if (nextStage === 'Approval Penulis') slaDays = slaConfig.approvalDays;
    else if (nextStage === 'Proses ISBN') slaDays = slaConfig.isbnDays;
    else if (nextStage === 'Upload Marketplace') slaDays = slaConfig.marketplaceDays;
    else if (nextStage === 'Cetak Vendor') slaDays = slaConfig.printingDays;

    const newDeadlineDate = new Date();
    newDeadlineDate.setDate(newDeadlineDate.getDate() + slaDays);
    const deadlineISO = newDeadlineDate.toISOString().split('T')[0];

    const newHistoryItem: ProjectStageHistory = {
      id: `hist-${Date.now()}`,
      status: nextStage,
      timestamp: nowStr,
      updatedBy: 'Redaksi Admin',
      note: stageNote || `Status naskah diperbarui ke ${nextStage}`,
      documentUrl: stageDocUrl || undefined,
      documentName: stageDocName || undefined
    };

    const currentHistory = stageUpdateProject.statusHistory || [];

    // Calculate progress percent
    const stageIndex = stagesList.indexOf(nextStage);
    const calculatedProgress = Math.round(((stageIndex + 1) / Math.max(1, stagesList.length)) * 100);

    const updated: BookProject = {
      ...stageUpdateProject,
      status: nextStage,
      progressPercent: calculatedProgress,
      updatedAt: nowStr,
      currentStageDeadline: deadlineISO,
      stageDeadlines: {
        ...(stageUpdateProject.stageDeadlines || {}),
        [nextStage]: deadlineISO
      },
      statusHistory: [newHistoryItem, ...currentHistory]
    };

    if (stageDocUrl) {
      if (nextStage === 'Desain Cover') updated.coverDraftUrl = stageDocUrl;
      if (nextStage === 'Layout') updated.layoutDraftUrl = stageDocUrl;
      if (nextStage === 'Proses ISBN') updated.isbnProofUrl = stageDocUrl;
    }

    onUpdateProjectDetails(updated);
    setStageUpdateProject(null);
    setStageNote('');
    setStageDocUrl('');
    setStageDocName('');
    notify.alert(`Status naskah "${updated.title}" berhasil diperbarui ke ${nextStage} dan tanggal log tersimpan!`);
  };

  // Handle custom deadline save
  const handleSaveCustomDeadline = () => {
    if (!deadlineProject || !customDeadlineDate) return;

    const updated: BookProject = {
      ...deadlineProject,
      currentStageDeadline: customDeadlineDate,
      stageDeadlines: {
        ...(deadlineProject.stageDeadlines || {}),
        [deadlineProject.status]: customDeadlineDate
      },
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    onUpdateProjectDetails(updated);
    setDeadlineProject(null);
    notify.alert('Deadline khusus naskah berhasil diperbarui!');
  };

  // Handle sending chat message
  const handleSendChatMessage = async () => {
    if (!chatProject || (!chatInputText.trim() && !chatFile)) return;

    let attachedUrl = '';
    let attachedName = '';

    if (chatFile) {
      try {
        attachedUrl = await uploadToStorage(chatFile, `chats/${Date.now()}_${chatFile.name}`);
        attachedName = chatFile.name;
      } catch (err) {
        console.error('Error uploading chat file:', err);
      }
    }

    const newMsg: ProjectChatMessage = {
      id: `chat-${Date.now()}`,
      senderRole: 'admin',
      senderName: 'Redaksi Admin Faqih Publishing',
      text: chatInputText,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      attachmentUrl: attachedUrl || undefined,
      attachmentName: attachedName || undefined
    };

    const currentChats = chatProject.chatMessages || [];
    const updated: BookProject = {
      ...chatProject,
      chatMessages: [...currentChats, newMsg],
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    onUpdateProjectDetails(updated);
    setChatProject(updated);
    setChatInputText('');
    setChatFile(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Control Bar */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-bold flex items-center gap-1.5 w-fit">
              <Clock className="w-3.5 h-3.5" /> Controlling & Monitoring SLA Process System
            </span>
            <h2 className="font-serif text-2xl font-bold text-white mt-2">
              Dashboard Pemantauan Naskah & Deadline Lintas Tahap
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Pantau secara real-time tanggal history penerbitan, riwayat stage, deadline SLA per naskah, serta diskusi interaktif dengan penulis.
            </p>
          </div>

          <button
            onClick={() => setShowSLACmsModal(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow transition-all shrink-0"
          >
            <Sliders className="w-4 h-4" />
            <span>Atur Batas SLA Standar Super Admin</span>
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, nama penulis, no. proyek..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none"
            >
              <option value="Semua">Semua Tahap Status</option>
              {stagesList.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* SLA Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setSelectedSLAFilter('All')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition ${
                selectedSLAFilter === 'All' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Semua ({projects.length})
            </button>
            <button
              onClick={() => setSelectedSLAFilter('Overdue')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition flex items-center justify-center gap-1 ${
                selectedSLAFilter === 'Overdue' ? 'bg-red-500/30 text-red-300' : 'text-red-400 hover:text-red-300'
              }`}
            >
              <AlertTriangle className="w-3 h-3" />
              Terlambat
            </button>
            <button
              onClick={() => setSelectedSLAFilter('Warning')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition ${
                selectedSLAFilter === 'Warning' ? 'bg-amber-500/30 text-amber-300' : 'text-amber-400 hover:text-amber-300'
              }`}
            >
              Mendekati
            </button>
          </div>

        </div>
      </div>

      {/* Main Manuscript List Grid */}
      <div className="space-y-4">
        {filteredProjects.length === 0 ? (
          <div className="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-3">
            <Clock className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-400">Tidak ada proyek naskah ditemukan.</p>
            <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau filter status SLA di atas.</p>
          </div>
        ) : (
          filteredProjects.map((project) => {
            const sla = getSLAInfo(project);
            const historyList = project.statusHistory || [];
            const chatList = project.chatMessages || [];

            return (
              <div 
                key={project.id}
                className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all space-y-4 shadow-lg"
              >
                {/* Header Info */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-slate-950 text-slate-300 font-bold border border-slate-800">
                        {project.projectNumber}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20 font-medium">
                        {project.genre}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        {project.selectedPackage}
                      </span>
                      <span className={`text-xs px-3 py-0.5 rounded-full font-bold border ${sla.color}`}>
                        {sla.label}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-white mt-1">
                      "{project.title}"
                    </h3>

                    <p className="text-xs text-slate-400 flex items-center gap-3">
                      <span>Penulis: <strong className="text-slate-200">{project.authorName}</strong></span>
                      <span>•</span>
                      <span>Email: <strong className="text-slate-200">{project.authorEmail}</strong></span>
                      <span>•</span>
                      <span>Editor: <strong className="text-amber-400">{project.editorAssigned || 'Belum di-assign'}</strong></span>
                    </p>
                  </div>

                  {/* Stage Status & Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setStageUpdateProject(project);
                        setNextStage(project.status);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Ubah Status & Catat Log</span>
                    </button>

                    <button
                      onClick={() => {
                        setDeadlineProject(project);
                        setCustomDeadlineDate(project.currentStageDeadline || '');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center gap-1.5 transition"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Atur Deadline</span>
                    </button>

                    <button
                      onClick={() => setChatProject(project)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow relative"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Diskusi Chat ({chatList.length})</span>
                    </button>

                    <button
                      onClick={() => {
                        const customAmt = project.publishingFeeAmount || 1500000;
                        const invData: InvoiceData = {
                          invoiceNumber: `INV-MANUAL/${project.projectNumber || 'FKP'}/${new Date().getFullYear()}/${Date.now().toString().slice(-4)}`,
                          invoiceDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
                          verifiedDate: project.publishingFeeStatus === 'Paid' ? new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : undefined,
                          customerName: project.authorName,
                          customerEmail: project.authorEmail,
                          customerPhone: project.authorPhone,
                          customerAddress: project.authorAddress || '-',
                          paymentMethod: 'Transfer Bank / QRIS Resmi',
                          paymentStatus: project.publishingFeeStatus === 'Paid' ? 'VERIFIED' : 'PENDING',
                          items: [
                            {
                              description: `Tagihan Layanan Penerbitan Naskah "${project.title}" (${(project as any).packageName || project.packageType || 'Paket Standar'})`,
                              quantity: 1,
                              unitPrice: customAmt,
                              total: customAmt,
                            }
                          ],
                          subtotal: customAmt,
                          totalAmount: customAmt,
                          paymentType: 'PUBLISHING_FEE',
                          bookTitle: project.title,
                          projectNumber: project.projectNumber,
                          notes: 'Tagihan Invoice Resmi Penerbitan Naskah Faqih Publishing.'
                        };
                        setInvoiceModalData(invData);
                        setIsInvoiceOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/30 font-bold text-xs flex items-center gap-1.5 transition"
                      title="Buat & Cetak Invoice Tagihan Penulis (Admin & Superadmin)"
                    >
                      <Receipt className="w-3.5 h-3.5 text-sky-400" />
                      <span>Invoice Tagihan</span>
                    </button>

                    <button
                      onClick={() => setSelectedProjectForDetail(project)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition border border-slate-700"
                      title="Lihat Detail & History Lintas Tahap"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      onClick={async () => {
                        if (!isSuperAdmin) {
                          notify.alert('Hanya Super Admin yang berhak menghapus proyek naskah & akun penulis!');
                          return;
                        }

                        const choice = await notify.prompt(
                          `MENU HAPUS SUPERADMIN:\n1 = Hapus Naskah Ini Saja ("${project.title}")\n2 = Hapus Akun Penulis & Seluruh Naskahnya ("${project.authorName}" - ${project.authorEmail})\n\nKetik 1 atau 2:`,
                          '1',
                          { title: 'Menu Hapus Super Admin', confirmLabel: 'Lanjutkan' }
                        );

                        if (choice === '1') {
                          if (await notify.confirm(`Konfirmasi hapus naskah "${project.title}" (${project.projectNumber})?`)) {
                            if (onDeleteProject) onDeleteProject(project.id);
                          }
                        } else if (choice === '2') {
                          if (await notify.confirm(`PERINGATAN SUPERADMIN: Hapus seluruh akun penulis "${project.authorName}" (${project.authorEmail}) beserta seluruh naskahnya?`)) {
                            if (onDeleteAuthorAccount) onDeleteAuthorAccount(project.authorEmail || project.authorName);
                            else if (onDeleteProject) onDeleteProject(project.id);
                          }
                        }
                      }}
                      className={`p-2 rounded-xl border transition-colors ${
                        isSuperAdmin
                          ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20'
                          : 'bg-slate-800/50 text-slate-500 border-slate-800 cursor-not-allowed'
                      }`}
                      title={isSuperAdmin ? 'Hapus Proyek / Akun Penulis (Superadmin)' : 'Hanya Superadmin yang dapat menghapus'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Current Stage Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs">
                  
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Tahap Pengerjaan Aktif</span>
                    <span className="text-sm font-bold text-sky-400 block mt-0.5">{project.status}</span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Deadline Tahap: <strong className="text-amber-300 font-mono">{project.currentStageDeadline || 'Belum diatur'}</strong>
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Progress ({project.progressPercent}%)</span>
                    <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden mt-2">
                      <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-400" style={{ width: `${project.progressPercent}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-1">
                      Estimasi Terbit Selesai: {project.estimatedCompletionDate}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Dokumen Berkas Terlampir</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {project.manuscriptFileUrl && (
                        <a href={project.manuscriptFileUrl} target="_blank" rel="noreferrer" className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-white text-[10px] font-medium flex items-center gap-1 border border-slate-700">
                          <FileText className="w-3 h-3 text-sky-400" /> Naskah (.docx)
                        </a>
                      )}
                      {project.coverDraftUrl && (
                        <a href={project.coverDraftUrl} target="_blank" rel="noreferrer" className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-white text-[10px] font-medium flex items-center gap-1 border border-slate-700">
                          <Eye className="w-3 h-3 text-amber-400" /> Draft Cover
                        </a>
                      )}
                      {project.layoutDraftUrl && (
                        <a href={project.layoutDraftUrl} target="_blank" rel="noreferrer" className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-white text-[10px] font-medium flex items-center gap-1 border border-slate-700">
                          <FileCode className="w-3 h-3 text-emerald-400" /> Draft Layout PDF
                        </a>
                      )}
                      {!project.manuscriptFileUrl && !project.coverDraftUrl && !project.layoutDraftUrl && (
                        <span className="text-slate-500 italic text-[11px]">Belum ada lampiran berkas</span>
                      )}
                    </div>
                  </div>

                </div>

                {/* HARGA KHUSUS CETAK PENULIS (Pasca Layout) */}
                {(() => {
                  const isLayoutDone = project.layoutApprovalStatus === 'Approved' || 
                    (stagesList.indexOf('Approval Penulis') !== -1 && stagesList.indexOf(project.status) >= stagesList.indexOf('Approval Penulis')) || 
                    !!project.layoutDraftUrl;

                  return (
                    <div className={`p-3 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isLayoutDone 
                        ? 'bg-sky-950/30 border-sky-500/40 shadow-sm' 
                        : 'bg-slate-950/80 border-slate-800'
                    }`}>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <Printer className={`w-4 h-4 ${isLayoutDone ? 'text-sky-400' : 'text-slate-400'}`} />
                          <span className="font-bold text-slate-200">
                            Harga Cetak Khusus Penulis (Per Eksemplar)
                          </span>
                          {isLayoutDone ? (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                              ✓ Layout Selesai
                            </span>
                          ) : (
                            <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-medium">
                              Tahap Layout Berjalan
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {isLayoutDone 
                            ? 'Proses layout telah disetujui/selesai. Atur tarif cetak khusus untuk penulis ini.' 
                            : 'Diatur oleh admin khusus untuk naskah ini setelah proses layout selesai.'}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0 self-end sm:self-auto">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono font-bold text-xs">Rp</span>
                          <input
                            type="number"
                            value={project.authorPrintPricePerCopy !== undefined && project.authorPrintPricePerCopy !== null ? project.authorPrintPricePerCopy : ''}
                            placeholder="Belum diset"
                            onChange={(e) => {
                              const val = e.target.value === '' ? undefined : Number(e.target.value);
                              const updated = { ...project, authorPrintPricePerCopy: val };
                              onUpdateProjectDetails(updated);
                            }}
                            className="w-28 px-3 py-1.5 rounded-xl bg-slate-900 border border-sky-500/50 text-sky-300 font-mono font-bold text-right text-xs focus:outline-none focus:border-sky-400 placeholder:text-slate-600 placeholder:font-normal placeholder:text-[10px]"
                          />
                          <span className="text-[11px] text-slate-400">/ eks</span>
                        </div>
                        {project.authorPrintPricePerCopy !== undefined && project.authorPrintPricePerCopy > 0 ? (
                          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                            ✓ Order Penulis Aktif
                          </span>
                        ) : (
                          <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-bold">
                            🔒 Nonaktif (Isi Tarif)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Latest History Log Snippet */}
                {historyList.length > 0 && (
                  <div className="text-xs text-slate-400 flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                    <div className="flex items-center gap-2 truncate">
                      <History className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="font-bold text-slate-300">Log Terbaru ({historyList[0].timestamp}):</span>
                      <span className="truncate italic">"{historyList[0].note}"</span>
                    </div>
                    <button
                      onClick={() => setSelectedProjectForDetail(project)}
                      className="text-sky-400 hover:underline text-[11px] font-bold shrink-0 ml-2"
                    >
                      Lihat Semua Log ({historyList.length})
                    </button>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* MODAL 1: SUPER ADMIN GLOBAL SLA CONFIG */}
      {showSLACmsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-400" />
                Atur Batas Waktu SLA Standar
              </h3>
              <button onClick={() => setShowSLACmsModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Super Admin dapat mengonfigurasi alokasi maksimal hari kerja untuk setiap tahapan penerbitan. Batas waktu ini akan secara otomatis diterapkan pada saat status naskah diperbarui.
            </p>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1 text-xs">
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="font-bold text-slate-300">Proses Editing EBI (Hari):</label>
                <input
                  type="number"
                  min="1"
                  value={slaConfig.editingDays}
                  onChange={(e) => setSlaConfig({ ...slaConfig, editingDays: Number(e.target.value) })}
                  className="w-20 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/30 text-amber-300 font-mono font-bold text-right focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="font-bold text-slate-300">Pembuatan Desain Cover (Hari):</label>
                <input
                  type="number"
                  min="1"
                  value={slaConfig.coverDays}
                  onChange={(e) => setSlaConfig({ ...slaConfig, coverDays: Number(e.target.value) })}
                  className="w-20 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/30 text-amber-300 font-mono font-bold text-right focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="font-bold text-slate-300">Layouting Isi Buku (Hari):</label>
                <input
                  type="number"
                  min="1"
                  value={slaConfig.layoutDays}
                  onChange={(e) => setSlaConfig({ ...slaConfig, layoutDays: Number(e.target.value) })}
                  className="w-20 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/30 text-amber-300 font-mono font-bold text-right focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="font-bold text-slate-300">Approval Penulis / ACC (Hari):</label>
                <input
                  type="number"
                  min="1"
                  value={slaConfig.approvalDays}
                  onChange={(e) => setSlaConfig({ ...slaConfig, approvalDays: Number(e.target.value) })}
                  className="w-20 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/30 text-amber-300 font-mono font-bold text-right focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="font-bold text-slate-300">Pengajuan ISBN Perpusnas (Hari):</label>
                <input
                  type="number"
                  min="1"
                  value={slaConfig.isbnDays}
                  onChange={(e) => setSlaConfig({ ...slaConfig, isbnDays: Number(e.target.value) })}
                  className="w-20 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/30 text-amber-300 font-mono font-bold text-right focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="font-bold text-slate-300">Cetak Percetakan Vendor (Hari):</label>
                <input
                  type="number"
                  min="1"
                  value={slaConfig.printingDays}
                  onChange={(e) => setSlaConfig({ ...slaConfig, printingDays: Number(e.target.value) })}
                  className="w-20 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/30 text-amber-300 font-mono font-bold text-right focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowSLACmsModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={handleSaveSLADefaults}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow"
              >
                Simpan Konfigurasi SLA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: UPDATE STAGE & CATAT LOG HISTORY */}
      {stageUpdateProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Edit className="w-5 h-5 text-sky-400" />
                Ubah Tahap Status & Catat Tanggal Log
              </h3>
              <button onClick={() => setStageUpdateProject(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Pilih Status Tahap Baru:</label>
                <select
                  value={nextStage}
                  onChange={(e) => setNextStage(e.target.value as BookProjectStatus)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold text-xs focus:outline-none focus:border-sky-500"
                >
                  {stagesList.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Catatan Log / Pesan Redaksi untuk Penulis:</label>
                <textarea
                  rows={3}
                  value={stageNote}
                  onChange={(e) => setStageNote(e.target.value)}
                  placeholder="Contoh: Draf layout bab 1-5 selesai ditata. Mohon periksa file PDF yang dilampirkan..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Document File Upload */}
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Lampirkan Dokumen Hasil Tahap (Optional):
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={stageDocUrl}
                    onChange={(e) => setStageDocUrl(e.target.value)}
                    placeholder="URL Link file (Google Drive / Canva / PDF)"
                    className="flex-1 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none"
                  />
                  <label className="cursor-pointer bg-sky-600 hover:bg-sky-500 text-white px-3 py-2 rounded-xl font-bold text-xs shrink-0 flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingStageDoc ? 'Mengunggah...' : 'Upload File'}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setIsUploadingStageDoc(true);
                        try {
                          const url = await uploadToStorage(file, `documents/${Date.now()}_${file.name}`);
                          setStageDocUrl(url);
                          setStageDocName(file.name);
                        } catch (err) {
                          notify.alert('Gagal mengunggah file.');
                        } finally {
                          setIsUploadingStageDoc(false);
                        }
                      }}
                    />
                  </label>
                </div>
                {stageDocName && (
                  <p className="text-[11px] text-emerald-400 font-mono mt-1">✓ File terlampir: {stageDocName}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setStageUpdateProject(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmStageUpdate}
                disabled={isUploadingStageDoc}
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow"
              >
                Simpan & Rekam Log Tanggal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT DEADLINE KHUSUS */}
      {deadlineProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-400" />
                Atur Tanggal Deadline Khusus Naskah
              </h3>
              <button onClick={() => setDeadlineProject(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-400">
                Proyek: <strong className="text-white">"{deadlineProject.title}"</strong> ({deadlineProject.projectNumber})
              </p>
              <p className="text-slate-400">
                Tahap Saat Ini: <strong className="text-sky-400">{deadlineProject.status}</strong>
              </p>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Pilih Tanggal Batas Akhir (Deadline):</label>
                <input
                  type="date"
                  value={customDeadlineDate}
                  onChange={(e) => setCustomDeadlineDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-500/40 text-amber-300 font-mono font-bold text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setDeadlineProject(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={handleSaveCustomDeadline}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow"
              >
                Perbarui Deadline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: INTERACTIVE CHAT DISKUSI PENULIS & REDAKSI */}
      {chatProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-2xl w-full h-[600px] flex flex-col shadow-2xl relative">
            
            {/* Chat Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Portal Diskusi & Chat Naskah</span>
                <h3 className="font-serif text-lg font-bold text-white">"{chatProject.title}"</h3>
                <p className="text-xs text-slate-400">Penulis: {chatProject.authorName} ({chatProject.authorEmail})</p>
              </div>
              <button onClick={() => setChatProject(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 my-3 space-y-3 bg-slate-950/60 rounded-2xl border border-slate-800">
              {(!chatProject.chatMessages || chatProject.chatMessages.length === 0) ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs space-y-2">
                  <MessageSquare className="w-8 h-8 text-slate-600" />
                  <p>Belum ada pesan diskusi. Mulai percakapan dengan penulis di sini!</p>
                </div>
              ) : (
                chatProject.chatMessages.map(msg => {
                  const isAdmin = msg.senderRole === 'admin';

                  return (
                    <div key={msg.id} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                        <span className="font-bold text-slate-300">{msg.senderName}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <div className={`p-3.5 rounded-2xl max-w-md text-xs leading-relaxed space-y-2 ${
                        isAdmin
                          ? 'bg-sky-600 text-white rounded-tr-none'
                          : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
                      }`}>
                        <p>{msg.text}</p>
                        {msg.attachmentUrl && (
                          <a
                            href={msg.attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl bg-slate-950/50 hover:bg-slate-950 text-amber-300 text-[11px] font-bold flex items-center gap-1.5 border border-amber-500/30"
                          >
                            <Paperclip className="w-3.5 h-3.5" />
                            <span className="truncate">{msg.attachmentName || 'Unduh Lampiran File'}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Chat Input */}
            <div className="shrink-0 space-y-2 pt-2 border-t border-slate-800">
              {chatFile && (
                <div className="flex items-center justify-between bg-slate-950 px-3 py-1.5 rounded-xl text-xs text-amber-300 border border-amber-500/30">
                  <span className="truncate font-mono">Terlampir: {chatFile.name}</span>
                  <button onClick={() => setChatFile(null)} className="text-slate-400 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <label className="cursor-pointer p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition shrink-0" title="Lampirkan File">
                  <Paperclip className="w-4 h-4" />
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setChatFile(f);
                    }}
                  />
                </label>

                <input
                  type="text"
                  value={chatInputText}
                  onChange={(e) => setChatInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendChatMessage();
                  }}
                  placeholder="Ketik pesan untuk penulis..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />

                <button
                  onClick={handleSendChatMessage}
                  className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 shadow shrink-0"
                >
                  <span>Kirim</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 5: DETAIL PROYEK & FULL HISTORY TIMELINE */}
      {selectedProjectForDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">Detail Naskah & Log Histori</span>
                <h3 className="font-serif text-xl font-bold text-white">"{selectedProjectForDetail.title}"</h3>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs text-slate-300">
                    Penulis: <strong className="text-amber-400">{selectedProjectForDetail.authorName}</strong>
                  </span>
                  {selectedProjectForDetail.coAuthors && selectedProjectForDetail.coAuthors.length > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      +{selectedProjectForDetail.coAuthors.length} Co-Authors
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDetailChanges}
                  disabled={isDetailSaving}
                  className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-md ${
                    detailSaveSuccess
                      ? 'bg-emerald-600 text-white shadow-emerald-900/40'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20 active:scale-95'
                  }`}
                  title="Simpan perubahan pengaturan tagihan, berkas & tarif cetak"
                >
                  {isDetailSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-950" />
                  ) : detailSaveSuccess ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>{detailSaveSuccess ? 'Tersimpan!' : 'Simpan'}</span>
                </button>
                <button onClick={() => setSelectedProjectForDetail(null)} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* NOTIFIKASI TERSIMPAN */}
            {detailSaveSuccess && (
              <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-lg shadow-emerald-950/30">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Perubahan data tagihan, draft cover/layout & tarif cetak berhasil disimpan!</span>
                </div>
                <span className="text-[10px] bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Tersinkron</span>
              </div>
            )}

            {/* MULTI-AUTHOR / CO-AUTHORS DETAILS */}
            {selectedProjectForDetail.coAuthors && selectedProjectForDetail.coAuthors.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-400" /> Tim Penulis Naskah ({selectedProjectForDetail.coAuthors.length + 1} Orang)
                  </h4>
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded font-bold">
                    Kolaborasi
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-amber-400 font-bold block">Penulis Utama / Ketua:</span>
                    <span className="font-bold text-white text-xs block">{selectedProjectForDetail.primaryAuthorName || selectedProjectForDetail.authorName.split(',')[0]}</span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{selectedProjectForDetail.authorEmail}</span>
                  </div>
                  {selectedProjectForDetail.coAuthors.map((ca, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-sky-400 font-bold">{ca.role || `Penulis ${idx + 2}`}:</span>
                        {ca.affiliation && <span className="text-[10px] text-slate-400 font-medium truncate max-w-[130px]">{ca.affiliation}</span>}
                      </div>
                      <span className="font-bold text-white text-xs block">{ca.name}</span>
                      {ca.email && <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{ca.email}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FINANCIAL & BILLING MANAGEMENT FOR ADMIN */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 text-xs">
              {(() => {
                const pkgMatch = packages.find(
                  p => p.name.trim().toLowerCase() === selectedProjectForDetail.selectedPackage?.trim().toLowerCase()
                ) || packages.find(
                  p => selectedProjectForDetail.selectedPackage?.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(selectedProjectForDetail.selectedPackage?.toLowerCase() || '')
                );
                const catalogPrice = pkgMatch ? pkgMatch.price : 0;
                const activeFeeAmount = selectedProjectForDetail.publishingFeeAmount !== undefined 
                  ? selectedProjectForDetail.publishingFeeAmount 
                  : catalogPrice;

                return (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <h4 className="font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4" /> Management Billing & Tagihan Paket Terbit
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        Paket Terpilih: <strong className="text-white">{selectedProjectForDetail.selectedPackage}</strong>
                        {catalogPrice > 0 && ` (Harga Katalog: Rp ${catalogPrice.toLocaleString('id-ID')})`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-slate-300 font-bold block flex items-center justify-between">
                          <span>Nominal Tagihan Final (Rp):</span>
                          {catalogPrice > 0 && activeFeeAmount !== catalogPrice && (
                            <span className="text-[10px] text-emerald-400 font-normal">
                              {activeFeeAmount < catalogPrice ? '⚡ Dengan Diskon' : '⚡ Custom Rate'}
                            </span>
                          )}
                        </label>
                        <input
                          type="number"
                          value={activeFeeAmount}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const updated = { ...selectedProjectForDetail, publishingFeeAmount: val };
                            setSelectedProjectForDetail(updated);
                            onUpdateProjectDetails(updated);
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-amber-500/40 text-amber-300 font-mono font-bold text-sm focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-300 font-bold block">Status Pembayaran Paket:</label>
                        <div className="flex items-center gap-2 pt-1">
                          <span className={`px-2.5 py-1.5 rounded-xl font-bold border ${
                            selectedProjectForDetail.publishingFeeStatus === 'Verified' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                            selectedProjectForDetail.publishingFeeStatus === 'Paid' || selectedProjectForDetail.publishingFeeReceiptUrl ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                            'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          }`}>
                            {selectedProjectForDetail.publishingFeeStatus === 'Verified' ? '✓ Lunas Terverifikasi' : selectedProjectForDetail.publishingFeeStatus === 'Paid' || selectedProjectForDetail.publishingFeeReceiptUrl ? '⌛ Bukti Uploaded' : '⚠️ Belum Lunas'}
                          </span>

                          {selectedProjectForDetail.publishingFeeStatus !== 'Verified' ? (
                            <button
                              onClick={() => {
                                const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
                                const updated: BookProject = {
                                  ...selectedProjectForDetail,
                                  publishingFeeStatus: 'Verified',
                                  statusHistory: [
                                    {
                                      id: `hist-${Date.now()}`,
                                      status: selectedProjectForDetail.status,
                                      timestamp: nowStr,
                                      updatedBy: 'Admin Redaksi',
                                      note: '✓ Pembayaran paket penerbitan buku telah diverifikasi LUNAS oleh tim keuangan redaksi.'
                                    },
                                    ...(selectedProjectForDetail.statusHistory || [])
                                  ]
                                };
                                setSelectedProjectForDetail(updated);
                                onUpdateProjectDetails(updated);
                                notify.alert('Pembayaran Paket Terbit Berhasil Diverifikasi LUNAS!');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
                            >
                              Verifikasi ACC Lunas
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                const updated: BookProject = {
                                  ...selectedProjectForDetail,
                                  publishingFeeStatus: 'PendingPayment'
                                };
                                setSelectedProjectForDetail(updated);
                                onUpdateProjectDetails(updated);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
                            >
                              Ubah ke Belum Lunas
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-400 block font-semibold">
                        Catatan Tagihan / Potongan Diskon Admin (Terlihat oleh Penulis):
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Diskon Khusus Alumni Rp 250.000 / Promo Kemerdekaan"
                        value={selectedProjectForDetail.publishingFeeNote || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const updated = { ...selectedProjectForDetail, publishingFeeNote: val };
                          setSelectedProjectForDetail(updated);
                          onUpdateProjectDetails(updated);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </>
                );
              })()}

              {selectedProjectForDetail.publishingFeeReceiptUrl && (
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-slate-300">
                  <span className="text-[11px] font-semibold text-slate-300">Bukti Transfer Paket Terunggah:</span>
                  <button
                    type="button"
                    onClick={() => setReceiptPreviewModal({
                      url: selectedProjectForDetail.publishingFeeReceiptUrl!,
                      title: `Bukti Transfer Fee Paket - ${selectedProjectForDetail.title}`
                    })}
                    className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> Lihat Bukti Transfer
                  </button>
                </div>
              )}

              {selectedProjectForDetail.publishingFeeStatus === 'Verified' && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Paket Penerbitan Lunas & Terverifikasi
                  </span>
                  <button
                    type="button"
                    onClick={() => handleViewAdminInvoice(selectedProjectForDetail, 'PUBLISHING_FEE')}
                    className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1 shadow transition"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Lihat Invoice Lunas</span>
                  </button>
                </div>
              )}

              {/* SINKRONISASI COVER & LAYOUT DRAFT + APPROVAL PENULIS */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Persetujuan Desain Cover & Layout Isi (Penulis & Admin)
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">Tersinkron Real-time</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Cover Box */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200 text-xs">1. Draft Desain Cover:</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        selectedProjectForDetail.coverApprovalStatus === 'Approved' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                        selectedProjectForDetail.coverApprovalStatus === 'RevisionNeeded' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                        'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {selectedProjectForDetail.coverApprovalStatus === 'Approved' ? '✓ ACC Penulis' :
                         selectedProjectForDetail.coverApprovalStatus === 'RevisionNeeded' ? '⚠️ Minta Revisi' : '⌛ Menunggu Approval'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">URL Berkas / Upload Draft Cover Baru:</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={selectedProjectForDetail.coverDraftUrl || ''}
                          placeholder="Link file draft cover (Drive / HTTP)..."
                          onChange={(e) => {
                            const url = e.target.value;
                            const updated = { ...selectedProjectForDetail, coverDraftUrl: url };
                            setSelectedProjectForDetail(updated);
                            onUpdateProjectDetails(updated);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-400"
                        />
                        <label className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer shrink-0 flex items-center gap-1 shadow">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                const dataUrl = ev.target?.result as string;
                                const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
                                const updated: BookProject = {
                                  ...selectedProjectForDetail,
                                  coverDraftUrl: dataUrl,
                                  coverApprovalStatus: 'Pending',
                                  statusHistory: [
                                    {
                                      id: `hist-${Date.now()}`,
                                      status: selectedProjectForDetail.status,
                                      timestamp: nowStr,
                                      updatedBy: 'Admin Redaksi',
                                      note: '📤 Uploaded draft desain cover baru untuk peninjauan & persetujuan penulis.'
                                    },
                                    ...(selectedProjectForDetail.statusHistory || [])
                                  ]
                                };
                                setSelectedProjectForDetail(updated);
                                onUpdateProjectDetails(updated);
                                notify.alert('Draft Desain Cover Berhasil Diupload & Tersinkron Ke Penulis!');
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {selectedProjectForDetail.coverDraftUrl && (
                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewModal({ url: selectedProjectForDetail.coverDraftUrl!, title: `Draft Cover - ${selectedProjectForDetail.title}` })}
                          className="text-amber-400 hover:underline font-bold flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Lihat Preview Cover
                        </button>
                      </div>
                    )}

                    {selectedProjectForDetail.coverApprovalNote && (
                      <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-amber-300 leading-snug">
                        <strong>Catatan Penulis:</strong> "{selectedProjectForDetail.coverApprovalNote}"
                      </div>
                    )}
                  </div>

                  {/* Layout Box */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200 text-xs">2. Draft Layout Isi Buku:</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        selectedProjectForDetail.layoutApprovalStatus === 'Approved' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                        selectedProjectForDetail.layoutApprovalStatus === 'RevisionNeeded' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                        'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {selectedProjectForDetail.layoutApprovalStatus === 'Approved' ? '✓ ACC Penulis' :
                         selectedProjectForDetail.layoutApprovalStatus === 'RevisionNeeded' ? '⚠️ Minta Revisi' : '⌛ Menunggu Approval'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">URL Berkas / Upload Draft Layout Baru:</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={selectedProjectForDetail.layoutDraftUrl || ''}
                          placeholder="Link file draft layout (Drive / HTTP)..."
                          onChange={(e) => {
                            const url = e.target.value;
                            const updated = { ...selectedProjectForDetail, layoutDraftUrl: url };
                            setSelectedProjectForDetail(updated);
                            onUpdateProjectDetails(updated);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-amber-400"
                        />
                        <label className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer shrink-0 flex items-center gap-1 shadow">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                const dataUrl = ev.target?.result as string;
                                const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
                                const updated: BookProject = {
                                  ...selectedProjectForDetail,
                                  layoutDraftUrl: dataUrl,
                                  layoutApprovalStatus: 'Pending',
                                  statusHistory: [
                                    {
                                      id: `hist-${Date.now()}`,
                                      status: selectedProjectForDetail.status,
                                      timestamp: nowStr,
                                      updatedBy: 'Admin Redaksi',
                                      note: '📤 Uploaded draft layout isi buku baru untuk peninjauan & persetujuan penulis.'
                                    },
                                    ...(selectedProjectForDetail.statusHistory || [])
                                  ]
                                };
                                setSelectedProjectForDetail(updated);
                                onUpdateProjectDetails(updated);
                                notify.alert('Draft Layout Isi Berhasil Diupload & Tersinkron Ke Penulis!');
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {selectedProjectForDetail.layoutDraftUrl && (
                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewModal({ url: selectedProjectForDetail.layoutDraftUrl!, title: `Draft Layout - ${selectedProjectForDetail.title}` })}
                          className="text-amber-400 hover:underline font-bold flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Lihat Preview Layout
                        </button>
                      </div>
                    )}

                    {selectedProjectForDetail.layoutApprovalNote && (
                      <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-amber-300 leading-snug">
                        <strong>Catatan Penulis:</strong> "{selectedProjectForDetail.layoutApprovalNote}"
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* HARGA KHUSUS CETAK PENULIS & VERIFIKASI ORDER */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <h4 className="font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Printer className="w-4 h-4" /> Pengaturan Cetak Khusus Penulis (Aplikasi)
                </h4>

                {(() => {
                  const isLayoutFinished = selectedProjectForDetail.layoutApprovalStatus === 'Approved' || 
                    (stagesList.indexOf('Approval Penulis') !== -1 && stagesList.indexOf(selectedProjectForDetail.status) >= stagesList.indexOf('Approval Penulis')) || 
                    !!selectedProjectForDetail.layoutDraftUrl;

                  return (
                    <div className={`p-3.5 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isLayoutFinished 
                        ? 'bg-sky-950/40 border-sky-500/50 shadow-sm' 
                        : 'bg-slate-900 border-slate-800'
                    }`}>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-200 font-bold block">Harga Cetak Khusus Penulis Per Eksemplar:</span>
                          {isLayoutFinished ? (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                              ✓ Pasca Layout
                            </span>
                          ) : (
                            <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-medium">
                              Layout Belum Selesai
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block">
                          {isLayoutFinished 
                            ? 'Proses layout telah disetujui/selesai. Atur tarif cetak khusus untuk naskah ini.' 
                            : 'Diatur oleh admin per naskah yang diajukan setelah proses layout selesai.'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-mono font-bold">Rp</span>
                        <input
                          type="number"
                          value={selectedProjectForDetail.authorPrintPricePerCopy !== undefined && selectedProjectForDetail.authorPrintPricePerCopy !== null ? selectedProjectForDetail.authorPrintPricePerCopy : ''}
                          placeholder="Belum diset"
                          onChange={(e) => {
                            const val = e.target.value === '' ? undefined : Number(e.target.value);
                            const updated = { ...selectedProjectForDetail, authorPrintPricePerCopy: val };
                            setSelectedProjectForDetail(updated);
                            onUpdateProjectDetails(updated);
                          }}
                          className="w-28 px-3 py-1 rounded-lg bg-slate-950 border border-sky-500/40 text-sky-300 font-mono font-bold text-right placeholder:text-slate-600 placeholder:font-normal placeholder:text-[10px]"
                        />
                        <span className="text-slate-400 font-sans text-xs">/ eks</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Author Print Order Status if any */}
                {selectedProjectForDetail.authorPrintOrderCopies && selectedProjectForDetail.authorPrintOrderCopies > 0 && (
                  <div className="p-3 rounded-xl bg-slate-900 border border-sky-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sky-300">Pemesanan Cetak Penulis Masuk:</span>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold text-[10px]">
                          {selectedProjectForDetail.authorPrintOrderStatus}
                        </span>

                        {(selectedProjectForDetail.authorPrintOrderStatus === 'Paid' || selectedProjectForDetail.authorPrintOrderStatus === 'InProduction' || selectedProjectForDetail.authorPrintOrderStatus === 'Shipped') && (
                          <button
                            type="button"
                            onClick={() => handleViewAdminInvoice(selectedProjectForDetail, 'AUTHOR_PRINT_ORDER')}
                            className="px-2.5 py-0.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Invoice Cetak</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 font-mono">
                      <p>Jumlah: <strong className="text-white">{selectedProjectForDetail.authorPrintOrderCopies} Eksemplar</strong></p>
                      <p>Total: <strong className="text-emerald-400">Rp {(selectedProjectForDetail.authorPrintOrderTotalAmount || 0).toLocaleString('id-ID')}</strong></p>
                    </div>

                    {selectedProjectForDetail.authorPrintOrderAddress && (
                      <p className="text-[11px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-800">
                        📍 Alamat Kirim: {selectedProjectForDetail.authorPrintOrderAddress}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {selectedProjectForDetail.authorPrintOrderReceiptUrl && (
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewModal({
                            url: selectedProjectForDetail.authorPrintOrderReceiptUrl!,
                            title: `Bukti Transfer Order Cetak - ${selectedProjectForDetail.title}`
                          })}
                          className="text-sky-400 hover:underline text-[11px] font-bold flex items-center gap-1"
                        >
                          <Paperclip className="w-3 h-3" /> Lihat Bukti Transfer Cetak
                        </button>
                      )}

                      {selectedProjectForDetail.authorPrintOrderStatus !== 'InProduction' && (
                        <button
                          onClick={() => {
                            const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
                            const updated: BookProject = {
                              ...selectedProjectForDetail,
                              authorPrintOrderStatus: 'InProduction',
                              statusHistory: [
                                {
                                  id: `hist-${Date.now()}`,
                                  status: 'Cetak Vendor',
                                  timestamp: nowStr,
                                  updatedBy: 'Admin Redaksi',
                                  note: `✓ Order cetak penulis sebanyak ${selectedProjectForDetail.authorPrintOrderCopies} eksemplar terverifikasi & dikirim ke percetakan vendor.`
                                },
                                ...(selectedProjectForDetail.statusHistory || [])
                              ]
                            };
                            setSelectedProjectForDetail(updated);
                            onUpdateProjectDetails(updated);
                            notify.alert('Order Cetak Penulis Diverifikasi & Masuk Antrean Percetakan Vendor!');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow ml-auto"
                        >
                          ACC & Kirim Ke Percetakan
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* DOKUMEN SURAT PERNYATAAN KEASLIAN KARYA */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-emerald-400" /> Surat Pernyataan Keaslian Karya (Penulis)
                  </h4>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                    selectedProjectForDetail.statementFileUrl
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}>
                    {selectedProjectForDetail.statementFileUrl ? '✓ Tersimpan di Server' : '⚠️ Belum Diunggah'}
                  </span>
                </div>

                {selectedProjectForDetail.statementFileUrl ? (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-white text-xs block">Dokumen Sah Pernyataan Keaslian Karya:</span>
                        {selectedProjectForDetail.statementFileName && (
                          <p className="text-[11px] text-slate-300 font-mono mt-0.5">
                            Berkas: {selectedProjectForDetail.statementFileName}
                          </p>
                        )}
                      </div>
                      <a
                        href={selectedProjectForDetail.statementFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Unduh Dokumen
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-500/20 text-[11px]">
                      <span className="bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md font-medium">
                        🛡️ Masa Simpan: Maksimal 3 Bulan (90 Hari)
                      </span>
                      {selectedProjectForDetail.statementUploadedAt && (
                        <span className="text-slate-400">
                          Diupload: {new Date(selectedProjectForDetail.statementUploadedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                      {selectedProjectForDetail.statementExpiresAt && (
                        <span className="text-amber-400 font-medium">
                          • Batas Arsip: {new Date(selectedProjectForDetail.statementExpiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 text-xs">
                    Penulis belum mengunggah file Surat Pernyataan Keaslian Karya. Penulis dapat mengunggah melalui portal akun penulis.
                  </div>
                )}
              </div>
            </div>

            {/* History Logs */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-4 h-4 text-amber-400" />
                Riwayat Tanggal Perubahan Status ({selectedProjectForDetail.statusHistory?.length || 0} Log)
              </h4>

              <div className="space-y-3">
                {(!selectedProjectForDetail.statusHistory || selectedProjectForDetail.statusHistory.length === 0) ? (
                  <p className="text-xs text-slate-500 italic">Belum ada riwayat tercatat.</p>
                ) : (
                  selectedProjectForDetail.statusHistory.map(hist => (
                    <div key={hist.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sky-400 font-mono px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20">
                          {hist.status}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">{hist.timestamp}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{hist.note}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[10px] text-slate-500">
                        <span>Oleh: {hist.updatedBy}</span>
                        {hist.documentUrl && (
                          <a href={hist.documentUrl} target="_blank" rel="noreferrer" className="text-amber-400 hover:underline flex items-center gap-1 font-bold">
                            <Paperclip className="w-3 h-3" /> {hist.documentName || 'Lihat Dokumen'}
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <div className="text-[11px] text-slate-400">
                {detailSaveSuccess ? (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Seluruh pengaturan naskah, tagihan & tarif cetak telah tersimpan & tersinkron.</span>
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Klik <strong className="text-amber-300">Simpan Perubahan</strong> untuk mengonfirmasi data tagihan, berkas & tarif cetak.
                  </span>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedProjectForDetail(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                >
                  Tutup
                </button>

                <button
                  type="button"
                  onClick={handleSaveDetailChanges}
                  disabled={isDetailSaving}
                  className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow-lg ${
                    detailSaveSuccess
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20 active:scale-95'
                  }`}
                >
                  {isDetailSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Menyimpan...</span>
                    </>
                  ) : detailSaveSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>✓ Perubahan Tersimpan</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Simpan Perubahan</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL INVOICE MODAL FOR ADMIN */}
      <InvoiceModal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        invoiceData={invoiceModalData}
        siteCMS={siteCMS}
      />

      {/* ATTACHMENT & RECEIPT PREVIEW MODAL */}
      {receiptPreviewModal && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-4 sm:p-6 space-y-4 max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Eye className="w-5 h-5 text-amber-400" />
                <span>{receiptPreviewModal.title}</span>
              </h3>
              <button
                type="button"
                onClick={() => setReceiptPreviewModal(null)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-slate-950 rounded-2xl p-2 border border-slate-800 flex items-center justify-center min-h-[280px]">
              {receiptPreviewModal.url.startsWith('data:image/') || receiptPreviewModal.url.match(/\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i) || !receiptPreviewModal.url.includes('.pdf') ? (
                <img
                  src={receiptPreviewModal.url}
                  alt="Lampiran Bukti Transfer"
                  className="max-h-[60vh] w-auto object-contain rounded-xl shadow"
                />
              ) : (
                <iframe
                  src={receiptPreviewModal.url}
                  title="PDF Lampiran"
                  className="w-full h-[60vh] rounded-xl border border-slate-800"
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800 text-xs">
              <a
                href={receiptPreviewModal.url}
                download="Lampiran_Bukti.png"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold flex items-center gap-2 transition border border-slate-700"
              >
                <ExternalLink className="w-4 h-4 text-sky-400" />
                <span>Buka / Download Link</span>
              </a>

              <button
                type="button"
                onClick={() => setReceiptPreviewModal(null)}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold transition shadow"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
