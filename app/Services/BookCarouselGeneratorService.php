<?php

namespace App\Services;

use Illuminate\Support\Str;
use ZipArchive;

class BookCarouselGeneratorService
{
    /**
     * Ekstrak teks, jumlah halaman, ISBN, kategori otomatis, sinopsis, dan 3 kutipan/intisari terbaik dari PDF/DOCX/TXT.
     */
    public static function analyzeManuscript(?string $path, string $title = '', string $author = '', string $style = 'quotes', string $fallbackSynopsis = ''): array
    {
        $rawText = '';
        $pageCount = null;
        $isbn = null;

        if ($path && file_exists($path)) {
            $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
            if ($ext === 'docx') {
                [$rawText, $pageCount] = self::extractFromDocx($path);
            } elseif ($ext === 'pdf') {
                [$rawText, $pageCount] = self::extractFromPdf($path);
            } else {
                $rawText = (string) @file_get_contents($path);
            }
        }

        // Deteksi ISBN-13 dari isi naskah (contoh: 978-623-xxx-xxx-x)
        if ($rawText !== '') {
            if (preg_match('/(?:ISBN(?:-13)?\s*[:\-]?\s*)?(97[89][-\s]?\d{1,5}[-\s]?\d{1,7}[-\s]?\d{1,7}[-\s]?\d)/i', $rawText, $m)) {
                $cleanIsbn = preg_replace('/\s+/', '-', trim($m[1]));
                $digits = preg_replace('/\D/', '', $cleanIsbn);
                if (strlen($digits) === 13) {
                    $isbn = $cleanIsbn;
                }
            }
        }

        // Estimasi halaman jika belum terdeteksi dari metadata PDF/DOCX
        if (!$pageCount && $rawText !== '') {
            $words = str_word_count(strip_tags($rawText));
            if ($words > 300) {
                $pageCount = max(40, (int) round($words / 240));
            }
        }

        $category = self::detectCategory($title . "\n" . mb_substr($rawText, 0, 12000) . "\n" . $fallbackSynopsis);
        $highlights = self::extractHighlights($rawText, $title, $author, $style, $fallbackSynopsis);
        $synopsis = self::extractSynopsis($rawText, $title, $author, $fallbackSynopsis);

        return [
            'page_count' => $pageCount,
            'isbn' => $isbn,
            'category' => $category,
            'synopsis' => $synopsis,
            'highlights' => $highlights,
            'has_extracted_text' => mb_strlen(trim($rawText)) > 150,
        ];
    }

    /**
     * Potong teks hanya di akhir kalimat utuh (tidak pernah memotong di tengah kata seperti "...s...").
     */
    public static function trimToWholeSentence(string $text, int $maxLen = 220): string
    {
        $clean = trim(preg_replace('/\s+/', ' ', $text));
        if (mb_strlen($clean) <= $maxLen) {
            return $clean;
        }
        $sentences = preg_split('/(?<=[.!?])\s+/', $clean) ?: [];
        $out = '';
        foreach ($sentences as $s) {
            $s = trim($s);
            if ($s === '') continue;
            if ($out === '') {
                if (mb_strlen($s) <= $maxLen) {
                    $out = $s;
                } else {
                    // Potong di batas kata terakhir + titik rapi
                    $cut = mb_substr($s, 0, $maxLen - 1);
                    $lastSpace = mb_strrpos($cut, ' ');
                    return rtrim($lastSpace ? mb_substr($cut, 0, $lastSpace) : $cut, " ,;:-") . '.';
                }
            } elseif (mb_strlen($out . ' ' . $s) <= $maxLen) {
                $out .= ' ' . $s;
            } else {
                break;
            }
        }
        return $out !== '' ? $out : $clean;
    }

    /**
     * Susun caption Instagram & Facebook yang kontekstual sesuai isi buku + link langsung halaman buku (anti-duplikasi & anti-potong kata).
     */
    public static function buildCaption(
        string $bookTitle,
        string $bookAuthor,
        string $bookUrl,
        string $style,
        string $category,
        string $synopsis,
        array $highlights
    ): string {
        $isTakeaways = $style === 'takeaways';
        $lead = $isTakeaways
            ? "🎓 3 Intisari Penting dari Buku \"{$bookTitle}\""
            : "📚 3 Kutipan Pilihan dari Buku \"{$bookTitle}\"";

        $authorLine = $bookAuthor !== '' ? "\n✍️ Karya: {$bookAuthor}" : '';
        $shortSyn = self::trimToWholeSentence($synopsis, 260);

        $teaser = '';
        if (!empty($highlights[0])) {
            $h0 = self::trimToWholeSentence((string) $highlights[0], 220);
            similar_text(mb_strtolower($shortSyn), mb_strtolower($h0), $pct);
            if ($pct < 55) {
                $teaser = "\n\n“{$h0}”";
            }
        }

        $catTag = '#' . preg_replace('/[^A-Za-z0-9]/', '', $category ?: 'LiterasiIndonesia');
        $titleTag = '#' . Str::limit(preg_replace('/[^A-Za-z0-9]/', '', Str::title($bookTitle)), 26, '');

        return "{$lead}{$authorLine}\n\n"
            . "{$shortSyn}{$teaser}\n\n"
            . "Geser slide untuk menyimak petikan lengkapnya, lalu simpan postingan ini agar bisa dibaca ulang kapan saja.\n\n"
            . "📖 Miliki buku cetaknya sekarang langsung di halaman resmi kami:\n"
            . "🌐 {$bookUrl}\n\n"
            . "#FaqihPublishing {$titleTag} {$catTag} #SorotanLiterasi #KutipanBuku #PenerbitBukuIndonesia";
    }

    /**
     * Render 5 slide Carousel 1080x1350 (4:5) secara instan di server via PHP GD + TTF Editorial Fonts.
     *
     * @return array<int, string> Daftar URL publik HTTPS 5 slide yang siap dipublikasikan ke IG & FB.
     */
    public static function renderSlides(array $opts): array
    {
        if (!function_exists('imagecreatetruecolor') || !function_exists('imagettftext')) {
            return [];
        }

        $bookTitle = trim((string) ($opts['book_title'] ?? 'Buku Pilihan'));
        $bookAuthor = trim((string) ($opts['book_author'] ?? 'Penulis Faqih Publishing'));
        $style = (string) ($opts['carousel_style'] ?? 'quotes');
        $bookUrl = trim((string) ($opts['book_url'] ?? (rtrim((string) config('app.url'), '/') . '/katalog')));
        $displayUrl = preg_replace('#^https?://#i', '', $bookUrl);
        $highlights = array_values(array_slice($opts['highlights'] ?? [], 0, 3));
        while (count($highlights) < 3) {
            $highlights[] = "Setiap halaman dalam buku {$bookTitle} ditulis untuk menghadirkan wawasan dan manfaat yang terus mengalir bagi pembacanya.";
        }
        $coverPath = $opts['cover_path'] ?? null;

        $palette = self::extractPaletteFromCover($coverPath);
        $fonts = self::resolveFonts();

        $outDir = public_path('promo-media');
        if (!is_dir($outDir)) {
            mkdir($outDir, 0755, true);
        }

        $slug = Str::limit(Str::slug($bookTitle) ?: 'buku', 42, '');
        $stamp = date('Ymd_His') . '_' . Str::random(4);
        $baseUrl = rtrim((string) config('app.url'), '/');
        $urls = [];

        // Slide 1: Hook
        $s1File = "carousel_{$slug}_{$stamp}_s1.jpg";
        self::renderHookSlide($outDir . DIRECTORY_SEPARATOR . $s1File, $bookTitle, $bookAuthor, $style, $palette, $fonts);
        $urls[] = "{$baseUrl}/promo-media/{$s1File}";

        // Slides 2–4: 3 Kutipan / Intisari Asli
        foreach ($highlights as $i => $quote) {
            $num = $i + 1;
            $sFile = "carousel_{$slug}_{$stamp}_s" . ($num + 1) . ".jpg";
            self::renderQuoteSlide($outDir . DIRECTORY_SEPARATOR . $sFile, $quote, $num, $bookTitle, $bookAuthor, $style, $palette, $fonts);
            $urls[] = "{$baseUrl}/promo-media/{$sFile}";
        }

        // Slide 5: Authentic Book Cover + Direct Book Link CTA
        $s5File = "carousel_{$slug}_{$stamp}_s5.jpg";
        self::renderCtaSlide($outDir . DIRECTORY_SEPARATOR . $s5File, $bookTitle, $bookAuthor, $displayUrl, $coverPath, $palette, $fonts);
        $urls[] = "{$baseUrl}/promo-media/{$s5File}";

        return $urls;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Ekstraksi Naskah (DOCX & PDF)
    // ─────────────────────────────────────────────────────────────────────────

    protected static function extractFromDocx(string $path): array
    {
        $text = '';
        $pages = null;
        $zip = new ZipArchive();
        if ($zip->open($path) === true) {
            $xml = $zip->getFromName('word/document.xml');
            if (is_string($xml)) {
                $xml = preg_replace('/<\/w:p>/', "\n", $xml);
                $text = html_entity_decode(strip_tags($xml), ENT_QUOTES | ENT_XML1, 'UTF-8');
            }
            $appXml = $zip->getFromName('docProps/app.xml');
            if (is_string($appXml) && preg_match('/<Pages>(\d+)<\/Pages>/i', $appXml, $m)) {
                $p = (int) $m[1];
                if ($p >= 20) {
                    $pages = $p;
                }
            }
            $zip->close();
        }
        return [$text, $pages];
    }

    protected static function extractFromPdf(string $path): array
    {
        $text = '';
        $pages = null;

        // 1. Coba pdfinfo & pdftotext bila tersedia di server Linux (CloudPanel)
        if (function_exists('shell_exec') && !app()->runningUnitTests()) {
            $escaped = escapeshellarg($path);
            $info = @shell_exec("pdfinfo {$escaped} 2>/dev/null");
            if (is_string($info) && preg_match('/Pages:\s+(\d+)/i', $info, $m)) {
                $pages = (int) $m[1];
            }
            $extracted = @shell_exec("pdftotext -f 1 -l 40 {$escaped} - 2>/dev/null");
            if (is_string($extracted) && mb_strlen(trim($extracted)) > 100) {
                $text = $extracted;
            }
        }

        // 2. Pure-PHP PDF Fallback (selalu jalan di Windows & Linux tanpa dependensi tambahan)
        $raw = @file_get_contents($path);
        if (is_string($raw) && $raw !== '') {
            if (!$pages) {
                if (preg_match_all('/\/Type\s*\/Page\b(?!s)/', $raw, $m) && count($m[0]) >= 5) {
                    $pages = count($m[0]);
                } elseif (preg_match_all('/\/Count\s+(\d+)/', $raw, $m)) {
                    $counts = array_map('intval', $m[1]);
                    $maxCount = max($counts);
                    if ($maxCount >= 5) {
                        $pages = $maxCount;
                    }
                }
            }

            if (mb_strlen(trim($text)) < 150) {
                $chunks = [];
                if (preg_match_all('/stream\r?\n(.*?)\r?\nendstream/s', $raw, $streams)) {
                    $limit = min(count($streams[1]), 140);
                    for ($i = 0; $i < $limit; $i++) {
                        $decoded = @gzuncompress($streams[1][$i]);
                        if ($decoded === false) {
                            $decoded = $streams[1][$i];
                        }
                        if (strpos($decoded, 'Tj') === false && strpos($decoded, 'TJ') === false) {
                            continue;
                        }
                        if (preg_match_all('/\(([^()\\\\]*(?:\\\\.[^()\\\\]*)*)\)/', $decoded, $parens)) {
                            $line = implode('', array_map(fn ($s) => stripcslashes($s), $parens[1]));
                            $line = preg_replace('/[^\x20-\x7E\x{00A0}-\x{024F}\n]/u', ' ', $line);
                            if (mb_strlen(trim($line)) > 12) {
                                $chunks[] = trim($line);
                            }
                        }
                    }
                }
                if (!empty($chunks)) {
                    $text = implode("\n", $chunks);
                }
            }
        }

        return [$text, $pages];
    }

    protected static function detectCategory(string $sample): string
    {
        $lower = mb_strtolower($sample);
        $rules = [
            'Keislaman & Refleksi' => ['doa', 'zikir', 'dzikir', 'sujud', 'allah', 'rasulullah', 'ibadah', 'al-qur', 'iman', 'akhlak', 'shalat', 'sholat', 'santri', 'pesantren', 'ramadhan', 'munajat', 'takwa'],
            'Hukum & Ekonomi' => ['pajak', 'hukum', 'peradilan', 'undang-undang', 'pidana', 'perdata', 'ekonomi', 'manajemen', 'pemasaran', 'bisnis', 'investasi', 'keuangan', 'konsumen'],
            'Pendidikan & Ajar' => ['pembelajaran', 'kurikulum', 'peserta didik', 'mahasiswa', 'pendidikan', 'pedagogik', 'sekolah', 'guru', 'dosen', 'buku ajar', 'modul ajar'],
            'Akademik & Referensi' => ['penelitian', 'metodologi', 'hipotesis', 'empiris', 'tinjauan pustaka', 'variabel', 'responden', 'kualitatif', 'kuantitatif', 'monograf'],
            'Fiksi & Sastra' => ['senja', 'rindu', 'air mata', 'langkahnya', 'tatapan', 'novel', 'cerpen', 'puisi', 'prolog', 'epilog', 'hatiku'],
            'Pengembangan Diri' => ['kebiasaan', 'produktivitas', 'motivasi', 'kepemimpinan', 'tujuan hidup', 'mindset', 'karakter', 'sukses'],
        ];

        $bestCat = 'Pengembangan Diri';
        $bestScore = 0;
        foreach ($rules as $cat => $keywords) {
            $score = 0;
            foreach ($keywords as $kw) {
                $score += substr_count($lower, $kw);
            }
            if ($score > $bestScore) {
                $bestScore = $score;
                $bestCat = $cat;
            }
        }
        return $bestCat;
    }

    protected static function extractSynopsis(string $rawText, string $title, string $author, string $fallback): string
    {
        if (trim($fallback) !== '') {
            return trim($fallback);
        }
        $lines = self::cleanParagraphs($rawText);
        foreach ($lines as $p) {
            if (mb_strlen($p) >= 120 && mb_strlen($p) <= 450 && preg_match('/\b(buku ini|karya ini|hadir|mengajak|membahas|menuntun)\b/i', $p)) {
                return $p;
            }
        }
        return "Buku \"{$title}\"" . ($author ? " karya {$author}" : '') . ' terbitan resmi CV. Faqih Karya Publishing. Tersedia untuk pemesanan langsung melalui katalog resmi website.';
    }

    protected static function extractHighlights(string $rawText, string $title, string $author, string $style, string $fallbackSynopsis): array
    {
        $paragraphs = self::cleanParagraphs($rawText);
        $candidates = [];

        foreach ($paragraphs as $p) {
            // Pecah menjadi kalimat utuh atau ambil paragraf ringkas yang kuat
            if (mb_strlen($p) >= 75 && mb_strlen($p) <= 230) {
                $candidates[] = $p;
            } elseif (mb_strlen($p) > 230) {
                $sentences = preg_split('/(?<=[.!?])\s+/', $p) ?: [];
                $buf = '';
                foreach ($sentences as $s) {
                    $s = trim($s);
                    if ($s === '') continue;
                    if (mb_strlen($buf . ' ' . $s) <= 220) {
                        $buf = trim($buf . ' ' . $s);
                    } else {
                        if (mb_strlen($buf) >= 75) $candidates[] = $buf;
                        $buf = $s;
                    }
                }
                if (mb_strlen($buf) >= 75 && mb_strlen($buf) <= 230) {
                    $candidates[] = $buf;
                }
            }
        }

        // Skor kandidat: utamakan kalimat reflektif/bermakna, hindari daftar isi, copyright, nomor halaman
        $scored = [];
        foreach ($candidates as $idx => $c) {
            if (preg_match('/(\.{4,}|daftar isi|hak cipta|cetakan pertama|isbn|penerbit|layout|desain cover|persembahan|terima kasih|http|www\.|@)/i', $c)) {
                continue;
            }
            if (preg_match('/^\d+[\.\)]\s/', $c)) {
                continue;
            }
            $score = 10;
            if (mb_strlen($c) >= 95 && mb_strlen($c) <= 195) $score += 12;
            if (preg_match('/\b(hati|jiwa|ilmu|doa|hidup|makna|cahaya|tenang|kebaikan|hikmah|kunci|penting|prinsip|tujuan|harapan|sabar|ikhlas|perjalanan|belajar)\b/i', $c)) {
                $score += 15;
            }
            if (preg_match('/[.!?]$/', $c)) $score += 5;
            $scored[] = ['text' => $c, 'score' => $score, 'pos' => $idx];
        }

        usort($scored, fn ($a, $b) => $b['score'] <=> $a['score']);

        $picked = [];
        foreach ($scored as $item) {
            $dup = false;
            foreach ($picked as $existing) {
                similar_text(mb_strtolower($existing), mb_strtolower($item['text']), $pct);
                if ($pct > 45) {
                    $dup = true;
                    break;
                }
            }
            if (!$dup) {
                $picked[] = $item['text'];
            }
            if (count($picked) >= 3) {
                break;
            }
        }

        // Fallback elegan bila naskah belum ada / berupa PDF scan gambar (selalu kalimat utuh, tidak pernah terpotong!)
        if (count($picked) < 3) {
            $syn = self::trimToWholeSentence($fallbackSynopsis, 210);
            $defaults = $style === 'takeaways'
                ? [
                    $syn !== '' ? $syn : "Buku \"{$title}\" menyajikan kerangka pemikiran sistematis yang mudah diterapkan dalam praktik akademik maupun keseharian.",
                    "Setiap bab disusun runtut dengan rujukan terpercaya sehingga relevan sebagai bahan bacaan, referensi ilmiah, sekaligus panduan praktis.",
                    "Karya {$author} ini mengajak pembaca melihat persoalan lebih jernih dan menemukan solusi yang terukur.",
                ]
                : [
                    $syn !== '' ? $syn : "Buku \"{$title}\" hadir sebagai sahabat perenungan yang menemani pembaca menemukan ketenangan dan kejernihan hati.",
                    "Setiap kalimat di dalamnya ditulis dengan bahasa yang lembut, hangat, namun menyimpan kedalaman makna untuk direnungkan.",
                    "Sebuah warisan aksara dari {$author} yang layak disimpan, dibaca perlahan, dan dibagikan manfaatnya.",
                ];
            foreach ($defaults as $d) {
                if (count($picked) < 3) {
                    $picked[] = $d;
                }
            }
        }

        return array_slice($picked, 0, 3);
    }

    protected static function cleanParagraphs(string $rawText): array
    {
        if (trim($rawText) === '') {
            return [];
        }
        $lines = preg_split('/\r?\n+/', $rawText) ?: [];
        $out = [];
        foreach ($lines as $l) {
            $l = trim(preg_replace('/\s+/', ' ', $l));
            if (mb_strlen($l) >= 40) {
                $out[] = $l;
            }
        }
        return $out;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // PHP GD Editorial Slide Renderer (1080 x 1350 — Instagram 4:5)
    // ─────────────────────────────────────────────────────────────────────────

    protected static function resolveFonts(): array
    {
        $serif = resource_path('fonts/PlayfairDisplay-Bold.ttf');
        $italic = resource_path('fonts/Lora-Italic.ttf');
        $sans = resource_path('fonts/PlusJakartaSans-Regular.ttf');

        $linuxFallbacks = [
            '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',
            '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',
            'C:\\Windows\\Fonts\\georgiab.ttf',
        ];
        $fallbackSerif = collect($linuxFallbacks)->first(fn ($p) => file_exists($p)) ?: $serif;

        return [
            'serif' => file_exists($serif) ? $serif : $fallbackSerif,
            'italic' => file_exists($italic) ? $italic : $fallbackSerif,
            'sans' => file_exists($sans) ? $sans : $fallbackSerif,
        ];
    }

    protected static function extractPaletteFromCover(?string $coverPath): array
    {
        $accent = [118, 126, 95]; // Default sage-olive editorial
        if ($coverPath && file_exists($coverPath)) {
            $bin = @file_get_contents($coverPath);
            $img = $bin ? @imagecreatefromstring($bin) : false;
            if ($img) {
                $w = imagesx($img);
                $h = imagesy($img);
                $rSum = 0; $gSum = 0; $bSum = 0; $n = 0;
                for ($y = (int) ($h * 0.2); $y < (int) ($h * 0.8); $y += max(1, (int) ($h / 16))) {
                    for ($x = (int) ($w * 0.2); $x < (int) ($w * 0.8); $x += max(1, (int) ($w / 16))) {
                        $rgb = imagecolorat($img, $x, $y);
                        $r = ($rgb >> 16) & 0xFF;
                        $g = ($rgb >> 8) & 0xFF;
                        $b = $rgb & 0xFF;
                        $lum = 0.299 * $r + 0.587 * $g + 0.114 * $b;
                        if ($lum > 45 && $lum < 210) {
                            $rSum += $r; $gSum += $g; $bSum += $b; $n++;
                        }
                    }
                }
                imagedestroy($img);
                if ($n > 5) {
                    $accent = [
                        max(55, min(145, (int) ($rSum / $n * 0.82))),
                        max(55, min(145, (int) ($gSum / $n * 0.82))),
                        max(55, min(145, (int) ($bSum / $n * 0.82))),
                    ];
                }
            }
        }

        return [
            'bgTop' => [250, 247, 241],
            'bgBot' => [239, 233, 221],
            'accent' => $accent,
            'ink' => [34, 40, 30],
            'muted' => [102, 108, 92],
            'pillBg' => [34, 40, 30],
            'pillText' => [250, 247, 241],
        ];
    }

    protected static function createBaseCanvas(array $palette, int $activeDot): \GdImage
    {
        $w = 1080; $h = 1350;
        $im = imagecreatetruecolor($w, $h);
        imageantialias($im, true);

        // Soft vertical parchment gradient
        for ($y = 0; $y < $h; $y++) {
            $t = $y / $h;
            $r = (int) ($palette['bgTop'][0] + ($palette['bgBot'][0] - $palette['bgTop'][0]) * $t);
            $g = (int) ($palette['bgTop'][1] + ($palette['bgBot'][1] - $palette['bgTop'][1]) * $t);
            $b = (int) ($palette['bgTop'][2] + ($palette['bgBot'][2] - $palette['bgTop'][2]) * $t);
            $c = imagecolorallocate($im, $r, $g, $b);
            imageline($im, 0, $y, $w, $y, $c);
        }

        // Whisper-thin editorial frame
        $borderCol = imagecolorallocatealpha($im, $palette['accent'][0], $palette['accent'][1], $palette['accent'][2], 88);
        imagerectangle($im, 52, 52, $w - 52, $h - 52, $borderCol);
        imagerectangle($im, 53, 53, $w - 53, $h - 53, $borderCol);

        // Pagination dots at bottom center
        $dotActive = imagecolorallocate($im, $palette['accent'][0], $palette['accent'][1], $palette['accent'][2]);
        $dotIdle = imagecolorallocatealpha($im, $palette['accent'][0], $palette['accent'][1], $palette['accent'][2], 95);
        $startX = 486;
        for ($i = 0; $i < 5; $i++) {
            $cx = $startX + $i * 27;
            if ($i === $activeDot) {
                imagefilledellipse($im, $cx, 1244, 14, 14, $dotActive);
            } else {
                imagefilledellipse($im, $cx, 1244, 9, 9, $dotIdle);
            }
        }

        return $im;
    }

    protected static function drawCenteredWrappedText(\GdImage $im, string $text, string $font, int $size, int $color, int $centerX, int $startY, int $maxWidth, int $lineHeight): int
    {
        $words = preg_split('/\s+/', trim($text)) ?: [];
        $lines = [];
        $current = '';

        foreach ($words as $word) {
            $test = $current === '' ? $word : ($current . ' ' . $word);
            $box = imagettfbbox($size, 0, $font, $test);
            $w = abs($box[2] - $box[0]);
            if ($w <= $maxWidth || $current === '') {
                $current = $test;
            } else {
                $lines[] = $current;
                $current = $word;
            }
        }
        if ($current !== '') {
            $lines[] = $current;
        }

        $y = $startY;
        foreach ($lines as $line) {
            $box = imagettfbbox($size, 0, $font, $line);
            $lw = abs($box[2] - $box[0]);
            $x = (int) ($centerX - $lw / 2);
            imagettftext($im, $size, 0, $x, $y, $color, $font, $line);
            $y += $lineHeight;
        }
        return $y;
    }

    protected static function renderHookSlide(string $outPath, string $title, string $author, string $style, array $palette, array $fonts): void
    {
        $im = self::createBaseCanvas($palette, 0);
        $accent = imagecolorallocate($im, ...$palette['accent']);
        $ink = imagecolorallocate($im, ...$palette['ink']);
        $muted = imagecolorallocate($im, ...$palette['muted']);

        $kicker = $style === 'takeaways' ? 'SOROTAN LITERASI  •  INTISARI BUKU' : 'SOROTAN LITERASI  •  KUTIPAN BUKU';
        self::drawCenteredWrappedText($im, $kicker, $fonts['sans'], 16, $accent, 540, 145, 860, 28);

        $hook = $style === 'takeaways' ? '3 Intisari Penting' : '3 Kutipan Penyejuk Hati';
        $nextY = self::drawCenteredWrappedText($im, $hook, $fonts['serif'], 58, $ink, 540, 495, 840, 76);

        // Thin rule
        imagefilledrectangle($im, 502, $nextY - 12, 578, $nextY - 10, $accent);

        $nextY = self::drawCenteredWrappedText($im, "“{$title}”", $fonts['italic'], 34, $accent, 540, $nextY + 55, 840, 48);
        self::drawCenteredWrappedText($im, 'Karya ' . $author, $fonts['sans'], 19, $muted, 540, $nextY + 14, 820, 32);

        // Footer
        imagettftext($im, 14, 0, 108, 1250, $accent, $fonts['sans'], 'FAQIH PUBLISHING');
        imagettftext($im, 14, 0, 865, 1250, $ink, $fonts['sans'], 'GESER ->');

        imagejpeg($im, $outPath, 92);
        imagedestroy($im);
    }

    protected static function renderQuoteSlide(string $outPath, string $quote, int $num, string $title, string $author, string $style, array $palette, array $fonts): void
    {
        $im = self::createBaseCanvas($palette, $num);
        $accent = imagecolorallocate($im, ...$palette['accent']);
        $accentSoft = imagecolorallocatealpha($im, $palette['accent'][0], $palette['accent'][1], $palette['accent'][2], 78);
        $ink = imagecolorallocate($im, ...$palette['ink']);
        $muted = imagecolorallocate($im, ...$palette['muted']);

        $label = ($style === 'takeaways' ? 'INTISARI ' : 'KUTIPAN ') . sprintf('%02d / 03', $num);
        self::drawCenteredWrappedText($im, $label, $fonts['sans'], 16, $accent, 540, 145, 860, 28);

        // Decorative opening quote mark
        self::drawCenteredWrappedText($im, '“', $fonts['serif'], 88, $accentSoft, 540, 395, 200, 90);

        $fontSize = mb_strlen($quote) > 165 ? 31 : 36;
        $lineH = mb_strlen($quote) > 165 ? 50 : 56;
        $nextY = self::drawCenteredWrappedText($im, $quote, $fonts['serif'], $fontSize, $ink, 540, 485, 820, $lineH);

        imagefilledrectangle($im, 502, $nextY + 14, 578, $nextY + 16, $accent);
        $nextY = self::drawCenteredWrappedText($im, $title, $fonts['italic'], 24, $accent, 540, $nextY + 66, 820, 36);
        self::drawCenteredWrappedText($im, $author, $fonts['sans'], 16, $muted, 540, $nextY + 6, 820, 26);

        imagettftext($im, 14, 0, 108, 1250, $accent, $fonts['sans'], 'FAQIH PUBLISHING');
        imagettftext($im, 14, 0, 895, 1250, $muted, $fonts['sans'], sprintf('%02d / 03', $num));

        imagejpeg($im, $outPath, 92);
        imagedestroy($im);
    }

    protected static function renderCtaSlide(string $outPath, string $title, string $author, string $displayUrl, ?string $coverPath, array $palette, array $fonts): void
    {
        $im = self::createBaseCanvas($palette, 4);
        $accent = imagecolorallocate($im, ...$palette['accent']);
        $ink = imagecolorallocate($im, ...$palette['ink']);
        $muted = imagecolorallocate($im, ...$palette['muted']);
        $pillBg = imagecolorallocate($im, ...$palette['pillBg']);
        $pillText = imagecolorallocate($im, ...$palette['pillText']);

        self::drawCenteredWrappedText($im, 'MILIKI BUKUNYA SEKARANG', $fonts['sans'], 16, $accent, 540, 130, 860, 28);

        // Gambar cover asli (jika cover berupa full-wrap lebar, otomatis potong sisi kanan = sampul depan!)
        if ($coverPath && file_exists($coverPath)) {
            $bin = @file_get_contents($coverPath);
            $src = $bin ? @imagecreatefromstring($bin) : false;
            if ($src) {
                $sw = imagesx($src);
                $sh = imagesy($src);
                $srcX = 0; $srcW = $sw;
                if ($sw > $sh * 1.25) {
                    // Full-wrap cover: ambil panel depan di sisi kanan (~48%)
                    $srcW = (int) round($sw * 0.475);
                    $srcX = $sw - $srcW;
                }
                $targetH = 610;
                $targetW = min(500, (int) round(($srcW / max(1, $sh)) * $targetH));
                $dx = (int) ((1080 - $targetW) / 2);
                $dy = 175;

                // Soft studio drop-shadow
                for ($s = 16; $s >= 2; $s -= 2) {
                    $shCol = imagecolorallocatealpha($im, 28, 32, 24, min(122, 108 + $s));
                    imagefilledrectangle($im, $dx + $s, $dy + $s + 6, $dx + $targetW + $s, $dy + $targetH + $s + 6, $shCol);
                }
                imagecopyresampled($im, $src, $dx, $dy, $srcX, 0, $targetW, $targetH, $srcW, $sh);
                $frameCol = imagecolorallocatealpha($im, 90, 90, 80, 85);
                imagerectangle($im, $dx, $dy, $dx + $targetW, $dy + $targetH, $frameCol);
                imagedestroy($src);
            }
        }

        $nextY = self::drawCenteredWrappedText($im, $title, $fonts['serif'], 34, $ink, 540, 860, 860, 44);
        $nextY = self::drawCenteredWrappedText($im, 'Karya ' . $author, $fonts['italic'], 22, $accent, 540, $nextY + 4, 820, 32);
        self::drawCenteredWrappedText($im, 'Simpan kutipan ini & pesan buku cetaknya di katalog resmi kami', $fonts['sans'], 16, $muted, 540, $nextY + 14, 840, 26);

        // CTA Pill with direct book URL
        $pillFontSize = mb_strlen($displayUrl) > 42 ? 14 : (mb_strlen($displayUrl) > 32 ? 16 : 18);
        $box = imagettfbbox($pillFontSize, 0, $fonts['sans'], $displayUrl);
        $tw = abs($box[2] - $box[0]);
        $pillW = min(880, max(440, $tw + 84));
        $pillH = 58;
        $px = (int) ((1080 - $pillW) / 2);
        $py = min(1118, $nextY + 48);

        imagefilledrectangle($im, $px + 29, $py, $px + $pillW - 29, $py + $pillH, $pillBg);
        imagefilledellipse($im, $px + 29, $py + 29, 58, 58, $pillBg);
        imagefilledellipse($im, $px + $pillW - 29, $py + 29, 58, 58, $pillBg);
        self::drawCenteredWrappedText($im, $displayUrl, $fonts['sans'], $pillFontSize, $pillText, 540, $py + 36, $pillW - 36, 24);

        imagettftext($im, 14, 0, 108, 1250, $accent, $fonts['sans'], 'FAQIH PUBLISHING');
        imagettftext($im, 14, 0, 775, 1250, $muted, $fonts['sans'], 'SIMPAN & BAGIKAN');

        imagejpeg($im, $outPath, 92);
        imagedestroy($im);
    }

    /**
     * Render Mockup Buku 3D ala Foto Studio (900x1200, 3:4) secara otomatis dari file cover datar/full-wrap
     * untuk langsung tampil profesional di Katalog Buku, Beranda, dan Halaman Detail Buku.
     */
    public static function renderStudioBookMockup(string $srcCoverPath, string $destPath): bool
    {
        if (!function_exists('imagecreatetruecolor') || !file_exists($srcCoverPath)) {
            return false;
        }
        $bin = @file_get_contents($srcCoverPath);
        $src = $bin ? @imagecreatefromstring($bin) : false;
        if (!$src) {
            return false;
        }

        $sw = imagesx($src);
        $sh = imagesy($src);
        // Jika gambar berupa full-wrap cover (lebar > 1.25x tinggi), potong sisi kanan (sampul depan)
        $srcX = 0;
        $srcW = $sw;
        if ($sw > $sh * 1.25) {
            $srcW = (int) round($sw * 0.475);
            $srcX = $sw - $srcW;
        }

        // Ambil warna tepi kiri sampul depan untuk warna punggung buku 3D
        $rSum = 0; $gSum = 0; $bSum = 0; $cnt = 0;
        for ($y = (int) ($sh * 0.15); $y < (int) ($sh * 0.85); $y += max(1, (int) ($sh / 20))) {
            $rgb = imagecolorat($src, min($sw - 1, $srcX + 6), $y);
            $rSum += ($rgb >> 16) & 0xFF;
            $gSum += ($rgb >> 8) & 0xFF;
            $bSum += $rgb & 0xFF;
            $cnt++;
        }
        $spR = $cnt > 0 ? max(22, (int) (($rSum / $cnt) * 0.82)) : 95;
        $spG = $cnt > 0 ? max(22, (int) (($gSum / $cnt) * 0.82)) : 98;
        $spB = $cnt > 0 ? max(22, (int) (($bSum / $cnt) * 0.82)) : 84;

        $W = 900;
        $H = 1200;
        $im = imagecreatetruecolor($W, $H);
        imageantialias($im, true);
        imagealphablending($im, true);

        // 1. Latar dinding studio hangat (alabaster linen) & meja batu travertine di 24% bawah
        $horizonY = 910;
        for ($y = 0; $y < $horizonY; $y++) {
            $t = $y / $horizonY;
            $r = (int) (247 - 12 * $t);
            $g = (int) (243 - 13 * $t);
            $b = (int) (235 - 15 * $t);
            imageline($im, 0, $y, $W, $y, imagecolorallocate($im, $r, $g, $b));
        }
        for ($y = $horizonY; $y < $H; $y++) {
            $t = ($y - $horizonY) / ($H - $horizonY);
            $r = (int) (230 - 15 * $t);
            $g = (int) (223 - 16 * $t);
            $b = (int) (211 - 17 * $t);
            imageline($im, 0, $y, $W, $y, imagecolorallocate($im, $r, $g, $b));
        }
        // Garis tipis transisi meja & dinding studio
        $horCol = imagecolorallocatealpha($im, 145, 136, 120, 96);
        imageline($im, 0, $horizonY, $W, $horizonY, $horCol);

        // Sorotan cahaya pagi lembut dari kiri atas (studio daylight)
        for ($rad = 520; $rad >= 80; $rad -= 28) {
            $lightCol = imagecolorallocatealpha($im, 255, 253, 248, 124);
            imagefilledellipse($im, 130, 120, $rad * 2, $rad * 2, $lightCol);
        }

        // 2. Dimensi buku berdiri proporsional (termasuk buku kotak 1:1 seperti 14x14 cm agar tidak terdistorsi)
        $aspect = $srcW / max(1, $sh);
        if ($aspect >= 0.85) {
            $bookW = 600;
            $bookH = max(460, min(680, (int) round($bookW / $aspect)));
            $bookY = (int) round(910 - $bookH + 68);
        } else {
            $bookH = 820;
            $bookW = min(565, max(470, (int) round($aspect * $bookH)));
            $bookY = 165;
        }
        $spineW = 28;
        $edgeW = 10;
        $totalW = $spineW + $bookW + $edgeW;
        $bookX = (int) (($W - $totalW) / 2) + $spineW;
        $bookBottom = $bookY + $bookH;

        // 3. Bayangan studio halus dengan Gaussian Blur langsung pada buffer backdrop (opaque RGB agar blur 100% mulus!)
        $shW = 225;
        $shH = 300;
        $shLayer = imagecreatetruecolor($shW, $shH);
        imagecopyresampled($shLayer, $im, 0, 0, 0, 0, $shW, $shH, $W, $H);

        $sx = fn (int $px) => (int) round($px / 4);
        $sy = fn (int $py) => (int) round($py / 4);

        // Soft warm studio cast shadow to bottom-right
        $castCol = imagecolorallocatealpha($shLayer, 95, 86, 72, 72);
        imagefilledpolygon($shLayer, [
            $sx($bookX + $bookW - 12), $sy($bookY + 75),
            $sx($bookX + $bookW + 72), $sy($bookBottom + 16),
            $sx($bookX - $spineW + 16), $sy($bookBottom + 32),
            $sx($bookX - $spineW + 4), $sy($bookBottom - 10),
        ], $castCol);

        // Grounded contact shadow right under the book base
        $contactCol = imagecolorallocatealpha($shLayer, 58, 52, 42, 45);
        imagefilledellipse($shLayer, $sx((int) ($bookX + $bookW / 2 - 4)), $sy($bookBottom + 8), $sx($totalW + 36), $sy(22), $contactCol);

        if (function_exists('imagefilter')) {
            for ($b = 0; $b < 14; $b++) {
                imagefilter($shLayer, IMG_FILTER_GAUSSIAN_BLUR);
            }
        }
        imagecopyresampled($im, $shLayer, 0, 0, 0, 0, $W, $H, $shW, $shH);
        imagedestroy($shLayer);

        // 4. Punggung buku 3D kiri (perspektif halus)
        for ($x = 0; $x < $spineW; $x++) {
            $t = $x / max(1, $spineW - 1);
            $shade = 0.80 + 0.22 * sin($t * M_PI * 0.85);
            $c = imagecolorallocate(
                $im,
                min(255, (int) ($spR * $shade)),
                min(255, (int) ($spG * $shade)),
                min(255, (int) ($spB * $shade))
            );
            $topOff = (int) round((1 - $t) * 12);
            $botOff = (int) round((1 - $t) * 8);
            imageline($im, $bookX - $spineW + $x, $bookY + $topOff, $bookX - $spineW + $x, $bookBottom - $botOff, $c);
        }

        // 5. Tepi tumpukan kertas (halaman buku) di sisi kanan
        for ($x = 0; $x < $edgeW; $x++) {
            $v = ($x % 2 === 0) ? 244 : 231;
            $ec = imagecolorallocate($im, $v, $v - 4, $v - 10);
            imageline($im, $bookX + $bookW + $x, $bookY + 5, $bookX + $bookW + $x, $bookBottom - 5, $ec);
        }

        // 6. Sampul depan asli (100% tajam tanpa distorsi teks)
        imagecopyresampled($im, $src, $bookX, $bookY, $srcX, 0, $bookW, $bookH, $srcW, $sh);
        imagedestroy($src);

        // 7. Detail fisik cetak: lekuk engsel paperback halus (hinge crease)
        $grooveDark = imagecolorallocatealpha($im, 0, 0, 0, 110);
        $grooveLight = imagecolorallocatealpha($im, 255, 255, 255, 108);
        imageline($im, $bookX + 12, $bookY, $bookX + 12, $bookBottom, $grooveDark);
        imageline($im, $bookX + 13, $bookY, $bookX + 13, $bookBottom, $grooveLight);

        // Bingkai tepi buku sangat halus
        $edgeBorder = imagecolorallocatealpha($im, 60, 56, 48, 108);
        imagerectangle($im, $bookX, $bookY, $bookX + $bookW, $bookBottom, $edgeBorder);

        $dir = dirname($destPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $ok = imagejpeg($im, $destPath, 93);
        imagedestroy($im);
        return $ok;
    }
}
