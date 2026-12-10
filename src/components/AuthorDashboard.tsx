import { notify } from '../lib/notify';
import React, { useState, useMemo } from 'react';
import { BookProject, BookProjectStatus, UserSession, ProjectStageHistory, ProjectChatMessage, SiteCMSConfig, RoyaltyRecord, PublishingPackage, BookOrder, Book } from '../types';
import { uploadToStorage, uploadFileWithRetention } from '../lib/storageService';
import { downloadSuratKeaslianDoc } from '../lib/documentGenerator';
import { InvoiceModal, InvoiceData } from './InvoiceModal';
import { RajaOngkirCalculator } from './RajaOngkirCalculator';
import { ThemeToggle } from './ThemeToggle';
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Download, 
  MessageSquare, 
  Sparkles, 
  ChevronRight, 
  ShieldCheck, 
  User, 
  LogOut, 
  DollarSign, 
  AlertCircle,
  ExternalLink,
  Award,
  BarChart3,
  History,
  Paperclip,
  Send,
  Eye,
  Check,
  X,
  Upload,
  Calendar,
  AlertTriangle,
  CreditCard,
  Printer,
  Building2,
  QrCode,
  Lock,
  Maximize2,
  Copy,
  Truck
} from 'lucide-react';

interface AuthorDashboardProps {
  session: UserSession;
  projects: BookProject[];
  royalties?: RoyaltyRecord[];
  orders?: BookOrder[];
  books?: Book[];
  siteCMS?: SiteCMSConfig;
  packages?: PublishingPackage[];
  onLogout: () => void;
  onNavigate: (view: any) => void;
  onUpdateProjectDetails?: (updatedProject: BookProject) => void;
  onUpdateUserProfile?: (updatedSession: Partial<UserSession>, updatedProjects: BookProject[]) => void;
}

const STAGES: { name: BookProjectStatus; label: string; desc: string }[] = [
  { name: 'Draft', label: 'Draf Naskah', desc: 'Naskah masuk ke database redaksi' },
  { name: 'Menunggu Editing', label: 'Proses Editing', desc: 'Pemeriksaan EBI, tata bahasa & alur' },
  { name: 'Desain Cover', label: 'Desain Cover', desc: 'Pembuatan opsi konsep cover buku' },
  { name: 'Layout', label: 'Layout Isi', desc: 'Penataan tata letak halaman & bab' },
  { name: 'Approval Penulis', label: 'Approval Penulis', desc: 'Pemeriksaan dummy PDF oleh penulis' },
  { name: 'Proses ISBN', label: 'Pengajuan ISBN', desc: 'Registrasi nomor ISBN ke Perpusnas RI' },
  { name: 'Upload Marketplace', label: 'Etalase Online', desc: 'Pendaftaran produk di Shopee & Tokopedia' },
  { name: 'Cetak Vendor', label: 'Cetak Percetakan', desc: 'Proses cetak fisik softcover/hardcover' },
  { name: 'Selesai', label: 'Terbit & Dikirim', desc: 'Buku siap dipasarkan & dikirim' }
];

export const AuthorDashboard: React.FC<AuthorDashboardProps> = ({
  session,
  projects,
  royalties,
  orders = [],
  books = [],
  siteCMS,
  packages = [],
  onLogout,
  onNavigate,
  onUpdateProjectDetails,
  onUpdateUserProfile
}) => {
  // Find projects matching author's email or project number
  const authorProjects = projects.filter(
    (p) => 
      (session.email && p.authorEmail.toLowerCase() === session.email.toLowerCase()) ||
      (session.projectNumber && p.projectNumber.toLowerCase() === session.projectNumber.toLowerCase())
  );

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    authorProjects[0]?.id || ''
  );

  const activeProject = authorProjects.find(p => p.id === selectedProjectId) || authorProjects[0] || null;

  // Calculate Royalty Statistics for current author matching email, name, or project titles
  const authorRoyaltyRecords = useMemo(() => {
    const authorEmails = new Set<string>();
    const authorNames = new Set<string>();
    const projectTitles = new Set<string>();
    const projectIds = new Set<string>();

    if (session.email) authorEmails.add(session.email.toLowerCase());
    if (session.authorName) authorNames.add(session.authorName.toLowerCase());

    authorProjects.forEach(p => {
      if (p.id) projectIds.add(p.id);
      if (p.authorEmail) authorEmails.add(p.authorEmail.toLowerCase());
      if (p.authorName) authorNames.add(p.authorName.toLowerCase());
      if (p.title) projectTitles.add(p.title.toLowerCase());
    });

    const matchingFromProps = (royalties || []).filter(r => {
      if (r.projectId && projectIds.has(r.projectId)) return true;
      if (r.authorEmail && authorEmails.has(r.authorEmail.toLowerCase())) return true;
      if (r.authorName && authorNames.has(r.authorName.toLowerCase())) return true;
      if (r.bookTitle && projectTitles.has(r.bookTitle.toLowerCase())) return true;
      return false;
    });

    // Dynamically inject royalty records for paid extra print orders (Biaya Cetak Penulis)
    // Formula: Royalti = (Harga Jual Buku Umum - Harga Diskon Khusus Penulis) * jumlah eksemplar
    // Catatan: Royalti ini langsung memotong harga beli cetak penulis (tidak ditransfer tunai)
    const dynamicPrintRecords: RoyaltyRecord[] = [];
    authorProjects.forEach(p => {
      const isPaidPrint = p.authorPrintOrderCopies && p.authorPrintOrderCopies > 0 &&
        ['Paid', 'InProduction', 'Shipped'].includes(p.authorPrintOrderStatus || '');

      if (isPaidPrint) {
        const alreadyExists = matchingFromProps.some(
          r => r.projectId === p.id && (r.channel === 'harga_penulis' || r.payoutStatus === 'Terpotong Diskon Penulis')
        );

        if (!alreadyExists) {
          const publicPrice = p.retailPrice || 85000;
          const authorPrice = p.authorPrintPricePerCopy || 45000;
          const copies = p.authorPrintOrderCopies || 20;
          const royaltyPerCopy = Math.max(0, publicPrice - authorPrice);
          const totalRoyalty = royaltyPerCopy * copies;

          dynamicPrintRecords.push({
            id: `roy-print-${p.id}`,
            projectId: p.id,
            authorName: p.authorName || session.authorName || 'Penulis',
            authorEmail: p.authorEmail || session.email || '',
            bookTitle: p.title || 'Buku Penulis',
            channel: 'harga_penulis',
            copiesSold: copies,
            unitPrice: publicPrice,
            totalGrossRevenue: publicPrice * copies,
            authorRoyaltyAmount: totalRoyalty,
            publisherNetProfit: p.authorPrintOrderTotalAmount || (authorPrice * copies),
            payoutStatus: 'Terpotong Diskon Penulis',
            payoutDate: 'Terpotong di Pembayaran Cetak',
            bankAccountDetails: 'Langsung Terpotong Diskon Penulis'
          });
        }
      }
    });

    // Dynamically inject real royalty records from paid bookstore orders (Toko Buku Website)
    const dynamicOrderRecords: RoyaltyRecord[] = [];
    (orders || []).forEach(order => {
      const isPaidOrder = order.paymentStatus === 'Paid' || order.paymentStatus === 'Completed' || order.paymentStatus === 'Shipped';
      if (!isPaidOrder) return;

      (order.items || []).forEach((item, idx) => {
        if (!item || !item.book) return;
        const b = item.book;
        const bookTitleLower = (b.title || '').toLowerCase();
        const bookAuthorEmailLower = (b.authorEmail || '').toLowerCase();
        const bookAuthorNameLower = (b.authorName || '').toLowerCase();

        // Check if this ordered book belongs to the logged-in author
        const isMatch = (
          (b.authorId && session.email && b.authorId.toLowerCase() === session.email.toLowerCase()) ||
          (bookAuthorEmailLower && authorEmails.has(bookAuthorEmailLower)) ||
          (bookAuthorNameLower && authorNames.has(bookAuthorNameLower)) ||
          (bookTitleLower && projectTitles.has(bookTitleLower))
        );

        if (isMatch) {
          // Avoid duplicate if already exists in matchingFromProps or dynamicOrderRecords
          const orderRecordId = `roy-ord-${order.id}-${idx}`;
          const alreadyExists = matchingFromProps.some(r => r.id === orderRecordId || (r.bookTitle.toLowerCase() === bookTitleLower && r.copiesSold === item.quantity && r.totalGrossRevenue === item.quantity * b.price)) ||
            dynamicOrderRecords.some(r => r.id === orderRecordId);

          if (!alreadyExists) {
            const copies = item.quantity || 1;
            const unitPrice = b.price || 85000;
            const gross = copies * unitPrice;
            // Website sale default royalty = 20% of retail price
            const authorRoyalty = Math.round(gross * 0.20);
            const publisherProfit = gross - authorRoyalty;

            dynamicOrderRecords.push({
              id: orderRecordId,
              projectId: b.projectId || 'p1',
              authorName: b.authorName || session.authorName || 'Penulis',
              authorEmail: b.authorEmail || session.email || '',
              bookTitle: b.title,
              channel: 'website',
              copiesSold: copies,
              unitPrice: unitPrice,
              totalGrossRevenue: gross,
              authorRoyaltyAmount: authorRoyalty,
              publisherNetProfit: publisherProfit,
              payoutStatus: order.paymentStatus === 'Completed' ? 'Lunas Ditransfer' : 'Menunggu Pencairan',
              payoutDate: order.createdAt ? order.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
              bankAccountDetails: 'Pencairan Otomatal Transfer Bank / E-Wallet'
            });
          }
        }
      });
    });

    return [...matchingFromProps, ...dynamicPrintRecords, ...dynamicOrderRecords];
  }, [royalties, orders, books, session, authorProjects]);

  const authorTotalCopiesSold = authorRoyaltyRecords.reduce((sum, r) => sum + (r.copiesSold || 0), 0);
  const authorTotalRoyaltyAmount = authorRoyaltyRecords.reduce((sum, r) => sum + (r.authorRoyaltyAmount || 0), 0);
  
  // Paid Cash Royalties
  const authorPaidRoyaltyAmount = authorRoyaltyRecords
    .filter(r => r.payoutStatus === 'Lunas Ditransfer')
    .reduce((sum, r) => sum + (r.authorRoyaltyAmount || 0), 0);

  // Author Discount Royalty Value (Terpotong langsung dari Biaya Cetak / Harga Penulis)
  const authorDiscountDeductedAmount = authorRoyaltyRecords
    .filter(r => r.channel === 'harga_penulis' || r.payoutStatus === 'Terpotong Diskon Penulis')
    .reduce((sum, r) => sum + (r.authorRoyaltyAmount || 0), 0);

  // Pending Cash Royalty Payouts (Retail Sales only, excluding upfront author print discounts)
  const authorPendingRoyaltyAmount = authorRoyaltyRecords
    .filter(r => r.payoutStatus !== 'Lunas Ditransfer' && r.channel !== 'harga_penulis' && r.payoutStatus !== 'Terpotong Diskon Penulis')
    .reduce((sum, r) => sum + (r.authorRoyaltyAmount || 0), 0);

  // State for active view tab inside portal
  const [activePortalTab, setActivePortalTab] = useState<'progress' | 'approval' | 'billing' | 'chat' | 'history' | 'profile'>('progress');

  // Statement Document Upload State
  const [statementFile, setStatementFile] = useState<File | null>(null);
  const [isUploadingStatement, setIsUploadingStatement] = useState<boolean>(false);

  // Author Profile Edit State
  const [editAuthorName, setEditAuthorName] = useState(session.authorName || activeProject?.authorName || '');
  const [editAuthorEmail, setEditAuthorEmail] = useState(session.email || activeProject?.authorEmail || '');
  const [editAuthorPhone, setEditAuthorPhone] = useState(session.authorPhone || activeProject?.authorPhone || '');
  const [editAuthorPassword, setEditAuthorPassword] = useState(session.authorPassword || activeProject?.authorPassword || '');
  const [editAuthorAvatarUrl, setEditAuthorAvatarUrl] = useState(session.authorAvatarUrl || activeProject?.authorAvatarUrl || '');
  const [editAuthorAddress, setEditAuthorAddress] = useState(activeProject?.authorAddress || '');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);
  const [showPasswordText, setShowPasswordText] = useState(false);

  // Sync profile form state if session or activeProject updates
  React.useEffect(() => {
    setEditAuthorName(session.authorName || activeProject?.authorName || '');
    setEditAuthorEmail(session.email || activeProject?.authorEmail || '');
    setEditAuthorPhone(session.authorPhone || activeProject?.authorPhone || '');
    setEditAuthorPassword(session.authorPassword || activeProject?.authorPassword || '');
    setEditAuthorAvatarUrl(session.authorAvatarUrl || activeProject?.authorAvatarUrl || '');
    setEditAuthorAddress(activeProject?.authorAddress || '');
  }, [session.email, session.authorName, activeProject?.id]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAuthorName || !editAuthorEmail) {
      notify.alert('Nama Penulis dan Email wajib diisi.');
      return;
    }

    const updatedSession: Partial<UserSession> = {
      authorName: editAuthorName,
      email: editAuthorEmail,
      authorPhone: editAuthorPhone,
      authorPassword: editAuthorPassword,
      authorAvatarUrl: editAuthorAvatarUrl,
    };

    const updatedProjects = projects.map(p => {
      if (
        (session.email && p.authorEmail.toLowerCase() === session.email.toLowerCase()) ||
        (session.projectNumber && p.projectNumber.toLowerCase() === session.projectNumber.toLowerCase()) ||
        p.id === activeProject?.id
      ) {
        return {
          ...p,
          authorName: editAuthorName,
          authorEmail: editAuthorEmail,
          authorPhone: editAuthorPhone,
          authorPassword: editAuthorPassword,
          authorAvatarUrl: editAuthorAvatarUrl,
          authorAddress: editAuthorAddress,
        };
      }
      return p;
    });

    if (onUpdateUserProfile) {
      onUpdateUserProfile(updatedSession, updatedProjects);
    } else if (onUpdateProjectDetails) {
      const currentUpdated = updatedProjects.find(p => p.id === activeProject?.id);
      if (currentUpdated) onUpdateProjectDetails(currentUpdated);
    }

    setProfileSaveSuccess(true);
    setTimeout(() => setProfileSaveSuccess(false), 3000);
  };

  // Approval Revision Modal state
  const [showRevisionModal, setShowRevisionModal] = useState<'cover' | 'layout' | null>(null);
  const [revisionNote, setRevisionNote] = useState('');

  // Billing & Print Order State
  const [pubFeeFile, setPubFeeFile] = useState<File | null>(null);
  const [isUploadingPubFee, setIsUploadingPubFee] = useState(false);

  const [authorCopiesInput, setAuthorCopiesInput] = useState<number>(activeProject?.authorPrintOrderCopies || 20);
  const [authorPrintAddressInput, setAuthorPrintAddressInput] = useState<string>(activeProject?.authorPrintOrderAddress || '');
  const [printFeeFile, setPrintFeeFile] = useState<File | null>(null);
  const [isUploadingPrintFee, setIsUploadingPrintFee] = useState(false);

  // Keep inputs synced when activeProject switches
  React.useEffect(() => {
    if (activeProject) {
      setAuthorCopiesInput(activeProject.authorPrintOrderCopies || 20);
      setAuthorPrintAddressInput(activeProject.authorPrintOrderAddress || activeProject.authorAddress || '');
      setCombinedShippingAddress(activeProject.authorPrintOrderAddress || activeProject.authorAddress || '');
    }
  }, [activeProject?.id]);

  // Combined Payment (Paket Terbit + Order Cetak Penulis + Ongkir RajaOngkir) State
  const [payMode, setPayMode] = useState<'package_only' | 'combined'>('package_only');
  const [combinedCopiesInput, setCombinedCopiesInput] = useState<number>(20);
  const [combinedShippingCost, setCombinedShippingCost] = useState<number>(0);
  const [combinedSelectedCourier, setCombinedSelectedCourier] = useState<string>('JNE REG');
  const [combinedShippingAddress, setCombinedShippingAddress] = useState<string>(activeProject?.authorPrintOrderAddress || activeProject?.authorAddress || '');
  const [combinedPaymentFile, setCombinedPaymentFile] = useState<File | null>(null);
  const [isUploadingCombined, setIsUploadingCombined] = useState<boolean>(false);

  // Standalone Print Order Shipping Cost (RajaOngkir)
  const [standaloneShippingCost, setStandaloneShippingCost] = useState<number>(0);
  const [standaloneSelectedCourier, setStandaloneSelectedCourier] = useState<string>('JNE REG');

  // Payment methods and QRIS modal states
  const [billingPayMethod, setBillingPayMethod] = useState<'bank' | 'qris'>('bank');
  const [printPayMethod, setPrintPayMethod] = useState<'bank' | 'qris'>('bank');
  const [qrisModalImage, setQrisModalImage] = useState<string | null>(null);
  const [copiedBankText, setCopiedBankText] = useState<string | null>(null);

  // Invoice Modal state
  const [invoiceModalData, setInvoiceModalData] = useState<InvoiceData | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // Attachment & Receipt preview modal state
  const [receiptPreviewModal, setReceiptPreviewModal] = useState<{ url: string; title: string } | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBankText(text);
    setTimeout(() => setCopiedBankText(null), 2000);
  };

  const handleViewPublishingFeeInvoice = (project: BookProject) => {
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
      paymentMethod: billingPayMethod === 'qris' ? 'QRIS Instan Resmi Redaksi' : 'Transfer Bank Resmi Redaksi',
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
  };

  const handleViewPrintOrderInvoice = (project: BookProject) => {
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
      paymentMethod: printPayMethod === 'qris' ? 'QRIS Instan Resmi Redaksi' : 'Transfer Bank Resmi Redaksi',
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
  };

  // Author Chat state
  const [chatInputText, setChatInputText] = useState('');
  const [chatFile, setChatFile] = useState<File | null>(null);
  const [isUploadingChatFile, setIsUploadingChatFile] = useState(false);

  const dynamicStages = useMemo(() => {
    if (siteCMS?.workflowSteps && siteCMS.workflowSteps.length > 0) {
      return siteCMS.workflowSteps.map(step => ({
        name: step.title as BookProjectStatus,
        label: step.title,
        desc: step.desc || `Penanggung Jawab: ${step.role}`
      }));
    }
    return STAGES;
  }, [siteCMS?.workflowSteps]);

  const getCurrentStepIndex = (status: BookProjectStatus) => {
    const statusClean = (status || '').toLowerCase().trim();
    const idx = dynamicStages.findIndex(
      (s) => s.name.toLowerCase().trim() === statusClean || s.label.toLowerCase().trim() === statusClean
    );
    return idx >= 0 ? idx : 0;
  };

  const currentStepIdx = activeProject ? getCurrentStepIndex(activeProject.status) : 0;

  // Author approval actions
  const handleApproveDocument = (type: 'cover' | 'layout') => {
    if (!activeProject || !onUpdateProjectDetails) return;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newHistoryItem: ProjectStageHistory = {
      id: `hist-${Date.now()}`,
      status: activeProject.status,
      timestamp: nowStr,
      updatedBy: `Penulis (${session.authorName || activeProject.authorName})`,
      note: `Penulis telah MENYETUJUI (ACC) draf ${type === 'cover' ? 'Desain Cover' : 'Layout Isi'}`
    };

    const autoMessage: ProjectChatMessage = {
      id: `chat-${Date.now()}`,
      senderRole: 'author',
      senderName: session.authorName || activeProject.authorName,
      text: `✅ Saya menyetujui (ACC) draf ${type === 'cover' ? 'Desain Cover' : 'Layout Isi'} naskah "${activeProject.title}". Mohon dapat dilanjutkan ke tahap berikutnya!`,
      timestamp: nowStr
    };

    const updated: BookProject = {
      ...activeProject,
      coverApprovalStatus: type === 'cover' ? 'Approved' : activeProject.coverApprovalStatus,
      layoutApprovalStatus: type === 'layout' ? 'Approved' : activeProject.layoutApprovalStatus,
      updatedAt: nowStr,
      statusHistory: [newHistoryItem, ...(activeProject.statusHistory || [])],
      chatMessages: [...(activeProject.chatMessages || []), autoMessage]
    };

    // If both or needed, can progress status
    if (updated.coverApprovalStatus === 'Approved' && updated.layoutApprovalStatus === 'Approved') {
      updated.status = 'Proses ISBN';
      updated.progressPercent = 70;
    }

    onUpdateProjectDetails(updated);
    notify.alert(`Terima kasih! Persetujuan (ACC) draf ${type === 'cover' ? 'Cover' : 'Layout'} Anda telah tercatat.`);
  };

  // Author revision request
  const handleRequestRevision = (type: 'cover' | 'layout') => {
    if (!activeProject || !onUpdateProjectDetails || !revisionNote.trim()) return;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newHistoryItem: ProjectStageHistory = {
      id: `hist-${Date.now()}`,
      status: activeProject.status,
      timestamp: nowStr,
      updatedBy: `Penulis (${session.authorName || activeProject.authorName})`,
      note: `Penulis meminta REVISI ${type === 'cover' ? 'Cover' : 'Layout'}: "${revisionNote}"`
    };

    const autoMessage: ProjectChatMessage = {
      id: `chat-${Date.now()}`,
      senderRole: 'author',
      senderName: session.authorName || activeProject.authorName,
      text: `⚠️ Catatan Revisi ${type === 'cover' ? 'Desain Cover' : 'Layout Isi'}: "${revisionNote}"`,
      timestamp: nowStr
    };

    const updated: BookProject = {
      ...activeProject,
      coverApprovalStatus: type === 'cover' ? 'RevisionNeeded' : activeProject.coverApprovalStatus,
      layoutApprovalStatus: type === 'layout' ? 'RevisionNeeded' : activeProject.layoutApprovalStatus,
      coverApprovalNote: type === 'cover' ? revisionNote : activeProject.coverApprovalNote,
      layoutApprovalNote: type === 'layout' ? revisionNote : activeProject.layoutApprovalNote,
      updatedAt: nowStr,
      statusHistory: [newHistoryItem, ...(activeProject.statusHistory || [])],
      chatMessages: [...(activeProject.chatMessages || []), autoMessage]
    };

    onUpdateProjectDetails(updated);
    setShowRevisionModal(null);
    setRevisionNote('');
    notify.alert(`Catatan revisi ${type === 'cover' ? 'Cover' : 'Layout'} berhasil dikirim ke tim Redaksi Faqih Publishing.`);
  };

  // Upload Surat Pernyataan Keaslian Karya (Dengan Masa Simpan Retensi 3 Bulan)
  const handleSaveStatementDocument = async () => {
    if (!activeProject || !onUpdateProjectDetails) return;
    if (!statementFile) {
      notify.alert('Silakan pilih file Surat Pernyataan Keaslian Karya (PDF/Word/Gambar) terlebih dahulu.');
      return;
    }

    setIsUploadingStatement(true);
    try {
      const uploadRes = await uploadFileWithRetention(statementFile, 'statements');
      const updatedProject: BookProject = {
        ...activeProject,
        statementFileUrl: uploadRes.url,
        statementFileName: uploadRes.fileName || statementFile.name,
        statementUploadedAt: uploadRes.uploadedAt,
        statementExpiresAt: uploadRes.expiresAt,
        updatedAt: new Date().toISOString()
      };
      onUpdateProjectDetails(updatedProject);
      setStatementFile(null);
      notify.alert('✓ Berhasil mengunggah Surat Pernyataan Keaslian Karya!\nDokumen tersimpan aman di server redaksi dengan masa retensi aktif maksimal 3 bulan (90 hari).');
    } catch (err) {
      console.error('Error uploading statement document:', err);
      notify.alert('Gagal mengunggah file. Silakan coba lagi.');
    } finally {
      setIsUploadingStatement(false);
    }
  };

  // Author send chat message
  const handleSendAuthorChat = async () => {
    if (!activeProject || (!chatInputText.trim() && !chatFile) || !onUpdateProjectDetails) return;

    let attachedUrl = '';
    let attachedName = '';

    if (chatFile) {
      setIsUploadingChatFile(true);
      try {
        attachedUrl = await uploadToStorage(chatFile, `chats/${Date.now()}_${chatFile.name}`);
        attachedName = chatFile.name;
      } catch (err) {
        console.error('Error uploading chat file:', err);
      } finally {
        setIsUploadingChatFile(false);
      }
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newMsg: ProjectChatMessage = {
      id: `chat-${Date.now()}`,
      senderRole: 'author',
      senderName: session.authorName || activeProject.authorName,
      text: chatInputText,
      timestamp: nowStr,
      attachmentUrl: attachedUrl || undefined,
      attachmentName: attachedName || undefined
    };

    const updated: BookProject = {
      ...activeProject,
      chatMessages: [...(activeProject.chatMessages || []), newMsg],
      updatedAt: nowStr
    };

    onUpdateProjectDetails(updated);
    setChatInputText('');
    setChatFile(null);
  };

  // Upload Publishing Fee Receipt
  const handleUploadPubFeeReceipt = async () => {
    if (!activeProject || !pubFeeFile || !onUpdateProjectDetails) {
      notify.alert('Silakan pilih file/foto bukti transfer pembayaran terlebih dahulu.');
      return;
    }

    setIsUploadingPubFee(true);
    try {
      const receiptUrl = await uploadToStorage(pubFeeFile, `payments/pubfee_${Date.now()}_${pubFeeFile.name}`);
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

      const autoMessage: ProjectChatMessage = {
        id: `chat-${Date.now()}`,
        senderRole: 'author',
        senderName: session.authorName || activeProject.authorName,
        text: `💳 Saya telah mengunggah BUKTI TRANSFER pembayaran Tagihan Biaya Penerbitan Paket (${activeProject.selectedPackage}). Mohon verifikasi oleh tim keuangan/redaksi.`,
        timestamp: nowStr,
        attachmentUrl: receiptUrl,
        attachmentName: pubFeeFile.name
      };

      const newHistoryItem: ProjectStageHistory = {
        id: `hist-${Date.now()}`,
        status: activeProject.status,
        timestamp: nowStr,
        updatedBy: `Penulis (${session.authorName || activeProject.authorName})`,
        note: `Penulis mengunggah bukti transfer biaya terbit (${pubFeeFile.name})`
      };

      const updated: BookProject = {
        ...activeProject,
        publishingFeeStatus: 'Paid',
        publishingFeeReceiptUrl: receiptUrl,
        updatedAt: nowStr,
        statusHistory: [newHistoryItem, ...(activeProject.statusHistory || [])],
        chatMessages: [...(activeProject.chatMessages || []), autoMessage]
      };

      onUpdateProjectDetails(updated);
      setPubFeeFile(null);
      notify.alert('Bukti transfer pembayaran paket penerbitan berhasil diunggah! Redaksi akan memverifikasi.');
    } catch (err) {
      console.error(err);
      notify.alert('Gagal mengunggah bukti transfer.');
    } finally {
      setIsUploadingPubFee(false);
    }
  };

  // Upload Combined Receipt (Publishing Fee + Print Order + RajaOngkir Shipping)
  const handleUploadCombinedReceipt = async () => {
    if (!activeProject || !onUpdateProjectDetails) return;

    if (!combinedPaymentFile) {
      notify.alert('Silakan pilih file/foto bukti transfer pembayaran terlebih dahulu.');
      return;
    }

    if (combinedCopiesInput < 1) {
      notify.alert('Jumlah eksemplar tambahan minimal 1 kopi.');
      return;
    }

    if (!combinedShippingAddress.trim()) {
      notify.alert('Silakan isi alamat lengkap pengiriman buku cetak.');
      return;
    }

    setIsUploadingCombined(true);
    try {
      const receiptUrl = await uploadToStorage(combinedPaymentFile, `payments/combined_${Date.now()}_${combinedPaymentFile.name}`);
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

      const pkgMatch = packages?.find(
        p => p.name.trim().toLowerCase() === activeProject.selectedPackage?.trim().toLowerCase()
      );
      const catalogPrice = pkgMatch ? pkgMatch.price : 0;
      const finalPackageFee = activeProject.publishingFeeAmount !== undefined ? activeProject.publishingFeeAmount : catalogPrice;
      const unitPrice = activeProject.authorPrintPricePerCopy || 25000;
      const printTotal = combinedCopiesInput * unitPrice;
      const grandTotalCombined = finalPackageFee + printTotal + combinedShippingCost;

      const autoMessage: ProjectChatMessage = {
        id: `chat-${Date.now()}`,
        senderRole: 'author',
        senderName: session.authorName || activeProject.authorName,
        text: `💳 BUKTI PEMBAYARAN KOMBINASI TERKIRIM (SEKALI UPLOAD):
1. Biaya Paket Penerbitan (${activeProject.selectedPackage || 'Reguler'}): Rp ${finalPackageFee.toLocaleString('id-ID')}
2. Order Cetak Penulis (${combinedCopiesInput} eksemplar @ Rp ${unitPrice.toLocaleString('id-ID')}): Rp ${printTotal.toLocaleString('id-ID')}
3. Ongkir Real-time Ekspedisi (${combinedSelectedCourier}): Rp ${combinedShippingCost.toLocaleString('id-ID')}
👉 GRAND TOTAL TRANSFER KOMBINASI: Rp ${grandTotalCombined.toLocaleString('id-ID')}

Alamat Pengiriman Cetak: "${combinedShippingAddress}"
Bukti transfer kombinasi telah terlampir. Mohon verifikasi oleh tim Keuangan & Redaksi.`,
        timestamp: nowStr,
        attachmentUrl: receiptUrl,
        attachmentName: combinedPaymentFile.name
      };

      const newHistoryItem: ProjectStageHistory = {
        id: `hist-${Date.now()}`,
        status: activeProject.status,
        timestamp: nowStr,
        updatedBy: `Penulis (${session.authorName || activeProject.authorName})`,
        note: `Penulis mengunggah BUKTI TRANSFER KOMBINASI (Biaya Paket Terbit Rp ${finalPackageFee.toLocaleString('id-ID')} + Order Cetak ${combinedCopiesInput} eks Rp ${printTotal.toLocaleString('id-ID')} + Ongkir Rp ${combinedShippingCost.toLocaleString('id-ID')} = Rp ${grandTotalCombined.toLocaleString('id-ID')})`
      };

      const updated: BookProject = {
        ...activeProject,
        publishingFeeStatus: 'Paid',
        publishingFeeReceiptUrl: receiptUrl,
        authorPrintOrderCopies: combinedCopiesInput,
        authorPrintOrderTotalAmount: printTotal + combinedShippingCost,
        authorPrintOrderAddress: combinedShippingAddress,
        authorPrintOrderReceiptUrl: receiptUrl,
        authorPrintOrderStatus: 'PendingPayment',
        updatedAt: nowStr,
        statusHistory: [newHistoryItem, ...(activeProject.statusHistory || [])],
        chatMessages: [...(activeProject.chatMessages || []), autoMessage]
      };

      onUpdateProjectDetails(updated);
      setCombinedPaymentFile(null);
      notify.alert('Bukti transfer pembayaran kombinasi (Biaya Paket + Cetak Buku + Ongkir) berhasil diunggah dalam 1 kali kirim! Redaksi akan memverifikasi.');
    } catch (err) {
      console.error(err);
      notify.alert('Gagal mengunggah bukti transfer kombinasi.');
    } finally {
      setIsUploadingCombined(false);
    }
  };

  // Submit Author Print Order
  const handleSubmitAuthorPrintOrder = async () => {
    if (!activeProject || !onUpdateProjectDetails) return;

    if (authorCopiesInput < 1) {
      notify.alert('Jumlah eksemplar minimal 1 kopi.');
      return;
    }

    if (!authorPrintAddressInput.trim()) {
      notify.alert('Silakan masukkan alamat lengkap pengiriman buku cetak.');
      return;
    }

    if (!printFeeFile && !activeProject.authorPrintOrderReceiptUrl) {
      notify.alert('Silakan sertakan foto/file bukti transfer pembayaran cetak.');
      return;
    }

    setIsUploadingPrintFee(true);
    try {
      let receiptUrl = activeProject.authorPrintOrderReceiptUrl || '';
      if (printFeeFile) {
        receiptUrl = await uploadToStorage(printFeeFile, `payments/print_${Date.now()}_${printFeeFile.name}`);
      }

      const unitPrice = activeProject.authorPrintPricePerCopy || 25000;
      const printSubtotal = authorCopiesInput * unitPrice;
      const grandTotalPrint = printSubtotal + standaloneShippingCost;
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

      const autoMessage: ProjectChatMessage = {
        id: `chat-${Date.now()}`,
        senderRole: 'author',
        senderName: session.authorName || activeProject.authorName,
        text: `📦 ORDER CETAK KHUSUS PENULIS: Saya memesan ${authorCopiesInput} eksemplar buku cetak @ Rp ${unitPrice.toLocaleString('id-ID')} (Subtotal Cetak: Rp ${printSubtotal.toLocaleString('id-ID')}).
Ongkir Real-time Ekspedisi (${standaloneSelectedCourier}): Rp ${standaloneShippingCost.toLocaleString('id-ID')}.
👉 TOTAL TAGIHAN ORDER CETAK: Rp ${grandTotalPrint.toLocaleString('id-ID')}.
Alamat Pengiriman: "${authorPrintAddressInput}". Bukti transfer telah terlampir.`,
        timestamp: nowStr,
        attachmentUrl: receiptUrl || undefined,
        attachmentName: printFeeFile ? printFeeFile.name : 'BuktiTransferCetak.jpg'
      };

      const newHistoryItem: ProjectStageHistory = {
        id: `hist-${Date.now()}`,
        status: activeProject.status,
        timestamp: nowStr,
        updatedBy: `Penulis (${session.authorName || activeProject.authorName})`,
        note: `Penulis mengajukan order cetak ${authorCopiesInput} kopi (Rp ${unitPrice.toLocaleString('id-ID')}/kopi + Ongkir Rp ${standaloneShippingCost.toLocaleString('id-ID')} = Rp ${grandTotalPrint.toLocaleString('id-ID')}). Status: Menunggu Verifikasi Pembayaran`
      };

      const updated: BookProject = {
        ...activeProject,
        authorPrintOrderCopies: authorCopiesInput,
        authorPrintOrderTotalAmount: grandTotalPrint,
        authorPrintOrderAddress: authorPrintAddressInput,
        authorPrintOrderReceiptUrl: receiptUrl,
        authorPrintOrderStatus: 'PendingPayment',
        updatedAt: nowStr,
        statusHistory: [newHistoryItem, ...(activeProject.statusHistory || [])],
        chatMessages: [...(activeProject.chatMessages || []), autoMessage]
      };

      onUpdateProjectDetails(updated);
      setPrintFeeFile(null);
      notify.alert('Order cetak khusus penulis & bukti transfer berhasil dikirimkan ke redaksi!');
    } catch (err) {
      console.error(err);
      notify.alert('Gagal mengirimkan order cetak.');
    } finally {
      setIsUploadingPrintFee(false);
    }
  };

  if (!activeProject) {
    return (
      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto animate-fadeIn">
        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center mx-auto">
            <BookOpen className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-bold text-white">Belum Ada Proyek Naskah Terdaftar</h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Akun Anda belum memiliki proyek naskah aktif. Silakan kirim naskah pertama Anda atau hubungi redaksi jika nomor proyek belum muncul.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('submit-manuscript')}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Naskah Sekarang</span>
            </button>
            <button
              onClick={onLogout}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 flex items-center gap-2 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Top Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-bold flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Portal Resmi Penulis CV Faqih Karya Publishing
              </span>
              <span className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-xs">
                No. Proyek: {activeProject.projectNumber}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-white">
              Selamat Datang, {session.authorName || activeProject.authorName}
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl">
              Pantau status pengerjaan naskah Anda, unduh draf layout, berikan persetujuan cover, serta berdiskusi langsung dengan tim redaksi.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setActivePortalTab('chat')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center gap-2 shadow"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Diskusi Chat Redaksi</span>
            </button>

            <button
              onClick={onLogout}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all flex items-center gap-2 border border-slate-700"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>

            {/* Theme Toggle (Dark / Light Mode) */}
            <ThemeToggle variant="icon" />
          </div>
        </div>
      </div>

      {/* Multi-Manuscript Switcher Section */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-amber-400" />
                Portofolio Naskah Penulis
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-extrabold border border-amber-500/30">
                {authorProjects.length} Judul Terdaftar
              </span>
            </div>
            <h2 className="text-lg font-serif font-bold text-white mt-1">
              Daftar Naskah Buku Dalam Akun Ini
            </h2>
            <p className="text-xs text-slate-400">
              Satu akun Anda dapat mengelola banyak judul naskah sekaligus. Klik naskah di bawah untuk berpindah tampilan.
            </p>
          </div>

          <button
            onClick={() => onNavigate('submit-manuscript')}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>➕ Kirim Naskah Baru (Gunakan Akun Ini)</span>
          </button>
        </div>

        {/* Manuscript Cards Carousel / Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {authorProjects.map((p) => {
            const isSelected = p.id === activeProject.id;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedProjectId(p.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 relative ${
                  isSelected
                    ? 'bg-amber-950/20 border-amber-500 shadow-xl ring-1 ring-amber-500/40'
                    : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-amber-400">
                    {p.projectNumber}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {isSelected ? '✓ Sedang Ditinjau' : 'Pilih Naskah'}
                  </span>
                </div>

                <h3 className="font-serif font-bold text-sm text-white line-clamp-1">
                  "{p.title}"
                </h3>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-800/60">
                  <span className="text-[11px] text-slate-400">{p.genre}</span>
                  <span className="text-[11px] font-semibold text-emerald-400">{p.status}</span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${p.progressPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Navigation Sub-Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800 text-xs font-bold">
        <button
          onClick={() => setActivePortalTab('progress')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${
            activePortalTab === 'progress' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Progres & 9 Tahap Terbit</span>
        </button>

        <button
          onClick={() => setActivePortalTab('approval')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${
            activePortalTab === 'approval' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Konfirmasi & ACC Cover/Layout</span>
        </button>

        <button
          onClick={() => setActivePortalTab('billing')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${
            activePortalTab === 'billing' ? 'bg-emerald-500 text-slate-950 shadow font-extrabold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4 text-emerald-400" />
          <span>Tagihan & Order Cetak Penulis (Harga Khusus)</span>
        </button>

        <button
          onClick={() => setActivePortalTab('chat')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${
            activePortalTab === 'chat' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Chat & Diskusi Redaksi ({activeProject.chatMessages?.length || 0})</span>
        </button>

        <button
          onClick={() => setActivePortalTab('history')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${
            activePortalTab === 'history' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Riwayat Tanggal Process Log ({activeProject.statusHistory?.length || 0})</span>
        </button>

        <button
          onClick={() => setActivePortalTab('profile')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${
            activePortalTab === 'profile' ? 'bg-amber-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Pengaturan Profil & Akun</span>
        </button>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Main View Tab */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* TAB 1: PROGRESS & 9 STAGES */}
          {activePortalTab === 'progress' && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider block">
                    Buku Yang Sedang Diproses
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                    "{activeProject.title}"
                  </h2>
                  <p className="text-xs text-slate-400">
                    Genre: {activeProject.genre} • Paket: {activeProject.selectedPackage}
                  </p>
                  {activeProject.coAuthors && activeProject.coAuthors.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[10px] font-bold text-slate-400">Tim Penulis:</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-semibold">
                        👑 {activeProject.primaryAuthorName || activeProject.authorName.split(',')[0]} (Penulis Utama)
                      </span>
                      {activeProject.coAuthors.map((ca, idx) => (
                        <span key={idx} className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700 font-medium">
                          ✍️ {ca.name} <span className="text-[10px] text-amber-400">({ca.role || 'Co-Author'})</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-center shrink-0">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">
                    Estimasi Selesai
                  </span>
                  <span className="text-xs font-bold font-mono text-amber-400">
                    {activeProject.estimatedCompletionDate}
                  </span>
                </div>
              </div>

              {/* Overall Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Progress Pengerjaan Total:</span>
                  <span className="font-mono font-bold text-sky-400">{activeProject.progressPercent}% Completed</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-950 border border-slate-800 overflow-hidden p-0.5">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all duration-500"
                    style={{ width: `${activeProject.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Dynamic Stages Interactive Timeline */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  Tahapan Pengerjaan Naskah ({dynamicStages.length} Tahap Operasional)
                </h3>

                <div className="grid grid-cols-1 gap-3">
                  {dynamicStages.map((stage, idx) => {
                    const isDone = idx < currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    
                    return (
                      <div 
                        key={stage.name}
                        className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                          isCurrent
                            ? 'bg-sky-500/10 border-sky-500/40 shadow-lg shadow-sky-500/5'
                            : isDone
                            ? 'bg-slate-950/60 border-emerald-500/20'
                            : 'bg-slate-950/20 border-slate-800/60 opacity-60'
                        }`}
                      >
                        <div className="shrink-0 mt-0.5">
                          {isDone ? (
                            <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          ) : isCurrent ? (
                            <div className="w-7 h-7 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center font-extrabold text-xs animate-pulse">
                              {idx + 1}
                            </div>
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center font-bold text-xs">
                              {idx + 1}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className={`text-sm font-bold ${
                              isCurrent ? 'text-sky-300' : isDone ? 'text-emerald-300' : 'text-slate-400'
                            }`}>
                              {stage.label}
                            </h4>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500 text-slate-950">
                                STATUS SAAT INI
                              </span>
                            )}
                            {isDone && (
                              <span className="text-[10px] font-medium text-emerald-400">
                                Selesai
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {stage.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: APPROVAL & DOCUMENT CONFIRMATION */}
          {activePortalTab === 'approval' && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
                  Konfirmasi Dokumen & Approval Penulis
                </span>
                <h2 className="font-serif text-2xl font-bold text-white mt-1">
                  Persetujuan Desain Cover & Layout Isi
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Silakan periksa berkas hasil desain cover dan layout isi yang diunggah oleh tim redaksi. Klik "Setujui ACC" atau "Minta Revisi".
                </p>
              </div>

              {/* Cover Approval Box */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Eye className="w-4 h-4 text-amber-400" />
                    1. Draf Desain Sampul / Cover
                  </h3>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                    activeProject.coverApprovalStatus === 'Approved'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : activeProject.coverApprovalStatus === 'RevisionNeeded'
                      ? 'bg-red-500/20 text-red-300 border-red-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}>
                    {activeProject.coverApprovalStatus === 'Approved' ? '✓ Disetujui (ACC)' : activeProject.coverApprovalStatus === 'RevisionNeeded' ? '⚠️ Minta Revisi' : 'Menunggu Approval'}
                  </span>
                </div>

                {activeProject.coverDraftUrl ? (
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <img
                      src={activeProject.coverDraftUrl}
                      alt="Cover Draft"
                      className="w-28 h-36 object-cover rounded-lg border border-slate-700 shadow shrink-0"
                    />
                    <div className="space-y-2 text-xs flex-1">
                      <p className="font-semibold text-slate-200">Berkas Draf Cover Telah Siap Ditinjau:</p>
                      <a
                        href={activeProject.coverDraftUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-slate-700 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Lihat / Unduh Cover Resolusi Tinggi</span>
                      </a>

                      <div className="pt-2 flex flex-wrap gap-2">
                        <button
                          onClick={() => handleApproveDocument('cover')}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow"
                        >
                          <Check className="w-4 h-4" />
                          <span>Setujui Desain Cover (ACC)</span>
                        </button>

                        <button
                          onClick={() => setShowRevisionModal('cover')}
                          className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center gap-1.5"
                        >
                          <AlertCircle className="w-4 h-4" />
                          <span>Minta Revisi Cover</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic p-4 bg-slate-900/50 rounded-xl border border-slate-800/80">
                    Draf cover belum diunggah oleh tim desainer. Anda akan menerima pemberitahuan begitu berkas siap.
                  </p>
                )}
              </div>

              {/* Layout Approval Box */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4 text-sky-400" />
                    2. Draf Layout Isi Halaman (PDF Dummy)
                  </h3>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                    activeProject.layoutApprovalStatus === 'Approved'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : activeProject.layoutApprovalStatus === 'RevisionNeeded'
                      ? 'bg-red-500/20 text-red-300 border-red-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}>
                    {activeProject.layoutApprovalStatus === 'Approved' ? '✓ Disetujui (ACC)' : activeProject.layoutApprovalStatus === 'RevisionNeeded' ? '⚠️ Minta Revisi' : 'Menunggu Approval'}
                  </span>
                </div>

                {activeProject.layoutDraftUrl ? (
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                    <p className="font-semibold text-slate-200">Berkas Layout Dummy PDF Telah Siap Ditinjau:</p>
                    <a
                      href={activeProject.layoutDraftUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-xs border border-slate-700 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh File PDF Dummy Layout</span>
                    </a>

                    <div className="pt-2 flex flex-wrap gap-2 border-t border-slate-800">
                      <button
                        onClick={() => handleApproveDocument('layout')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow"
                      >
                        <Check className="w-4 h-4" />
                        <span>Setujui Layout Isi (ACC)</span>
                      </button>

                      <button
                        onClick={() => setShowRevisionModal('layout')}
                        className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>Minta Revisi Layout</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic p-4 bg-slate-900/50 rounded-xl border border-slate-800/80">
                    Draf layout dummy PDF belum diunggah oleh tim layouter.
                  </p>
                )}
              </div>

              {/* Surat Pernyataan Keaslian Karya Box */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    3. Surat Pernyataan Keaslian Karya (Bermaterai Rp 10.000)
                  </h3>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                    activeProject.statementFileUrl
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}>
                    {activeProject.statementFileUrl ? '✓ Dokumen Telah Diunggah' : '⚠️ Belum Diunggah'}
                  </span>
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <div>
                      <p className="font-semibold text-slate-200">Template Resmi Surat Pernyataan Keaslian Karya:</p>
                      <p className="text-[11px] text-slate-400">Unduh template, isi data, tanda tangani di atas materai Rp 10.000, lalu unggah berkasnya di bawah ini.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadSuratKeaslianDoc({
                        authorName: activeProject?.authorName || session.authorName,
                        bookTitle: activeProject?.title,
                        authorAddress: activeProject?.authorAddress,
                        authorPhone: activeProject?.authorPhone
                      })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs border border-amber-500/30 shrink-0 shadow transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Surat Keaslian (.doc)</span>
                    </button>
                  </div>

                  {activeProject.statementFileUrl && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="font-bold flex items-center gap-1.5 text-xs text-emerald-300">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dokumen Surat Pernyataan Berhasil Tersimpan
                          </span>
                          {activeProject.statementFileName && (
                            <p className="text-[11px] text-slate-300 font-mono">
                              File: {activeProject.statementFileName}
                            </p>
                          )}
                        </div>
                        <a
                          href={activeProject.statementFileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Lihat / Unduh Dokumen
                        </a>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-500/20 text-[11px]">
                        <span className="bg-emerald-950/70 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md font-medium">
                          🛡️ Masa Simpan: Maksimal 3 Bulan (90 Hari)
                        </span>
                        {activeProject.statementUploadedAt && (
                          <span className="text-slate-400">
                            Diupload: {new Date(activeProject.statementUploadedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        )}
                        {activeProject.statementExpiresAt && (
                          <span className="text-amber-400 font-medium">
                            • Aktif Hingga: {new Date(activeProject.statementExpiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <label className="font-semibold text-slate-300 block">
                      {activeProject.statementFileUrl ? 'Perbarui / Unggah Ulang Dokumen Surat Pernyataan (.pdf / .docx / .jpg):' : 'Unggah Dokumen Surat Pernyataan Penulis (.pdf / .docx / .jpg):'}
                    </label>
                    <p className="text-[11px] text-slate-400">
                      * Berkas yang diunggah akan otomatis disimpan aman di server arsip redaksi selama maksimal 3 bulan (90 hari) untuk verifikasi ISBN dan kelengkapan administrasi penerbitan.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={(e) => setStatementFile(e.target.files?.[0] || null)}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-amber-400 hover:file:bg-slate-700"
                      />
                      <button
                        type="button"
                        disabled={isUploadingStatement}
                        onClick={handleSaveStatementDocument}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4" />
                        <span>{isUploadingStatement ? 'Mengunggah...' : (activeProject.statementFileUrl ? 'Perbarui Dokumen' : 'Upload Dokumen')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB: TAGIHAN BIAYA TERBIT & ORDER CETAK KHUSUS PENULIS */}
          {activePortalTab === 'billing' && (
            <div className="space-y-6">
              
              {/* CARD 1: TAGIHAN PAKET PENERBITAN BUKU */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" /> Pembayaran Paket Penerbitan
                    </span>
                    <h3 className="font-serif text-xl font-bold text-white mt-0.5">
                      Tagihan Paket Terbit "{activeProject.selectedPackage}"
                    </h3>
                  </div>

                  {/* Status Badge & Invoice Action */}
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProject.publishingFeeStatus === 'Verified' ? (
                      <>
                        <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Lunas & Terverifikasi
                        </span>
                        <button
                          type="button"
                          onClick={() => handleViewPublishingFeeInvoice(activeProject)}
                          className="px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition"
                        >
                          <FileText className="w-4 h-4" />
                          <span>Lihat Invoice Lunas (PDF)</span>
                        </button>
                      </>
                    ) : activeProject.publishingFeeStatus === 'Paid' || activeProject.publishingFeeReceiptUrl ? (
                      <span className="px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-400" /> Bukti Diunggah - Menunggu Verifikasi Redaksi
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-rose-400" /> Menunggu Pembayaran
                      </span>
                    )}
                  </div>
                </div>

                {/* Option Switcher: Single vs Combined Payment */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-xs text-white block flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-400" /> Opsi Pembayaran Penulis:
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Pilih bayar biaya terbit saja, atau sekalian gabung dengan biaya cetak & ongkir dalam 1 kali transfer.
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPayMode('package_only')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                          payMode === 'package_only'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>Tagihan Paket Saja</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPayMode('combined')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 ${
                          payMode === 'combined'
                            ? 'bg-gradient-to-r from-emerald-500 to-sky-500 text-slate-950 shadow-md shadow-emerald-500/20'
                            : 'text-emerald-400 hover:text-emerald-300'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>⚡ Gabung (Terbit + Cetak + Ongkir)</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Amount Detail Card */}
                {payMode === 'package_only' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(() => {
                      const matchedPkg = packages?.find(
                        p => p.name.trim().toLowerCase() === activeProject.selectedPackage?.trim().toLowerCase()
                      ) || packages?.find(
                        p => activeProject.selectedPackage?.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(activeProject.selectedPackage?.toLowerCase() || '')
                      );
                      const catalogPrice = matchedPkg ? matchedPkg.price : 0;
                      const finalFee = activeProject.publishingFeeAmount !== undefined
                        ? activeProject.publishingFeeAmount
                        : catalogPrice;
                      const hasDiscount = catalogPrice > 0 && finalFee < catalogPrice;

                      return (
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-400 block font-semibold">Total Tagihan Biaya Paket</span>
                            {hasDiscount && (
                              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                                🎉 Diskon Khusus Redaksi
                              </span>
                            )}
                          </div>

                          <div>
                            {hasDiscount && (
                              <p className="text-xs text-slate-500 line-through font-mono">
                                Harga Normal: Rp {catalogPrice.toLocaleString('id-ID')}
                              </p>
                            )}
                            <p className="font-mono text-2xl font-black text-amber-400">
                              Rp {finalFee.toLocaleString('id-ID')}
                            </p>
                          </div>

                          {activeProject.publishingFeeNote && (
                            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium">
                              💬 Catatan Redaksi: {activeProject.publishingFeeNote}
                            </div>
                          )}

                          <span className="text-[10px] text-slate-500 block">
                            {matchedPkg?.includedCopiesBadgeText || "Termasuk pengurusan ISBN Perpusnas & sertifikat terbit"}
                          </span>
                        </div>
                      );
                    })()}

                    {/* Payment Method Switcher (Bank vs QRIS) */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <p className="font-bold text-sky-400 flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5" /> Metode Pembayaran Resmi:
                        </p>

                        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                          <button
                            type="button"
                            onClick={() => setBillingPayMethod('bank')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                              billingPayMethod === 'bank' ? 'bg-sky-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <Building2 className="w-3 h-3" />
                            <span>Bank</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setBillingPayMethod('qris')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                              billingPayMethod === 'qris' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <QrCode className="w-3 h-3" />
                            <span>QRIS</span>
                          </button>
                        </div>
                      </div>

                      {billingPayMethod === 'bank' ? (
                        <div className="space-y-1.5 text-slate-300 font-mono text-[11px]">
                          {(
                            Array.isArray(siteCMS?.officialBankAccounts) && siteCMS.officialBankAccounts.length > 0
                              ? siteCMS.officialBankAccounts
                              : [
                                  { id: 'bca', bankName: 'Bank BCA', accountNumber: siteCMS?.bankBcaNumber || '783-091-8899', accountHolder: siteCMS?.bankBcaHolder || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing' },
                                  { id: 'mandiri', bankName: 'Bank Mandiri', accountNumber: siteCMS?.bankMandiriNumber || '137-00-1928-0012', accountHolder: siteCMS?.bankMandiriHolder || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing' },
                                  { id: 'bri', bankName: 'Bank BRI', accountNumber: siteCMS?.bankBriNumber || '0112-01-002891-50-3', accountHolder: siteCMS?.bankBriHolder || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing' }
                                ]
                          ).map((acc) => (
                            <div key={acc.id} className="flex items-center justify-between border-b border-slate-900 pb-1.5 last:border-0 last:pb-0">
                              <div>
                                <span className="text-slate-400 font-sans font-bold block text-[10px]">{acc.bankName}</span>
                                <span className="font-bold text-white font-mono text-xs">{acc.accountNumber}</span>
                                <span className="text-slate-400 font-normal font-sans text-[10px] block">a.n. {acc.accountHolder}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(acc.accountNumber.replace(/\D/g, ''))}
                                className="px-2 py-1 rounded bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 text-[10px] font-sans flex items-center gap-1"
                              >
                                {copiedBankText === acc.accountNumber.replace(/\D/g, '') ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedBankText === acc.accountNumber.replace(/\D/g, '') ? 'Copied' : 'Salin'}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3 pt-1">
                          <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                            {siteCMS?.qrisImageUrl ? (
                              <div className="bg-white p-2 rounded-xl border border-slate-700 shadow shrink-0 w-28 text-center">
                                <img
                                  src={siteCMS.qrisImageUrl}
                                  alt="Barcode QRIS Resmi"
                                  className="w-full h-auto object-contain rounded"
                                />
                                <p className="text-[8px] font-bold text-slate-950 font-mono mt-1 truncate">
                                  a.n. {siteCMS.qrisAccountName || siteCMS.companyLegalName || 'CV Faqih Karya Publishing'}
                                </p>
                              </div>
                            ) : (
                              <div className="w-24 h-24 rounded-xl bg-slate-950 border border-amber-500/30 p-2 flex flex-col items-center justify-center text-center text-amber-300 shrink-0">
                                <QrCode className="w-8 h-8 text-amber-400" />
                                <p className="text-[9px] font-bold mt-1">QRIS Resmi</p>
                              </div>
                            )}

                            <div className="space-y-1.5 text-[11px] text-slate-300">
                              <span className="font-bold text-emerald-400 block">📱 QRIS Instan All E-Wallet & M-Banking</span>
                              <p className="text-[10px] text-slate-400 leading-tight">
                                Scan via GoPay, OVO, ShopeePay, DANA, BCA, Mandiri, BRImo, DLL.
                              </p>

                              {siteCMS?.qrisImageUrl && (
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setQrisModalImage(siteCMS.qrisImageUrl || null)}
                                    className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1"
                                  >
                                    <Maximize2 className="w-3 h-3" />
                                    <span>Perbesar QR</span>
                                  </button>
                                  <a
                                    href={siteCMS.qrisImageUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold flex items-center gap-1"
                                  >
                                    <Download className="w-3 h-3" />
                                    <span>Unduh</span>
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* COMBINED PAYMENT PANEL (Paket Terbit + Cetak + RajaOngkir) */
                  <div className="p-5 rounded-2xl bg-slate-950 border border-emerald-500/40 space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h4 className="font-serif font-bold text-emerald-400 text-lg flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-emerald-400" />
                          Tagihan Kombinasi (Paket Terbit + Order Cetak + Ongkir)
                        </h4>
                        <p className="text-xs text-slate-400">
                          Transfer sekali untuk biaya paket terbit, jumlah eksemplar tambahan, dan ongkos kirim real-time ekspedisi.
                        </p>
                      </div>

                      <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full uppercase">
                        1 Upload Bukti Transfer
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Subtotal Biaya Paket */}
                      {(() => {
                        const matchedPkg = packages?.find(
                          p => p.name.trim().toLowerCase() === activeProject.selectedPackage?.trim().toLowerCase()
                        );
                        const catalogPrice = matchedPkg ? matchedPkg.price : 0;
                        const finalFee = activeProject.publishingFeeAmount !== undefined ? activeProject.publishingFeeAmount : catalogPrice;
                        return (
                          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">1. Biaya Paket Terbit</span>
                            <p className="font-mono text-lg font-black text-amber-400">
                              Rp {finalFee.toLocaleString('id-ID')}
                            </p>
                            <span className="text-[10px] text-slate-500 block">Paket: {activeProject.selectedPackage || 'Reguler'}</span>
                          </div>
                        );
                      })()}

                      {/* Input Eksemplar Tambahan */}
                      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                        <label className="text-[10px] text-slate-400 uppercase font-bold block">2. Jumlah Eksemplar Cetak</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            value={combinedCopiesInput}
                            onChange={(e) => setCombinedCopiesInput(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono font-bold focus:outline-none focus:border-emerald-400"
                          />
                          <span className="text-xs text-slate-400 font-bold shrink-0">Eks</span>
                        </div>
                        <span className="text-[10px] text-emerald-400 block font-mono">
                          @ Rp {(activeProject.authorPrintPricePerCopy || 25000).toLocaleString('id-ID')} = Rp {(combinedCopiesInput * (activeProject.authorPrintPricePerCopy || 25000)).toLocaleString('id-ID')}
                        </span>
                      </div>

                      {/* Subtotal Ongkir Real-time */}
                      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">3. Ongkir Ekspedisi</span>
                        <p className="font-mono text-lg font-black text-sky-400">
                          Rp {combinedShippingCost.toLocaleString('id-ID')}
                        </p>
                        <span className="text-[10px] text-slate-400 block font-mono truncate">Kurir: {combinedSelectedCourier}</span>
                      </div>
                    </div>

                    {/* Kalkulator Ekspedisi Terintegrasi */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-sky-300 block flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-sky-400" /> Hitung Ongkos Kirim Real-Time
                      </label>
                      
                      <RajaOngkirCalculator
                        initialProvince="Jawa Barat"
                        initialCity="Kota Bandung"
                        initialDistrict="Coblong"
                        itemCopies={combinedCopiesInput}
                        weightGrams={combinedCopiesInput * (siteCMS?.defaultBookWeightGrams || 350)}
                        compactMode={true}
                        originCityName={siteCMS?.shippingOriginCity}
                        onSelectCourierRate={(rate, addr) => {
                          setCombinedShippingCost(rate.cost);
                          setCombinedSelectedCourier(rate.serviceName);
                          setCombinedShippingAddress(prev => prev.trim() ? prev : `${addr.district}, ${addr.city}, ${addr.province}`);
                        }}
                      />
                    </div>

                    {/* Input Alamat Lengkap */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300 block">
                        Alamat Lengkap Pengiriman Buku Cetak *
                      </label>
                      <textarea
                        rows={2}
                        value={combinedShippingAddress}
                        onChange={(e) => setCombinedShippingAddress(e.target.value)}
                        placeholder="Nama Jalan, No. Rumah, RT/RW, Patokan, Kelurahan, Kecamatan, Kota, Provinsi, Kode Pos & No. HP..."
                        className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    {/* Grand Total Box */}
                    {(() => {
                      const matchedPkg = packages?.find(
                        p => p.name.trim().toLowerCase() === activeProject.selectedPackage?.trim().toLowerCase()
                      );
                      const catalogPrice = matchedPkg ? matchedPkg.price : 0;
                      const finalPackageFee = activeProject.publishingFeeAmount !== undefined ? activeProject.publishingFeeAmount : catalogPrice;
                      const unitPrice = activeProject.authorPrintPricePerCopy || 25000;
                      const printTotal = combinedCopiesInput * unitPrice;
                      const grandTotal = finalPackageFee + printTotal + combinedShippingCost;

                      return (
                        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-sky-950/60 border border-emerald-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-white">
                          <div>
                            <span className="text-xs font-extrabold text-emerald-300 block uppercase tracking-wider">
                              Total Transfer Pembayaran Kombinasi
                            </span>
                            <span className="text-[11px] text-slate-300">
                              (Paket Rp {finalPackageFee.toLocaleString('id-ID')} + Cetak {combinedCopiesInput} eks Rp {printTotal.toLocaleString('id-ID')} + Ongkir Rp {combinedShippingCost.toLocaleString('id-ID')})
                            </span>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-mono text-2xl font-black text-emerald-400">
                              Rp {grandTotal.toLocaleString('id-ID')}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Upload Single Receipt for Combined Payment */}
                    <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30 space-y-3">
                      <label className="text-xs font-bold text-emerald-300 block">
                        Unggah Foto / PDF Bukti Transfer Kombinasi (Sekali Transfer & Sekali Upload)
                      </label>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) => setCombinedPaymentFile(e.target.files?.[0] || null)}
                          className="text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-emerald-300 hover:file:bg-slate-700 cursor-pointer"
                        />

                        <button
                          type="button"
                          onClick={handleUploadCombinedReceipt}
                          disabled={isUploadingCombined || !combinedPaymentFile}
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/20 shrink-0 disabled:opacity-50"
                        >
                          <Upload className="w-4 h-4" />
                          <span>{isUploadingCombined ? 'Mengunggah...' : 'Kirim Bukti Pembayaran Kombinasi'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Upload Section */}
                {activeProject.publishingFeeStatus !== 'Verified' && (
                  <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-3">
                    <label className="text-xs font-bold text-amber-300 block">
                      Unggah Foto / PDF Bukti Transfer Bank / Bukti QRIS
                    </label>
                    
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => setPubFeeFile(e.target.files?.[0] || null)}
                        className="text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-sky-300 hover:file:bg-slate-700 cursor-pointer"
                      />

                      <button
                        onClick={handleUploadPubFeeReceipt}
                        disabled={isUploadingPubFee || !pubFeeFile}
                        className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition shadow shrink-0 disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4" />
                        <span>{isUploadingPubFee ? 'Mengunggah...' : 'Kirim Bukti Pembayaran Paket'}</span>
                      </button>
                    </div>

                    {activeProject.publishingFeeReceiptUrl && (
                      <div className="pt-2 text-[11px] text-slate-400 flex items-center gap-2">
                        <span>Bukti saat ini:</span>
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewModal({
                            url: activeProject.publishingFeeReceiptUrl!,
                            title: `Bukti Transfer Fee Paket - ${activeProject.title}`
                          })}
                          className="text-sky-400 font-bold hover:underline flex items-center gap-1"
                        >
                          <Paperclip className="w-3.5 h-3.5" /> Lihat Bukti Transfer Terunggah
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>


              {/* CARD 2: EKSKLUSIF ORDER CETAK SPESIAL PENULIS (HARGA KHUSUS APLIKASI) */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-sky-500/30 shadow-xl space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 px-4 py-1.5 bg-sky-500 text-slate-950 font-black text-[10px] rounded-bl-2xl uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Eksklusif Portal Aplikasi
                </div>

                <div className="border-b border-slate-800 pb-4 space-y-1">
                  <span className="text-xs font-extrabold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Printer className="w-4 h-4" /> Pembelian Harga Khusus Penulis
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-white">
                    Order Cetak Eksemplar Tambahan (Harga Penulis)
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                    Sebagai penulis terdaftar di CV Faqih Karya Publishing, Anda mendapatkan <span className="text-sky-300 font-bold">Harga Cetak Spesial Per Eksemplar</span> yang disubsidi khusus untuk penulis.
                  </p>
                </div>

                {/* CHECK IF ADMIN HAS SET SPECIAL AUTHOR PRINT PRICE */}
                {(() => {
                  const isAuthorPrintPriceActive = activeProject.authorPrintPricePerCopy !== undefined && activeProject.authorPrintPricePerCopy > 0;

                  if (!isAuthorPrintPriceActive) {
                    return (
                      <div className="p-6 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-3 text-xs">
                        <div className="flex items-center gap-3">
                          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                            <Lock className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider block">
                              Fitur Belum Aktif
                            </span>
                            <h4 className="font-serif font-bold text-white text-base">
                              Pembelian Harga Khusus Penulis Belum Diatur oleh Admin
                            </h4>
                          </div>
                        </div>
                        <p className="text-slate-300 leading-relaxed bg-slate-900 p-4 rounded-xl border border-slate-800 text-[11px]">
                          Admin Redaksi belum menetapkan harga khusus per eksemplar untuk naskah <strong className="text-amber-300">"{activeProject.title}"</strong>.
                          Pembelian cetak dengan harga subsidi khusus penulis baru akan aktif setelah admin menginput tarif khusus per eksemplar pada portal sistem Monitoring Naskah.
                        </p>
                      </div>
                    );
                  }

                  const unitPrice = activeProject.authorPrintPricePerCopy;

                  return (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Harga Khusus Banner */}
                        <div className="p-4 rounded-2xl bg-sky-950/40 border border-sky-500/30 space-y-1">
                          <span className="text-[10px] text-sky-300 uppercase font-bold block">Harga Cetak Khusus Penulis</span>
                          <p className="font-mono text-2xl font-black text-sky-400">
                            Rp {unitPrice.toLocaleString('id-ID')} <span className="text-xs font-sans text-slate-400 font-normal">/ eksemplar</span>
                          </p>
                          <span className="text-[10px] text-slate-400 block">Softcover Doff/Glossy, Bookpaper 72gsm</span>
                        </div>

                        {/* Input Eksemplar */}
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                          <label className="text-[11px] text-slate-400 font-bold block">
                            Jumlah Eksemplar Yang Ingin Dicetak
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="1000"
                            value={authorCopiesInput}
                            onChange={(e) => setAuthorCopiesInput(parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono font-bold text-base focus:outline-none focus:border-sky-500"
                          />
                          <span className="text-[10px] text-slate-500 block">Contoh: 20, 50, atau 100 eksemplar</span>
                        </div>

                        {/* Total Tagihan Otomatis */}
                        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-1">
                          <span className="text-[10px] text-emerald-300 uppercase font-bold block">Total Tagihan (Cetak + Ongkir)</span>
                          <p className="font-mono text-2xl font-black text-emerald-400">
                            Rp {(authorCopiesInput * unitPrice + standaloneShippingCost).toLocaleString('id-ID')}
                          </p>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            Cetak: Rp {(authorCopiesInput * unitPrice).toLocaleString('id-ID')} | Ongkir: Rp {standaloneShippingCost.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>

                      {/* Kalkulator Cek Ongkir Real-time */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-sky-300 block flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-sky-400" /> Cek Ongkos Kirim Real-Time
                        </label>
                        <RajaOngkirCalculator
                          initialProvince="Jawa Barat"
                          initialCity="Kota Bandung"
                          initialDistrict="Coblong"
                          itemCopies={authorCopiesInput}
                          weightGrams={authorCopiesInput * (siteCMS?.defaultBookWeightGrams || 350)}
                          compactMode={true}
                          originCityName={siteCMS?.shippingOriginCity}
                          onSelectCourierRate={(rate, addr) => {
                            setStandaloneShippingCost(rate.cost);
                            setStandaloneSelectedCourier(rate.serviceName);
                            setAuthorPrintAddressInput(prev => prev.trim() ? prev : `${addr.district}, ${addr.city}, ${addr.province}`);
                          }}
                        />
                      </div>

                      {/* Payment Method Selector for Print Order */}
                      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <span className="font-bold text-sky-400 flex items-center gap-1.5">
                            <CreditCard className="w-3.5 h-3.5" /> Metode Pembayaran Order Cetak:
                          </span>
                          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                            <button
                              type="button"
                              onClick={() => setPrintPayMethod('bank')}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                                printPayMethod === 'bank' ? 'bg-sky-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <Building2 className="w-3 h-3" />
                              <span>Bank</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPrintPayMethod('qris')}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                                printPayMethod === 'qris' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <QrCode className="w-3 h-3" />
                              <span>QRIS</span>
                            </button>
                          </div>
                        </div>

                        {printPayMethod === 'qris' && siteCMS?.qrisImageUrl && (
                          <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                            <img src={siteCMS.qrisImageUrl} alt="QRIS" className="w-20 h-auto rounded bg-white p-1 shrink-0" />
                            <div className="text-[11px] text-slate-300 space-y-1">
                              <span className="font-bold text-emerald-400 block">QRIS Official Redaksi</span>
                              <p className="text-[10px] text-slate-400">a.n. {siteCMS.qrisAccountName || siteCMS.companyLegalName || 'CV Faqih Karya Publishing'}</p>
                              <button
                                type="button"
                                onClick={() => setQrisModalImage(siteCMS.qrisImageUrl || null)}
                                className="text-[10px] font-bold text-emerald-300 underline"
                              >
                                Perbesar QR Code
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Form Alamat & Bukti Transfer Cetak */}
                      <div className="space-y-4 pt-2 border-t border-slate-800">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-300 block">
                            Alamat Lengkap Pengiriman Buku Cetak
                          </label>
                          <textarea
                            rows={2}
                            value={authorPrintAddressInput}
                            onChange={(e) => setAuthorPrintAddressInput(e.target.value)}
                            placeholder="Alamat Lengkap (Jalan, RT/RW, Kelurahan/Desa, Kecamatan, Kota/Kabupaten, Provinsi, Kode Pos) & No. HP Penerima..."
                            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-sky-500"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-sky-300 block">
                            Unggah Bukti Transfer / QRIS Pembayaran Order Cetak
                          </label>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={(e) => setPrintFeeFile(e.target.files?.[0] || null)}
                            className="text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-sky-300 hover:file:bg-slate-700 cursor-pointer"
                          />
                        </div>

                        <button
                          onClick={handleSubmitAuthorPrintOrder}
                          disabled={isUploadingPrintFee}
                          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-sky-400 hover:from-sky-400 hover:to-sky-300 text-slate-950 font-extrabold text-xs shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition"
                        >
                          <Printer className="w-4 h-4" />
                          <span>{isUploadingPrintFee ? 'Proses Mengirim Order...' : 'Kirim Order Cetak & Bukti Transfer Penulis'}</span>
                        </button>
                      </div>

                      {/* Status Existing Order */}
                      {activeProject.authorPrintOrderStatus && activeProject.authorPrintOrderStatus !== 'None' && (
                        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-slate-300 block">Status Order Cetak Penulis Terakhir:</span>
                              <p className="text-slate-400 text-[11px] mt-0.5">
                                Order: {activeProject.authorPrintOrderCopies} Eksemplar • Total: Rp {(activeProject.authorPrintOrderTotalAmount || 0).toLocaleString('id-ID')}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30">
                                {activeProject.authorPrintOrderStatus === 'PendingPayment' ? 'Menunggu Verifikasi Redaksi' : activeProject.authorPrintOrderStatus === 'Paid' ? 'Pembayaran Terverifikasi' : activeProject.authorPrintOrderStatus === 'InProduction' ? 'Sedang Dicetak di Percetakan' : 'Selesai & Dikirim'}
                              </span>

                              {(activeProject.authorPrintOrderStatus === 'Paid' || activeProject.authorPrintOrderStatus === 'InProduction' || activeProject.authorPrintOrderStatus === 'Shipped') && (
                                <button
                                  type="button"
                                  onClick={() => handleViewPrintOrderInvoice(activeProject)}
                                  className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] flex items-center gap-1 shadow transition"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Invoice Cetak</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

            </div>
          )}

          {/* TAB 3: CHAT DISKUSI NASKAH */}
          {activePortalTab === 'chat' && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 h-[600px] flex flex-col">
              <div className="border-b border-slate-800 pb-3 shrink-0">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Diskusi Langsung Penulis & Redaksi</span>
                <h3 className="font-serif text-xl font-bold text-white mt-0.5">Ruang Chat Naskah "{activeProject.title}"</h3>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950 rounded-2xl border border-slate-800">
                {(!activeProject.chatMessages || activeProject.chatMessages.length === 0) ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs space-y-2">
                    <MessageSquare className="w-8 h-8 text-slate-600" />
                    <p>Belum ada percakapan. Kirim pesan ke tim redaksi di bawah ini!</p>
                  </div>
                ) : (
                  activeProject.chatMessages.map(msg => {
                    const isMe = msg.senderRole === 'author';

                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                          <span className="font-bold text-slate-300">{msg.senderName}</span>
                          <span>•</span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <div className={`p-3.5 rounded-2xl max-w-md text-xs leading-relaxed space-y-2 ${
                          isMe
                            ? 'bg-emerald-600 text-white rounded-tr-none'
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
                      if (e.key === 'Enter') handleSendAuthorChat();
                    }}
                    placeholder="Tuliskan pertanyaan atau diskusi untuk redaksi..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />

                  <button
                    onClick={handleSendAuthorChat}
                    disabled={isUploadingChatFile}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow shrink-0"
                  >
                    <span>Kirim</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HISTORY TANGGAL PROCESS LOG */}
          {activePortalTab === 'history' && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">Jejak Waktu Pengerjaan Naskah</span>
                <h3 className="font-serif text-xl font-bold text-white mt-0.5">Riwayat Tanggal Perubahan Status</h3>
              </div>

              <div className="space-y-3">
                {(!activeProject.statusHistory || activeProject.statusHistory.length === 0) ? (
                  <p className="text-xs text-slate-500 italic p-4 bg-slate-950 rounded-xl border border-slate-800">
                    Belum ada tanggal history yang terekam.
                  </p>
                ) : (
                  activeProject.statusHistory.map(hist => (
                    <div key={hist.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sky-400 font-mono px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20">
                          {hist.status}
                        </span>
                        <span className="text-[11px] text-amber-300 font-mono font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {hist.timestamp}
                        </span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{hist.note}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[10px] text-slate-500">
                        <span>Diperbarui oleh: {hist.updatedBy}</span>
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
          )}

          {/* TAB 5: PENGATURAN PROFIL & AKUN PENULIS */}
          {activePortalTab === 'profile' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                    <User className="w-4 h-4 text-amber-400" />
                    Manajemen Akun Penulis
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-white mt-1">
                    Pengaturan Profil & Kredensial Akun
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ubah foto profil, nama pengguna, password, nomor HP/WhatsApp, serta email akun Anda.
                  </p>
                </div>
              </div>

              {profileSaveSuccess && (
                <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Informasi profil dan kredensial akun penulis Anda telah berhasil disimpan dan diperbarui!</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-6">
                
                {/* 1. Foto Profil (Avatar) */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                  <label className="text-xs font-bold text-slate-300 block">1. Foto Profil Penulis (Avatar):</label>
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="relative group">
                      <div className="w-20 h-20 rounded-full bg-slate-800 border-2 border-amber-400 overflow-hidden flex items-center justify-center shadow-lg shrink-0">
                        {editAuthorAvatarUrl ? (
                          <img src={editAuthorAvatarUrl} alt="Avatar Penulis" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-10 h-10 text-slate-500" />
                        )}
                      </div>
                    </div>

                    <div className="flex-1 space-y-2 w-full">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editAuthorAvatarUrl}
                          placeholder="URL foto profil / avatar (HTTP/Drive)..."
                          onChange={(e) => setEditAuthorAvatarUrl(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                        />
                        <label className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow shrink-0">
                          <Upload className="w-4 h-4" />
                          <span>Unggah Foto</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                setEditAuthorAvatarUrl(ev.target?.result as string);
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>
                      <p className="text-[10px] text-slate-400">Format gambar JPG, PNG, atau WebP. Unggah dari perangkat Anda atau masukkan URL gambar langsung.</p>
                    </div>
                  </div>
                </div>

                {/* 2. Username / Nama Lengkap & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">2. Username / Nama Lengkap Penulis:</label>
                    <input
                      type="text"
                      required
                      value={editAuthorName}
                      onChange={(e) => setEditAuthorName(e.target.value)}
                      placeholder="Masukkan nama lengkap & gelar..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">3. Alamat Email Akun:</label>
                    <input
                      type="email"
                      required
                      value={editAuthorEmail}
                      onChange={(e) => setEditAuthorEmail(e.target.value)}
                      placeholder="contoh@email.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* 3. Nomor Handphone/WA & Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">4. Nomor Handphone / WhatsApp:</label>
                    <input
                      type="text"
                      value={editAuthorPhone}
                      onChange={(e) => setEditAuthorPhone(e.target.value)}
                      placeholder="081234567890"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">5. Password Akun Penulis:</label>
                    <div className="relative">
                      <input
                        type={showPasswordText ? "text" : "password"}
                        value={editAuthorPassword}
                        onChange={(e) => setEditAuthorPassword(e.target.value)}
                        placeholder="Ubah password akun Anda..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordText(!showPasswordText)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
                      >
                        {showPasswordText ? "Sembunyikan" : "Lihat"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4. Alamat Pengiriman Utama */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">6. Alamat Pengiriman Utama (Buku / Spesimen):</label>
                  <textarea
                    rows={3}
                    value={editAuthorAddress}
                    onChange={(e) => setEditAuthorAddress(e.target.value)}
                    placeholder="Alamat lengkap pengiriman buku hasil cetak..."
                    className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400 leading-relaxed"
                  />
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Simpan Perubahan Profil</span>
                  </button>
                </div>

              </form>
            </div>
          )}

        </div>

        {/* Right 1 Col: Team Info, Documents, ISBN & Royalties */}
        <div className="space-y-6">
          
          {/* Team Info Card */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400">
              Tim Redaksi Penanggung Jawab
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Editor Senior</span>
                  <span className="font-bold text-white">{activeProject.editorAssigned || 'Dian Permana'}</span>
                </div>
                <Award className="w-5 h-5 text-amber-400" />
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Desainer Cover & Layouter</span>
                  <span className="font-bold text-white">{activeProject.designerAssigned || 'Fajri Art Studio'}</span>
                </div>
                <Sparkles className="w-5 h-5 text-sky-400" />
              </div>
            </div>
          </div>

          {/* Legal ISBN Card */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Status Legalitas ISBN Perpusnas</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-500 block uppercase">Nomor Registrasi ISBN</span>
              <p className="font-mono font-extrabold text-base text-amber-400">
                {activeProject.isbnNumber || 'Dalam Proses Permohonan Perpusnas'}
              </p>
              <p className="text-[11px] text-slate-400">
                Diterbitkan secara resmi oleh Perpustakaan Nasional Republik Indonesia.
              </p>
            </div>
          </div>

          {/* Sales & Royalty Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Laporan Royalti Penulis Real
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                Data Database
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex justify-between items-end border-b border-slate-800/80 pb-2">
                <span className="text-xs text-slate-400">Total Buku Terjual & Cetak:</span>
                <span className="font-mono font-bold text-white text-sm">
                  {authorTotalCopiesSold} Eksemplar
                </span>
              </div>

              <div className="flex justify-between items-end border-b border-slate-800/80 pb-2">
                <span className="text-xs text-slate-400">Total Hak Royalti & Diskon Penulis:</span>
                <span className="font-mono font-extrabold text-emerald-400 text-base">
                  Rp {authorTotalRoyaltyAmount.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="flex justify-between items-center text-[11px]">
                <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> Lunas Ditransfer Tunai:
                </span>
                <span className="font-mono font-bold text-emerald-300">
                  Rp {authorPaidRoyaltyAmount.toLocaleString('id-ID')}
                </span>
              </div>

              {authorDiscountDeductedAmount > 0 && (
                <div className="flex justify-between items-center text-[11px] bg-sky-950/40 p-1.5 rounded-lg border border-sky-800/40">
                  <span className="text-sky-300 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3 h-3 text-sky-400" /> Terpotong Diskon Penulis (Biaya Cetak):
                  </span>
                  <span className="font-mono font-bold text-sky-300">
                    Rp {authorDiscountDeductedAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-[11px]">
                <span className="text-amber-400 flex items-center gap-1 font-semibold">
                  <Clock className="w-3 h-3" /> Menunggu Transfer Tunai:
                </span>
                <span className="font-mono font-bold text-amber-300">
                  Rp {authorPendingRoyaltyAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {authorRoyaltyRecords.length > 0 && (
              <div className="space-y-2 pt-1 border-t border-slate-800/60">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Rincian Per Periode & Kanal Penjualan:</span>
                  <span className="text-emerald-400 font-normal text-[9px]">Tersinkron Otomatis</span>
                </p>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {authorRoyaltyRecords.map((r) => {
                    const isAuthorDiscount = r.channel === 'harga_penulis' || r.payoutStatus === 'Terpotong Diskon Penulis';
                    const getChannelLabel = (ch: string) => {
                      switch (ch) {
                        case 'whatsapp': return 'WhatsApp Direct Order';
                        case 'website': return 'Website Resmi Direct';
                        case 'shopee': return 'Shopee / Tokopedia Official';
                        case 'google_play': return 'Google Play Books';
                        case 'harga_penulis': return 'Order Cetak Penulis (Diskon Khusus)';
                        case 'konsinyasi': return 'Konsinyasi Toko Buku';
                        default: return ch.toUpperCase();
                      }
                    };

                    return (
                      <div key={r.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] space-y-1.5">
                        <div className="flex justify-between items-center text-slate-300">
                          <span className="font-bold text-amber-300">{r.bookTitle}</span>
                          <span className="font-mono font-bold text-emerald-400">Rp {r.authorRoyaltyAmount.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-400">
                          <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                            {getChannelLabel(r.channel)} • {r.copiesSold} eks
                          </span>
                          {isAuthorDiscount ? (
                            <span className="text-sky-300 font-bold bg-sky-950/80 border border-sky-800/60 px-1.5 py-0.5 rounded">
                              Terpotong Diskon Penulis
                            </span>
                          ) : (
                            <span className={r.payoutStatus === 'Lunas Ditransfer' ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                              {r.payoutStatus}
                            </span>
                          )}
                        </div>
                        {isAuthorDiscount && (
                          <p className="text-[10px] text-sky-300/90 bg-sky-950/40 p-1.5 rounded border border-sky-900/50 italic">
                            💡 Hak royalti (Rp {r.authorRoyaltyAmount.toLocaleString('id-ID')}) dihitung dari selisih Harga Umum (Rp {r.unitPrice.toLocaleString('id-ID')}) &amp; langsung terpotong dari harga beli khusus penulis. Tidak ada pencairan tunai.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
              <p className="font-bold text-amber-300 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Catatan Transparansi Penjualan:
              </p>
              <p className="leading-relaxed">
                Seluruh pesanan baik via <strong>Website Direct</strong>, pemesanan manual via <strong>WhatsApp</strong>, maupun pembelian <strong>Harga Penulis</strong> dicatat oleh admin dan tersinkronisasi langsung ke portal ini agar penulis mengetahui total jumlah terjual secara akurat.
              </p>
              <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-800/50">
                * Pembayaran royalti dikirimkan langsung ke rekening penulis sesuai jadwal pencairan.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* REVISION REQUEST MODAL */}
      {showRevisionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-400" />
                Minta Revisi Draf {showRevisionModal === 'cover' ? 'Desain Cover' : 'Layout Isi'}
              </h3>
              <button onClick={() => setShowRevisionModal(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-300 leading-relaxed">
                Tuliskan bagian atau elemen yang perlu diperbaiki oleh tim redaksi/desainer:
              </p>
              <textarea
                rows={4}
                value={revisionNote}
                onChange={(e) => setRevisionNote(e.target.value)}
                placeholder="Contoh: Warna cover mohon dibuat sedikit lebih tua, dan nama gelar di halaman utama tolong ditambahkan M.Si..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowRevisionModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={() => handleRequestRevision(showRevisionModal)}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow"
              >
                Kirim Catatan Revisi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QRIS ENLARGE MODAL */}
      {qrisModalImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="font-serif font-bold text-white text-base flex items-center gap-2">
                <QrCode className="w-5 h-5 text-emerald-400" /> Barcode QRIS Resmi
              </h4>
              <button onClick={() => setQrisModalImage(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-700 shadow-inner">
              <img src={qrisModalImage} alt="QRIS Enlarged" className="w-full h-auto object-contain max-h-80 mx-auto rounded" />
              <p className="text-xs font-bold text-slate-950 font-mono mt-2">
                a.n. {siteCMS?.qrisAccountName || siteCMS?.companyLegalName || 'CV Faqih Karya Publishing'}
              </p>
            </div>

            <p className="text-[11px] text-slate-400">
              Scan barcode di atas menggunakan M-Banking (BCA, Mandiri, BRI, Danamon, dll) atau E-Wallet (GoPay, OVO, ShopeePay, DANA).
            </p>

            <button
              onClick={() => setQrisModalImage(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* OFFICIAL INVOICE MODAL */}
      <InvoiceModal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        invoiceData={invoiceModalData}
        siteCMS={siteCMS}
      />

      {/* ATTACHMENT & RECEIPT PREVIEW MODAL FOR AUTHOR */}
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
