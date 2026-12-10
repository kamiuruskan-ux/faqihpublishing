export type ViewMode = 
  | 'home' 
  | 'about' 
  | 'services' 
  | 'packages' 
  | 'workflow' 
  | 'portfolio' 
  | 'catalog' 
  | 'book-detail' 
  | 'blog' 
  | 'blog-detail' 
  | 'faq' 
  | 'contact' 
  | 'submit-manuscript' 
  | 'admin-dashboard' 
  | 'author-dashboard'
  | 'prd-document'
  | 'privacy'
  | 'terms';

export type UserRole = 'guest' | 'author' | 'admin' | 'superadmin';

export type ThemeMode = 'dark' | 'light';

export interface UserSession {
  role: UserRole;
  email?: string;
  authorName?: string;
  authorPhone?: string;
  authorPassword?: string;
  authorAvatarUrl?: string;
  projectNumber?: string;
}

export interface CMSFeatureItem {
  id: string;
  title: string;
  description: string;
  iconName?: string;
  enabled: boolean;
}

export interface CMSNavItem {
  id: string;
  label: string;
  view: ViewMode;
  enabled: boolean;
  badge?: string;
}

export interface OfficialBankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface SiteCMSConfig {
  brandName: string;
  companyLegalName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroBullets?: string[];
  showStats?: boolean;
  showIsbnVsQrcbn?: boolean; // Kontrol tampilkan/sembunyikan Perbandingan Legalitas: ISBN vs QRCBN
  showPackagesSection?: boolean; // Kontrol tampilkan/sembunyikan Paket Penerbitan & Simulasi Biaya Cetak
  statsMode?: 'manual' | 'auto';
  statBooksPublished?: string;
  statAuthorsRegistered?: string;
  statIsbnIssued?: string;
  statAuthorRating?: string;
  ctaHeadline: string;
  ctaSubheadline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  footerDescription?: string;
  footerAddress?: string;
  footerPhone?: string;
  footerEmail?: string;
  footerCopyright?: string;
  footerBadgeText?: string;
  footerLegalBadgeText?: string;
  templateStatementUrl?: string;
  templateManuscriptUrl?: string;
  testimonials?: Testimonial[];
  adminPassword?: string;
  enablePRDMenu: boolean;
  navMenuVisibility: {
    about: boolean;
    packages: boolean;
    workflow: boolean;
    catalog: boolean;
    blog: boolean;
    faq: boolean;
  };
  navMenuItems: CMSNavItem[];
  featuresList: CMSFeatureItem[];
  logoUrl?: string;
  faviconUrl?: string;

  // Official Payment Accounts & QRIS Settings
  officialBankAccounts?: OfficialBankAccount[];
  bankBcaNumber?: string;
  bankBcaHolder?: string;
  bankMandiriNumber?: string;
  bankMandiriHolder?: string;
  bankBriNumber?: string;
  bankBriHolder?: string;
  qrisImageUrl?: string;
  qrisAccountName?: string;
  // Author Special Print Price
  defaultAuthorPrintPrice?: number;
  workflowTitle?: string;
  workflowDescription?: string;
  workflowSteps?: {
    number: string;
    title: string;
    role: string;
    desc: string;
  }[];
  stageSLADefaults?: StageSLAConfig;
  slaCoverDays?: number;
  slaLayoutDays?: number;
  slaIsbnDays?: number;
  slaCetakDays?: number;

  // Print Simulation Formula Config Parameters
  printBaseCostPerPageA5?: number;
  printBaseCostPerPageB5?: number;
  printCoverCost?: number;
  printBindingCost?: number;
  printMarketplaceFeePercent?: number;

  // Expedisi & Shipping API Settings
  shippingApiKey?: string;
  shippingApiType?: string;
  shippingOriginCity?: string;
  shippingOriginCityId?: string;
  defaultBookWeightGrams?: number;

  // About Us Page CMS Config
  aboutTitle?: string;
  aboutDescription?: string;
  aboutVisionTitle?: string;
  aboutVisionDesc?: string;
  aboutMissionList?: string[];
  aboutLegalCompany?: string;
  aboutLegalIsbnId?: string;
  aboutLegalNib?: string;
  aboutTeamMembers?: { name: string; role: string; img: string; bio?: string }[];
}

export type BookProjectStatus = 
  | 'Draft' 
  | 'Menunggu Editing' 
  | 'Desain Cover' 
  | 'Layout' 
  | 'Approval Penulis' 
  | 'Proses ISBN' 
  | 'Pengajuan ISBN'
  | 'Upload Marketplace' 
  | 'Cetak Vendor' 
  | 'Proses Cetak'
  | 'Selesai'
  | 'Terbit'
  | string;

export interface BookReview {
  id: string;
  reviewerName: string;
  rating: number; // 1 to 5 stars
  comment: string;
  createdAt: string;
  verifiedBuyer?: boolean;
}

export interface CoAuthor {
  name: string;
  role?: string;
  affiliation?: string;
  email?: string;
  phone?: string;
}

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  authorId: string;
  authorName: string;
  primaryAuthorName?: string;
  authorType?: 'single' | 'multiple';
  coAuthors?: CoAuthor[];
  authorAvatar?: string;
  authorPhotoUrl?: string;
  authorBio?: string;
  samplePdfUrl?: string;
  coverImage: string;
  galleryImages?: string[];
  synopsis: string;
  tableOfContents?: string[];
  tableOfContentsText?: string;
  sampleChapterText?: string;
  isbn: string;
  publishingType?: 'ISBN' | 'QRCBN' | 'ISBN_QRCBN' | 'ISBN & QRCBN' | string;
  categories: string[];
  category?: string;
  pageCount: number;
  bookSize: string; // e.g. "14 x 20 cm", "15.5 x 23 cm"
  paperType?: string; // e.g. "Bookpaper 57gr", "HVS 70gr"
  coverType?: string; // e.g. "Softcover Doff Spot UV"
  weightGrams?: number; // e.g. 350 grams
  publishYear: number;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewCount: number;
  reviews?: BookReview[];
  isBestSeller?: boolean;
  isNewRelease?: boolean;
  shopeeUrl?: string;
  tokopediaUrl?: string;
  whatsappBuyUrl?: string;
  googlePlayBooksUrl?: string;
  officialWebsiteBuyUrl?: string;
  salesChannels?: ('whatsapp' | 'shopee' | 'google_play' | 'website')[];
  directBuyAvailable: boolean;
  stockCount: number;
  soldCount: number;
  authorEmail?: string;
  projectId?: string;
  createdAt?: string;
  createdTimestamp?: number;
}

export interface RoyaltyRecord {
  id: string;
  projectId?: string;
  authorName: string;
  authorEmail: string;
  bookTitle: string;
  periodMonth?: string;
  channel: 'whatsapp' | 'shopee' | 'google_play' | 'website' | 'harga_penulis' | 'konsinyasi' | string;
  copiesSold: number;
  unitPrice: number;
  totalGrossRevenue: number;
  authorRoyaltyAmount: number;
  publisherNetProfit: number;
  payoutStatus: 'Menunggu Pencairan' | 'Lunas Ditransfer' | 'Proses Bank' | 'Terpotong Diskon Penulis' | string;
  payoutDate?: string;
  bankAccountDetails?: string;
}

export interface Author {
  id: string;
  name: string;
  email: string;
  phone: string;
  bio: string;
  avatar: string;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  totalBooksPublished: number;
  joinedDate: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  type: 'Penulis' | 'Pembeli Buku' | 'Mitra Percetakan' | 'Calon Penulis';
  totalOrders: number;
  createdAt: string;
}

export interface ProjectStageHistory {
  id: string;
  status: BookProjectStatus;
  timestamp: string;
  updatedBy: string;
  note?: string;
  documentUrl?: string;
  documentName?: string;
}

export interface ProjectChatMessage {
  id: string;
  senderRole: 'admin' | 'author';
  senderName: string;
  text: string;
  timestamp: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

export interface StageSLAConfig {
  editingDays: number;
  coverDays: number;
  layoutDays: number;
  approvalDays: number;
  isbnDays: number;
  marketplaceDays: number;
  printingDays: number;
}

export interface BookProject {
  id: string;
  projectNumber: string;
  title: string;
  genre: string;
  authorName: string;
  primaryAuthorName?: string;
  authorType?: 'single' | 'multiple';
  coAuthors?: CoAuthor[];
  authorEmail: string;
  authorPhone: string;
  authorAddress?: string;
  authorPassword?: string;
  authorAvatarUrl?: string;
  status: BookProjectStatus;
  selectedPackage: string;
  packageName?: string;
  packageType?: string;
  publishingType?: 'ISBN' | 'QRCBN' | 'ISBN_QRCBN' | 'ISBN & QRCBN' | string;
  estimatedPageCount: number;
  actualPageCount?: number;
  isbnNumber?: string;
  targetCopies: number;
  retailPrice?: number;
  editorAssigned?: string;
  designerAssigned?: string;
  progressPercent: number;
  manuscriptFileUrl?: string;
  coverDraftUrl?: string;
  layoutDraftUrl?: string;
  isbnProofUrl?: string;
  finalProofUrl?: string;
  coverApprovalStatus?: 'Pending' | 'Approved' | 'RevisionNeeded';
  coverApprovalNote?: string;
  layoutApprovalStatus?: 'Pending' | 'Approved' | 'RevisionNeeded';
  layoutApprovalNote?: string;
  stageDeadlines?: Record<string, string>;
  currentStageDeadline?: string;
  deadlineCover?: string;
  deadlineLayout?: string;
  startDate: string;
  updatedAt: string;
  estimatedCompletionDate: string;
  shopeeLink?: string;
  tokopediaLink?: string;
  vendorName?: string;
  notes?: string;
  statusHistory?: ProjectStageHistory[];
  chatMessages?: ProjectChatMessage[];
  
  // Tagihan Biaya Paket Penerbitan (Dari Admin ke Penulis)
  publishingFeeAmount?: number;
  publishingFeeStatus?: 'Unbilled' | 'PendingPayment' | 'Paid' | 'Verified';
  publishingFeeReceiptUrl?: string;
  publishingFeeNote?: string;

  // Order Cetak Harga Khusus Penulis (Eksklusif Aplikasi)
  authorPrintPricePerCopy?: number; // Harga khusus per eksemplar yang diatur admin (misal 25000)
  authorPrintOrderCopies?: number; // Jumlah eksemplar yang dipesan penulis
  authorPrintOrderTotalAmount?: number; // Total tagihan (copies * price)
  authorPrintOrderStatus?: 'None' | 'PendingPayment' | 'Paid' | 'InProduction' | 'Shipped';
  authorPrintOrderReceiptUrl?: string; // Bukti transfer cetak dari penulis
  authorPrintOrderAddress?: string; // Alamat pengiriman buku cetak
  statementFileUrl?: string; // Surat Pernyataan Keaslian Karya (Bermaterai) uploaded by author
  statementFileName?: string; // Nama berkas asli surat pernyataan
  statementUploadedAt?: string; // Waktu pengunggahan surat pernyataan
  statementExpiresAt?: string; // Batas retensi penyimpanan surat pernyataan (maksimal 3 bulan / 90 hari)
}

export interface PublishingPackage {
  id: string;
  order?: number;
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  popular?: boolean;
  targetAuthor: string;
  features: string[];
  includedCopies: number;
  includedCopiesBadgeText?: string;
  royaltyPercentage: string; // e.g. "100% Royalti Penjualan Mandiri / 80% Marketplace"
  turnaroundTime: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  category: 'Menulis' | 'Penerbitan' | 'ISBN' | 'Self Publishing' | 'Tips Penulis' | 'Marketing Buku' | string;
  author: string;
  authorRole: string;
  date: string;
  readTime: string;
  coverImage: string;
  excerpt: string;
  content: string;
  tags: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  authorTitle: string; // e.g., "Penulis Buku 'Langkah Kecil Memeluk Hari'"
  avatar: string;
  bookCover: string;
  quote: string;
  rating: number;
  packageName: string;
}

export interface PRDDocumentData {
  executiveSummary: string;
  userPersonas: Array<{
    name: string;
    role: string;
    goals: string[];
    painPoints: string[];
  }>;
  businessGoals: Array<{
    id: number;
    title: string;
    description: string;
    kpi: string;
  }>;
  functionalRequirements: Array<{
    module: string;
    features: string[];
  }>;
  nonFunctionalRequirements: Array<{
    category: string;
    specifications: string[];
  }>;
  workflowSteps: Array<{
    step: number;
    title: string;
    description: string;
    responsibleParty: string;
    duration: string;
  }>;
  databaseSchema: Array<{
    table: string;
    description: string;
    columns: Array<{ name: string; type: string; key?: string; description: string }>;
  }>;
  apiDesign: Array<{
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    description: string;
    payload?: string;
  }>;
  seoStrategy: {
    urlStructure: string[];
    metaDefaults: { title: string; description: string };
    schemaOrgTypes: string[];
  };
  roadmapMVP: Array<{
    phase: string;
    timeline: string;
    scope: string[];
  }>;
}

export interface CartItem {
  book: Book;
  quantity: number;
}

export interface BookOrder {
  id: string;
  invoiceNumber: string;
  items: CartItem[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  kelurahan?: string;
  province: string;
  city: string;
  postalCode: string;
  courier: string;
  courierCost: number;
  shippingCost?: number;
  subtotal: number;
  totalAmount: number;
  grandTotal?: number;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Paid' | 'Shipped' | 'Completed';
  orderStatus?: string;
  transferReceiptUrl?: string;
  paymentProofUrl?: string;
  createdAt: string;
  notes?: string;
  invoiceSnapshot?: InvoiceData;
}

export interface InvoiceItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceData {
  id?: string;
  invoiceNumber: string;
  invoiceDate: string;
  verifiedDate?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  paymentMethod?: string;
  paymentStatus: 'LUNAS' | 'VERIFIED' | 'PENDING' | 'Paid' | 'Pending';
  items: InvoiceItem[];
  subtotal: number;
  discount?: number;
  discountNote?: string;
  totalAmount: number;
  paymentType: 'PUBLISHING_FEE' | 'AUTHOR_PRINT_ORDER' | 'STORE_ORDER' | 'CUSTOM_SERVICE' | 'CONSULTATION' | 'OTHER' | string;
  bookTitle?: string;
  projectNumber?: string | number;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

