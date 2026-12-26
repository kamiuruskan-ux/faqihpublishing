<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Book;
use App\Models\CoverProposal;
use App\Models\FinancialExpense;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\ProjectMessage;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Akun Super Admin CMS, Admin Redaksi & Penulis
        User::updateOrCreate(
            ['email' => 'superadmin@faqihpublishing.com'],
            [
                'name' => 'Super Admin Faqih Publishing',
                'role' => 'superadmin',
                'phone' => '085155317760',
                'password' => Hash::make('FaqihSuper2026!'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin@faqihpublishing.com'],
            [
                'name' => 'Admin Redaksi Faqih Publishing',
                'role' => 'admin',
                'phone' => '085155317760',
                'password' => Hash::make('admin123'),
            ]
        );

        $abdi = User::updateOrCreate(
            ['email' => 'abdi@faqihpublishing.com'],
            [
                'name' => 'Moh. Abdi Anugrah',
                'role' => 'author',
                'phone' => '085155317761',
                'password' => Hash::make('penulis123'),
            ]
        );

        $untidar = User::updateOrCreate(
            ['email' => 'noviyan@untidar.ac.id'],
            [
                'name' => 'Noviyan Elviyatul Karimah, dkk.',
                'role' => 'author',
                'phone' => '085155317762',
                'password' => Hash::make('penulis123'),
            ]
        );

        // 2. Pengaturan Rekening Bank Resmi CV. Faqih Karya Publishing
        SiteSetting::setValue('officialBankAccounts', [
            ['bankName' => 'Bank BCA', 'accountNumber' => '783-091-8899', 'accountHolder' => 'CV Faqih Karya Publishing'],
            ['bankName' => 'Bank Mandiri', 'accountNumber' => '137-00-1928-0012', 'accountHolder' => 'CV Faqih Karya Publishing'],
            ['bankName' => 'Bank BRI', 'accountNumber' => '0112-01-002891-50-3', 'accountHolder' => 'CV Faqih Karya Publishing'],
            ['bankName' => 'Bank Syariah Indonesia (BSI)', 'accountNumber' => '718-2930-112', 'accountHolder' => 'CV Faqih Karya Publishing'],
        ]);

        // 3. Paket Penerbitan Resmi (Aturan Revisi Sampul hanya aktif di Paket Reguler & Premium)
        PublishingPackage::updateOrCreate(['slug' => 'paket-hemat'], [
            'name' => 'Paket Hemat (Basic)',
            'tagline' => 'Solusi terjangkau bagi penulis pemula yang ingin segera memiliki buku ber-ISBN resmi.',
            'price' => 950000,
            'original_price' => 1200000,
            'popular' => false,
            'allows_cover_revision' => false,
            'max_cover_revisions' => 0,
            'cover_options_count' => 1,
            'target_author' => 'Penulis Pemula, Mahasiswa, Komunitas Sastra',
            'included_copies' => 5,
            'royalty_percentage' => '100% Royalti Mandiri / 80% Marketplace',
            'turnaround_time' => '10 - 14 Hari Kerja',
            'sort_order' => 1,
            'features' => [
                'Pengurusan ISBN Resmi Perpustakaan Nasional RI',
                'Desain Sampul Standar Redaksi (Tanpa Revisi Sampul)',
                'Tata Letak Isi Buku Standar A5 / UNESCO',
                'Penyuntingan Ejaan (EYD V) Dasar',
                'Sertifikat Penulis Resmi CV. Faqih Karya Publishing',
                '5 Eksemplar Buku Cetak Softcover',
                'Listing Shopee & Tokopedia Faqih Store',
                'Mockup 3D Promosi Media Sosial',
            ],
        ]);

        $pkgReguler = PublishingPackage::updateOrCreate(['slug' => 'paket-reguler'], [
            'name' => 'Paket Reguler (Best Value)',
            'tagline' => 'Paket paling populer dengan pendampingan editor, 3 konsep desain sampul, fasilitas revisi, dan cetak 15 eksemplar.',
            'price' => 1850000,
            'original_price' => 2300000,
            'popular' => true,
            'allows_cover_revision' => true,
            'max_cover_revisions' => 3,
            'cover_options_count' => 3,
            'target_author' => 'Dosen/Akademisi, Book Chapter, Penulis Novel & Motivasi',
            'included_copies' => 15,
            'royalty_percentage' => '100% Royalti Mandiri / 85% Marketplace',
            'turnaround_time' => '14 - 21 Hari Kerja',
            'sort_order' => 2,
            'features' => [
                'Pengurusan ISBN & Barcode EAN-13 Resmi Perpusnas RI',
                '3 Konsep Desain Sampul (Abstrak, Berkarakter, Tipografi)',
                'Fasilitas Permintaan Revisi Sampul hingga 3x',
                'Tata Letak Profesional (Tema Isi Selaras Sampul + Ornamen Bab)',
                'Penyuntingan EYD V & Laporan Koreksi Transparan',
                'Portal Penulis Real-Time & Komunikasi Langsung Redaksi',
                '15 Eksemplar Buku Cetak Softcover Doff/Glossy',
                'Listing Shopee, Tokopedia & Katalog Resmi Website',
                'Mockup 3D Katalog & Foto Studio Promosi',
            ],
        ]);

        PublishingPackage::updateOrCreate(['slug' => 'paket-premium'], [
            'name' => 'Paket Premium (Eksklusif)',
            'tagline' => 'Layanan penerbitan kelas VIP lengkap dengan e-ISBN, revisi sampul prioritas, Google Play Books & promosi intensif.',
            'price' => 3450000,
            'original_price' => 4200000,
            'popular' => false,
            'allows_cover_revision' => true,
            'max_cover_revisions' => 99,
            'cover_options_count' => 3,
            'target_author' => 'Praktisi Bisnis, Guru Besar, Penulis Bestseller',
            'included_copies' => 30,
            'royalty_percentage' => '100% Royalti Mandiri / 90% Marketplace',
            'turnaround_time' => '21 - 30 Hari Kerja',
            'sort_order' => 3,
            'features' => [
                'Pengurusan ISBN Cetak & e-ISBN (Digital) Resmi',
                '3 Konsep Desain Sampul Eksklusif + Revisi Sampul Prioritas',
                'Tata Letak & Tipografi Khusus Kelas Kolektor',
                'Penyuntingan Komprehensif oleh Editor Senior',
                'Penerbitan Versi E-Book Google Play Books',
                '30 Eksemplar Buku Cetak Softcover / Hardcover',
                '2 Eksemplar Wajib Simpan Karya Resmi',
                'Materi Promosi Media Sosial & Press Release',
                'Pendampingan Launching & Bedah Buku Online',
            ],
        ]);

        // 4. Katalog Buku Asli Terbitan Faqih Publishing
        $booksData = [
            [
                'slug' => 'sujud-yang-menuntun',
                'title' => 'Sujud yang Menuntun',
                'author_name' => 'Tasyah Lestari Amelia, S.Pd., M.Pd.',
                'author_avatar' => '/authors/sujud-yang-menuntun-author.jpg',
                'cover_image' => '/covers/sujud-yang-menuntun.jpg',
                'category' => 'Religi & Inspirasi',
                'book_size' => '14,8 x 21 cm',
                'page_count' => 108,
                'price' => 77540,
                'discount_price' => 67540,
                'is_best_seller' => true,
                'synopsis' => 'Catatan perjalanan tentang luka yang perlahan disembuhkan, cinta yang menguatkan, keluarga yang menjadi tempat pulang, serta mimpi yang tumbuh di tengah berbagai keterbatasan ketika setiap langkah disandarkan kepada Allah.',
            ],
            [
                'slug' => 'aku-rindu-tapi-aku-selesai',
                'title' => 'Aku Rindu, tapi Aku Selesai',
                'author_name' => 'Mustika Zhafirah',
                'author_avatar' => '/authors/aku-rindu-tapi-aku-selesai-author.jpg',
                'cover_image' => '/covers/aku-rindu-tapi-aku-selesai.jpg',
                'category' => 'Novel & Puisi',
                'book_size' => '14,8 x 21 cm',
                'page_count' => 152,
                'price' => 82000,
                'discount_price' => 72000,
                'is_best_seller' => true,
                'synopsis' => 'Sebuah refleksi jujur tentang berdamai dengan masa lalu, mengikhlaskan rasa yang pernah tumbuh begitu dalam, dan memilih melangkah maju dengan hati yang utuh.',
            ],
            [
                'slug' => 'menemukan',
                'title' => 'Menemukan',
                'author_name' => 'Adinda Salsabilah',
                'author_avatar' => '/authors/menemukan-author.jpg',
                'cover_image' => '/covers/menemukan.jpg',
                'category' => 'Pengembangan Diri',
                'book_size' => '14,8 x 21 cm',
                'page_count' => 160,
                'price' => 79000,
                'discount_price' => 69000,
                'is_best_seller' => false,
                'synopsis' => 'Perjalanan mencari makna diri di tengah hiruk-pikuk ekspektasi dunia, mengajak pembaca kembali mengenali suara hati dan tujuan hidup sejati.',
            ],
            [
                'slug' => 'metodologi-penelitian-bahasa-arab',
                'title' => 'Metodologi Penelitian Bahasa Arab',
                'author_name' => 'Dr. Sitti Hasnah, M.Pd., dkk.',
                'author_avatar' => '/authors/metode-penelitian-bahasa-arab-author.jpg',
                'cover_image' => '/covers/metode-penelitian-bahasa-arab.jpg',
                'category' => 'Akademik & Referensi',
                'book_size' => '15,5 x 23 cm (UNESCO)',
                'page_count' => 128,
                'price' => 79000,
                'discount_price' => 69000,
                'is_best_seller' => true,
                'synopsis' => 'Panduan komprehensif bagi mahasiswa dan peneliti dalam menguasai metode penelitian bahasa Arab secara kualitatif maupun kuantitatif.',
            ],
            [
                'slug' => 'hukum-pemerintahan-daerah',
                'title' => 'Hukum Pemerintahan Daerah',
                'author_name' => 'Andi Dewi Primayanti, S.H., M.H. & Rustam, S.H., M.H.',
                'author_avatar' => '/authors/hukum-pemerintahan-daerah-author.jpg',
                'cover_image' => '/covers/hukum-pemerintahan-daerah.jpg',
                'category' => 'Hukum & Pemerintahan',
                'book_size' => '15,5 x 23 cm (UNESCO)',
                'page_count' => 210,
                'price' => 95000,
                'discount_price' => 85000,
                'is_best_seller' => false,
                'synopsis' => 'Kajian yuridis mendalam mengenai otonomi daerah, hubungan pusat dan daerah, serta tata kelola pemerintahan daerah dalam kerangka hukum tata negara Indonesia.',
            ],
            [
                'slug' => 'blueprint-pembelajaran-terpadu',
                'title' => 'Blueprint Pembelajaran Terpadu',
                'author_name' => 'Tim Penulis Pendidikan',
                'author_avatar' => '/authors/blueprint-pembelajaran-terpadu-author.jpg',
                'cover_image' => '/covers/blueprint-pembelajaran-terpadu.jpg',
                'category' => 'Pendidikan',
                'book_size' => '15,5 x 23 cm (UNESCO)',
                'page_count' => 185,
                'price' => 88000,
                'discount_price' => 78000,
                'is_best_seller' => false,
                'synopsis' => 'Cetak biru perancangan strategi pembelajaran terpadu yang inovatif, kolaboratif, dan kontekstual bagi guru, dosen, dan praktisi pendidikan.',
            ],
            [
                'slug' => 'literasi-sains-di-era-digital',
                'title' => 'Literasi Sains di Era Digital',
                'author_name' => 'Tim Penulis Sains & Pendidikan',
                'author_avatar' => '/authors/literasi-sains-di-era-digital-author.jpg',
                'cover_image' => '/covers/literasi-sains-di-era-digital.jpg',
                'category' => 'Pendidikan',
                'book_size' => '15,5 x 23 cm (UNESCO)',
                'page_count' => 172,
                'price' => 85000,
                'discount_price' => 75000,
                'is_best_seller' => false,
                'synopsis' => 'Mengupas penguatan literasi sains generasi muda menghadapi arus transformasi digital dan tantangan berpikir kritis abad ke-21.',
            ],
            [
                'slug' => 'sketsa-imajinasi',
                'title' => 'Sketsa Imajinasi',
                'author_name' => 'Komunitas Penulis Sulawesi Tengah',
                'author_avatar' => '/authors/sketsa-imajinasi-author.jpg',
                'cover_image' => '/covers/sketsa-imajinasi.jpg',
                'category' => 'Fiksi & Antologi',
                'book_size' => '14,8 x 21 cm',
                'page_count' => 192,
                'price' => 85000,
                'discount_price' => 75000,
                'is_best_seller' => false,
                'synopsis' => 'Kumpulan kisah imajinatif berlatar kekayaan budaya dan bentang alam Nusantara — dari Kepulauan Sombori, Banggai, Togean, hingga Teluk Manado.',
            ],
        ];

        foreach ($booksData as $b) {
            Book::updateOrCreate(['slug' => $b['slug']], array_merge($b, [
                'whatsapp_buy_url' => 'https://wa.me/6285155317760?text=' . urlencode('Halo Faqih Publishing, saya ingin memesan buku "' . $b['title'] . '"'),
            ]));
        }

        // 5. Artikel Edukasi Penerbitan
        Article::updateOrCreate(['slug' => 'panduan-pengajuan-isbn-resmi-2026'], [
            'title' => 'Panduan Lengkap Syarat & Tata Cara Pengajuan ISBN Resmi Perpusnas 2026',
            'category' => 'ISBN',
            'author' => 'Tim Redaksi Faqih Publishing',
            'author_role' => 'Divisi Legalitas & ISBN',
            'read_time' => '5 Menit Baca',
            'excerpt' => 'Memahami 12 syarat wajib Perpustakaan Nasional RI mulai dari ketebalan minimal 49 halaman, blok KDT, hingga Daftar Isi sinkron agar pengajuan ISBN berjalan lancar.',
            'content' => "International Standard Book Number (ISBN) adalah kode identitas resmi 13 digit dari Perpustakaan Nasional RI.\n\nSyarat utama agar naskah lolos verifikasi Perpusnas:\n1. Ketebalan minimal 49 halaman isi di luar halaman judul.\n2. Kelengkapan preliminaries: Halaman Judul, Balik Judul (Verso) + Blok KDT, Kata Pengantar, dan Daftar Isi dengan nomor halaman akurat.\n3. Bebas NIM/identitas tugas kuliah pada buku ajar/book chapter.\n4. Surat Pernyataan Keaslian Karya bermaterai Rp10.000.\n\nDi CV. Faqih Karya Publishing, seluruh kelengkapan administrasi dan standar tata letak diverifikasi secara menyeluruh oleh tim redaksi sebelum diajukan ke portal Perpusnas RI.",
            'published_at' => now()->subDays(5),
        ]);

        Article::updateOrCreate(['slug' => 'tips-memilih-desain-cover-buku-bestseller'], [
            'title' => '3 Pendekatan Desain Sampul Buku Bestseller: Abstrak, Berkarakter, atau Tipografi?',
            'category' => 'Desain Sampul',
            'author' => 'Tim Kreatif Faqih Publishing',
            'author_role' => 'Divisi Desain Grafis',
            'read_time' => '4 Menit Baca',
            'excerpt' => 'Bagaimana memilih konsep visual sampul yang paling tepat untuk novel, buku motivasi, hingga buku referensi akademik agar memikat pembaca.',
            'content' => "Sampul adalah gerbang pertama buku Anda.\n\nDi Faqih Publishing, tim desain kami menyiapkan 3 pendekatan konsep visual berbeda untuk dipilih penulis melalui Portal Penulis:\n1. Konsep Abstrak & Simbolik — kuat pada nuansa emosional dan cocok untuk sastra modern maupun buku hukum.\n2. Konsep Berkarakter — menghidupkan tokoh dan latar cerita secara langsung.\n3. Konsep Permainan Tipografi — menonjolkan judul secara megah dan elegan khas penerbit nasional.",
            'published_at' => now()->subDays(2),
        ]);

        // 6. Proyek Nyata #1: Dua Jarak yang Bertemu (Menunggu Pilihan Sampul Penulis — Paket Reguler)
        $agentRoot = config('faqih.agent_path');
        $proj1 = ManuscriptProject::updateOrCreate(['slug' => 'dua-jarak-3bahasa'], [
            'project_number' => 'FKP-2026-001',
            'user_id' => $abdi->id,
            'package_id' => $pkgReguler->id,
            'title' => 'Dua Jarak yang Bertemu',
            'genre' => 'novel',
            'book_size' => 'a5',
            'author_name' => 'Moh. Abdi Anugrah',
            'author_email' => 'abdi@faqihpublishing.com',
            'author_phone' => '085155317761',
            'publishing_type' => 'ISBN',
            'edition' => 'Cetakan Pertama, Juli 2026',
            'publish_year' => '2026',
            'estimated_pages' => 221,
            'publishing_fee_amount' => 1850000,
            'publishing_fee_status' => 'Verified',
            'editor_assigned' => 'Dian Permana, S.S.',
            'designer_assigned' => 'Tim Desain Grafis Redaksi',
            'status' => 'MENUNGGU_PILIHAN_PENULIS',
            'manuscript_docx_path' => 'D:\\anti\\Faqih Publishing\\Dua jarak yang bertemu.docx',
            'notes' => 'Tim Desain Redaksi telah menyiapkan 3 konsep sampul (Abstrak, Berkarakter, Tipografi). Silakan pilih desain favorit Anda atau ajukan permintaan revisi.',
        ]);

        CoverProposal::where('project_id', $proj1->id)->delete();
        CoverProposal::create([
            'project_id' => $proj1->id,
            'version' => 'v1',
            'option_id' => 'option-1',
            'design_language' => 'ABSTRAK',
            'name' => 'Konsep 1 — Abstrak & Simbolik Puitis',
            'mood' => 'Lukisan impasto arus biru malam & oranye terakota berdaun emas bertemu di tengah dengan tipografi Playfair Display + Fairytales Script.',
            'front_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-1\\front_cover.png",
            'mockup_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-1\\mockup_3d.png",
            'mockup_photo_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-1\\mockup_photo.png",
            'art_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-1\\art_bg.png",
        ]);
        CoverProposal::create([
            'project_id' => $proj1->id,
            'version' => 'v1',
            'option_id' => 'option-2',
            'design_language' => 'KARAKTER',
            'name' => 'Konsep 2 — Ilustrasi Berkarakter (Jendela Senja Palu)',
            'mood' => 'Ilustrasi Abii & Uya berdoa di jendela ukir pesisir senja Palu + lentera & raket badminton dengan tipografi berlapis megah.',
            'front_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-2\\front_cover.png",
            'mockup_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-2\\mockup_3d.png",
            'mockup_photo_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-2\\mockup_photo.png",
            'art_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-2\\art_bg.png",
        ]);
        CoverProposal::create([
            'project_id' => $proj1->id,
            'version' => 'v1',
            'option_id' => 'option-3',
            'design_language' => 'TIPOGRAFI',
            'name' => 'Konsep 3 — Permainan Tipografi Megah',
            'mood' => 'Kertas editorial gading dengan jarak visual kata DUA & JARAK dijembatani busur emas hingga menyatu di Bertemu.',
            'front_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-3\\front_cover.png",
            'mockup_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-3\\mockup_3d.png",
            'mockup_photo_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-3\\mockup_photo.png",
            'art_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-3\\art_bg.png",
        ]);

        if ($proj1->logs()->count() === 0) {
            ProjectLog::create([
                'project_id' => $proj1->id,
                'actor' => 'Tim Desain Redaksi',
                'action' => 'DESAIN_COVER',
                'message' => '3 opsi desain sampul lengkap dengan Mockup 3D Katalog & Foto Studio telah disiapkan untuk ditinjau penulis.',
            ]);
            ProjectMessage::create([
                'project_id' => $proj1->id,
                'sender_role' => 'admin',
                'sender_name' => 'Tim Redaksi Faqih Publishing',
                'message' => 'Halo Kak Abdi, 3 konsep sampul untuk novel "Dua Jarak yang Bertemu" sudah dapat ditinjau di Portal Penulis. Silakan pilih favorit Kakak atau sampaikan catatan revisi bila diperlukan.',
            ]);
        }

        // 7. Proyek Nyata #2: Book Chapter Hukum Peradilan Pajak (Siap Pengajuan ISBN Perpusnas)
        $proj2 = ManuscriptProject::updateOrCreate(['slug' => 'peradilan-pajak-kuasa-hukum'], [
            'project_number' => 'FKP-2026-002',
            'user_id' => $untidar->id,
            'package_id' => $pkgReguler->id,
            'title' => 'Hukum Peradilan Pajak: Kuasa Hukum',
            'genre' => 'academic',
            'book_size' => 'unesco',
            'author_name' => 'Noviyan Elviyatul Karimah, dkk.',
            'author_email' => 'noviyan@untidar.ac.id',
            'author_phone' => '085155317762',
            'publishing_type' => 'ISBN',
            'edition' => 'Cetakan Pertama, Desember 2026',
            'publish_year' => '2026',
            'estimated_pages' => 206,
            'actual_pages' => 330,
            'kolasi' => 'vi + 324 hlm.; 15,5 × 23 cm',
            'spine_mm' => '15.22 mm',
            'publishing_fee_amount' => 1850000,
            'publishing_fee_status' => 'Verified',
            'editor_assigned' => 'Aradhana Putra, M.Psi.',
            'designer_assigned' => 'Tim Desain Grafis Redaksi',
            'status' => 'SIAP_PENGAJUAN_ISBN',
            'manuscript_docx_path' => 'c:\\Users\\ASUS\\OneDrive\\Faqih Publishing\\2026\\12 Desember\\Bookchapter 1\\DRAFT BOOK CHAPTER PERADILAN PAJAK KELOMPOK 4 (1).docx',
            'approved_cover_version' => 'v1',
            'approved_cover_option' => 'option-3',
            'approved_cover_front_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-3\\front_cover.png",
            'preview_pdf_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\output\\peradilan-pajak-kuasa-hukum_131635_Preview_Watermark.pdf",
            'clean_pdf_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\output\\peradilan-pajak-kuasa-hukum_131635_SiapCetak.pdf",
            'clean_docx_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\output\\peradilan-pajak-kuasa-hukum_131635_SiapCetak.docx",
            'fullwrap_cover_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\output\\peradilan-pajak-kuasa-hukum_Cover_FullWrap_SiapCetak.png",
            'perpusnas_prelim_pdf' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\perpusnas_pack\\01_Lampiran_Preliminaries_Perpusnas.pdf",
            'perpusnas_dummy_pdf' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\perpusnas_pack\\02_Dummy_Buku_Lengkap_Perpusnas.pdf",
            'perpusnas_surat_docx' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\perpusnas_pack\\04_Surat_Pernyataan_Keaslian.docx",
            'perpusnas_metadata_md' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\perpusnas_pack\\05_Form_Metadata_Perpusnas.md",
            'perpusnas_audit_md' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\perpusnas_pack\\06_Audit_Kepatuhan_Perpusnas.md",
            'qc_report_md' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\04_laporan_qc.md",
            'proofreading_report_md' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\01_laporan_proofreading.md",
            'qc_verdict' => 'Lulus Quality Control — 227 Catatan Kaki & 4 Tabel Utuh (UNESCO)',
            'perpusnas_verdict' => 'Memenuhi 12 Syarat Pengajuan ISBN Perpusnas RI (vi + 324 hlm.)',
            'notes' => 'Tata letak UNESCO, Daftar Isi otomatis, sampul cetak full wrap, dan seluruh berkas pengajuan ISBN Perpusnas telah lengkap.',
        ]);

        CoverProposal::where('project_id', $proj2->id)->delete();
        CoverProposal::create([
            'project_id' => $proj2->id,
            'version' => 'v1',
            'option_id' => 'option-1',
            'design_language' => 'ABSTRAK',
            'name' => 'Konsep 1 — Abstrak Simbolik Hukum (Struktur & Neraca)',
            'mood' => 'Biru dongker hukum otoritatif + neraca keadilan emas + tipografi monumental.',
            'front_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-1\\front_cover.png",
            'mockup_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-1\\mockup_3d.png",
            'mockup_photo_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-1\\mockup_photo.png",
        ]);
        CoverProposal::create([
            'project_id' => $proj2->id,
            'version' => 'v1',
            'option_id' => 'option-2',
            'design_language' => 'KARAKTER',
            'name' => 'Konsep 2 — Visual Peradilan (Pilar & Kuasa Hukum)',
            'mood' => 'Pilar gedung peradilan & siluet kuasa hukum dalam palet marun-navy-emas.',
            'front_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-2\\front_cover.png",
            'mockup_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-2\\mockup_3d.png",
            'mockup_photo_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-2\\mockup_photo.png",
        ]);
        CoverProposal::create([
            'project_id' => $proj2->id,
            'version' => 'v1',
            'option_id' => 'option-3',
            'design_language' => 'TIPOGRAFI',
            'name' => 'Konsep 3 — Permainan Tipografi Akademik (Swiss Editorial)',
            'mood' => 'Kertas gading + pita marun-emas + judul monumental navy + pita KUASA HUKUM.',
            'front_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-3\\front_cover.png",
            'mockup_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-3\\mockup_3d.png",
            'mockup_photo_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-3\\mockup_photo.png",
            'is_approved' => true,
        ]);

        // 8. Contoh Data Royalti Penulis & Invoice Manual
        $proj1->update(['current_stage_deadline' => now()->addDays(2)->toDateString()]);
        $proj2->update(['current_stage_deadline' => now()->addDays(5)->toDateString()]);

        if (RoyaltyRecord::count() === 0) {
            RoyaltyRecord::create([
                'project_id' => $proj1->id,
                'book_title' => 'Sujud yang Menuntun',
                'author_name' => 'Tasyah Lestari Amelia, S.Pd., M.Pd.',
                'author_email' => 'tasyah@example.com',
                'channel' => 'Shopee',
                'copies_sold' => 24,
                'unit_price' => 67540,
                'gross_revenue' => 1620960,
                'author_royalty_amount' => 324192,
                'publisher_net_profit' => 1296768,
                'payout_status' => 'Paid',
                'payout_date' => now()->subDays(4)->toDateString(),
                'bank_account_details' => 'BSI 718-xxxx-112 a.n. Tasyah Lestari',
            ]);
            RoyaltyRecord::create([
                'project_id' => $proj1->id,
                'book_title' => 'Dua Jarak yang Bertemu',
                'author_name' => 'Moh. Abdi Anugrah',
                'author_email' => 'abdi@faqihpublishing.com',
                'channel' => 'Website',
                'copies_sold' => 15,
                'unit_price' => 75000,
                'gross_revenue' => 1125000,
                'author_royalty_amount' => 168750,
                'publisher_net_profit' => 956250,
                'payout_status' => 'Pending',
                'bank_account_details' => 'BRI 0112-xxxx-503 a.n. Moh. Abdi Anugrah',
            ]);
        }

        if (ManualInvoice::count() === 0) {
            ManualInvoice::create([
                'invoice_number' => 'INV-FKP/2026/001',
                'invoice_date' => now()->subDays(3)->format('d F Y'),
                'customer_name' => 'Moh. Abdi Anugrah',
                'customer_email' => 'abdi@faqihpublishing.com',
                'customer_phone' => '085155317761',
                'payment_method' => 'Transfer Bank BCA Resmi Redaksi',
                'payment_status' => 'LUNAS',
                'payment_type' => 'PUBLISHING_FEE',
                'book_title' => 'Dua Jarak yang Bertemu',
                'items' => [
                    ['description' => 'Paket Reguler (Best Value) — ISBN, 3 Opsi Sampul, Tata Letak & 15 Eks', 'quantity' => 1, 'unit_price' => 1850000, 'total' => 1850000],
                ],
                'subtotal' => 1850000,
                'discount' => 0,
                'total_amount' => 1850000,
                'notes' => 'Pembayaran terverifikasi lunas oleh Tim Keuangan CV. Faqih Karya Publishing.',
            ]);
            ManualInvoice::create([
                'invoice_number' => 'INV-FKP/2026/002',
                'invoice_date' => now()->format('d F Y'),
                'customer_name' => 'Noviyan Elviyatul Karimah, dkk.',
                'customer_email' => 'noviyan@untidar.ac.id',
                'customer_phone' => '085155317762',
                'payment_method' => 'Transfer Bank Mandiri Resmi Redaksi',
                'payment_status' => 'PENDING',
                'payment_type' => 'AUTHOR_PRINT_ORDER',
                'book_title' => 'Hukum Peradilan Pajak: Kuasa Hukum',
                'items' => [
                    ['description' => 'Order Cetak Tambahan Book Chapter UNESCO (30 Eks @ Rp 32.000)', 'quantity' => 30, 'unit_price' => 32000, 'total' => 960000],
                ],
                'subtotal' => 960000,
                'discount' => 0,
                'total_amount' => 960000,
                'notes' => 'Menunggu konfirmasi bukti transfer cetak eksemplar tambahan.',
            ]);
        }

        if (FinancialExpense::count() === 0) {
            FinancialExpense::create([
                'expense_date' => now()->subDays(6)->toDateString(),
                'category' => 'Percetakan & Kertas',
                'description' => 'Biaya cetak 15 eks Paket Reguler & laminasi softcover doff',
                'amount' => 420000,
                'reference_number' => 'INV/EXP/2026/001',
                'payment_method' => 'Transfer Bank BCA',
                'recorded_by' => 'Super Admin Faqih Publishing',
            ]);
            FinancialExpense::create([
                'expense_date' => now()->subDays(2)->toDateString(),
                'category' => 'Operasional & Server',
                'description' => 'Langganan server cloud, domain & operasional redaksi bulanan',
                'amount' => 350000,
                'reference_number' => 'INV/EXP/2026/002',
                'payment_method' => 'Transfer Bank Mandiri',
                'recorded_by' => 'Super Admin Faqih Publishing',
            ]);
        }
    }
}
