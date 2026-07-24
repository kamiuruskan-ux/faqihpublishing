import { Book, Author, BookProject, PublishingPackage, Article, Testimonial, PRDDocumentData, SiteCMSConfig, RoyaltyRecord } from '../types';

export const DEFAULT_SITE_CMS: SiteCMSConfig = {
  brandName: 'Faqih Publishing',
  companyLegalName: 'CV Faqih Karya Publishing',
  tagline: 'Platform Penerbit Buku Indie & Publishing Management System',
  heroHeadline: 'Wujudkan Impian Menerbitkan Buku Ber-ISBN Resmi',
  heroSubheadline: 'Faqih Publishing (CV Faqih Karya Publishing) membantu penulis, akademisi, dan praktisi merilis buku impian secara profesional. Dari editing EBI, desain cover elegan, layout indah, pengurusan ISBN Perpusnas, hingga cetak & distribusi marketplace.',
  ctaHeadline: 'Siap Menerbitkan Buku Impian Anda Bersama CV Faqih?',
  ctaSubheadline: 'Konsultasikan naskah Anda secara GRATIS dengan tim redaksi kami. Dapatkan penawaran paket terbit sesuai kebutuhan & budget.',
  phone: '0812-3456-7890',
  whatsappNumber: '6281234567890',
  email: 'redaksi@faqihpublishing.com',
  address: 'Gedung Faqih Publishing, Lt. 3, Jl. Malioboro No. 88, Yogyakarta',
  footerDescription: 'Penerbit Buku Indie & Jasa Self Publishing Profesional terdepan di Indonesia. Kami mendampingi penulis menerbitkan karya berkualitas ber-ISBN resmi Perpustakaan Nasional dengan distribusi Shopee, Tokopedia, Google Play Books, dan Website Resmi.',
  footerAddress: 'Gedung Faqih Publishing, Lt. 3, Jl. Malioboro No. 88, Yogyakarta',
  footerPhone: '+62 812-3456-7890 (WA Redaksi)',
  footerEmail: 'redaksi@faqihpublishing.com',
  footerCopyright: '© 2026 CV Faqih Karya Publishing (Faqih Publishing). Hak Cipta Dilindungi Undang-Undang.',
  templateStatementUrl: 'https://docs.google.com/document/d/1Template_Surat_Pernyataan_Keaslian_Karya_CV_Faqih/edit?usp=sharing',
  templateManuscriptUrl: 'https://docs.google.com/document/d/1Template_Naskah_Buku_CV_Faqih_Publishing/edit?usp=sharing',

  workflowTitle: '11 Tahap Mudah Menerbitkan Buku',
  workflowDescription: 'Proses penerbitan kami dirancang sangat sistematis dan transparan. Anda dapat memantau posisi proyek buku Anda kapan pun melalui Portal Penulis Faqih Publishing.',
  workflowSteps: [
    { number: '01', title: 'Konsultasi Naskah & Pilihan Paket', role: 'Penulis & Tim Redaksi CV Faqih Karya Publishing', desc: 'Penulis berkonsultasi langsung mengenai ide naskah, genre, estimasi tebal halaman, dan pemilihan paket terbit (Hemat, Reguler, atau Premium) via WhatsApp atau Portal Resmi.' },
    { number: '02', title: 'Pengiriman Naskah & Berkas Pendukung', role: 'Penulis', desc: 'Penulis mengunggah draf naskah lengkap (.docx / .pdf), sinopsis, biodata penulis, serta Surat Pernyataan Keaslian Karya bermaterai via Formulir Pengiriman Naskah.' },
    { number: '03', title: 'Penyuntingan & Editing Redaksi', role: 'Tim Editor Senior CV Faqih Karya Publishing', desc: 'Pemeriksaan ejaan (EBI), koreksi tata bahasa, penyelarasan diksi, serta penyempurnaan keterbacaan naskah tanpa menggeser gagasan asli penulis.' },
    { number: '04', title: 'Perancangan Desain Sampul / Cover Kreatif', role: 'Tim Desainer Grafis Profesional', desc: 'Pembuatan konsep visual cover depan, punggung buku, dan cover belakang yang estetis, menarik perhatian pasar, dan relevan dengan target pembaca.' },
    { number: '05', title: 'Tata Letak & Layouting Isi Presisi', role: 'Tim Layout Artist CV Faqih Karya Publishing', desc: 'Pengaturan jenis huruf (typography), margin proporsional, running header/footer, ornamen bab, dan penomoran halaman standar penerbitan nasional.' },
    { number: '06', title: 'Peninjauan & Persetujuan Penulis (Approval)', role: 'Penulis & Redaksi', desc: 'Penulis memeriksa draf dummy digital (file PDF layout & cover) untuk memberikan koreksi akhir dan persetujuan (acc cetak) sebelum masuk tahap pengajuan legalitas.' },
    { number: '07', title: 'Pengurusan Legalitas ISBN / QRCBN Perpusnas', role: 'Tim Admin Legalitas CV Faqih Karya Publishing', desc: 'Pengajuan nomor ISBN resmi & barcode terdaftar di Perpustakaan Nasional RI atas nama penerbit CV Faqih Karya Publishing (atau opsi QRCBN terbit instan).' },
    { number: '08', title: 'Registrasi Marketplace & Katalog Digital', role: 'Tim Marketing & Ecommerce Manager', desc: 'Pendaftaran etalase produk di Shopee, Tokopedia, Google Play Books, serta Katalog Online resmi CV Faqih Karya Publishing.' },
    { number: '09', title: 'Percetakan Cetak Presisi Tinggi (Offset & POD)', role: 'Vendor Percetakan Mitra Terpercaya', desc: 'Pengiriman master file ke percetakan mitra offset/POD untuk dicetak menggunakan kertas Bookpaper/HVS premium dengan finishing cover Doff/Glossy Spot UV.' },
    { number: '10', title: 'Pengemasan & Pengiriman Produk (Ekspedisi)', role: 'Tim Logistik & Kurir Ekspedisi', desc: 'Buku hasil cetak melewati kontrol kualitas (QC), dikemas aman menggunakan bubble wrap tebal, dan dikirimkan langsung ke alamat rumah/kantor penulis.' },
    { number: '11', title: 'Pemasaran, Laporan Penjualan & Transparansi Royalti', role: 'Penulis & Tim Keuangan CV Faqih Karya Publishing', desc: 'Promosi buku berjalan di kanal digital, penjualan buku dicatat otomatis di sistem database, dan penulis menerima laporan royalti berkala beserta pencairan langsung.' }
  ],
  adminPassword: 'admin',
  logoUrl: '/logo.png',
  faviconUrl: '/favicon.ico',
  enablePRDMenu: false, // Menu PRD disembunyikan sesuai permintaan user
  navMenuVisibility: {
    about: true,
    packages: true,
    workflow: true,
    catalog: true,
    blog: true,
    faq: true
  },
  navMenuItems: [
    { id: 'nav-1', label: 'Beranda', view: 'home', enabled: true },
    { id: 'nav-2', label: 'Tentang Kami', view: 'about', enabled: true },
    { id: 'nav-3', label: 'Paket & Biaya', view: 'packages', enabled: true },
    { id: 'nav-4', label: 'Alur Penerbitan', view: 'workflow', enabled: true },
    { id: 'nav-5', label: 'Katalog Buku', view: 'catalog', enabled: true },
    { id: 'nav-6', label: 'Artikel & Edukasi', view: 'blog', enabled: true },
    { id: 'nav-7', label: 'FAQ', view: 'faq', enabled: true },
    { id: 'nav-8', label: 'Dokumen PRD', view: 'prd-document', enabled: false, badge: 'PRD' }
  ],
  featuresList: [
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
    },
    {
      id: 'feat-5',
      title: 'Pendampingan Redaksi Personal',
      description: 'Satu editor khusus mendampingi penulis dari penyuntingan EBI hingga acc cetak.',
      iconName: 'MessageSquare',
      enabled: true
    }
  ],
  stageSLADefaults: {
    editingDays: 5,
    coverDays: 3,
    layoutDays: 5,
    approvalDays: 3,
    isbnDays: 14,
    marketplaceDays: 2,
    printingDays: 10
  }
};

export const INITIAL_BOOKS: Book[] = [];

export const INITIAL_PACKAGES: PublishingPackage[] = [
  {
    id: 'pkg-1',
    name: 'Paket Hemat (Basic)',
    tagline: 'Solusi terjangkau bagi penulis pemula yang ingin langsung memiliki buku ber-ISBN.',
    price: 950000,
    originalPrice: 1200000,
    popular: false,
    targetAuthor: 'Penulis Pemula, Mahasiswa, Komunitas Puisi',
    includedCopies: 5,
    royaltyPercentage: '100% Royalti Penjualan Mandiri / 80% Marketplace',
    turnaroundTime: '10 - 14 Hari Kerja',
    features: [
      'Permohonan ISBN Resmi Perpustakaan Nasional',
      'Desain Cover Standar (1 Opsi Tempel/Template Premium)',
      'Layout Isi Buku Standar (Format A5/14x20cm)',
      'Proofreading Ringan (Pemeriksaan EBI dasar)',
      'Sertifikat Penulis Penerbit Faqih Publishing',
      '5 Eksemplar Buku Cetak Softcover',
      'Pemasaran di Shopee & Tokopedia Faqih Store',
      'Mockup 3D Promosi Media Sosial'
    ]
  },
  {
    id: 'pkg-2',
    name: 'Paket Reguler (Best Value)',
    tagline: 'Paket paling populer dengan pendampingan editor profesional dan cetakan lebih banyak.',
    price: 1850000,
    originalPrice: 2300000,
    popular: true,
    targetAuthor: 'Penulis Dosen, Dosen/Akademisi, Penulis Novel & Motivasi',
    includedCopies: 15,
    royaltyPercentage: '100% Royalti Penjualan Mandiri / 85% Marketplace',
    turnaroundTime: '14 - 21 Hari Kerja',
    features: [
      'Permohonan ISBN & Barcode Resmi Perpusnas',
      'Desain Cover Custom Elegan (2 Opsi Konsep)',
      'Layout Isi Professional (Desain Elegan + Ornamen Bab)',
      'Editing Substantif & Grammar Check mendalam',
      'Revisi Layout & Cover sampai Approval Penulis',
      '15 Eksemplar Buku Cetak Softcover Doff/Glossy',
      '1 Eksemplar Bukti Terbit untuk Perpustakaan Nasional',
      'Listing di Shopee, Tokopedia, & Katalog Web Faqih Publishing',
      'Promosi Feed & Story Instagram Faqih Publishing',
      'Banner Promosi Promosikan Buku Anda'
    ]
  },
  {
    id: 'pkg-3',
    name: 'Paket Premium (Eksklusif)',
    tagline: 'Layanan terpadu kelas VIP lengkap dengan pers rilis, audiobook/e-book & promosi intensif.',
    price: 3450000,
    originalPrice: 4200000,
    popular: false,
    targetAuthor: 'Praktisi Bisnis, Eksekutif, Dosen Guru Besar, Penulis Bestseller',
    includedCopies: 30,
    royaltyPercentage: '100% Royalti Penjualan Mandiri / 90% Marketplace',
    turnaroundTime: '21 - 30 Hari Kerja',
    features: [
      'Permohonan ISBN & e-ISBN (Digital) Resmi Perpusnas',
      'Desain Cover Ilustrasi / Custom Premium (3 Opsi Konsep)',
      'Layout & Typografi Khusus Kelas Kolektor',
      'Editing Komprehensif oleh Senior Editor Faqih Publishing',
      'Penerbitan Versi E-Book Google Play Books',
      '30 Eksemplar Buku Cetak Softcover / Hardcover',
      '2 Eksemplar Wajib Simpan Karya Perpusnas & Perpusda',
      'Video Trailer Promosi Buku Durasi 30 Detik',
      'Press Release Publikasi Media Online',
      'Pendampingan Launching & Bedah Buku Online'
    ]
  }
];

export const INITIAL_PROJECTS: BookProject[] = [
  {
    id: 'proj-1',
    projectNumber: 'FQP-2026-001',
    title: 'Metodologi Penelitian Kuantitatif & Kualitatif',
    genre: 'Buku Ajar / Akademik',
    authorName: 'Drs. Budi Santoso',
    authorEmail: 'budi.santoso@example.com',
    authorPhone: '081234567890',
    status: 'Desain Cover',
    selectedPackage: 'Paket Reguler (Best Value)',
    publishingType: 'ISBN',
    estimatedPageCount: 210,
    actualPageCount: 208,
    targetCopies: 15,
    editorAssigned: 'Dian Permana, M.Hum',
    designerAssigned: 'Fajri Art Studio',
    progressPercent: 35,
    manuscriptFileUrl: 'https://docs.google.com/document/d/1Demo_Naskah_Budi_Santoso/edit',
    coverDraftUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    coverApprovalStatus: 'Pending',
    startDate: '2026-07-15',
    updatedAt: '2026-07-22',
    estimatedCompletionDate: '2026-08-10',
    notes: 'Naskah sudah selesai disunting editor. Saat ini tim desainer membuat 2 opsi konsep cover buku.',
    stageDeadlines: {
      'Draft': '2026-07-16',
      'Menunggu Editing': '2026-07-21',
      'Desain Cover': '2026-07-25',
      'Layout': '2026-07-30',
      'Approval Penulis': '2026-08-02',
      'Proses ISBN': '2026-08-16'
    },
    currentStageDeadline: '2026-07-25',
    statusHistory: [
      {
        id: 'hist-101',
        status: 'Draft',
        timestamp: '2026-07-15 09:30',
        updatedBy: 'Sistem Redaksi',
        note: 'Naskah masuk & terverifikasi di portal Faqih Publishing'
      },
      {
        id: 'hist-102',
        status: 'Menunggu Editing',
        timestamp: '2026-07-16 14:00',
        updatedBy: 'Dian Permana (Editor)',
        note: 'Pemeriksaan EBI, ejaan, dan struktur bab selesai tanpa kendala'
      },
      {
        id: 'hist-103',
        status: 'Desain Cover',
        timestamp: '2026-07-21 11:15',
        updatedBy: 'Fajri (Desainer)',
        note: 'Draf cover Opsi A diunggah untuk ditinjau oleh penulis',
        documentUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
        documentName: 'Draft_Cover_Opsi_A.jpg'
      }
    ],
    chatMessages: [
      {
        id: 'chat-101',
        senderRole: 'admin',
        senderName: 'Dian Permana (Editor Faqih Publishing)',
        text: 'Selamat pagi Pak Budi! Naskah "Metodologi Penelitian" sudah selesai disunting. Saat ini kami teruskan ke tim desainer cover.',
        timestamp: '2026-07-21 11:20'
      },
      {
        id: 'chat-102',
        senderRole: 'author',
        senderName: 'Drs. Budi Santoso',
        text: 'Terima kasih banyak Bu Dian. Mohon untuk warna cover diutamakan dominan biru navy ya.',
        timestamp: '2026-07-21 13:45'
      }
    ]
  },
  {
    id: 'proj-2',
    projectNumber: 'FQP-2026-002',
    title: 'Langkah Kecil Memeluk Hari',
    genre: 'Novel / Fiksi Motivasi',
    authorName: 'Siska Amanda',
    authorEmail: 'siska.amanda@example.com',
    authorPhone: '085712345678',
    status: 'Approval Penulis',
    selectedPackage: 'Paket Hemat (Basic)',
    publishingType: 'ISBN',
    estimatedPageCount: 160,
    actualPageCount: 164,
    targetCopies: 5,
    editorAssigned: 'Rizal Editorial',
    designerAssigned: 'Ahmad Studio',
    progressPercent: 60,
    manuscriptFileUrl: 'https://docs.google.com/document/d/1Demo_Novel_Siska/edit',
    coverDraftUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    layoutDraftUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverApprovalStatus: 'Approved',
    layoutApprovalStatus: 'Pending',
    startDate: '2026-07-10',
    updatedAt: '2026-07-23',
    estimatedCompletionDate: '2026-08-05',
    notes: 'Cover sudah disetujui penulis. Menunggu persetujuan (ACC) draf layout isi PDF.',
    stageDeadlines: {
      'Draft': '2026-07-11',
      'Menunggu Editing': '2026-07-15',
      'Desain Cover': '2026-07-18',
      'Layout': '2026-07-22',
      'Approval Penulis': '2026-07-25'
    },
    currentStageDeadline: '2026-07-25',
    statusHistory: [
      {
        id: 'hist-201',
        status: 'Draft',
        timestamp: '2026-07-10 10:00',
        updatedBy: 'Sistem Redaksi',
        note: 'Pengiriman naskah diajukan oleh Siska Amanda'
      },
      {
        id: 'hist-202',
        status: 'Layout',
        timestamp: '2026-07-18 16:30',
        updatedBy: 'Ahmad Studio',
        note: 'Layout halaman dan tata letak bab diselesaikan'
      },
      {
        id: 'hist-203',
        status: 'Approval Penulis',
        timestamp: '2026-07-22 09:00',
        updatedBy: 'Redaksi Admin',
        note: 'File PDF layout dan Cover dikirimkan ke Penulis untuk di-ACC',
        documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        documentName: 'Layout_Dummy_Langkah_Kecil.pdf'
      }
    ],
    chatMessages: [
      {
        id: 'chat-201',
        senderRole: 'admin',
        senderName: 'Redaksi Faqih Publishing',
        text: 'Halo Kak Siska, berkas layout dummy PDF dan Cover sudah kami unggah. Silakan periksa di Portal Penulis dan klik Setujui ACC.',
        timestamp: '2026-07-22 09:05'
      }
    ]
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [];

export const INITIAL_ARTICLES: Article[] = [];

export const PRD_DATA: PRDDocumentData = {
  executiveSummary: "Dokumen Product Requirement Document (PRD) ini merancang Platform Web & Publishing Management System untuk 'Faqih Publishing' — sebuah Penerbit Buku Indie & Jasa Self-Publishing profesional. Platform ini menggabungkan Company Profile modern, Lead Generation (Kirim Naskah & Konsultasi), Katalog Buku Digital terintegrasi e-Commerce, serta Publishing Management System (PMS) untuk melacak 9 tahap operasional proyek buku secara real-time.",
  userPersonas: [
    {
      name: "Drs. Budi Santoso (52 th)",
      role: "Dosen & Dosen Senior",
      goals: ["Menerbitkan buku ajar ber-ISBN untuk KUM", "Proses cepat tanpa birokrasi rumit", "Mendapat sertifikat terbit & bukti simpan Perpusnas"],
      painPoints: ["Penerbit mayor membutuhkan waktu hingga 1 tahun", "Sulit memantau progres cetak naskah"]
    },
    {
      name: "Siska Amanda (26 th)",
      role: "Penulis Novel Pemula & Content Creator",
      goals: ["Menerbitkan novel debut dengan cover estetik", "Memiliki kontrol penuh atas royalti dan hak cipta", "Jual buku langsung di Shopee & Tokopedia"],
      painPoints: ["Tidak paham tata cara layout & EBI", "Takut ditipu penerbit abal-abal yang tidak transparan"]
    },
    {
      name: "Rizal Art Studio",
      role: "Internal Redaksi Faqih Publishing (Editor & Layouter)",
      goals: ["Mengelola ratusan proyek naskah tanpa tercecer", "Mempercepat approval desain cover & layout dari penulis", "Otomatisasi pembaruan resi ISBN & status cetak vendor"],
      painPoints: ["Komunikasi naskah lewat WhatsApp sering kali menumpuk dan membingungkan"]
    }
  ],
  businessGoals: [
    {
      id: 1,
      title: "Lead Generation Conversion",
      description: "Meningkatkan konversi pengunjung website menjadi calon penulis yang mengirimkan naskah atau memesan paket terbit.",
      kpi: "Conversion Rate pengunjung web ke Kirim Naskah sebesar > 5.2%"
    },
    {
      id: 2,
      title: "Company Credibility & Branding",
      description: "Membangun kepercayaan publik melalui statistik terbit transparan, katalog buku lengkap, dan ulasan penulis bintang 5.",
      kpi: "Rating kepuasan pelanggan 4.9/5 dan kepemilikan 240+ ISBN terdaftar"
    },
    {
      id: 3,
      title: "Operational Efficiency (PMS)",
      description: "Memotong waktu koordinasi operasional dari Kirim Naskah hingga Cetak Vendor dengan sistem tracking 9 status.",
      kpi: "Turnaround time penerbitan berkurang hingga 40%"
    },
    {
      id: 4,
      title: "Direct & Channel Book Sales",
      description: "Meningkatkan omzet penjualan buku terbitan melalui katalog internal serta integrasi toko Shopee & Tokopedia.",
      kpi: "Pertumbuhan volume penjualan buku sebesar 35% YoY"
    }
  ],
  functionalRequirements: [
    {
      module: "Lead Gen & Landing Page",
      features: [
        "Hero Section dengan CTA Konsultasi WA & Kirim Naskah",
        "Kalkulator Estimasi Biaya Cetak & Estimasi Royalti Real-time",
        "Form Multi-Step Kirim Naskah dengan Upload File & AI Analyzer",
        "Seksi FAQ Interaktif & Testimoni Penulis"
      ]
    },
    {
      module: "Company Profile & Informasional",
      features: [
        "Halaman Tentang Kami, Visi Misi, Tim Redaksi, & Legalitas Usaha",
        "Penjelasan 11 Alur Operasional Penerbitan secara Visual",
        "Modul Artikel / Blog SEO Friendly dengan Filter Kategori & Tags"
      ]
    },
    {
      module: "Katalog & Detail Buku",
      features: [
        "Katalog Buku dengan Search, Filter Kategori, Sort, & Pagination",
        "Halaman Detail Buku lengkap dengan Gallery Cover, Spesifikasi, & Synopsis",
        "Pratinjau Sampel Bab (Sample Chapter Reader Mode Modal)",
        "Multi-Option Buy Buttons: Shopee, Tokopedia, & Keranjang Direct Website"
      ]
    },
    {
      module: "Publishing Management System (Admin & Penulis Dashboard)",
      features: [
        "Board Progress Proyek Buku 9 Status (Draft -> Menunggu Editing -> Cover -> Layout -> Approval -> ISBN -> Marketplace -> Cetak -> Selesai)",
        "Manajemen Data Customer, Penulis, & Proyek Buku",
        "Modul Pencatatan Resi ISBN Perpusnas & Vendor Cetak",
        "Laporan Keuangan & Histori Royalti Penulis"
      ]
    }
  ],
  nonFunctionalRequirements: [
    {
      category: "Performance & Speed",
      specifications: ["Lighthouse Performance Score >= 92", "First Contentful Paint (FCP) < 1.2 detik", "Optimasi gambar WebP & lazy loading"]
    },
    {
      category: "Security",
      specifications: ["HTTPS SSL Enforced", "Role-Based Access Control (RBAC)", "Sanitasi input form naskah & perlindungan CSRF/XSS"]
    },
    {
      category: "Accessibility & UX",
      specifications: ["WCAG 2.1 AA Compliance (Rasio kontras warna >= 4.5:1)", "Responsive layout mobile-first", "Touch targets minimal 44px di perangkat mobile"]
    }
  ],
  workflowSteps: [
    { step: 1, title: "Customer Chat / Konsultasi", description: "Penulis berkonsultasi mengenai paket terbit via WhatsApp atau Web Form.", responsibleParty: "Customer Success", duration: "1 Hari" },
    { step: 2, title: "Kirim Naskah", description: "Penulis mengunggah draf naskah lengkap melalui form Kirim Naskah.", responsibleParty: "Penulis", duration: "1 Hari" },
    { step: 3, title: "Editing Naskah", description: "Editor melakukan pemeriksaan EBI, grammar, dan struktur paragraf.", responsibleParty: "Senior Editor", duration: "3-5 Hari" },
    { step: 4, title: "Desain Cover", description: "Desainer grafis membuat opsi konsep cover sesuai brief penulis.", responsibleParty: "Graphic Designer", duration: "2-3 Hari" },
    { step: 5, title: "Layout Isi Buku", description: "Tim tata letak menyusun halaman buku dengan ornamen profesional.", responsibleParty: "Layout Artist", duration: "2-3 Hari" },
    { step: 6, title: "Approval Penulis", description: "Penulis memeriksa dummy PDF cover & layout untuk disetujui.", responsibleParty: "Penulis & Admin", duration: "1-2 Hari" },
    { step: 7, title: "Pengajuan ISBN", description: "Tim mengunggah berkas persyarat ISBN ke portal resmi Perpusnas RI.", responsibleParty: "Admin ISBN", duration: "3-7 Hari" },
    { step: 8, title: "Upload Marketplace", description: "Produk didaftarkan ke toko Shopee & Tokopedia resmi Faqih Publishing.", responsibleParty: "Marketplace Specialist", duration: "1 Hari" },
    { step: 9, title: "Cetak Vendor Pihak 3", description: "Berkas cetak dikirim ke vendor offset/POD berkualitas premium.", responsibleParty: "Vendor Percetakan", duration: "3-5 Hari" },
    { step: 10, title: "Pengiriman ke Penulis", description: "Buku dikemas aman dan dikirim via ekspedisi ke alamat penulis.", responsibleParty: "Tim Logistik", duration: "2-3 Hari" },
    { step: 11, title: "Pemasaran & Selesai", description: "Promosi sosial media berjalan dan penulis dapat memantau royalti.", responsibleParty: "Marketing & Author", duration: "Kontinu" }
  ],
  databaseSchema: [
    {
      table: "users",
      description: "Menyimpan akun pengguna sistem (Admin, Editor, Layouter, Penulis).",
      columns: [
        { name: "id", type: "UUID", key: "PK", description: "Primary Key" },
        { name: "email", type: "VARCHAR(255)", key: "UQ", description: "Email akun" },
        { name: "password_hash", type: "VARCHAR(255)", description: "Password terenkripsi" },
        { name: "role", type: "ENUM", description: "ADMIN | EDITOR | DESIGNER | AUTHOR | CUSTOMER" }
      ]
    },
    {
      table: "authors",
      description: "Profil lengkap penulis yang terdaftar di penerbit.",
      columns: [
        { name: "id", type: "UUID", key: "PK", description: "Primary Key" },
        { name: "user_id", type: "UUID", key: "FK", description: "Relasi ke tabel users" },
        { name: "name", type: "VARCHAR(255)", description: "Nama lengkap / nama pena" },
        { name: "phone", type: "VARCHAR(50)", description: "Nomor WhatsApp" },
        { name: "bio", type: "TEXT", description: "Biografi singkat penulis" }
      ]
    },
    {
      table: "book_projects",
      description: "Menyimpan data proyek penerbitan naskah beserta status 9 tahap operasional.",
      columns: [
        { name: "id", type: "UUID", key: "PK", description: "Primary Key" },
        { name: "project_number", type: "VARCHAR(50)", key: "UQ", description: "Nomor unik proyek (FQH-2026-xxx)" },
        { name: "title", type: "VARCHAR(255)", description: "Judul naskah" },
        { name: "status", type: "ENUM", description: "Draft | Menunggu Editing | Cover | Layout | Approval | ISBN | Marketplace | Cetak | Selesai" },
        { name: "author_id", type: "UUID", key: "FK", description: "Relasi ke tabel authors" },
        { name: "package_id", type: "UUID", key: "FK", description: "Paket terbit yang dipilih" }
      ]
    },
    {
      table: "books",
      description: "Katalog buku yang telah sukses diterbitkan dan siap dijual.",
      columns: [
        { name: "id", type: "UUID", key: "PK", description: "Primary Key" },
        { name: "isbn", type: "VARCHAR(20)", key: "UQ", description: "ISBN resmi Perpusnas" },
        { name: "title", type: "VARCHAR(255)", description: "Judul terbit" },
        { name: "price", type: "DECIMAL(12,2)", description: "Harga jual eceran (HET)" },
        { name: "shopee_url", type: "TEXT", description: "Link marketplace Shopee" },
        { name: "tokopedia_url", type: "TEXT", description: "Link marketplace Tokopedia" }
      ]
    }
  ],
  apiDesign: [
    {
      endpoint: "/api/analyze-manuscript",
      method: "POST",
      description: "Mengirimkan sinopsis naskah ke AI Gemini untuk dianalisis skor daya pikat pasar dan rekomendasi paket.",
      payload: "{\n  \"title\": \"string\",\n  \"synopsis\": \"string\",\n  \"genre\": \"string\",\n  \"pageCount\": number\n}"
    },
    {
      endpoint: "/api/projects",
      method: "GET",
      description: "Mendapatkan daftar seluruh proyek naskah penerbitan beserta status 9 tahap operasional.",
      payload: "Header: Authorization: Bearer <token>"
    },
    {
      endpoint: "/api/books",
      method: "GET",
      description: "Mengambil katalog buku terbitan dengan query search, category, sort, dan limit.",
      payload: "Params: ?search=psikologi&category=Pengembangan+Diri&sort=newest"
    }
  ],
  seoStrategy: {
    urlStructure: [
      "https://faqihpublishing.com/ (Landing Page Utama)",
      "https://faqihpublishing.com/katalog-buku (Katalog)",
      "https://faqihpublishing.com/buku/:slug (Detail Buku)",
      "https://faqihpublishing.com/paket-penerbitan (Paket & Biaya)",
      "https://faqihpublishing.com/kirim-naskah (Form Naskah)",
      "https://faqihpublishing.com/artikel/:slug (Blog / SEO Content)"
    ],
    metaDefaults: {
      title: "Faqih Publishing - Penerbit Buku Indie & Jasa Self Publishing Terpercaya",
      description: "Penerbit buku indie terpercaya dengan layanan cetak, pengurusan ISBN resmi Perpusnas, editing pro, dan distribusi marketplace Shopee & Tokopedia."
    },
    schemaOrgTypes: [
      "Schema.org/Organization (Informasi Perusahaan & Kontak)",
      "Schema.org/Book (Informasi Katalog Buku, ISBN, Pengarang, & Harga)",
      "Schema.org/Article (Konten Edukasi Penulis & SEO Blog)",
      "Schema.org/FAQPage (Jawaban Pertanyaan Umum Penulis)"
    ]
  },
  roadmapMVP: [
    {
      phase: "Fase 1: MVP (Minimum Viable Product)",
      timeline: "Bulan 1 - 2",
      scope: [
        "Company Profile Landing Page dengan UI Minimalis Elegan",
        "Form Multi-Step Kirim Naskah dengan Instant Cost Calculator",
        "Katalog Buku & Detail Halaman dengan Pratinjau Sampel Bab & Link Shopee/Tokopedia",
        "Dashboard Tracking Status 9 Tahap Proyek Buku untuk Penulis & Admin"
      ]
    },
    {
      phase: "Fase 2: Feature Enhancement",
      timeline: "Bulan 3 - 4",
      scope: [
        "Integrasi Payment Gateway Direct Website (Midtrans / Xendit)",
        "Integrasi Otomatisasi WhatsApp Notification (Fonnte API) saat Status Naskah Berubah",
        "Portal Royalti Penulis dengan Penarikan Dana Otomatis"
      ]
    },
    {
      phase: "Fase 3: Scale & Ecosystem",
      timeline: "Bulan 5 - 6",
      scope: [
        "Integrasi e-Book Reader App via Google Play Books API",
        "AI Co-Editor Suite untuk bantuan perbaikan EBI otomatis bagi Penulis",
        "Sistem Afiliasi Komunitas Penulis & Reseller Buku"
      ]
    }
  ]
};

export const INITIAL_ROYALTY_RECORDS: RoyaltyRecord[] = [];
