import { Book, Author, BookProject, PublishingPackage, Article, Testimonial, PRDDocumentData, SiteCMSConfig, RoyaltyRecord, BookOrder } from '../types';

export const DEFAULT_SITE_CMS: SiteCMSConfig = {
  brandName: 'Faqih Publishing',
  companyLegalName: 'CV Faqih Karya Publishing',
  tagline: 'Platform Penerbit Buku Indie & Publishing Management System',
  logoUrl: '/logo.png',
  faviconUrl: '/logo.png',
  heroHeadline: 'Wujudkan Impian Menerbitkan Buku Ber-ISBN Resmi',
  heroSubheadline: 'Faqih Publishing (CV Faqih Karya Publishing) membantu penulis, akademisi, dan praktisi merilis buku impian secara profesional. Dari editing EBI, desain cover elegan, layout indah, pengurusan ISBN dan barcode resmi, hingga cetak & distribusi marketplace.',
  heroBullets: [
    '100% Hak Cipta Tetap Milik Penulis',
    'ISBN Resmi & Barcode Terdaftar',
    'Didampingi Editor Senior & Layouter Pro',
    'Distribusi Shopee & Tokopedia'
  ],
  showStats: false,
  showIsbnVsQrcbn: true,
  showPackagesSection: true,
  statsMode: 'manual',
  statBooksPublished: '250+',
  statAuthorsRegistered: '180+',
  statIsbnIssued: '240+',
  statAuthorRating: '4.9',
  ctaHeadline: 'Siap Menerbitkan Buku Impian Anda Bersama CV Faqih?',
  ctaSubheadline: 'Konsultasikan naskah Anda secara GRATIS dengan tim redaksi kami. Dapatkan penawaran paket terbit sesuai kebutuhan & budget.',
  phone: '085155317760',
  whatsappNumber: '6285155317760',
  email: 'faqihpublishing@gmail.com',
  address: 'Jl. Kebun Sari, Kompleks Kampung Peradaban, Ruko No.3, Petobo, Palu Selatan, Palu, Sulawesi Tengah',
  footerDescription: 'Penerbit Buku Indie & Jasa Self Publishing Profesional terdepan di Indonesia. Kami mendampingi penulis menerbitkan karya berkualitas ber-ISBN resmi dengan distribusi Shopee, Tokopedia, Google Play Books, dan Website Resmi.',
  footerAddress: 'Jl. Kebun Sari, Kompleks Kampung Peradaban, Ruko No.3, Petobo, Palu Selatan, Palu, Sulawesi Tengah',
  footerPhone: '+62 851-5531-7760 (WA Redaksi)',
  footerEmail: 'faqihpublishing@gmail.com',
  footerCopyright: '© 2026 CV Faqih Karya Publishing (Faqih Publishing). Hak Cipta Dilindungi Undang-Undang.',
  footerBadgeText: '240+ ISBN Terbit',
  footerLegalBadgeText: 'CV Faqih Karya Publishing',
  templateStatementUrl: 'https://docs.google.com/document/d/1Template_Surat_Pernyataan_Keaslian_Karya_CV_Faqih/edit?usp=sharing',
  templateManuscriptUrl: 'https://docs.google.com/document/d/1Template_Naskah_Buku_CV_Faqih_Publishing/edit?usp=sharing',
  testimonials: [
    {
      id: 'testi-1',
      name: 'Dr. Hj. Nurjanah, M.Pd.',
      authorTitle: 'Dosen UIN Sunan Kalijaga & Penulis Buku Ajar',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
      bookCover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=300',
      quote: 'Proses pengurusan ISBN resmi di Faqih Publishing sangat cepat dan transparan. Layouter-nya sangat mengerti standar tata letak akademik. Sangat membantu pengumpulan KUM dosen!',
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
  ],

  workflowTitle: '11 Tahap Mudah Menerbitkan Buku',
  workflowDescription: 'Proses penerbitan kami dirancang sangat sistematis dan transparan. Anda dapat memantau posisi proyek buku Anda kapan pun melalui Portal Penulis Faqih Publishing.',
  workflowSteps: [
    { number: '01', title: 'Konsultasi Naskah & Pilihan Paket', role: 'Penulis & Tim Redaksi CV Faqih Karya Publishing', desc: 'Penulis berkonsultasi langsung mengenai ide naskah, genre, estimasi tebal halaman, dan pemilihan paket terbit (Hemat, Reguler, atau Premium) via WhatsApp atau Portal Resmi.' },
    { number: '02', title: 'Pengiriman Naskah & Berkas Pendukung', role: 'Penulis', desc: 'Penulis mengunggah draf naskah lengkap (.docx / .pdf), sinopsis, biodata penulis, serta Surat Pernyataan Keaslian Karya bermaterai via Formulir Pengiriman Naskah.' },
    { number: '03', title: 'Penyuntingan & Editing Redaksi', role: 'Tim Editor Senior CV Faqih Karya Publishing', desc: 'Pemeriksaan ejaan (EBI), koreksi tata bahasa, penyelarasan diksi, serta penyempurnaan keterbacaan naskah tanpa menggeser gagasan asli penulis.' },
    { number: '04', title: 'Perancangan Desain Sampul / Cover Kreatif', role: 'Tim Desainer Grafis Profesional', desc: 'Pembuatan konsep visual cover depan, punggung buku, dan cover belakang yang estetis, menarik perhatian pasar, dan relevan dengan target pembaca.' },
    { number: '05', title: 'Tata Letak & Layouting Isi Presisi', role: 'Tim Layout Artist CV Faqih Karya Publishing', desc: 'Pengaturan jenis huruf (typography), margin proporsional, running header/footer, ornamen bab, dan penomoran halaman standar penerbitan nasional.' },
    { number: '06', title: 'Peninjauan & Persetujuan Penulis (Approval)', role: 'Penulis & Redaksi', desc: 'Penulis memeriksa draf dummy digital (file PDF layout & cover) untuk memberikan koreksi akhir dan persetujuan (acc cetak) sebelum masuk tahap pengajuan legalitas.' },
    { number: '07', title: 'Pengurusan Legalitas ISBN / QRCBN', role: 'Tim Admin Legalitas CV Faqih Karya Publishing', desc: 'Pengajuan nomor ISBN resmi & barcode terdaftar atas nama penerbit resmi CV Faqih Karya Publishing (atau opsi QRCBN terbit instan).' },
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
  shippingOriginCity: 'Kota Yogyakarta (Kotagede / Warehouse Redaksi)',
  shippingOriginCityId: '501',
  aboutTitle: 'CV Faqih Karya Publishing',
  aboutDescription: 'Faqih Publishing (CV Faqih Karya Publishing) adalah penerbit buku indie & mitra self-publishing profesional yang berkomitmen memperluas literasi Indonesia dengan menerbitkan karya-karya berbobot dan ber-ISBN resmi terdaftar.',
  aboutVisionTitle: 'Menjadi Ekosistem Penerbitan Indie Terdepan',
  aboutVisionDesc: 'Menjadi wadah penerbitan mandiri paling terpercaya di Asia Tenggara yang memberikan keadilan royalti, kualitas artistik tinggi, dan kemudahan akses ISBN bagi seluruh penulis.',
  aboutMissionList: [
    'Mendampingi proses penulisan dan editing naskah dengan standar EBI baku.',
    'Memfasilitasi pengurusan ISBN dan barcode resmi secara cepat dan akurat.',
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
      title: 'Legalitas ISBN Resmi & Barcode',
      description: 'Pengurusan nomor ISBN resmi atas nama CV Faqih Karya Publishing yang terdaftar secara resmi.',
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
    id: "book-1788203049802",
    slug: "sujud-yang-menuntun",
    authorId: "auth-1788203049802",
    title: "Sujud yang Menuntun",
    subtitle: "",
    authorName: "Tasyah Lestari Amelia, S.Pd., M.Pd.",
    authorAvatar: "/authors/sujud-yang-menuntun-author.jpg",
    authorPhotoUrl: "/authors/sujud-yang-menuntun-author.jpg",
    authorBio: "Nama: Tasyah Lestari Amelia, S.Pd., M.Pd, lahir di (Palu, 5 November 2001). Seorang pejuang pendidikan yang percaya bahwa keterbatasan hanyalah pemicu untuk melompat lebih tinggi. Menyelesaikan studi S1 dan S2 di tengah perjuangan hidup yang tidak mudah. Penulis aktif dalam berbagai kegiatan organisasi dan seni, serta memiliki ketertarikan mendalam pada pengembangan diri dan spiritualitas. Sujud yang Menuntun adalah karya pertamanya yang ditulis sebagai bentuk dedikasi bagi sang ibu dan inspirasi bagi generasi muda. Penulis dapat dihubungi melalui [Alamat media sosial FB : Tasyah Lestari Amelia].\n",
    coverImage: "/covers/sujud-yang-menuntun.jpg",
    isbn: "Sementara Proses",
    publishingType: "ISBN",
    bookSize: "14,8 x 21 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Ada doa-doa yang dipanjatkan dengan air mata. Ada langkah-langkah yang harus ditempuh dengan tertatih. Ada mimpi yang berkali-kali diuji, tetapi tetap memilih untuk diperjuangkan. Di situlah saya belajar bahwa hidup bukan tentang siapa yang paling cepat sampai, melainkan siapa yang tetap bertahan dalam tuntunan-Nya.\n\nSujud yang Menuntun adalah catatan perjalanan tentang luka yang perlahan disembuhkan, cinta yang menguatkan, keluarga yang menjadi tempat pulang, serta mimpi yang tumbuh di tengah berbagai keterbatasan. Setiap peristiwa yang saya alami mengajarkan satu hal: tidak ada perjuangan yang sia-sia ketika setiap langkah selalu disandarkan kepada Allah.\n\nBuku ini tidak menawarkan kisah tentang kehidupan yang sempurna. Sebaliknya, buku ini mengajak pembaca menyelami perjalanan seorang manusia yang belajar menerima takdir, memaknai kehilangan, mensyukuri setiap proses, dan menemukan bahwa di balik setiap sujud selalu ada kekuatan untuk kembali bangkit.\n\nSemoga setiap halaman yang Anda baca bukan hanya menjadi cerita tentang saya, tetapi juga menjadi ruang untuk menemukan kembali harapan, keberanian, dan keyakinan bahwa Tuhan tidak pernah meninggalkan hamba-Nya yang terus berikhtiar dan berserah.\n\nKarena terkadang, jawaban terbaik dari sebuah doa bukanlah jalan yang mudah, melainkan hati yang dikuatkan untuk terus melangkah.",
    sampleChapterText: "Tidak ada yang pernah menjanjikan bahwa hidup akan selalu berjalan mulus. Bagi saya, hidup justru lebih sering hadir dalam bentuk guncangan baik guncangan emosional yang melukai batin, maupun guncangan bumi yang menghancurkan rumah.\nBuku ini bukanlah sebuah catatan prestasi yang ingin saya pamerkan. Bukan pula sebuah dongeng tentang kemudahan. Buku ini adalah rekaman jujur tentang seorang gadis yang pernah dikucilkan, dianggap tidak berharga karena keterbatasan ekonomi, dan pernah jatuh cinta pada sosok yang salah hingga hancur berkeping-keping.\nDahulu, pernah merasa dunia tidak adil. Pernah merasa menjadi orang yang paling malang saat teman-teman menjauhkan diri, saat air susu dibalas air tuba, dan saat takdir memaksa untuk menghadapi bencana alam di tahun 2018 di saat harapan sedang di titik terendah. Bahkan pernah merasa putus asa, merasa tidak mampu, dan sempat mengabaikan sinyal bahaya dari tubuh sendiri demi ambisi yang terpaksa di kejar.\nNamun, di setiap bab yang menyakitkan itu, selalu ada tangan Tuhan yang tidak pernah lepas menggenggam.",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "http://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    projectId: "prj-1785373198623",
    authorEmail: "Tasyah@gmail.com",
    pageCount: 108,
    publishYear: 2026,
    price: 77540,
    discountPrice: 67540,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 50,
    soldCount: 0,
    weightGrams: 350,
    createdTimestamp: 1788203049802,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Pengembangan Diri"],
    tableOfContents: ["Kata Pengantar", "Daftar Isi", "Biodata Penulis", "Muqoddimah", "Bab 1: Lantai Tanah dan Mimpi yang Tinggi", "Bab 2: Seragam Usang, Tekad Baja", "Bab 3: Gerbang Kebebasan yang Menanti", "Bab 4: Beasiswa dan Labirin Asmara", "Bab 5: Patah Hati di Tengah Deadline", "Bab 6: Sang Pencipta Menuntunku", "Bab 7: Kelulusan dan Awal Pengabdian", "Bab 8: Dilema di Persimpangan Jalan", "Bab 9: Badai 2024-2025: Bekerja dan Berjuang", "Bab 10: 14 Juli 2026, Air Mata di Ujung Gelar", "Jangan Pernah Menyerah, Karena Kamu Adalah \"Baja\" yang Sedang Dibentuk", "Mengapa Harus \"Pergaulan Bebas\"? Itu Bukan Solusi", "Frustrasi Itu Wajar, Tapi Mengakhiri Hidup Adalah Kesalahan Fatal", "Allah Sudah Menuliskan Rencana, Percayalah pada “Skrip\"-Nya"],
  },
  {
    id: "book-1788201915362",
    slug: "menemukan",
    authorId: "auth-1788201915362",
    title: "Menemukan",
    subtitle: "",
    authorName: "Adinda Salsabilah",
    authorAvatar: "/authors/menemukan-author.jpg",
    authorPhotoUrl: "/authors/menemukan-author.jpg",
    authorBio: "Adinda Salsabilah yang 23 tahun kemudian ia berhasil menulis dan menerbitkan buku ketiganya berjudul MENEMUKAN.\nDinda lahir di Poso, 28 Februari 2003–tengah hari pada hari Jumat. Warna favoritnya biru dan hal-hal sederhana yang disukainya adalah menatap langit, mendengar suara hujan, serta masih banyak lagi.\nKamu bisa menemukannya lewat media sosial:\nInstagram: @adindaslsablh\nFacebook: Adinda Salsabilah\nTiktok: @ru.ang.te.nang",
    coverImage: "/covers/menemukan.jpg",
    isbn: "Sementara Proses",
    publishingType: "ISBN",
    bookSize: "14 x 20 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Barangkali, yang paling jauh bukanlah perjalanan yang kita tempuh, melainkan perjalanan untuk pulang kepada diri sendiri.\nMenemukan adalah kisah tentang belajar menerima luka, memahami diri, dan menyadari bahwa mencintai Allah berawal dari keberanian mengenal diri sendiri. Dengan tutur yang hangat dan jujur, buku ini menemani setiap langkahmu hingga perlahan menemukan rumah yang selama ini kamu cari.\nSebab, mungkin yang sedang kamu cari bukanlah tempat untuk pulang.\nMelainkan dirimu sendiri.\n",
    sampleChapterText: "PROLOG\nP\nagi ini aku berangkat lebih awal. Menuju tempat yang selama ini tak pernah kupikirkan kalau aku akan benar-benar mendatanginya.\nLayanan Psikologi. \nNamun sayangnya kata Satpam, dokter yang bertugas sedang dinas. Jadi aku diarahkan ke Poli Kirana. Katanya sama saja, tidak ada bedanya. \n\"Bantu ke arah sana juga Mba!\"\nArah sana apa Pak? Sebegitu tabunya pemeriksaan jiwa sehingga pak Satpam tak enak untuk memperjelas.\nSekarang aku duduk di ruang tunggu. Pukul 07.18. Layanan akan mulai dibuka pukul 07.30. Aku sudah mengambil antrian, urutannya nomor 31. Masih pagi sekali, tapi sudah banyak orang yang hendak berobat mengisi seluruh ruang tunggu.\nAku kini bertanya pada diriku sendiri, apa yang harus kukatakan pertama kali saat bertemu dokter nanti? Atau pertanyaan apa yang akan dokter tanyakan pertama kali? Aku tak tahu. Pastinya aku hanya bisa berharap kalau nanti aku tak akan belibet saat bicara.",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "http://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    projectId: "prj-1785464974914",
    authorEmail: "adinda@gmail.com",
    pageCount: 208,
    publishYear: 2026,
    price: 90540,
    discountPrice: 80540,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 50,
    soldCount: 0,
    weightGrams: 350,
    createdTimestamp: 1788201915362,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Self Improvement"],
    tableOfContents: ["PATATAN PENULIS\tiii", "PROLOG\t1", "Bagian 1: Pelarian\t11", "Langkah Awal\t12", "Kelana\t18", "Aku Berlari\t35", "Bagian 2: Yang Tersimpan \t52", "Masa Kecil yang Berbeda \t53", "Hari ini Aku Bawa Chacha\t65", "Tongkat Pramuka\t74", "Bagian 3: Mereka yang Singgah\t81", "Malaikat Baik\t82", "Bapak dan Ibu di Rantau\t95", "Terus Berjalan di Sela Kebetulan\t106", "Seorang Teman\t124", "Bagian 4: Hari-hari Biasa\t145", "Anak Rumah Tangga\t146", "Tak Jadi Apa-apa\t152", "Terlalu Baper\t161", "Bagian 5: Aku Pulang\t178", "Berbahagialah untuk Diri Sendiri\t179", "EPILOG\t190", "HALAMAN MENEMUKAN\t198", "TENTANG PENULIS\t206"],
  },
  {
    id: "book-1788159185637",
    slug: "hukum-pemerintahan-daerah",
    authorId: "auth-1788159185639",
    title: "Hukum Pemerintahan Daerah",
    subtitle: "",
    authorName: "Andi Dewi Primayanti, S.H.,M.H",
    authorAvatar: "/authors/hukum-pemerintahan-daerah-author.jpg",
    authorPhotoUrl: "/authors/hukum-pemerintahan-daerah-author.jpg",
    authorBio: "Penulis berpengalaman terdaftar resmi di Faqih Publishing.",
    coverImage: "/covers/hukum-pemerintahan-daerah.jpg",
    isbn: "Sementara proses",
    publishingType: "ISBN",
    bookSize: "14 x 20 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Indonesia sebagai negara kesatuan menerapkan sistem pemerintahan daerah yang memberikan kewenangan kepada pemerintah daerah untuk mengatur dan mengurus urusan pemerintahan berdasarkan prinsip otonomi dan tugas pembantuan. Dinamika hubungan antara pemerintah pusat dan pemerintah daerah terus berkembang seiring perubahan regulasi, tuntutan pelayanan publik, serta kebutuhan akan tata kelola pemerintahan yang efektif, transparan, dan akuntabel.\n\nBuku Ajar Hukum Pemerintahan Daerah hadir sebagai referensi yang komprehensif untuk memahami konsep, asas, prinsip, serta perkembangan hukum yang mengatur penyelenggaraan pemerintahan daerah di Indonesia. Pembahasan disusun secara sistematis, mulai dari dasar-dasar hukum pemerintahan daerah, pembagian urusan pemerintahan, kewenangan pemerintah daerah, kelembagaan, hubungan pusat dan daerah, pembentukan produk hukum daerah, pengelolaan keuangan daerah, hingga mekanisme pengawasan serta tantangan penyelenggaraan otonomi daerah di era modern.\n\nDengan pendekatan teoritis yang dipadukan dengan analisis terhadap peraturan perundang-undangan dan berbagai contoh implementasi, buku ini diharapkan mampu memberikan pemahaman yang utuh mengenai praktik hukum pemerintahan daerah sekaligus mendorong kemampuan berpikir kritis dalam menganalisis berbagai persoalan hukum yang berkembang.\n\nBuku ini ditujukan bagi mahasiswa program studi hukum, ilmu pemerintahan, administrasi publik, dosen, peneliti, aparatur pemerintah, serta masyarakat yang ingin memperdalam pengetahuan mengenai hukum pemerintahan daerah. Kehadirannya diharapkan dapat menjadi salah satu sumber belajar yang relevan dalam mendukung terciptanya tata kelola pemerintahan daerah yang demokratis, efektif, berkeadilan, dan berorientasi pada pelayanan publik.",
    sampleChapterText: "Pemerintahan daerah adalah suatu bentuk penyelenggaraan pemerintahan yang dilakukan oleh pemerintah daerah di tingkat provinsi, kabupaten/kota, dan desa/kelurahan. Dalam konteks ini, hukum pemerintahan daerah mengatur tata cara penyelenggaraan pemerintahan daerah, termasuk hak dan kewajiban pemerintah daerah serta warga negara yang berada di wilayah pemerintahan daerah.\nKedudukan hukum pemerintahan daerah berada di bawah hukum tata negara dan hukum administrasi negara.[ Andi Gadjong,A. (2007). Pemerintahan Daerah; Kajian Politik dan Hukum. Ghalia Indonesia] Hal ini berarti bahwa pemerintah daerah harus menjalankan tugasnya sesuai dengan peraturan perundang-undangan yang berlaku dan prinsip-prinsip tata negara yang berlaku di Indonesia.",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "http://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    projectId: "prj-1786629098885",
    authorEmail: "andi@gmail.com",
    pageCount: 80,
    publishYear: 2026,
    price: 73900,
    discountPrice: 63900,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 50,
    soldCount: 0,
    weightGrams: 350,
    createdTimestamp: 1788159185639,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Non fiksi"],
    tableOfContents: ["1. Pengertian, Kedudukan dan Objek hukum Pemerintahan Daerah\t1", "2. Landasan Konstitusional dan Landasan Yuridis (Operasional)\t5", "3. Asas Penyelenggaraan Pemerintah Daerah\t11", "4. Sistem otonomi\t17", "5. Prinsip Otonomi Daerah\t25", "6. Pemekaran Daerah\t30", "7. Perangkat Daerah\t46", "8. Pertanggung Jawaban Kepala Daerah sesuai dengan undang-undang nomor 9 tahun 2015\t57", "9. Dewan Perwakilan Rakyat Daerah\t62", "10. Hubungan Pemerintah pusat dan daerah\t69"],
  },
  {
    id: "book-1785462752418",
    slug: "literasi-sains-di-era-digital",
    authorId: "auth-1785462752419",
    title: "Literasi Sains di Era Digital",
    subtitle: "",
    authorName: "Danti Indriastuti Purnamasari & Mas’adi",
    authorAvatar: "/authors/literasi-sains-di-era-digital-author.jpg",
    authorPhotoUrl: "/authors/literasi-sains-di-era-digital-author.jpg",
    authorBio: "Penulis berpengalaman terdaftar resmi di Faqih Publishing.",
    coverImage: "/covers/literasi-sains-di-era-digital.jpg",
    isbn: "Sementara Proses",
    publishingType: "ISBN",
    bookSize: "14 x 20 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Di tengah derasnya arus informasi digital, kemampuan memahami sains tidak lagi cukup hanya sebatas menguasai konsep-konsep ilmiah. Literasi sains kini menjadi bekal penting untuk berpikir kritis, mengevaluasi informasi, mengambil keputusan berbasis bukti, serta memanfaatkan teknologi secara bijaksana dalam kehidupan sehari-hari.\n\nLiterasi Sains di Era Digital mengupas secara komprehensif konsep, prinsip, dan implementasi literasi sains dalam dunia pendidikan, khususnya di Sekolah Dasar. Buku ini membahas keterkaitan antara literasi sains dan literasi digital, pemanfaatan teknologi pembelajaran, pengembangan media digital, desain pembelajaran, asesmen, hingga penguatan kompetensi guru dalam menghadapi tantangan pendidikan abad ke-21.\n\nDisusun secara sistematis dengan memadukan landasan teoretis dan contoh penerapan praktis, buku ini menjadi referensi bagi mahasiswa pendidikan, calon guru, guru Sekolah Dasar, dosen, peneliti, serta pemerhati pendidikan yang ingin mengembangkan pembelajaran sains yang inovatif, kritis, dan relevan dengan perkembangan teknologi.\n\nMelalui buku ini, pembaca diajak membangun budaya literasi sains yang tidak hanya meningkatkan kualitas pembelajaran, tetapi juga mempersiapkan generasi yang mampu berpikir ilmiah, beradaptasi terhadap perubahan, dan berkontribusi dalam mewujudkan masyarakat Indonesia yang cerdas, kritis, dan berdaya saing di era digital.",
    sampleChapterText: "Sampel bab draf isi buku ini dapat dibaca oleh calon pembaca sebelum membeli...",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "https://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    authorEmail: "Danti@gmail.com",
    pageCount: 171,
    publishYear: 2026,
    price: 75000,
    discountPrice: 65000,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 50,
    soldCount: 0,
    weightGrams: 350,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Pengembangan Diri"],
    tableOfContents: ["Prakata Penerbit", "Bab 1: Pendahuluan", "Bab 2: Landasan Utama", "Bab 3: Implementasi Praktis", "Penutup & Daftar Pustaka"],
  },
  {
    id: "book-1785458869956",
    slug: "aku-rindu-tapi-aku-selesai",
    authorId: "auth-1785458869957",
    title: "Aku Rindu, tapi Aku Selesai",
    subtitle: "",
    authorName: "MUSTIKA ZHAFIRAH",
    authorAvatar: "/authors/aku-rindu-tapi-aku-selesai-author.jpg",
    authorPhotoUrl: "/authors/aku-rindu-tapi-aku-selesai-author.jpg",
    authorBio: "Penulis berpengalaman terdaftar resmi di Faqih Publishing.",
    coverImage: "/covers/aku-rindu-tapi-aku-selesai.jpg",
    isbn: "Sementara Proses",
    publishingType: "ISBN",
    bookSize: "14 x 21 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Tidak semua rindu harus berakhir dengan pertemuan. Tidak semua cinta harus dimiliki selamanya.\n\nAku Rindu, Tapi Aku Selesai merangkum perjalanan hati yang pernah mencintai, kehilangan, lalu perlahan belajar pulih. Melalui prosa-prosa liris yang hangat dan reflektif, buku ini menemani setiap pembaca yang sedang belajar menerima bahwa melepaskan bukan berarti berhenti mencintai, melainkan memilih untuk bertumbuh.\n\nJika ada satu halaman yang mampu membuatmu merasa dimengerti, maka buku ini telah menemukan alasan mengapa ia ditulis.",
    sampleChapterText: "Tentang Waktu di Kala Itu\n\nTentang waktu di kala itu. Dimana ketika kita bertemu bukan untuk yang pertama kalinya, tapi untuk kesekian kalinya. Yang di mana pertemuan itu bukanlah pertemuan yang bisa dinanti untuk berikutnya, tapi itu adalah pertemuan yang terakhir kalinya untuk kita berdua.\nKedepannya, tidak akan ada lagi pertemuan seperti saat itu, dan tak akan ada lagi chatan yang di mana selalu membahas akan pertemuan nantinya. Juga, tak akan ada lagi chatan yang membahas segala kerinduan di dalamnya. Yang ada hanyalah keasingan yang akan meninggalkan seribu kenangan yang mungkin takkan bisa kulupa. Ketika di mana aku berharap kau bisa bahagia tanpaku, namun aku selalu ingin kau bahagia pada saat aku ada di dekatmu.\nSegala aksara yang kutulis tidak akan pernah jauh tentang dirimu…\nIya dirimu.\nDirimu yang selalu ada dalam benakku karena yang sekarang kupunya hanyalah semua angan dan juga semua ingatan manis kita. Karena untuk mengharapkan hal itu terjadi kembali, sepertinya sangatlah mustahil, bukan?\nUntuk dirimu dan diriku di kala itu, aku selalu mengharapkan waktu di kala itu selalu terjadi tanpa adanya goresan perpisahan seperti sekarang ini. Yang di mana perpisahan itu akan menjadi sebuah perpisahan yang abadi. Yang takkan lagi kita rasakan walau pada orang yang berbeda.\nBolehkah aku menitip kutipan kertas untuk kau baca?\nKiranya jika kau rindu padaku?\nNamun, jika kau sudah melupakanku, kau bisa membuang kertas itu kapan saja.\nBahagia selalu yah, pria tampan yang kenangannya takkan pernah hilang dalam sebuah angan.\nWaktu seolah membeku pada detik di mana aku menyadari bahwa genggaman tanganmu sore itu adalah sebuah salam perpisahan yang tersamar. Kita duduk berhadapan, memesan menu yang sama seperti biasanya, menertawakan hal-hal kecil yang sebenarnya tidak terlalu lucu, hanya untuk menutupi gemuruh sesak yang mulai memenuhi dada masing-masing.\nPertemuan kesekian kalinya ini terasa begitu berbeda. Ada aroma akhir yang pekat di udara, sebuah firasat buruk yang sayangnya terbukti menjadi nyata. Kita sama-sama tahu, namun kita sama-sama berpura-pura bahwa esok hari segalanya akan tetap sama.",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "https://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    projectId: "prj-1785394563397",
    authorEmail: "mustika@gmail.com",
    pageCount: 198,
    publishYear: 2026,
    price: 110000,
    discountPrice: 90000,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 42,
    soldCount: 8,
    weightGrams: 350,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Pengembangan Diri"],
    tableOfContents: ["KATA PENGANTAR", "DAFTAR ISI", "CHAPTER I: TENTANG KITA\t1", "Tentang Waktu di Kala Itu\t2", "Cerita Tentang Kita.\t11", "Kita dikala itu\t19", "Kata Orang\t28", "Perlakuanya yang tak bisa ku lupa\t40", "Dua pasang mata yang saling menghindar\t49", "Pertemuan Terakhir Sebelum Berpisah\t56", "CHAPTER II: TENTANG KEHILANGAN\t64", "Perpisahan yang Masih Saling Mengikat Antara Kita Berdua\t65", "Perpisahan yang tak tau arah pulang\t76", "Apakah semua yang menjauh benar-benar", "berakhir?\t85", "Sejak Hari Itu Kau Menjadi Rindu Yang Tak Lagi Dapat Kutemui\t93", "Melupakan Yang Sudah Terjadi\t103", "Membaca Ulang Bab yang Telah Selesai\t110", "Monumen yang Tak Kutinggali\t123", "CHAPTER III: TENTANG PULIH\t131", "Sakit yang Tak Lagi Sama\t132", "Jalan Untuk Kembali Sembuh\t141", "Langkah yang Terus Berjalan.\t149", "Puncak yang Kutemukan Setelah Kehilanganmu\t157", "EPILOG\t181", "PROFIL PENULIS\t187"],
  },
  {
    id: "book-1785162622524",
    slug: "blueprint-pembelajaran-terpadu",
    authorId: "auth-1785162622524",
    title: "BLUEPRINT PEMBELAJARAN TERPADU ",
    subtitle: "Sinergi PGSD dan PG PAUD untuk Pendidikan Abad 21",
    authorName: "Danti Indriastuti Purnamasari dan Hamzia Marie",
    authorAvatar: "/authors/blueprint-pembelajaran-terpadu-author.jpg",
    authorPhotoUrl: "/authors/blueprint-pembelajaran-terpadu-author.jpg",
    authorBio: "Penulis berpengalaman terdaftar resmi di Faqih Publishing.",
    coverImage: "/covers/blueprint-pembelajaran-terpadu.jpg",
    isbn: "Sementara Proses",
    publishingType: "ISBN",
    bookSize: "14 x 21 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Bagaimana menciptakan transisi yang mulus dari PAUD ke Sekolah Dasar sekaligus mempersiapkan peserta didik menghadapi tantangan abad ke-21?\n\nBlueprint Pembelajaran Terpadu: Sinergi PGSD dan PG PAUD untuk Pendidikan Abad 21 hadir sebagai panduan komprehensif bagi guru, mahasiswa, dosen, praktisi, dan pemerhati pendidikan dalam merancang pembelajaran yang inovatif, holistik, dan berkesinambungan. Buku ini menawarkan perspektif baru tentang pentingnya kolaborasi antara Pendidikan Guru Pendidikan Anak Usia Dini (PG PAUD) dan Pendidikan Guru Sekolah Dasar (PGSD) sebagai fondasi penguatan kualitas pendidikan dasar.\n\nDisusun secara sistematis, buku ini mengulas konsep dan teori pembelajaran terpadu, strategi pembelajaran inovatif, integrasi kurikulum, desain aktivitas yang berpusat pada peserta didik, pemanfaatan teknologi digital, hingga evaluasi pembelajaran yang holistik. Berbagai model, contoh praktik, dan rekomendasi implementatif disajikan untuk membantu pendidik membangun pengalaman belajar yang bermakna, kreatif, kolaboratif, dan relevan dengan kebutuhan peserta didik di era transformasi pendidikan.\n\nLebih dari sekadar referensi akademik, buku ini merupakan cetak biru (blueprint) bagi siapa saja yang ingin menghadirkan pembelajaran yang mampu menjembatani masa transisi anak dari PAUD ke SD, memperkuat kompetensi abad ke-21, serta membentuk generasi yang siap belajar, berkarakter, dan adaptif terhadap perubahan. Sebuah bacaan yang layak dimiliki oleh setiap pendidik yang ingin menjadi agen perubahan dalam dunia pendidikan Indonesia.",
    sampleChapterText: "Sampel bab draf isi buku ini dapat dibaca oleh calon pembaca sebelum membeli...",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "https://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    pageCount: 216,
    publishYear: 2026,
    price: 85000,
    discountPrice: 75000,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 50,
    soldCount: 0,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Pengembangan Diri"],
    tableOfContents: ["Kata Pengantar", "DAFTAR ISI", "Bab 1: Pendahuluan\t1", "A. Latar Belakang\t2", "B. Tujuan dan Manfaat Buku\t4", "Bab 2: Konsep dan Teori Pembelajaran Terpadu\t8", "A. Pengertian Pembelajaran Terpadu\t9", "B. Landasan Teori\t10", "C. Keterkaitan PGSD dan PG PAUD\t11", "Bab 3: Strategi Inovatif PGSD dan PG PAUD\t13", "Bab 4: Integrasi Kurikulum dan Desain Aktivitas\t19", "A. Perancangan Kurikulum Terpadu\t20", "B. Desain Aktivitas Interaktif\t47", "C. Evaluasi dan Refleksi\t71", "Bab 5: Pemanfaatan Teknologi dalam Pembelajaran\t93", "A. Media Interaktif dan Digital\t94", "B. Pembelajaran Daring dan Hybrid\t119", "Bab 6: Evaluasi Pembelajaran Terpadu\t150", "A. Penilaian Holistik\t151", "B. Umpan Balik dan Pengembangan Guru\t176", "DAFTAR PUSTAKA\t204", "PROFIL PENULIS\t206"],
  },
  {
    id: "book-1785159494673",
    slug: "sketsa-imajinasi",
    authorId: "auth-1785159494673",
    title: "Sketsa Imajinasi",
    subtitle: "Menghidupkan Ide dari Papan Cerita",
    authorName: "Nirmayanti, Afifah Khairunnisa, dan Nadia Putri Trisnaningsih",
    authorAvatar: "/authors/sketsa-imajinasi-author.jpg",
    authorPhotoUrl: "/authors/sketsa-imajinasi-author.jpg",
    authorBio: "Penulis berpengalaman terdaftar resmi di Faqih Publishing.",
    coverImage: "/covers/sketsa-imajinasi.jpg",
    isbn: "Sementara Proses",
    publishingType: "ISBN",
    bookSize: "14 x 21 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Bagaimana jika dapur, pantai, sawah, hutan, hingga kampung halaman menjadi ruang belajar yang penuh petualangan?\n\nSketsa Imajinasi: Menghidupkan Ide dari Papan Cerita menghadirkan kumpulan cerita anak yang memadukan pembelajaran STEAM (Science, Technology, Engineering, Arts, and Mathematics) dengan kekayaan kearifan lokal Sulawesi Tengah. Melalui kisah-kisah yang hangat, tokoh-tokoh yang dekat dengan kehidupan anak, serta penyajian dalam bentuk storyboard, buku ini mengajak pembaca belajar sains, teknologi, rekayasa, seni, dan matematika melalui pengalaman sehari-hari.\n\nSetiap cerita tidak hanya menghibur, tetapi juga menanamkan nilai-nilai karakter seperti rasa ingin tahu, kerja sama, kreativitas, kepedulian, dan kecintaan terhadap budaya lokal. Dari dapur tradisional hingga pesona kepulauan, setiap halaman menghadirkan inspirasi bahwa belajar dapat ditemukan di mana saja.\n\nBuku ini menjadi pilihan tepat bagi guru, orang tua, dan pendamping belajar yang ingin menghadirkan pengalaman membaca yang bermakna, menyenangkan, sekaligus memperkenalkan warisan budaya kepada generasi muda. Karena setiap ide besar selalu berawal dari sebuah sketsa imajinasi.",
    sampleChapterText: "Sampel bab draf buku ini...",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "https://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    pageCount: 194,
    publishYear: 2026,
    price: 85000,
    discountPrice: 75000,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 50,
    soldCount: 0,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Pengembangan Diri"],
    tableOfContents: ["KATA PENGANTAR", "DAFTAR ISI", "Rahasia dari Sendok Kayu\t1", "Sepasang Pohon di Tepi Ombak\t10", "Rahasia Air Sombori di Menui Kepulauan\t18", "Warisan Nenek\t27", "Lalong dan Pulau Ajaib Dari Laut Banggai\t38", "Petualangan Kapuk di Desa Dalaka\t49", "Burongko Super Lumer di Dapur Nenek\t57", "Rahasia Rumah Tongkongan yang Bernyanyi\t66", "Kisah Jembatan Amilai di Lambunu\t74", "Dini dan Kebun Pintar\t83", "Jejak Ilmu di Kebun Nenek\t95", "Lentera di Sawah Pakuli\t105", "Misteri di Balik Bangku Kosong\t113", "Harmoni Desa Silutung\t119", "Senja di Teluk Manado\t126", "Petualang Nayla Menjelaja Kepulauan Togean\t134", "Petualangan Seru di Pegunungan Hijau\t146", "Ikatan Kain di Pergelangan Tangan (Netataka Ronto)\t150", "Rahasia Sagu di Balik Ambal\t157", "Kapurung Pertama Arga\t166", "Emas di ujung Rotan\t174", "Profil Penulis\t187"],
  },
  {
    id: "book-1784874757148",
    slug: "metodologi-penelitian-bahasa-arab",
    authorId: "auth-1784874757148",
    title: "Metodologi Penelitian Bahasa Arab",
    subtitle: "-",
    authorName: "Dr Sitti Hasnah,S.Ag.,M.Pd., Drs. H. Ahmad Asse, M.Pd.I., Dr. H. Muh Jabir, M.Pd.I., dan Atna Akhiryani, S.SI,M.Pd.I",
    authorAvatar: "/authors/metode-penelitian-bahasa-arab-author.jpg",
    authorPhotoUrl: "/authors/metode-penelitian-bahasa-arab-author.jpg",
    authorBio: "Penulis berpengalaman terdaftar resmi di Faqih Publishing.",
    coverImage: "/covers/metode-penelitian-bahasa-arab.jpg",
    isbn: "Sementara Proses",
    publishingType: "ISBN",
    bookSize: "15 x 23 cm",
    paperType: "Bookpaper Premium 72gr",
    coverType: "Softcover Doff Spot UV",
    synopsis: "Buku ini disusun sebagai panduan komprehensif bagi mahasiswa dalam memahami dan menguasai dasar-dasar metode penelitian. Dirancang untuk memfasilitasi proses penyusunan proposal dan laporan penelitian ilmiah, buku ini mengulas secara sistematis mulai dari pengantar penelitian, identifikasi masalah, penyusunan kerangka teori, hingga pemilihan metode dan teknik pengumpulan data. Dengan pendekatan yang mudah dipahami dan kaya akan contoh aplikatif, buku ini menjadi bekal penting bagi siapa saja yang tengah menapaki dunia akademik dan riset. Cocok digunakan baik untuk penelitian kualitatif maupun kuantitatif, membuka jalan bagi pembaca untuk menyusun penelitian yang relevan, valid, dan bermanfaat.",
    sampleChapterText: "Sampel bab draf buku ini...",
    samplePdfUrl: "",
    shopeeUrl: "",
    tokopediaUrl: "",
    googlePlayBooksUrl: "",
    whatsappBuyUrl: "https://wa.me/6285155317760",
    officialWebsiteBuyUrl: "",
    pageCount: 128,
    publishYear: 2026,
    price: 79000,
    discountPrice: 69000,
    rating: 4.9,
    reviewCount: 12,
    stockCount: 50,
    soldCount: 0,
    directBuyAvailable: true,
    isBestSeller: false,
    isNewRelease: true,
    categories: ["Pengembangan Diri"],
    tableOfContents: ["DAFTAR ISI", "Sampul ........................................................................ i", "Kata Pengantar ......................................................... iii", "Daftar Isi .................................................................... v", "Kegiatan Belajar 1: Dinamika Bahasa Arab (hlm. 1)", "A. Asal Usul Bahasa Arab ........................................ 1", "B. Perkembangan Bahasa Arab ............................... 3", "C. Diglosia Bahasa Arab ........................................... 4", "D. Karakteristik Bahasa Arab .................................. 6", "E. Rangkuman .......................................................... 8", "F. Soal Latihan .......................................................... 9", "G. Daftar Referensi ................................................... 9", "Kegiatan Belajar 2: Penelitian Bahasa Arab sebagai Kegiatan Ilmiah (hlm. 11)", "A. Batasan Penelitian Bahasa Arab .......................... 11", "B. Karakteristik Penelitian Bahasa Arab ................. 13", "C. Fungsi Penelitian Bahasa Arab ............................ 15", "D. Jenis-Jenis Penelitian Bahasa Arab .................... 17", "E. Etika dalam Penelitian Bahasa Arab ................. 21", "F. Rangkuman .......................................................... 23", "G. Soal Latihan ........................................................ 25", "H. Daftar Referensi ................................................. 25", "Kegiatan Belajar 3: Ruang Lingkup Penelitian Bahasa Arab (hlm. 27)", "A. Substansi Bahasa Arab ........................................ 27", "B. Penggunaan Bahasa Arab .................................... 29", "C. Pendidikan Bahasa Arab ...................................... 30", "D. Rangkuman .......................................................... 32", "E. Soal Latihan .......................................................... 33", "F. Daftar Referensi .................................................. 34", "Kegiatan Belajar 4: Desain Penelitian Bahasa Arab (hlm. 35)", "A. Hakikat dan Fungsi Desain Penelitian ............... 35", "B. Ragam Desain Penelitian ..................................... 38", "C. Fleksibilitas Desain Penelitian ........................... 40", "D. Rangkuman .......................................................... 42", "E. Soal Latihan .......................................................... 43", "F. Daftar Referensi .................................................. 43", "Kegiatan Belajar 5: Masalah dan Operasionalisasi Penelitian Bahasa Arab (hlm. 45)", "A. Deskripsi Masalah dalam Penelitian ................. 45", "B. Sumber Masalah dalam Penelitian ..................... 47", "C. Cara Merumuskan Masalah ................................ 49", "D. Kekeliruan dalam Perumusan Masalah ............ 51", "E. Cara Pengolahan Masalah ................................... 53", "F. Rangkuman .......................................................... 55", "G. Soal Latihan .......................................................... 55", "H. Daftar Referensi .................................................. 56", "Kegiatan Belajar 6: Tinjauan Pustaka dan Teori (hlm. 57)", "A. Konsep Tinjauan Pustaka dalam Penelitian ...... 57", "B. Konsep Teori dalam Penelitian ........................... 59", "C. Konsep Organisasi Berfikir dalam Penelitian .... 61", "D. Rangkuman .......................................................... 63", "E. Soal Latihan .......................................................... 64", "F. Daftar Referensi .................................................. 64", "Kegiatan Belajar 7: Hipotesis dalam Penelitian (hlm. 65)", "A. Definisi Hipotesis dalam Penelitian .................... 65", "B. Cara Menyusun Hipotesis dalam Penelitian ..... 66", "C. Cara Menganalisis Hipotesis dalam Penelitian . 69", "D. Rangkuman .......................................................... 72", "E. Soal Latihan .......................................................... 73", "F. Daftar Referensi .................................................. 73", "Kegiatan Belajar 8: Batasan Variabel dalam Penelitian (hlm. 75)", "A. Definisi Variabel dalam Penelitian ...................... 75", "B. Cara Pengelompokan Variabel dalam Penelitian .. 77", "C. Cara Mengidentifikasi Variabel dalam Penelitian .. 79", "D. Rangkuman .......................................................... 81", "E. Soal Latihan .......................................................... 81", "F. Daftar Referensi .................................................. 82", "Kegiatan Belajar 9: Metode Pengumpulan Data dalam Penelitian (hlm. 83)", "A. Definisi Metode Pengumpulan Data Penelitian .. 83", "B. Perbedaan Teknik dengan Instrumen Penelitian .. 85", "C. Cara Menentukan Teknik Penelitian .................. 87", "D. Cara Menyusun Instrumen Penelitian ............... 91", "E. Rangkuman .......................................................... 94", "F. Soal Latihan .......................................................... 95", "G. Daftar Referensi .................................................. 96", "Kegiatan Belajar 10: Penyusunan Proposal Penelitian (hlm. 97)", "A. Hakikat Proposal Penelitian ................................ 97", "B. Tujuan Proposal Penelitian ................................. 99", "C. Struktur Proposal Penelitian .............................. 101", "D. Rangkuman .......................................................... 104", "E. Soal Latihan .......................................................... 105", "F. Daftar Referensi .................................................. 106", "Kegiatan Belajar 11: Penyusunan Laporan Penelitian (hlm. 107)", "A. Kerangka Dasar Laporan Penelitian ................. 107", "B. Isi dan Sistematika Laporan Penelitian ............ 109", "C. Bahasa Penulisan Laporan Penelitian ............... 111", "D. Rangkuman .......................................................... 114", "E. Soal Latihan .......................................................... 115", "F. Daftar Referensi .................................................. 115", "Biodata Penulis ......................................................... 117"],
  },
];

export const INITIAL_PACKAGES: PublishingPackage[] = [
  {
    id: 'pkg-1',
    order: 0,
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
    order: 1,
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
      'Permohonan ISBN & Barcode Resmi Terdaftar',
      'Desain Cover Custom Elegan (2 Opsi Konsep)',
      'Layout Isi Professional (Desain Elegan + Ornamen Bab)',
      'Editing Substantif & Grammar Check mendalam',
      'Revisi Layout & Cover sampai Approval Penulis',
      '15 Eksemplar Buku Cetak Softcover Doff/Glossy',
      '1 Eksemplar Bukti Terbit Koleksi Arsip Penerbitan',
      'Listing di Shopee, Tokopedia, & Katalog Web Faqih Publishing',
      'Promosi Feed & Story Instagram Faqih Publishing',
      'Banner Promosi Promosikan Buku Anda'
    ]
  },
  {
    id: 'pkg-3',
    order: 2,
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
      'Permohonan ISBN & e-ISBN (Digital) Resmi Terdaftar',
      'Desain Cover Ilustrasi / Custom Premium (3 Opsi Konsep)',
      'Layout & Typografi Khusus Kelas Kolektor',
      'Editing Komprehensif oleh Senior Editor Faqih Publishing',
      'Penerbitan Versi E-Book Google Play Books',
      '30 Eksemplar Buku Cetak Softcover / Hardcover',
      '2 Eksemplar Wajib Simpan Karya Penerbitan Resmi',
      'Video Trailer Promosi Buku Durasi 30 Detik',
      'Press Release Publikasi Media Online',
      'Pendampingan Launching & Bedah Buku Online'
    ]
  }
];

export const INITIAL_PROJECTS: BookProject[] = [
  {
    id: 'proj-683',
    projectNumber: 'AKS-2026-683',
    title: 'Aku dan Kembaranku',
    genre: 'Novel / Fiksi',
    authorName: 'Alifa',
    authorEmail: 'alifa@gmail.com',
    authorPhone: '081234567890',
    authorPassword: '123456',
    status: 'Menunggu Editing',
    selectedPackage: 'Paket Reguler',
    publishingType: 'ISBN',
    estimatedPageCount: 180,
    actualPageCount: 180,
    targetCopies: 10,
    editorAssigned: 'Belum di-assign',
    designerAssigned: 'Fajri Art Studio',
    progressPercent: 15,
    startDate: '2026-07-28',
    updatedAt: '2026-07-30',
    estimatedCompletionDate: '2026-08-30',
    publishingFeeAmount: 1500000,
    publishingFeeStatus: 'Verified',
    publishingFeeReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    manuscriptFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    statementFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    authorPrintPricePerCopy: 25000,
    authorPrintOrderCopies: 10,
    authorPrintOrderTotalAmount: 250000,
    authorPrintOrderStatus: 'PendingPayment',
    notes: 'Naskah baru masuk dalam antrean penyuntingan redaksi.',
    stageDeadlines: {
      'Draft': '2026-07-28',
      'Menunggu Editing': '2026-08-04',
      'Desain Cover': '2026-08-11',
      'Layout': '2026-08-18',
      'Approval Penulis': '2026-08-22',
      'Proses ISBN': '2026-08-30'
    },
    currentStageDeadline: '2026-08-04',
    statusHistory: [
      {
        id: 'hist-683-1',
        status: 'Draft',
        timestamp: '2026-07-28 10:00',
        updatedBy: 'Alifa',
        note: 'Naskah berhasil dikirimkan ke portal Faqih Publishing.'
      }
    ],
    chatMessages: []
  },
  {
    id: 'proj-474',
    projectNumber: 'AKS-2026-474',
    title: 'Sujud yang Menuntun',
    genre: 'Religi / Spiritual',
    authorName: 'Tasyah Lestari Amelia, S.Pd., M.Pd.',
    authorEmail: 'tasyah@example.com',
    authorPhone: '081234567891',
    authorPassword: '123456',
    status: 'Layout',
    selectedPackage: 'Paket Standar ISBN',
    publishingType: 'ISBN',
    estimatedPageCount: 200,
    actualPageCount: 204,
    targetCopies: 10,
    editorAssigned: 'Tim editor',
    designerAssigned: 'Fajri Art Studio',
    progressPercent: 15,
    startDate: '2026-07-20',
    updatedAt: '2026-07-30',
    estimatedCompletionDate: '2026-08-30',
    publishingFeeAmount: 1750000,
    publishingFeeStatus: 'Verified',
    publishingFeeReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    manuscriptFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    statementFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverDraftUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    layoutDraftUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    publishingFeeNote: 'Pembayaran paket penerbitan buku telah diverifikasi LUNAS oleh tim keuangan redaksi.',
    authorPrintPricePerCopy: 25000,
    authorPrintOrderCopies: 10,
    authorPrintOrderTotalAmount: 250000,
    authorPrintOrderStatus: 'Paid',
    authorPrintOrderReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    notes: 'Tahap tata letak & layouting isi presisi sedang dikerjakan.',
    stageDeadlines: {
      'Draft': '2026-07-20',
      'Menunggu Editing': '2026-07-24',
      'Desain Cover': '2026-08-01',
      'Layout': '2026-08-10',
      'Approval Penulis': '2026-08-15',
      'Proses ISBN': '2026-08-30'
    },
    currentStageDeadline: '2026-08-10',
    statusHistory: [
      {
        id: 'hist-474-1',
        status: 'Draft',
        timestamp: '2026-07-20 09:00',
        updatedBy: 'Tasyah',
        note: 'Naskah diterima.'
      },
      {
        id: 'hist-474-2',
        status: 'Layout',
        timestamp: '2026-07-30 01:59',
        updatedBy: 'Tim Keuangan',
        note: 'Pembayaran paket penerbitan buku telah diverifikasi LUNAS oleh tim keuangan redaksi.'
      }
    ],
    chatMessages: [
      {
        id: 'chat-474-1',
        senderRole: 'admin',
        senderName: 'Tim Redaksi',
        text: 'Halo Kak Tasyah, pembayaran paket telah diverifikasi dan layout sedang dikerjakan.',
        timestamp: '2026-07-30 02:00'
      }
    ]
  },
  {
    id: 'proj-565',
    projectNumber: 'AKS-2026-565',
    title: 'Aku Rindu, tapi Aku Selesai',
    genre: 'Novel / Puisi',
    authorName: 'MUSTIKA ZHAFIRAH',
    authorEmail: 'mustika@example.com',
    authorPhone: '081234567892',
    authorPassword: '123456',
    status: 'Layout',
    selectedPackage: 'Paket Standar ISBN & QRCBN',
    publishingType: 'ISBN & QRCBN',
    estimatedPageCount: 150,
    actualPageCount: 152,
    targetCopies: 8,
    editorAssigned: 'Tim Editor',
    designerAssigned: 'Fajri Art Studio',
    progressPercent: 15,
    startDate: '2026-07-18',
    updatedAt: '2026-07-30',
    estimatedCompletionDate: '2026-08-30',
    publishingFeeAmount: 2000000,
    publishingFeeStatus: 'Verified',
    publishingFeeReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    manuscriptFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    statementFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverDraftUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    layoutDraftUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    authorPrintPricePerCopy: 36450,
    authorPrintOrderCopies: 8,
    authorPrintOrderTotalAmount: 291600,
    authorPrintOrderStatus: 'Paid',
    authorPrintOrderReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    notes: 'Order cetak penulis sebanyak 8 eksemplar terverifikasi & dikirim ke percetakan vendor.',
    stageDeadlines: {
      'Draft': '2026-07-18',
      'Menunggu Editing': '2026-07-22',
      'Desain Cover': '2026-07-29',
      'Layout': '2026-08-05',
      'Approval Penulis': '2026-08-12',
      'Proses ISBN': '2026-08-30'
    },
    currentStageDeadline: '2026-08-05',
    statusHistory: [
      {
        id: 'hist-565-1',
        status: 'Layout',
        timestamp: '2026-07-30 08:30',
        updatedBy: 'Admin',
        note: 'Order cetak penulis sebanyak 8 eksemplar terverifikasi & dikirim ke percetakan vendor.'
      }
    ],
    chatMessages: [
      {
        id: 'chat-565-1',
        senderRole: 'admin',
        senderName: 'Editor',
        text: 'Halo Kak Mustika, naskah dalam tahap layout.',
        timestamp: '2026-07-30 08:31'
      },
      {
        id: 'chat-565-2',
        senderRole: 'author',
        senderName: 'MUSTIKA ZHAFIRAH',
        text: 'Baik, terima kasih infonya.',
        timestamp: '2026-07-30 09:00'
      }
    ]
  },
  {
    id: 'proj-442',
    projectNumber: 'AKS-2026-442',
    title: 'Menemukan',
    genre: 'Fiksi / Self-Improvement',
    authorName: 'Adinda Salsabilah',
    authorEmail: 'adinda@example.com',
    authorPhone: '081234567893',
    authorPassword: '123456',
    status: 'Layout',
    selectedPackage: 'Paket Standar ISBN',
    publishingType: 'ISBN',
    estimatedPageCount: 160,
    actualPageCount: 160,
    targetCopies: 10,
    editorAssigned: 'Tim Editor',
    designerAssigned: 'Fajri Art Studio',
    progressPercent: 15,
    startDate: '2026-07-15',
    updatedAt: '2026-07-29',
    estimatedCompletionDate: '2026-08-30',
    publishingFeeAmount: 1750000,
    publishingFeeStatus: 'Verified',
    publishingFeeReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    manuscriptFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    statementFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    coverDraftUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600',
    layoutDraftUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    authorPrintPricePerCopy: 28000,
    authorPrintOrderCopies: 10,
    authorPrintOrderTotalAmount: 280000,
    authorPrintOrderStatus: 'Paid',
    authorPrintOrderReceiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    notes: 'Proses layout isi naskah.',
    stageDeadlines: {
      'Draft': '2026-07-15',
      'Menunggu Editing': '2026-07-20',
      'Desain Cover': '2026-07-27',
      'Layout': '2026-08-04',
      'Approval Penulis': '2026-08-10',
      'Proses ISBN': '2026-08-30'
    },
    currentStageDeadline: '2026-08-04',
    statusHistory: [],
    chatMessages: []
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'testi-1',
    name: 'Dr. Hj. Nurjanah, M.Pd.',
    authorTitle: 'Dosen UIN Sunan Kalijaga & Penulis Buku Ajar',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    bookCover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=300',
    quote: 'Proses pengurusan ISBN resmi di Faqih Publishing sangat cepat dan transparan. Layouter-nya sangat mengerti standar tata letak akademik. Sangat membantu pengumpulan KUM dosen!',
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
    title: 'Panduan Lengkap Syarat & Tata Cara Pengajuan ISBN Resmi 2026',
    slug: 'panduan-pengajuan-isbn-resmi-2026',
    category: 'ISBN',
    author: 'Dian Permana, S.S.',
    authorRole: 'Senior Editor Faqih Publishing',
    date: '28 Juli 2026',
    readTime: '5 Menit Baca',
    coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800',
    excerpt: 'Memahami regulasi terbaru pengajuan International Standard Book Number (ISBN) resmi agar proses verifikasi naskah Anda berjalan lancar.',
    content: `International Standard Book Number (ISBN) adalah kode pengenal unik 13 digit yang diberikan kepada setiap judul buku yang diterbitkan secara resmi.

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

4. Pengajuan via Portal Resmi Penerbitan
CV Faqih Karya Publishing selaku penerbit terdaftar akan mengunggah draf layout dan dummy cover ke sistem verifikasi registrasi resmi. Waktu verifikasi biasanya memakan waktu 3-7 hari kerja.

Dengan menerbitkan buku bersama Faqih Publishing, seluruh proses administrasi legalitas ISBN diurus sepenuhnya oleh tim kami hingga barcode terbit resmi!`,
    tags: ['ISBN', 'Penerbitan', 'SelfPublishing', 'Buku']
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
      goals: ["Menerbitkan buku ajar ber-ISBN untuk KUM", "Proses cepat tanpa birokrasi rumit", "Mendapat sertifikat terbit & bukti simpan resmi"],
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
        "Modul Pencatatan Resi ISBN Resmi & Vendor Cetak",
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
    { step: 7, title: "Pengajuan ISBN", description: "Tim mengunggah berkas persyarat ISBN ke portal resmi penerbitan.", responsibleParty: "Admin ISBN", duration: "3-7 Hari" },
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
        { name: "isbn", type: "VARCHAR(20)", key: "UQ", description: "ISBN resmi terdaftar" },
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
      description: "Penerbit buku indie terpercaya dengan layanan cetak, pengurusan ISBN resmi, editing pro, dan distribusi marketplace Shopee & Tokopedia."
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

export const INITIAL_ORDERS: BookOrder[] = [];
