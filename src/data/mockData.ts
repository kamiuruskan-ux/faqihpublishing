import { Book, Author, BookProject, PublishingPackage, Article, Testimonial, PRDDocumentData, SiteCMSConfig } from '../types';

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
  adminPassword: 'admin',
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
  ]
};

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'b1',
    title: 'Langkah Kecil Memeluk Hari',
    subtitle: 'Catatan Reflektif Menemukan Kedamaian di Tengah Riuk Perjalanan',
    slug: 'langkah-kecil-memeluk-hari',
    authorId: 'a1',
    authorName: 'Aradhana Putra, M.Psi.',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    galleryImages: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600'
    ],
    synopsis: 'Langkah Kecil Memeluk Hari adalah sebuah kumpulan esai psikologi populer dan renungan harian yang mengajak pembaca untuk berhenti sejenak dari dinamika hidup yang serba cepat. Penulis meramu pengalaman klinis selama 10 tahun menjadi panduan praktis namun hangat bagi siapapun yang sedang mengalami burnout, quarter-life crisis, atau sekadar merindukan ketenangan batin.',
    tableOfContents: [
      'Prakata: Menyapa Diri Tanpa Penghakiman',
      'Bab 1: Suara-Suara di Kepala Saat Malam Tiba',
      'Bab 2: Seni Melepaskan Ekspektasi yang Mencekik',
      'Bab 3: Berdamai dengan Ketidakpastian Masa Depan',
      'Bab 4: Membangun Ruang Aman di Dalam Diri',
      'Bab 5: Langkah Kecil yang Berarti Besar',
      'Penutup: Mengucapkan Terima Kasih pada Diri Sendiri'
    ],
    sampleChapterText: 'Di tengah hiruk pikuk kota, kita sering kali lupa bahwa bernapas adalah kemenangan kecil. Ketika dunia menuntutmu untuk selalu berlari, tidak ada yang salah dengan melangkah pelan. Keputusan untuk bertahan hari ini sudah cukup untuk membuktikan betapa tangguhnya jiwamu...',
    isbn: '978-623-98765-0-1',
    categories: ['Pengembangan Diri', 'Psikologi', 'Esai'],
    pageCount: 198,
    bookSize: '14 x 20 cm',
    paperType: 'Bookpaper 57gr Premium (Sangat Ringan)',
    coverType: 'Softcover Doff dengan Emboss & Spot UV',
    publishYear: 2025,
    price: 79000,
    discountPrice: 69000,
    rating: 4.9,
    reviewCount: 42,
    isBestSeller: true,
    isNewRelease: true,
    publishingType: 'ISBN',
    shopeeUrl: 'https://shopee.co.id',
    tokopediaUrl: 'https://tokopedia.com',
    whatsappBuyUrl: 'https://wa.me/6281234567890?text=Halo%20Redaksi%20CV%20Faqih,%20saya%20ingin%20pesan%20buku%20Langkah%20Kecil%20Memeluk%20Hari',
    googlePlayBooksUrl: 'https://play.google.com/store/books',
    officialWebsiteBuyUrl: 'https://faqihpublishing.com/katalog',
    salesChannels: ['whatsapp', 'shopee', 'google_play', 'website'],
    directBuyAvailable: true,
    stockCount: 85,
    soldCount: 430
  },
  {
    id: 'b2',
    title: 'Arsitektur Komputer Modern & Sistem Terdistribusi',
    subtitle: 'Panduan Komprehensif Rekayasa Perangkat Lunak Skala Besar',
    slug: 'arsitektur-komputer-modern',
    authorId: 'a2',
    authorName: 'Dr. Eng. Hendra Gunawan',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=600',
    synopsis: 'Buku teks akademis ini disusun khusus untuk mahasiswa teknik informatika, sistem informasi, dan praktisi software engineer. Mengupas tuntas fondasi prosesor modern, sistem memori hirarki, cloud computing, mikroservis, hingga mekanisme konsensus terdistribusi.',
    tableOfContents: [
      'Bab 1: Pengantar Mikroprosesor Multicore',
      'Bab 2: Memori Hirarki & Cache Coherence',
      'Bab 3: Konsep Dasar Distributed Systems',
      'Bab 4: Konsensus Algorithm (Raft & Paxos)',
      'Bab 5: Scalability & Load Balancing'
    ],
    sampleChapterText: 'Sistem terdistribusi modern dirancang untuk toleran terhadap kegagalan node. Dalam bab ini kita akan membedah bagaimana protokol Raft mempertahankan state machine yang konsisten di seluruh cluster peladen...',
    isbn: '978-623-98765-1-8',
    categories: ['Akademik', 'Teknologi', 'Komputer'],
    pageCount: 340,
    bookSize: '15.5 x 23 cm',
    paperType: 'HVS 70gr Bersih',
    coverType: 'Softcover Glossy Premium',
    publishYear: 2024,
    price: 125000,
    rating: 4.8,
    reviewCount: 28,
    isBestSeller: false,
    isNewRelease: false,
    shopeeUrl: 'https://shopee.co.id',
    tokopediaUrl: 'https://tokopedia.com',
    directBuyAvailable: true,
    stockCount: 45,
    soldCount: 210
  },
  {
    id: 'b3',
    title: 'Hujan Dini Hari di Kota Batavia',
    subtitle: 'Kumpulan Puisi & Cerita Pendek Romansa Sejarah',
    slug: 'hujan-dini-hari-batavia',
    authorId: 'a3',
    authorName: 'Siti Nurhaliza Amsyar',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=600',
    synopsis: 'Sebuah orkestra kata-kata indah yang menggambarkan kisah cinta, kerinduan, dan nostalgia Jakarta tempo doeloe. Penulis mengajak pembaca menyusuri lorong-lorong tua Batavia yang dibasahi gerimis hangat.',
    tableOfContents: [
      'Bagian I: Bayang-Bayang di Pelabuhan Sunda Kelapa',
      'Bagian II: Surat Rindu dari Trem Kota',
      'Bagian III: Melodi Keroncong di Senja Hari'
    ],
    sampleChapterText: 'Di bawah naungan trem tua yang berderit, matanya menatap rintik hujan yang jatuh di atas batu jalanan Batavia. Rindu ini tak pernah padam, meski zaman terus berganti...',
    isbn: '987-623-98765-2-5',
    categories: ['Fiksi', 'Sastra', 'Puisi'],
    pageCount: 142,
    bookSize: '13 x 19 cm',
    paperType: 'Bookpaper 57gr Premium',
    coverType: 'Softcover Doff',
    publishYear: 2025,
    price: 65000,
    discountPrice: 55000,
    rating: 5.0,
    reviewCount: 35,
    isBestSeller: true,
    isNewRelease: true,
    shopeeUrl: 'https://shopee.co.id',
    tokopediaUrl: 'https://tokopedia.com',
    directBuyAvailable: true,
    stockCount: 110,
    soldCount: 380
  },
  {
    id: 'b4',
    title: 'Strategi Scale-Up Bisnis UMKM Indonesia',
    subtitle: 'Dari Toko Kelontong Menjadi Brand Nasional Beromzet Miliaran',
    slug: 'strategi-scale-up-bisnis-umkm',
    authorId: 'a4',
    authorName: 'Bambang Sudiro, S.E., M.M.',
    authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600',
    synopsis: 'Buku panduan taktis bagi pemilik bisnis mikro, kecil, dan menengah untuk merestrukturisasi manajemen keuangan, membangun funnel pemasaran digital, dan merekrut tim yang tangguh.',
    tableOfContents: [
      'Bab 1: Mindset Wirausaha Bertumbuh',
      'Bab 2: Pembenahan Arus Kas (Cash Flow Management)',
      'Bab 3: Marketing Digital Berbiaya Efisien',
      'Bab 4: Standard Operasional Prosedur (SOP)',
      'Bab 5: Kemitraan & Akses Permodalan'
    ],
    sampleChapterText: 'Kesalahan terbesar pemilik UMKM adalah mencampurkan uang pribadi dengan uang usaha. Langkah pertama scale-up adalah transparansi pembukuan keuangan sejak hari pertama...',
    isbn: '978-623-98765-3-2',
    categories: ['Bisnis', 'Manajemen', 'Wirausaha'],
    pageCount: 220,
    bookSize: '14 x 20 cm',
    paperType: 'Bookpaper 57gr',
    coverType: 'Softcover Spot UV',
    publishYear: 2024,
    price: 89000,
    rating: 4.7,
    reviewCount: 19,
    isBestSeller: false,
    isNewRelease: false,
    shopeeUrl: 'https://shopee.co.id',
    tokopediaUrl: 'https://tokopedia.com',
    directBuyAvailable: true,
    stockCount: 60,
    soldCount: 290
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
    id: 'prj-101',
    projectNumber: 'FQH-2026-001',
    title: 'Merawat Harapan di Ujung Senja',
    genre: 'Pengembangan Diri / Motivasi',
    authorName: 'Rina Kartika, S.Pd.',
    authorEmail: 'rina.kartika@email.com',
    authorPhone: '081234567890',
    status: 'Desain Cover',
    selectedPackage: 'Paket Reguler',
    estimatedPageCount: 175,
    actualPageCount: 182,
    targetCopies: 15,
    editorAssigned: 'Dian Permana (Senior Editor)',
    designerAssigned: 'Fajri Art (Senior Illustrator)',
    progressPercent: 45,
    startDate: '2026-07-01',
    updatedAt: '2026-07-20',
    estimatedCompletionDate: '2026-08-10',
    notes: 'Naskah sudah selesai diedit EBI dan alur cerita. Penulis sedang memilih opsi cover ke-2.'
  },
  {
    id: 'prj-102',
    projectNumber: 'FQH-2026-002',
    title: 'Kecerdasan Buatan dalam Diagnosa Medis',
    genre: 'Akademik / Kedokteran',
    authorName: 'Dr. dr. Asep Saifuddin, Sp.OT',
    authorEmail: 'asep.med@email.com',
    authorPhone: '081987654321',
    status: 'Proses ISBN',
    selectedPackage: 'Paket Premium',
    estimatedPageCount: 260,
    actualPageCount: 268,
    isbnNumber: '978-623-99123-8-9',
    targetCopies: 30,
    editorAssigned: 'Prof. Syafruddin',
    designerAssigned: 'Rizal Graphic',
    progressPercent: 70,
    startDate: '2026-06-15',
    updatedAt: '2026-07-22',
    estimatedCompletionDate: '2026-08-01',
    notes: 'Layout dan cover approved. Resi permohonan ISBN telah diunggah ke portal Perpusnas.'
  },
  {
    id: 'prj-103',
    projectNumber: 'FQH-2026-003',
    title: 'Melangkah Tanpa Ragu',
    genre: 'Novel Remaja',
    authorName: 'Bagas Aditya',
    authorEmail: 'bagas.aditya@email.com',
    authorPhone: '085711223344',
    status: 'Menunggu Editing',
    selectedPackage: 'Paket Hemat',
    estimatedPageCount: 130,
    targetCopies: 5,
    progressPercent: 20,
    startDate: '2026-07-18',
    updatedAt: '2026-07-19',
    estimatedCompletionDate: '2026-08-20',
    notes: 'Naskah dalam antrean pembagian editor.'
  },
  {
    id: 'prj-104',
    projectNumber: 'FQH-2026-004',
    title: 'Langkah Kecil Memeluk Hari',
    genre: 'Psikologi Populer',
    authorName: 'Aradhana Putra, M.Psi.',
    authorEmail: 'aradhana@email.com',
    authorPhone: '081122334455',
    status: 'Selesai',
    selectedPackage: 'Paket Premium',
    estimatedPageCount: 190,
    actualPageCount: 198,
    isbnNumber: '978-623-98765-0-1',
    targetCopies: 100,
    progressPercent: 100,
    startDate: '2026-04-10',
    updatedAt: '2026-05-15',
    estimatedCompletionDate: '2026-05-15',
    shopeeLink: 'https://shopee.co.id',
    tokopediaLink: 'https://tokopedia.com',
    vendorName: 'CetakNusa Offset Printing',
    notes: 'Buku sukses terbit, dipasarkan di marketplace dan dikirim 100 kopi ke alamat penulis.'
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Aradhana Putra, M.Psi.',
    authorTitle: 'Penulis Buku Bestseller "Langkah Kecil Memeluk Hari"',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300',
    quote: 'Proses penerbitan di Faqih Publishing sangat transparan dan ramah untuk penulis pemula. Tim editor memberikan masukan yang membuat naskah saya jadi jauh lebih enak dibaca tanpa menghilangkan roh karakternya. Hasil cetakannya luar biasa rapi!',
    rating: 5,
    packageName: 'Paket Reguler'
  },
  {
    id: 't2',
    name: 'Dr. Eng. Hendra Gunawan',
    authorTitle: 'Dosen Teknik Informatika & Penulis Buku Teks',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=300',
    quote: 'Pengurusan ISBN sangat cepat dan akurat. Tim Faqih Publishing sangat mengerti kebutuhan akademisi yang membutuhkan kepastian legalitas buku untuk KUM Dosen. Recommended penerbit indie terbaik di Indonesia!',
    rating: 5,
    packageName: 'Paket Premium'
  },
  {
    id: 't3',
    name: 'Siti Nurhaliza Amsyar',
    authorTitle: 'Penulis Antologi Puisi & Cerpen',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=300',
    quote: 'Design cover yang dibuatkan tim kreatif Faqih Publishing melebihi ekspektasi saya. Setiap detail suasana puisi tercermin indah di cover. Royalti dilaporkan jujur tepat waktu setiap bulan.',
    rating: 5,
    packageName: 'Paket Hemat'
  }
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-1',
    title: 'Panduan Lengkap Syarat & Cara Mengurus ISBN Resmi Perpusnas 2026',
    slug: 'panduan-mengurus-isbn-perpusnas',
    category: 'ISBN',
    author: 'Tim Redaksi Faqih',
    authorRole: 'Managing Editor',
    date: '15 Juli 2026',
    readTime: '6 menit baca',
    coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800',
    excerpt: 'ISBN (International Standard Book Number) adalah identitas unik buku Anda. Simak regulasi terbaru Perpustakaan Nasional RI dan cara mempermudah proses penerbitannya.',
    content: `
ISBN merupakan kode pengenal unik sepanjang 13 digit yang diberikan kepada penerbitan buku. Di Indonesia, wewenang pemberian ISBN dipegang secara tunggal oleh Perpustakaan Nasional Republik Indonesia (Perpusnas RI).

Mengapa ISBN Penting bagi Penulis?
1. Memudahkan Pencarian Buku di Katalog Perpustakaan & Toko Buku Nasional.
2. Memberikan Kepastian Legalitas Hak Cipta dan Keabsahan Karya.
3. Menjadi Syarat Mutlak Angka Kredit (KUM) bagi Dosen, Guru, dan Peneliti.
4. Membuka Akses Listing ke Toko Online Modern seperti Shopee, Tokopedia, dan Google Books.

Syarat Mengajukan ISBN:
- Halaman Judul dan Hak Cipta (Kategori Verso).
- Kata Pengantar dan Daftar Isi Lengkap.
- Sampel Isi Bab Pertama.
- Desain Cover Depan & Belakang LENGKAP dengan barcode placeholder.
- Surat Pernyataan Keaslian Naskah ber-Meterai.

Di Faqih Publishing, Anda tidak perlu pusing mengurus administrasi Perpusnas yang rumit. Semua paket penerbitan kami sudah mencakup pengurusan ISBN resmi secara cuma-cuma.
    `,
    tags: ['ISBN', 'Perpusnas', 'Legalitas', 'Self Publishing']
  },
  {
    id: 'art-2',
    title: '7 Rahasia Menulis Draf Pertama Novel Tanpa Mengalami Writer\'s Block',
    slug: '7-rahasia-menulis-draf-pertama-novel',
    category: 'Tips Penulis',
    author: 'Dian Permana',
    authorRole: 'Senior Content Editor',
    date: '10 Juli 2026',
    readTime: '5 menit baca',
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800',
    excerpt: 'Musuh terbesar penulis bukanlah ide yang buruk, melainkan keinginan untuk menjadi sempurna di draf pertama. Berikut strategi praktis menyelesaikan novel Anda.',
    content: `
Banyak penulis berbakat yang gagal menerbitkan bukunya karena terjebak di bab 3. Fenomena ini biasanya disebabkan oleh "inner critic" atau dorongan mengedit kalimat saat baru ditulis.

Terapkan 7 Langkah Ini:
1. Buat Outline / Kerangka Cerita Bab per Bab.
2. Tentukan Kuota Kata Harian (misal 500 kata/hari).
3. Matikan Notifikasi Ponsel dan Gunakan Mode Focus.
4. Izinkan Draf Pertama Menjadi Buruk (Fokus pada Alur, Bukan Grammar).
5. Buat Bio Karakter yang Kuat Sebelum Mulai Menulis.
6. Catat Ide-Ide Baru di File Terpisah, Jangan Ubah Plot Tengah Jalan.
7. Berikan Hadiah Kecil Setiap Kali Menyelesaikan Satu Bab.
    `,
    tags: ['Menulis Novel', 'Writers Block', 'Tips Penulis', 'Kreativitas']
  },
  {
    id: 'art-3',
    title: 'Perbedaan Utama Penerbit Mayor vs Penerbit Indie (Self-Publishing)',
    slug: 'perbedaan-penerbit-mayor-vs-indie',
    category: 'Penerbitan',
    author: 'Aradhana Putra',
    authorRole: 'Penulis & Pengamat Perbukuan',
    date: '02 Juli 2026',
    readTime: '7 menit baca',
    coverImage: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&q=80&w=800',
    excerpt: 'Memilih jalur penerbitan yang tepat adalah keputusan strategis. Pahami kelebihan, royalti, dan kecepatan terbit antara penerbit mayor dan indie.',
    content: `
Memilih antara Penerbit Mayor (seperti Gramedia) dan Penerbit Indie adalah salah satu persimpangan terpenting dalam karier seorang penulis.

Perbandingan Singkat:
- Kecepatan Terbit: Mayor butuh 6-12 bulan penyeleksian. Indie hanya butuh 2-3 minggu.
- Kepemilikan Hak Cipta: Mayor sering kali mengikat hak cipta 3-5 tahun. Indie 100% hak cipta tetap di tangan penulis.
- Persentase Royalti: Mayor rata-rata memberikan 8% - 12% dari harga jual. Penerbit Indie seperti Faqih Publishing memberikan hingga 80%-100% keuntungan bagi penulis!
- Kontrol Kreatif: Di penerbit indie, penulis memegang keputusan akhir atas judul, desain cover, dan harga jual.
    `,
    tags: ['Self Publishing', 'Penerbit Mayor', 'Indie Publisher', 'Royalti']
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

export const INITIAL_ROYALTY_RECORDS: import('../types').RoyaltyRecord[] = [
  {
    id: 'roy-101',
    projectId: 'p1',
    authorName: 'Rina Kartika, S.Pd.',
    authorEmail: 'rina.kartika@email.com',
    bookTitle: 'Merawat Harapan di Ujung Senja',
    channel: 'shopee',
    copiesSold: 120,
    unitPrice: 75000,
    totalGrossRevenue: 9000000,
    authorRoyaltyAmount: 1800000,
    publisherNetProfit: 1350000,
    payoutStatus: 'Lunas Ditransfer',
    payoutDate: '2026-07-01',
    bankAccountDetails: 'BCA - 8830192831 a.n. Rina Kartika'
  },
  {
    id: 'roy-102',
    projectId: 'p1',
    authorName: 'Rina Kartika, S.Pd.',
    authorEmail: 'rina.kartika@email.com',
    bookTitle: 'Merawat Harapan di Ujung Senja',
    channel: 'whatsapp',
    copiesSold: 65,
    unitPrice: 75000,
    totalGrossRevenue: 4875000,
    authorRoyaltyAmount: 975000,
    publisherNetProfit: 975000,
    payoutStatus: 'Lunas Ditransfer',
    payoutDate: '2026-07-10',
    bankAccountDetails: 'BCA - 8830192831 a.n. Rina Kartika'
  },
  {
    id: 'roy-103',
    projectId: 'p1',
    authorName: 'Rina Kartika, S.Pd.',
    authorEmail: 'rina.kartika@email.com',
    bookTitle: 'Merawat Harapan di Ujung Senja',
    channel: 'google_play',
    copiesSold: 45,
    unitPrice: 50000,
    totalGrossRevenue: 2250000,
    authorRoyaltyAmount: 1575000,
    publisherNetProfit: 675000,
    payoutStatus: 'Menunggu Pencairan',
    payoutDate: '-',
    bankAccountDetails: 'BCA - 8830192831 a.n. Rina Kartika'
  },
  {
    id: 'roy-104',
    projectId: 'p2',
    authorName: 'Dr. dr. Asep Saifuddin, Sp.OT',
    authorEmail: 'asep.med@email.com',
    bookTitle: 'Kecerdasan Buatan Diagnosa Medis',
    channel: 'website',
    copiesSold: 88,
    unitPrice: 125000,
    totalGrossRevenue: 11000000,
    authorRoyaltyAmount: 2200000,
    publisherNetProfit: 2200000,
    payoutStatus: 'Proses Bank',
    payoutDate: '2026-07-22',
    bankAccountDetails: 'Mandiri - 1370019827361 a.n. Asep Saifuddin'
  }
];
