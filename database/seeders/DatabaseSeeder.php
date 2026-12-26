<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Book;
use App\Models\CoverProposal;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\PublishingPackage;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Akun Admin & Penulis Demo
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

        // 2. Paket Penerbitan Resmi Faqih Publishing
        $pkgHemat = PublishingPackage::updateOrCreate(['slug' => 'paket-hemat'], [
            'name' => 'Paket Hemat (Basic)',
            'tagline' => 'Solusi terjangkau bagi penulis pemula yang ingin langsung memiliki buku ber-ISBN.',
            'price' => 950000,
            'original_price' => 1200000,
            'popular' => false,
            'target_author' => 'Penulis Pemula, Mahasiswa, Komunitas Puisi',
            'included_copies' => 5,
            'royalty_percentage' => '100% Royalti Mandiri / 80% Marketplace',
            'turnaround_time' => '10 - 14 Hari Kerja',
            'sort_order' => 1,
            'features' => [
                'Permohonan ISBN Resmi Perpustakaan Nasional',
                'Desain Cover AI + Kurasi Redaksi (3 Bahasa Desain)',
                'Layout Isi Buku Standar A5 / UNESCO',
                'Proofreading EYD V Otomatis + Review Editor',
                'Sertifikat Penulis Resmi CV. Faqih Karya Publishing',
                '5 Eksemplar Buku Cetak Softcover',
                'Listing Shopee & Tokopedia Faqih Store',
                'Mockup 3D Promosi Media Sosial',
            ],
        ]);

        $pkgReguler = PublishingPackage::updateOrCreate(['slug' => 'paket-reguler'], [
            'name' => 'Paket Reguler (Best Value)',
            'tagline' => 'Paket paling populer dengan pendampingan editor, revisi cover interaktif & cetakan lebih banyak.',
            'price' => 1850000,
            'original_price' => 2300000,
            'popular' => true,
            'target_author' => 'Dosen/Akademisi, Book Chapter, Penulis Novel & Motivasi',
            'included_copies' => 15,
            'royalty_percentage' => '100% Royalti Mandiri / 85% Marketplace',
            'turnaround_time' => '14 - 21 Hari Kerja',
            'sort_order' => 2,
            'features' => [
                'Permohonan ISBN & Barcode EAN-13 Resmi Terdaftar',
                '3 Bahasa Desain Cover (Abstrak, Berkarakter, Tipografi) + Revisi',
                'Layout Isi Profesional (Tema Mengikuti Cover + Ornamen Bab)',
                'Editing EYD V Mendalam & Laporan Revisi Transparan',
                'Portal Penulis Real-Time (Pilih Cover, Revisi, ACC Preview)',
                '15 Eksemplar Buku Cetak Softcover Doff/Glossy',
                '1 Eksemplar Wajib Simpan Perpustakaan',
                'Listing Shopee, Tokopedia & Katalog Resmi Web',
                'Promosi Feed & Story Instagram @faqihpublishing',
            ],
        ]);

        PublishingPackage::updateOrCreate(['slug' => 'paket-premium'], [
            'name' => 'Paket Premium (Eksklusif)',
            'tagline' => 'Layanan terpadu kelas VIP lengkap dengan e-ISBN, Google Play Books & promosi intensif.',
            'price' => 3450000,
            'original_price' => 4200000,
            'popular' => false,
            'target_author' => 'Praktisi Bisnis, Guru Besar, Penulis Bestseller',
            'included_copies' => 30,
            'royalty_percentage' => '100% Royalti Mandiri / 90% Marketplace',
            'turnaround_time' => '21 - 30 Hari Kerja',
            'sort_order' => 3,
            'features' => [
                'Permohonan ISBN Cetak & e-ISBN (Digital) Resmi',
                'Desain Cover Ilustrasi Custom Premium + Revisi Unlimited',
                'Layout & Tipografi Khusus Kelas Kolektor',
                'Editing Komprehensif oleh Senior Editor',
                'Penerbitan Versi E-Book Google Play Books',
                '30 Eksemplar Buku Cetak Softcover / Hardcover',
                '2 Eksemplar Wajib Simpan Karya Resmi',
                'Video Trailer Promosi Buku & Press Release Media',
                'Pendampingan Launching & Bedah Buku Online',
            ],
        ]);

        // 3. Katalog Buku Asli Terbitan Faqih Publishing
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
                'synopsis' => 'Panduan komprehensif bagi mahasiswa dan peneliti dalam menguasai metode penelitian bahasa Arab secara kualitatif maupun kuantitatif, mulai dari perumusan masalah hingga penyusunan laporan ilmiah.',
            ],
            [
                'slug' => 'hukum-pemerintahan-daerah',
                'title' => 'Hukum Pemerintahan Daerah',
                'author_name' => 'Tim Penulis Akademik Hukum',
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
                'synopsis' => 'Cetak biru perancangan strategi pembelajaran terpadu yang inovatif, kolaboratif, dan kontekstual bagi guru, dosen, dan praktisi pendidikan modern.',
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
                'synopsis' => 'Mengupas penguatan literasi sains generasi muda menghadapi arus transformasi digital, kecerdasan buatan, dan tantangan berpikir kritis abad ke-21.',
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

        // 4. Artikel Edukasi Penerbitan
        Article::updateOrCreate(['slug' => 'panduan-pengajuan-isbn-resmi-2026'], [
            'title' => 'Panduan Lengkap Syarat & Tata Cara Pengajuan ISBN Resmi Perpusnas 2026',
            'category' => 'ISBN',
            'author' => 'Tim Redaksi Faqih Publishing',
            'author_role' => 'Divisi Legalitas & ISBN',
            'read_time' => '5 Menit Baca',
            'excerpt' => 'Memahami 12 syarat wajib Perpustakaan Nasional RI mulai dari ketebalan minimal 49 halaman, blok KDT, hingga Daftar Isi sinkron agar pengajuan ISBN langsung disetujui.',
            'content' => "International Standard Book Number (ISBN) adalah kode identitas resmi 13 digit dari Perpustakaan Nasional RI.\n\nSyarat utama agar naskah lolos verifikasi Perpusnas:\n1. Ketebalan minimal 49 halaman isi di luar halaman judul.\n2. Kelengkapan preliminaries: Halaman Judul, Balik Judul (Verso) + Blok KDT, Kata Pengantar, dan Daftar Isi dengan nomor halaman akurat.\n3. Bebas NIM/identitas tugas kuliah pada buku ajar/book chapter.\n4. Surat Pernyataan Keaslian Karya bermaterai Rp10.000.\n\nDi Faqih Publishing, seluruh pemeriksaan 12 syarat ini diaudit otomatis oleh AI Agent sebelum diajukan ke portal Perpusnas RI.",
            'published_at' => now()->subDays(5),
        ]);

        Article::updateOrCreate(['slug' => 'tips-memilih-desain-cover-buku-bestseller'], [
            'title' => '3 Bahasa Desain Cover Bestseller: Abstrak, Berkarakter, atau Permainan Tipografi?',
            'category' => 'Desain Cover',
            'author' => 'Tim Kreatif Faqih Publishing',
            'author_role' => 'Art Director',
            'read_time' => '4 Menit Baca',
            'excerpt' => 'Bagaimana memilih pendekatan desain sampul yang tepat untuk novel, buku motivasi, hingga buku referensi akademik agar langsung memikat pembaca.',
            'content' => "Cover adalah gerbang pertama buku Anda.\n\nDi Faqih Publishing, setiap penulis langsung menerima 3 bahasa desain berbeda untuk dipilih & direvisi lewat Portal Penulis:\n1. Bahasa Desain Abstrak & Simbolik — kuat di nuansa emosional dan cocok untuk sastra modern maupun buku hukum.\n2. Bahasa Desain Berkarakter — menghidupkan tokoh dan latar cerita secara langsung.\n3. Bahasa Desain Permainan Tipografi — menonjolkan judul secara megah dan elegan khas penerbit mayor.",
            'published_at' => now()->subDays(2),
        ]);

        // 5. Proyek AI Nyata #1: Dua Jarak yang Bertemu (Menunggu Pilihan Cover Penulis — 3 Bahasa Desain!)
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
            'status' => 'MENUNGGU_PILIHAN_PENULIS',
            'manuscript_docx_path' => 'D:\\anti\\Faqih Publishing\\Dua jarak yang bertemu.docx',
            'notes' => 'AI Agent 0 telah membuatkan 3 Bahasa Desain Cover (Abstrak, Berkarakter, Permainan Tipografi). Silakan pilih atau ajukan revisi di Portal Penulis.',
        ]);

        if ($proj1->proposals()->count() === 0) {
            CoverProposal::create([
                'project_id' => $proj1->id,
                'version' => 'v1',
                'option_id' => 'option-1',
                'design_language' => 'ABSTRAK',
                'name' => 'Bahasa Desain 1 — Abstrak & Simbolik Puitis',
                'mood' => 'Lukisan impasto arus biru malam & oranye terakota berdaun emas bertemu di tengah dengan tipografi Playfair Display + Fairytales Script.',
                'front_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-1\\front_cover.png",
                'mockup_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-1\\mockup_3d.png",
                'art_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-1\\art_bg.png",
            ]);
            CoverProposal::create([
                'project_id' => $proj1->id,
                'version' => 'v1',
                'option_id' => 'option-2',
                'design_language' => 'KARAKTER',
                'name' => 'Bahasa Desain 2 — Ilustrasi Berkarakter (Jendela Senja Palu)',
                'mood' => 'Ilustrasi Abii & Uya berdoa di jendela ukir pesisir senja Palu + lentera & raket badminton dengan tipografi berlapis megah.',
                'front_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-2\\front_cover.png",
                'mockup_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-2\\mockup_3d.png",
                'art_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-2\\art_bg.png",
            ]);
            CoverProposal::create([
                'project_id' => $proj1->id,
                'version' => 'v1',
                'option_id' => 'option-3',
                'design_language' => 'TIPOGRAFI',
                'name' => 'Bahasa Desain 3 — Permainan Tipografi Megah',
                'mood' => 'Kertas editorial gading dengan jarak visual kata DUA & JARAK dijembatani busur emas hingga menyatu di Bertemu.',
                'front_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-3\\front_cover.png",
                'mockup_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-3\\mockup_3d.png",
                'art_path' => "$agentRoot\\projects\\dua-jarak-3bahasa\\covers\\v1\\option-3\\art_bg.png",
            ]);
            ProjectLog::create([
                'project_id' => $proj1->id,
                'actor' => 'Agent 0 (Cover AI)',
                'action' => 'PROPOSE_COVERS',
                'message' => 'Berhasil menghasilkan 3 Bahasa Desain Cover (Abstrak, Berkarakter, Permainan Tipografi) + Mockup 3D untuk dipilih penulis.',
            ]);
        }

        // 6. Proyek AI Nyata #2: Book Chapter Hukum Peradilan Pajak (Sudah Layout + Paket Perpusnas 12/12!)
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
            'qc_verdict' => 'LOLOS QC — 227 Footnote & 4 Tabel Utuh (UNESCO 155×230mm)',
            'perpusnas_verdict' => '✅ LAYAK PENGAJUAN ISBN PERPUSNAS RI (vi + 324 hlm.)',
            'notes' => 'Cover Tipografi Swiss Editorial disetujui. Layout UNESCO + Daftar Isi Otomatis + Paket Berkas Perpusnas siap diunggah.',
        ]);

        if ($proj2->proposals()->count() === 0) {
            CoverProposal::create([
                'project_id' => $proj2->id,
                'version' => 'v1',
                'option_id' => 'option-1',
                'design_language' => 'ABSTRAK',
                'name' => 'Bahasa Desain 1 — Abstrak Simbolik Akademik (Struktur & Neraca)',
                'mood' => 'Biru dongker hukum otoritatif + neraca keadilan emas + tipografi monumental.',
                'front_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-1\\front_cover.png",
                'mockup_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-1\\mockup_3d.png",
            ]);
            CoverProposal::create([
                'project_id' => $proj2->id,
                'version' => 'v1',
                'option_id' => 'option-2',
                'design_language' => 'KARAKTER',
                'name' => 'Bahasa Desain 2 — Visual Peradilan (Pilar & Kuasa Hukum)',
                'mood' => 'Pilar gedung peradilan & siluet kuasa hukum dalam palet marun-navy-emas.',
                'front_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-2\\front_cover.png",
                'mockup_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-2\\mockup_3d.png",
            ]);
            CoverProposal::create([
                'project_id' => $proj2->id,
                'version' => 'v1',
                'option_id' => 'option-3',
                'design_language' => 'TIPOGRAFI',
                'name' => 'Bahasa Desain 3 — Permainan Tipografi Akademik (Swiss Editorial)',
                'mood' => 'Kertas gading + pita marun-emas + judul monumental navy + pita KUASA HUKUM.',
                'front_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-3\\front_cover.png",
                'mockup_path' => "$agentRoot\\projects\\peradilan-pajak-kuasa-hukum\\covers\\v1\\option-3\\mockup_3d.png",
                'is_approved' => true,
            ]);
            ProjectLog::create([
                'project_id' => $proj2->id,
                'actor' => 'Agent 5 (Perpusnas ISBN)',
                'action' => 'PERPUSNAS_READY',
                'message' => 'Layout UNESCO 330 halaman (227 footnote utuh), Auto-Daftar Isi, Cover Full Wrap (Spine 15,22 mm), dan Paket Berkas Perpusnas siap unggah!',
            ]);
        }
    }
}
