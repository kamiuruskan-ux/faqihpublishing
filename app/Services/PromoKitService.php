<?php

namespace App\Services;

use App\Models\ManuscriptProject;
use Illuminate\Support\Str;

class PromoKitService
{
    public static function generate(ManuscriptProject $project, int $sellingPrice = 85000): array
    {
        $cms = CmsConfigService::all();
        $title = $project->title;
        $author = $project->author_name;
        $slug = $project->slug ?: Str::slug($title);
        $pages = $project->actual_pages ? "{$project->actual_pages} halaman" : '± 150 halaman';
        $size = $project->book_size === 'unesco' ? 'UNESCO (15,5 × 23 cm)' : 'A5 (14,8 × 21 cm)';
        $isbn = $project->isbn_code ?: 'Dalam Proses ISBN Resmi Perpusnas RI';
        $priceRp = 'Rp ' . number_format($sellingPrice, 0, ',', '.');
        $webUrl = url('/buku/' . $slug);
        $waDisplay = $cms['phone'] ?? '0851-5531-7760';
        $company = $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing';
        $tagSlug = preg_replace('/[^a-zA-Z0-9]+/', '', $title) ?: 'BukuBaru';

        $blurb = trim((string) $project->notes);
        if (strlen($blurb) < 30) {
            $blurb = "Karya terbaru dari {$author} yang menghadirkan perenungan jujur, hangat, dan dekat dengan keseharian pembaca. Ditulis dengan bahasa yang mengalir dan menenangkan.";
        }
        $shortBlurb = Str::limit(preg_replace('/\s+/', ' ', $blurb), 280);
        $mainQuote = "Setiap lembar dalam \"{$title}\" mengajak kita berhenti sejenak, merenung dengan tenang, dan menemukan makna baru dalam hidup.";

        $igCaption = "Pernah merasa butuh satu buku yang rasanya seperti diajak bicara jujur dari hati ke hati?\n\n"
            . "\"{$mainQuote}\"\n\n"
            . "Hadir terbitan terbaru {$company}:\n"
            . "📖 {$title}\n"
            . "✍️ Karya: {$author}\n\n"
            . "{$shortBlurb}\n\n"
            . "📌 Spesifikasi Buku:\n"
            . "• Ukuran: {$size}\n"
            . "• Tebal: {$pages}\n"
            . "• Harga Resmi: {$priceRp}\n"
            . "• Legalitas: {$isbn}\n\n"
            . "🛒 Pesan buku original langsung di:\n"
            . "{$webUrl}\n"
            . "atau WhatsApp Redaksi: {$waDisplay}\n\n"
            . "#FaqihPublishing #{$tagSlug} #BukuBaru #RekomendasiBuku #LiterasiIndonesia #BukuOriginal #PenerbitBuku #BookstagramIndonesia #InspirasiDariHati";

        $reelsScript = "[DURASI: 35–45 DETIK | FORMAT: VERTIKAL 9:16]\n\n"
            . "• 00:00–00:04 (HOOK — Visual: Close-up Foto Studio buku \"{$title}\" di meja kayu terang)\n"
            . "  Teks Layar: \"Kalau kamu lagi butuh bacaan yang tenang tapi ngena...\"\n"
            . "  Voice-Over: \"Ada satu buku baru yang sejak halaman pertama langsung bikin kita berhenti sejenak.\"\n\n"
            . "• 00:04–00:15 (ISI — Visual: Tangan membalik halaman isi buku secara perlahan)\n"
            . "  Teks Layar: \"{$title} — karya {$author}\"\n"
            . "  Voice-Over: \"{$shortBlurb}\"\n\n"
            . "• 00:15–00:28 (KUTIPAN — Visual: Zoom kutipan pilihan dengan musik akustik lembut)\n"
            . "  Teks Layar: \"{$mainQuote}\"\n"
            . "  Voice-Over: \"Salah satu pesan yang paling membekas dari buku ini adalah bagaimana kita berdamai dan melangkah lebih jernih.\"\n\n"
            . "• 00:28–00:40 (CTA — Visual: Tampilkan sampul penuh + harga {$priceRp})\n"
            . "  Teks Layar: \"Original di faqihpublishing.web.id\"\n"
            . "  Voice-Over: \"Buku {$title} terbitan Faqih Publishing sudah bisa kamu miliki sekarang. Klik tautan di bio atau pesan langsung di website kami.\"";

        $carouselSlides = implode("\n\n---\n\n", [
            "SLIDE 1 (Cover Hook):\nJudul Besar: \"{$title}\"\nSubjudul: Mengapa buku karya {$author} ini layak masuk daftar bacaanmu bulan ini? (Geser →)",
            "SLIDE 2 (Kutipan Pembuka):\n\"{$mainQuote}\"\n— {$title}",
            "SLIDE 3 (Sekilas Isi Buku):\n{$shortBlurb}",
            "SLIDE 4 (Keunggulan Edisi Cetak Resmi):\n• Kertas Bookpaper 55gr ringan & nyaman di mata\n• Tata letak editorial bersih standar penerbit mayor\n• Sampul laminasi doff elegan & legalitas {$isbn}",
            "SLIDE 5 (Cocok Untuk Siapa?):\n• Pembaca yang menyukai bacaan jujur, tenang, dan reflektif\n• Hadiah bermakna untuk keluarga, sahabat, atau rekan kerja\n• Koleksi rak literasi pribadi maupun perpustakaan",
            "SLIDE 6 (Cara Pemesanan):\nMiliki Buku Original \"{$title}\"\nHarga Resmi: {$priceRp} ({$size} • {$pages})\n🌐 {$webUrl}\n💬 WA Redaksi: {$waDisplay} | @faqihpublishing",
        ]);

        $waBroadcast = "Assalamu'alaikum / Halo Sahabat Literasi 👋\n\n"
            . "Alhamdulillah, telah terbit karya terbaru dari *{$company}*:\n\n"
            . "📘 *{$title}*\n"
            . "✍️ Penulis: *{$author}*\n"
            . "📏 Ukuran: {$size} | {$pages}\n"
            . "🏷️ Harga Resmi: *{$priceRp}*\n\n"
            . "{$shortBlurb}\n\n"
            . "Dapatkan buku original cetakan resmi langsung melalui:\n"
            . "🌐 {$webUrl}\n"
            . "💬 Atau balas pesan ini untuk pemesanan cepat (pengiriman ke seluruh Indonesia).\n\n"
            . "Terima kasih telah mendukung karya literasi Indonesia! 🙏";

        $marketplaceDesc = "BUKU ORIGINAL 100% — LANGSUNG DARI PENERBIT RESMI {$company}\n\n"
            . "Judul Buku: {$title}\n"
            . "Penulis: {$author}\n"
            . "Penerbit: {$company} (Faqih Publishing)\n"
            . "Ukuran: {$size}\n"
            . "Jumlah Halaman: {$pages}\n"
            . "Kertas Isi: Bookpaper 55gr Premium (Ringan & Nyaman di Mata)\n"
            . "Sampul: Soft Cover Laminasi Doff Elegan\n"
            . "Legalitas: {$isbn}\n\n"
            . "=== TENTANG BUKU ===\n"
            . "{$blurb}\n\n"
            . "=== KEUNGGULAN BELANJA LANGSUNG DI PENERBIT ===\n"
            . "✅ 100% Buku Baru & Original (Bukan Bajakan/KW)\n"
            . "✅ Packing Aman Berlapis Bubble Wrap\n"
            . "✅ Mendukung Langsung Hak Royalti Penulis Resmi\n"
            . "✅ Melayani Pembelian Satuan, Perpustakaan, maupun Grosir\n\n"
            . "Stok tersedia & siap kirim. Silakan langsung diorder!";

        $blogArticle = [
            'title' => "Ulasan Buku \"{$title}\" Karya {$author}: Bacaan Hangat & Bermakna Terbitan Faqih Publishing",
            'category' => 'Rilis Buku',
            'excerpt' => Str::limit($shortBlurb, 190),
            'content' => "{$company} resmi menghadirkan karya literasi terbaru berjudul \"{$title}\" karya {$author}. "
                . "Hadir dalam format {$size} setebal {$pages}, buku ini dirancang dengan tata letak interior yang nyaman dibaca serta sampul editorial yang tenang dan memikat.\n\n"
                . "Sekilas Tentang Isi Buku\n{$blurb}\n\n"
                . "Kutipan Berkesan\n\"{$mainQuote}\"\n\n"
                . "Cara Mendapatkan Edisi Original\nBuku \"{$title}\" dapat dipesan secara resmi seharga {$priceRp} melalui Katalog Online Faqih Publishing ({$webUrl}) maupun kanal marketplace resmi kami. Setiap pembelian edisi resmi menjamin kualitas cetak original sekaligus mendukung langsung keberlangsungan karya penulis.",
        ];

        return [
            'title' => $title,
            'author' => $author,
            'price' => $sellingPrice,
            'generated_at' => now()->format('d M Y H:i'),
            'ig_caption' => $igCaption,
            'reels_script' => $reelsScript,
            'carousel_slides' => $carouselSlides,
            'wa_broadcast' => $waBroadcast,
            'marketplace_desc' => $marketplaceDesc,
            'blog_article' => $blogArticle,
        ];
    }
}
