import { Book, Author, BookProject, PublishingPackage, Article, Testimonial, PRDDocumentData, SiteCMSConfig, RoyaltyRecord, BookOrder } from '../types';

export const DEFAULT_SITE_CMS: SiteCMSConfig = {
  brandName: 'Faqih Publishing',
  companyLegalName: 'CV Faqih Karya Publishing',
  tagline: 'Platform Penerbit Buku Indie & Publishing Management System',
  heroHeadline: 'Wujudkan Impian Menerbitkan Buku Ber-ISBN Resmi',
  heroSubheadline: 'Faqih Publishing (CV Faqih Karya Publishing) membantu penulis, akademisi, dan praktisi merilis buku impian secara profesional. Dari editing EBI, desain cover elegan, layout indah, pengurusan ISBN Perpusnas, hingga cetak & distribusi marketplace.',
  heroBullets: [
    '100% Hak Cipta Tetap Milik Penulis',
    'ISBN Resmi Perpusnas RI',
    'Didampingi Editor Senior & Layouter Pro',
    'Distribusi Shopee & Tokopedia'
  ],
  showStats: false,
  statsMode: 'manual',
  statBooksPublished: '250+',
  statAuthorsRegistered: '180+',
  statIsbnIssued: '240+',
  statAuthorRating: '4.9',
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
  footerBadgeText: '240+ ISBN Terbit',
  footerLegalBadgeText: 'CV Faqih Karya Publishing',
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
  officialBankAccounts: [
    {
      id: 'bank-bca',
      bankName: 'Bank BCA',
      accountNumber: '783-091-8899',
      accountHolder: 'CV Faqih Karya Publishing'
    },
    {
      id: 'bank-mandiri',
      bankName: 'Bank Mandiri',
      accountNumber: '137-00-1928-0012',
      accountHolder: 'CV Faqih Karya Publishing'
    },
    {
      id: 'bank-bri',
      bankName: 'Bank BRI',
      accountNumber: '0112-01-002891-50-3',
      accountHolder: 'CV Faqih Karya Publishing'
    },
    {
      id: 'bank-bsi',
      bankName: 'Bank Syariah Indonesia (BSI)',
      accountNumber: '718-2930-112',
      accountHolder: 'CV Faqih Karya Publishing'
    }
  ],
  bankBcaNumber: '783-091-8899',
  bankBcaHolder: 'CV Faqih Karya Publishing',
  bankMandiriNumber: '137-00-1928-0012',
  bankMandiriHolder: 'CV Faqih Karya Publishing',
  bankBriNumber: '0112-01-002891-50-3',
  bankBriHolder: 'CV Faqih Karya Publishing',
  qrisImageUrl: '',
  qrisAccountName: 'CV Faqih Karya Publishing',
  defaultAuthorPrintPrice: 25000,
  printBaseCostPerPageA5: 120,
  printBaseCostPerPageB5: 160,
  printCoverCost: 8000,
  printBindingCost: 6000,
  printMarketplaceFeePercent: 15,
  defaultBookWeightGrams: 350,
  shippingApiKey: '',
  shippingApiType: 'starter',
  aboutTitle: 'CV Faqih Karya Publishing',
  aboutDescription: 'Faqih Publishing (CV Faqih Karya Publishing) adalah penerbit buku indie & mitra self-publishing profesional yang berkomitmen memperluas literasi Indonesia dengan menerbitkan karya-karya berbobot dan ber-ISBN resmi Perpustakaan Nasional RI.',
  aboutVisionTitle: 'Menjadi Ekosistem Penerbitan Indie Terdepan',
  aboutVisionDesc: 'Menjadi wadah penerbitan mandiri paling terpercaya di Asia Tenggara yang memberikan keadilan royalti, kualitas artistik tinggi, dan kemudahan akses ISBN bagi seluruh penulis.',
  aboutMissionList: [
    'Mendampingi proses penulisan dan editing naskah dengan standar EBI baku.',
    'Memfasilitasi pengurusan ISBN resmi Perpusnas secara cepat dan akurat.',
    'Membangun jalur distribusi toko online yang transparan bagi penulis.'
  ],
  aboutLegalCompany: 'CV Faqih Karya Publishing',
  aboutLegalIsbnId: 'ID-623-FAQIH',
  aboutLegalNib: '912030491208',
  aboutTeamMembers: [
    { name: 'Aradhana Putra, M.Psi.', role: 'Chief Executive & Editor-in-Chief', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300' },
    { name: 'Dian Permana, S.S.', role: 'Senior Content & Substantive Editor', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300' },
    { name: 'Siti Nurhaliza, M.Pd.', role: 'Senior Illustrator & Layout Artist', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300' }
  ],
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

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'book-1',
    slug: 'langkah-kecil-memeluk-hari',
    authorId: 'auth-1',
    title: 'Langkah Kecil Memeluk Hari',
    subtitle: 'Seni Mengurai Kecemasan dan Menemukan Kedamaian Pikiran',
    authorName: 'Aradhana Putra, M.Psi.',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    authorBio: 'Psikolog klinis dan penulis buku-buku pengembangan diri terlaris.',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    isbn: '978-623-98765-1-2',
    publishingType: 'ISBN',
    category: 'Pengembangan Diri',
    categories: ['Pengembangan Diri', 'Psikologi', 'Motivasi'],
    pageCount: 184,
    bookSize: '14 x 20 cm',
    paperType: 'Bookpaper Premium 57gr',
    coverType: 'Softcover Doff Spot UV',
    publishYear: 2026,
    price: 85000,
    discountPrice: 72000,
    rating: 4.9,
    reviewCount: 48,
    directBuyAvailable: true,
    stockCount: 120,
    soldCount: 340,
    synopsis: 'Buku ini mengajak pembaca melangkah pelan namun pasti dalam menerima diri, mengelola stres harian, serta membangun kebiasaan mindful di tengah hiruk-pikuk kehidupan modern.',
    tableOfContentsText: "Prakata Redaksi Faqih Publishing\nBab 1: Menghirup Napas di Tengah Hiruk Pikuk\nBab 2: Menerima yang Tak Bisa Diubah\nBab 3: Seni Mencintai Proses Kecil\nBab 4: Kebiasaan Mindful Sehari-hari\nPenutup & Catatan Refleksi",
    sampleChapterText: "Setiap pagi membawa janji baru. Ketika kamu terbangun dengan perasaan cemas akan beban esok hari, ingatlah bahwa kamu hanya perlu menjalani hari ini. Satu langkah kecil lebih berarti daripada seribu niat yang tertunda...",
    samplePdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    shopeeUrl: 'https://shopee.co.id',
    tokopediaUrl: 'https://tokopedia.com',
    googlePlayBooksUrl: 'https://play.google.com/store/books',
    whatsappBuyUrl: 'https://wa.me/6281234567890?text=Halo%20Redaksi%20CV%20Faqih,%20saya%20ingin%20pesan%20buku%20Langkah%20Kecil%20Memeluk%20Hari',
    isBestSeller: true,
    isNewRelease: true
  },
  {
    id: 'book-2',
    slug: 'metodologi-penelitian-kuantitatif-kualitatif',
    authorId: 'auth-2',
    title: 'Metodologi Penelitian Kuantitatif & Kualitatif',
    subtitle: 'Panduan Praktis Disertasi, Tesis, dan Skripsi Berbasis SPSS & NVivo',
    authorName: 'Drs. Budi Santoso, M.Pd.',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    authorBio: 'Dosen senior dan peneliti nasional di bidang metodologi pendidikan.',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=600',
    isbn: '978-623-81234-5-6',
    publishingType: 'ISBN',
    category: 'Pendidikan & Akademik',
    categories: ['Pendidikan & Akademik', 'Metodologi Penelitian', 'Buku Ajar'],
    pageCount: 240,
    bookSize: '15.5 x 23 cm',
    paperType: 'Bookpaper 57gr',
    coverType: 'Softcover Glossy',
    publishYear: 2026,
    price: 98000,
    discountPrice: 88000,
    rating: 4.8,
    reviewCount: 36,
    directBuyAvailable: true,
    stockCount: 85,
    soldCount: 210,
    synopsis: 'Buku ajar komprehensif merangkum teknik perumusan hipotesis, teknik sampling, instrumen uji validitas, analisis statistik SPSS, hingga pengodean data kualitatif NVivo.',
    tableOfContentsText: "Bab 1: Hakikat & Paradigma Penelitian Ilmiah\nBab 2: Penyusunan Kerangka Teori & Hipotesis\nBab 3: Teknik Populasi dan Sampling Presisi\nBab 4: Teknik Analisis Data Statistik & Kuantitatif\nBab 5: Penyusunan Laporan Akhir & Publikasi",
    sampleChapterText: "Penelitian ilmiah merupakan batu pijakan utama dalam pengembangan ilmu pengetahuan. Pemilihan pendekatan yang tepat antara kuantitatif dan kualitatif menentukan keabsahan temuan di lapangan...",
    samplePdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    shopeeUrl: 'https://shopee.co.id',
    tokopediaUrl: 'https://tokopedia.com',
    whatsappBuyUrl: 'https://wa.me/6281234567890?text=Halo%20Redaksi%20CV%20Faqih,%20saya%20ingin%20pesan%20buku%20Metodologi%20Penelitian',
    isBestSeller: true,
    isNewRelease: false
  },
  {
    id: 'book-3',
    slug: 'jejak-sunyi-di-kota-tua',
    authorId: 'auth-3',
    title: 'Jejak Sunyi di Kota Tua',
    subtitle: 'Antologi Puisi dan Catatan Perjalanan Kerinduan',
    authorName: 'Siska Amanda',
    authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    authorBio: 'Penulis sastra muda penerima penghargaan penulisan puisi kreatif.',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    isbn: '978-623-76543-2-1',
    publishingType: 'ISBN',
    category: 'Sastra & Fiksi',
    categories: ['Sastra & Fiksi', 'Puisi', 'Novel'],
    pageCount: 140,
    bookSize: '13 x 19 cm',
    paperType: 'Bookpaper Premium',
    coverType: 'Softcover Doff',
    publishYear: 2025,
    price: 65000,
    discountPrice: 55000,
    rating: 4.9,
    reviewCount: 29,
    directBuyAvailable: true,
    stockCount: 60,
    soldCount: 180,
    synopsis: 'Kumpulan puisi mendalam yang merekam bisikan lorong-lorong kota tua, kenangan yang tertinggal di sudut kedai kopi, dan pengharapan yang tak kunjung padam.',
    tableOfContentsText: "Bagian I: Hujan di Gang Sempit\nBagian II: Kereta Malam Terakhir\nBagian III: Bayang-Bayang Senja di Ujung Pelabuhan",
    sampleChapterText: "Di balik dinding bata yang mulai mengelupas, waktu seolah enggan berjalan. Ada suara rintik hujan yang mengeja namamu pada kaca jendela yang berembun...",
    shopeeUrl: 'https://shopee.co.id',
    whatsappBuyUrl: 'https://wa.me/6281234567890?text=Halo%20Redaksi%20CV%20Faqih,%20saya%20ingin%20pesan%20buku%20Jejak%20Sunyi',
    isBestSeller: false,
    isNewRelease: false
  },
  {
    id: 'book-4',
    slug: 'strategi-pemasaran-umkm-digital-era-ai',
    authorId: 'auth-4',
    title: 'Strategi Pemasaran UMKM Digital Era AI',
    subtitle: 'Panduan Praktis Melejitkan Omzet dengan Automation & Social Commerce',
    authorName: 'Dr. Ir. Hendra Wijaya, M.M.',
    authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    authorBio: 'Konsultan bisnis dan praktisi digital marketing bersertifikasi.',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600',
    isbn: '978-623-54321-9-8',
    publishingType: 'ISBN',
    category: 'Bisnis & Ekonomi',
    categories: ['Bisnis & Ekonomi', 'Digital Marketing', 'UMKM'],
    pageCount: 196,
    bookSize: '14 x 20 cm',
    paperType: 'Bookpaper Premium',
    coverType: 'Softcover Spot UV',
    publishYear: 2026,
    price: 89000,
    discountPrice: 79000,
    rating: 5.0,
    reviewCount: 52,
    directBuyAvailable: true,
    stockCount: 150,
    soldCount: 290,
    synopsis: 'Menyajikan panduan komprehensif bagi pemilik usaha kecil menengah untuk memanfaatkan kecerdasan buatan, marketplace optimization, dan copywriting otomatis.',
    tableOfContentsText: "Bab 1: Peta Landskap UMKM Digital\nBab 2: AI untuk Content Marketing\nBab 3: Optimasi E-Commerce Shopee & Tokopedia\nBab 4: Retensi Pelanggan & Loyalty",
    sampleChapterText: "Teknologi digital tidak lagi menjadi pilihan sekunder, melainkan urat nadi kelangsungan bisnis UMKM di era persaingan global yang makin cepat...",
    shopeeUrl: 'https://shopee.co.id',
    tokopediaUrl: 'https://tokopedia.com',
    whatsappBuyUrl: 'https://wa.me/6281234567890?text=Halo%20Redaksi%20CV%20Faqih,%20saya%20ingin%20pesan%20buku%20Strategi%20Pemasaran',
    isBestSeller: true,
    isNewRelease: true
  }
];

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
    authorPassword: '123456',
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
    publishingFeeAmount: 1750000,
    publishingFeeStatus: 'Verified',
    publishingFeeReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    publishingFeeNote: 'Lunas via Transfer Bank BCA CV Faqih Karya Publishing. Terverifikasi oleh Kasir.',
    authorPrintPricePerCopy: 35000,
    authorPrintOrderCopies: 50,
    authorPrintOrderTotalAmount: 1750000,
    authorPrintOrderStatus: 'Paid',
    authorPrintOrderReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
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
    authorPassword: '123456',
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
    publishingFeeAmount: 850000,
    publishingFeeStatus: 'Verified',
    publishingFeeReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    publishingFeeNote: 'Lunas via Mandiri Transfer Bank. Terverifikasi oleh Kasir.',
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
  },
  {
    id: 'proj-3',
    projectNumber: 'FQP-2026-003',
    title: 'Panduan Praktis Parenting Islami Generasi Z',
    genre: 'Buku Agama / Parenting',
    authorName: 'Dr. Hj. Nurjanah, M.Pd.',
    authorEmail: 'nurjanah@example.com',
    authorPhone: '081398765432',
    authorPassword: '123456',
    status: 'Terbit',
    selectedPackage: 'Paket Platinum / Akademik',
    publishingType: 'ISBN & QRCBN',
    estimatedPageCount: 240,
    actualPageCount: 242,
    targetCopies: 100,
    editorAssigned: 'Tim Redaksi Senior',
    designerAssigned: 'Faqih Creative',
    progressPercent: 100,
    startDate: '2026-06-01',
    updatedAt: '2026-07-05',
    estimatedCompletionDate: '2026-07-05',
    publishingFeeAmount: 3500000,
    publishingFeeStatus: 'Verified',
    publishingFeeReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    publishingFeeNote: 'Lunas via Bank BSI Transfer. Terverifikasi.',
    authorPrintPricePerCopy: 32000,
    authorPrintOrderCopies: 200,
    authorPrintOrderTotalAmount: 6400000,
    authorPrintOrderStatus: 'Paid',
    authorPrintOrderReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    notes: 'Buku telah sukses terbit ISBN Perpusnas dan terdistribusi nasional.'
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'testi-1',
    name: 'Dr. Hj. Nurjanah, M.Pd.',
    authorTitle: 'Dosen UIN Sunan Kalijaga & Penulis Buku Ajar',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=300',
    quote: 'Proses pengurusan ISBN Perpusnas di Faqih Publishing sangat cepat dan transparan. Layouter-nya sangat mengerti standar tata letak akademik. Sangat membantu pengumpulan KUM dosen!',
    rating: 5,
    packageName: 'Paket Reguler'
  },
  {
    id: 'testi-2',
    name: 'Ahmad Fauzi, S.S., M.Hum.',
    authorTitle: 'Penulis Sastra & Sastrawan Muda',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=300',
    quote: 'Sangat puas dengan kualitas cetakan bookpaper dan finishing cover spot UV-nya. Royalti 100% dari penjualan mandiri dicatat rapi dan ditransfer tepat waktu setiap bulan.',
    rating: 5,
    packageName: 'Paket Premium'
  },
  {
    id: 'testi-3',
    name: 'Siska Amanda, M.Psi.',
    authorTitle: 'Psikolog Klinis & Penulis Buku Best Seller',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300',
    quote: 'Tim redaksi Faqih Publishing komunikatif sekali. Draf naskah dibimbing dari awal editing EBI hingga masuk etalase Shopee & Tokopedia. Recommended penerbit indie!',
    rating: 5,
    packageName: 'Paket Reguler'
  },
  {
    id: 'testi-4',
    name: 'Dr. Ir. Budi Santoso, M.M.',
    authorTitle: 'Konsultan Bisnis & Penulis Buku Strategi',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=300',
    quote: 'Layanan terpadu yang sangat efisien bagi praktisi. Aplikasi portal penulisnya memungkinkan saya memantau status naskah dari draf hingga cetak vendor secara real-time.',
    rating: 5,
    packageName: 'Paket Premium'
  }
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-1',
    title: 'Panduan Lengkap Syarat & Tata Cara Pengajuan ISBN Perpusnas RI 2026',
    slug: 'panduan-pengajuan-isbn-perpusnas-2026',
    category: 'ISBN',
    author: 'Dian Permana, S.S.',
    authorRole: 'Senior Editor Faqih Publishing',
    date: '28 Juli 2026',
    readTime: '5 Menit Baca',
    coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800',
    excerpt: 'Memahami regulasi terbaru pengajuan International Standard Book Number (ISBN) dari Perpustakaan Nasional RI agar proses verifikasi naskah Anda berjalan lancar.',
    content: `International Standard Book Number (ISBN) adalah kode pengenal unik 13 digit yang diberikan kepada setiap judul buku yang diterbitkan. Di Indonesia, pengurusan ISBN dikelola secara resmi oleh Perpustakaan Nasional Republik Indonesia (Perpusnas RI).

Berikut adalah syarat dan langkah utama pengajuan ISBN melalui Penerbit Resmi CV Faqih Karya Publishing:

1. Naskah Lengkap Sudah Lolos Editing EBI
Naskah harus sudah melewati proses penyuntingan ejaan, tata bahasa, dan struktur kalimat baku.

2. Kelengkapan Unsur Buku Terbit
Naskah wajib memiliki:
- Halaman Judul Utama
- Halaman Keaslian / Hak Cipta (Verso)
- Kata Pengantar & Daftar Isi
- Isi Utama Buku
- Biodata Penulis di Halaman Belakang

3. Surat Pernyataan Keaslian Karya
Penulis menandatangani surat pernyataan keaslian karya di atas materai Rp10.000.

4. Pengajuan via Portal Perpusnas oleh Penerbit
CV Faqih Karya Publishing selaku penerbit terdaftar akan mengunggah draf layout dan dummy cover ke portal ISBN Perpusnas. Waktu verifikasi biasanya memakan waktu 3-7 hari kerja.

Dengan menerbitkan buku bersama Faqih Publishing, seluruh proses administrasi legalitas ISBN diurus sepenuhnya oleh tim kami hingga barcode terbit resmi!`,
    tags: ['ISBN', 'Perpusnas', 'Penerbitan', 'SelfPublishing']
  },
  {
    id: 'art-2',
    title: '5 Langkah Menyunting Naskah Sendiri (Self-Editing) Sebelum Dikirim ke Penerbit',
    slug: '5-langkah-menyunting-naskah-sendiri',
    category: 'Menulis',
    author: 'Aradhana Putra, M.Psi.',
    authorRole: 'Editor-in-Chief',
    date: '20 Juli 2026',
    readTime: '4 Menit Baca',
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800',
    excerpt: 'Tips praktis bagi penulis untuk mengoles naskah sendiri agar lebih tajam, rapi, dan siap memikat tim redaksi penerbit.',
    content: `Sebelum mengunggah draf naskah ke penerbit, melakukan self-editing adalah langkah krusial untuk meningkatkan kualitas naskah Anda.

Berikut 5 langkah praktis menyunting naskah:

1. Mengendapkan Naskah (Incubation Period)
Istirahatkan naskah Anda selama 3-7 hari setelah selesai menulis. Ini memberi Anda pandangan yang objektif saat membacanya kembali.

2. Membaca Nyaring (Read Aloud)
Membaca teks secara bersuara membantu Anda menemukan kalimat yang janggal, pengulangan kata, atau alur yang kurang mengalir.

3. Kerapian Ejaan & Tanda Baca (EBI)
Perhatikan penggunaan huruf kapital, tanda petik, dan imbuhan (seperti di- sebagai awalan vs kata depan).

4. Menghapus Kata Mubaazir
Pangkas kata-kata yang tidak memberi nilai tambah pada kalimat, seperti "sangat sekali", "kemudian lalu", atau "agak sedikit".

5. Pengecekan Konsistensi Istilah & Nama Karakter
Pastikan ejaan nama tokoh, tempat, atau istilah teknis konsisten dari bab awal hingga bab penutup.`,
    tags: ['TipsMenulis', 'SelfEditing', 'Drafting', 'EBI']
  },
  {
    id: 'art-3',
    title: 'Strategi Memasarkan Buku Self-Publishing Hingga Laris di Shopee & Tokopedia',
    slug: 'strategi-pemasaran-buku-self-publishing',
    category: 'Marketing Buku',
    author: 'Dian Permana, S.S.',
    authorRole: 'Marketing Specialist',
    date: '15 Juli 2026',
    readTime: '6 Menit Baca',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
    excerpt: 'Trik ampuh membangun personal branding penulis, memanfaatkan pre-order, serta optimasi etalase e-commerce untuk melejitkan penjualan buku.',
    content: `Menulis buku adalah separuh perjuangan, sedangkan memasarkannya adalah separuh lainnya. Bagi penulis self-publishing, strategi pemasaran digital yang terencana adalah kunci sukses.

Strategi Pemasaran Utama:

1. Sistem Pre-Order (PO) Berbonus
Buat masa Pre-Order selama 10-14 hari sebelum buku resmi dicetak. Berikan bonus eksklusif bagi pembeli PO, seperti pembatas buku custom, ttd penulis, atau e-voucher.

2. Membangun Personal Branding di Social Media
Bagikan kutipan cuplikan (teaser) isi buku dalam bentuk mikroblog Instagram atau video pendek TikTok/Reels.

3. Optimasi Etalase Marketplace
Pastikan foto produk menggunakan 3D Mockup resolusi tinggi, deskripsi memuat sinopsis menarik, dan judul produk kaya kata kunci (keywords).

4. Kolaborasi & Review Silang (Cross-Promotion)
Kirimkan salinan sampel buku ke bookstagrammer atau tokoh relevan untuk mendapatkan testimoni jujur yang bisa dijadikan promosi sosial.`,
    tags: ['MarketingBuku', 'Shopee', 'ECommerce', 'PreOrder']
  }
];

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

export const INITIAL_ROYALTY_RECORDS: RoyaltyRecord[] = [
  {
    id: 'roy-101',
    projectId: 'proj-1',
    authorName: 'Drs. Budi Santoso',
    authorEmail: 'budi.santoso@example.com',
    bookTitle: 'Metodologi Penelitian Kuantitatif & Kualitatif',
    channel: 'shopee',
    copiesSold: 85,
    unitPrice: 85000,
    totalGrossRevenue: 7225000,
    authorRoyaltyAmount: 1445000,
    publisherNetProfit: 4335000,
    payoutStatus: 'Lunas Ditransfer',
    payoutDate: '2026-07-15',
    bankAccountDetails: 'BCA 8830192831 a.n. Budi Santoso'
  },
  {
    id: 'roy-102',
    projectId: 'proj-1',
    authorName: 'Drs. Budi Santoso',
    authorEmail: 'budi.santoso@example.com',
    bookTitle: 'Metodologi Penelitian Kuantitatif & Kualitatif',
    channel: 'whatsapp',
    copiesSold: 40,
    unitPrice: 85000,
    totalGrossRevenue: 3400000,
    authorRoyaltyAmount: 680000,
    publisherNetProfit: 2040000,
    payoutStatus: 'Menunggu Pencairan',
    bankAccountDetails: 'BCA 8830192831 a.n. Budi Santoso'
  },
  {
    id: 'roy-103',
    projectId: 'proj-2',
    authorName: 'Siska Amanda',
    authorEmail: 'siska.amanda@example.com',
    bookTitle: 'Langkah Kecil Memeluk Hari',
    channel: 'google_play',
    copiesSold: 120,
    unitPrice: 65000,
    totalGrossRevenue: 7800000,
    authorRoyaltyAmount: 1560000,
    publisherNetProfit: 4290000,
    payoutStatus: 'Lunas Ditransfer',
    payoutDate: '2026-07-20',
    bankAccountDetails: 'Mandiri 1370018273641 a.n. Siska Amanda'
  },
  {
    id: 'roy-104',
    projectId: 'proj-2',
    authorName: 'Siska Amanda',
    authorEmail: 'siska.amanda@example.com',
    bookTitle: 'Langkah Kecil Memeluk Hari',
    channel: 'website',
    copiesSold: 65,
    unitPrice: 85000,
    totalGrossRevenue: 5525000,
    authorRoyaltyAmount: 1105000,
    publisherNetProfit: 3315000,
    payoutStatus: 'Menunggu Pencairan',
    bankAccountDetails: 'Mandiri 1370018273641 a.n. Siska Amanda'
  }
];

export const INITIAL_ORDERS: BookOrder[] = [
  {
    id: 'ORD-FAQIH-882190',
    invoiceNumber: 'INV/20260720/FQP/882190',
    customerName: 'Ahmad Fauzi, S.T.',
    customerEmail: 'ahmad.fauzi@email.com',
    customerPhone: '081298765432',
    shippingAddress: 'Jl. Merdeka No. 45, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12110',
    province: 'DKI Jakarta',
    city: 'Jakarta Selatan',
    postalCode: '12110',
    courier: 'JNE REG (2-3 Hari)',
    courierCost: 18000,
    shippingCost: 18000,
    items: [
      {
        book: INITIAL_BOOKS[0],
        quantity: 2
      }
    ],
    subtotal: 170000,
    totalAmount: 188000,
    grandTotal: 188000,
    paymentMethod: 'Transfer Bank BCA (Cek Otomatis)',
    paymentProofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    paymentStatus: 'Paid',
    orderStatus: 'Selesai',
    createdAt: '2026-07-20T10:15:00Z'
  },
  {
    id: 'ORD-FAQIH-901234',
    invoiceNumber: 'INV/20260724/FQP/901234',
    customerName: 'Prof. Dr. Ratna Kusuma',
    customerEmail: 'ratna.kusuma@univ.ac.id',
    customerPhone: '085611223344',
    shippingAddress: 'Komplek Dosen UI No. 12, Beji, Kota Depok, Jawa Barat 16425',
    province: 'Jawa Barat',
    city: 'Depok',
    postalCode: '16425',
    courier: 'J&T Express',
    courierCost: 22000,
    shippingCost: 22000,
    items: [
      {
        book: INITIAL_BOOKS[1] || INITIAL_BOOKS[0],
        quantity: 5
      }
    ],
    subtotal: 425000,
    totalAmount: 447000,
    grandTotal: 447000,
    paymentMethod: 'QRIS / E-Wallet',
    paymentProofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    paymentStatus: 'Paid',
    orderStatus: 'Shipped',
    createdAt: '2026-07-24T14:30:00Z'
  },
  {
    id: 'ORD-FAQIH-921882',
    invoiceNumber: 'INV/20260728/FQP/921882',
    customerName: 'Dra. Endang Rahayu',
    customerEmail: 'endang.r@school.sch.id',
    customerPhone: '081377889900',
    shippingAddress: 'Jl. Pemuda No. 88, Semarang Tengah, Kota Semarang, Jawa Tengah 50132',
    province: 'Jawa Tengah',
    city: 'Semarang',
    postalCode: '50132',
    courier: 'SiCepat REG',
    courierCost: 25000,
    shippingCost: 25000,
    items: [
      {
        book: INITIAL_BOOKS[0],
        quantity: 10
      }
    ],
    subtotal: 850000,
    totalAmount: 875000,
    grandTotal: 875000,
    paymentMethod: 'Transfer Bank Mandiri',
    paymentProofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    paymentStatus: 'Paid',
    orderStatus: 'Completed',
    createdAt: '2026-07-28T09:00:00Z'
  }
];
