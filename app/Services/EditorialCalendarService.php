<?php

namespace App\Services;

use App\Models\Book;
use App\Models\SocialPost;
use Carbon\Carbon;

class EditorialCalendarService
{
    public const TIMEZONE = 'Asia/Makassar'; // WITA (Palu, Sulawesi Tengah)
    public const DEFAULT_PUBLISH_HOUR = '08:00';

    /**
     * Daftar Hari Besar Nasional & Hari Besar Agama Islam (2026–2028).
     * Secara tegas TIDAK mencakup hari besar keagamaan di luar Islam.
     */
    public static function holidayCatalog(): array
    {
        // 1. Hari Besar Nasional & Peringatan Literasi/Pendidikan Tetap (berulang tiap tahun)
        $fixedNational = [
            '01-01' => ['name' => 'Tahun Baru Masehi', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Resolusi menulis dan menerbitkan karya terbaik di tahun baru bersama Faqih Publishing.'],
            '04-21' => ['name' => 'Hari Kartini', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Semangat literasi perempuan Indonesia: "Habis Gelap Terbitlah Terang" melalui tulisan yang abadi.'],
            '05-01' => ['name' => 'Hari Buruh Internasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Apresiasi bagi seluruh pekerja keras, penulis, editor, dan penggerak literasi di Indonesia.'],
            '05-02' => ['name' => 'Hari Pendidikan Nasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Membangun peradaban melalui buku ajar, referensi ilmiah, dan karya tulis yang mencerdaskan bangsa.'],
            '05-17' => ['name' => 'Hari Buku Nasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Merayakan kekuatan buku sebagai jendela ilmu dan warisan gagasan lintas generasi.'],
            '05-20' => ['name' => 'Hari Kebangkitan Nasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Bangkit melalui karya nyata dan kontribusi pemikiran lewat penerbitan buku berkualitas.'],
            '06-01' => ['name' => 'Hari Lahir Pancasila', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Menjaga persatuan dan nilai kebangsaan melalui literasi yang santun dan mencerahkan.'],
            '08-17' => ['name' => 'Hari Kemerdekaan Republik Indonesia', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Merdeka berkarya, merdeka menulis! Semangat kemerdekaan untuk memajukan literasi nusantara.'],
            '10-01' => ['name' => 'Hari Kesaktian Pancasila', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Memperkokoh karakter bangsa melalui pendidikan dan buku-buku bermutu.'],
            '10-02' => ['name' => 'Hari Batik Nasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Melestarikan warisan budaya Indonesia, dari motif batik hingga aksara yang tertulis abadi.'],
            '10-22' => ['name' => 'Hari Santri Nasional', 'pillar' => 'Hari Besar Islam', 'theme' => 'Jihad literasi santri: menghidupkan tradisi menulis kitab, buku keislaman, dan pemikiran rahmatan lil alamin.'],
            '10-28' => ['name' => 'Hari Sumpah Pemuda', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Pemuda berkarya dengan pena: menyatukan gagasan untuk Indonesia yang lebih maju.'],
            '11-10' => ['name' => 'Hari Pahlawan Nasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Meneladani perjuangan para pahlawan dengan meneruskan estafet ilmu dan karya tulis bermanfaat.'],
            '11-25' => ['name' => 'Hari Guru Nasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Terima kasih para pendidik dan dosen Indonesia — wujudkan bahan ajar Anda menjadi buku ber-ISBN resmi.'],
            '12-22' => ['name' => 'Hari Ibu Nasional', 'pillar' => 'Hari Besar Nasional', 'theme' => 'Penghormatan bagi sosok ibu sebagai madrasah pertama dan inspirasi ribuan karya tulis.'],
        ];

        // 2. Hari Besar Agama Islam (kalender Hijriah 2026–2028)
        $islamicByDate = [
            // 2026
            '2026-01-16' => ['name' => "Isra Mi'raj Nabi Muhammad SAW", 'pillar' => 'Hari Besar Islam', 'theme' => 'Mengambil hikmah perjalanan agung Rasulullah SAW untuk memperkuat iman dan akhlak mulia.'],
            '2026-02-19' => ['name' => 'Marhaban ya Ramadhan 1447 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Menyambut bulan suci Ramadhan dengan memperbanyak amal saleh, membaca, dan menulis kebaikan.'],
            '2026-03-07' => ['name' => "Nuzulul Qur'an 1447 H", 'pillar' => 'Hari Besar Islam', 'theme' => 'Wahyu pertama adalah "Iqra" (Bacalah) — semangat literasi yang lahir dari cahaya Al-Qur\'an.'],
            '2026-03-20' => ['name' => 'Hari Raya Idul Fitri 1447 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Taqabbalallahu minna wa minkum. Selamat Hari Raya Idul Fitri, mohon maaf lahir dan batin.'],
            '2026-05-27' => ['name' => 'Hari Raya Idul Adha 1447 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Meneladani keikhlasan dan semangat berbagi di Hari Raya Kurban 1447 H.'],
            '2026-06-16' => ['name' => 'Tahun Baru Islam 1 Muharram 1448 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Semangat hijrah menuju pribadi yang lebih produktif, bermanfaat, dan penuh keberkahan.'],
            '2026-08-25' => ['name' => 'Maulid Nabi Muhammad SAW 1448 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Meneladani akhlak mulia Rasulullah SAW sebagai rahmat bagi semesta alam.'],

            // 2027
            '2027-01-05' => ['name' => "Isra Mi'raj Nabi Muhammad SAW 1448 H", 'pillar' => 'Hari Besar Islam', 'theme' => 'Mengambil hikmah perjalanan agung Rasulullah SAW untuk meneguhkan keimanan dan kualitas ibadah.'],
            '2027-02-08' => ['name' => 'Marhaban ya Ramadhan 1448 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Selamat menunaikan ibadah puasa Ramadhan 1448 H. Semoga setiap huruf ilmu menjadi pemberat amal kebaikan.'],
            '2027-02-24' => ['name' => "Nuzulul Qur'an 1448 H", 'pillar' => 'Hari Besar Islam', 'theme' => 'Memperingati turunnya Al-Qur\'an dengan semangat Iqra — membaca, memahami, dan menuliskan kebaikan.'],
            '2027-03-10' => ['name' => 'Hari Raya Idul Fitri 1448 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Taqabbalallahu minna wa minkum. Segenap keluarga besar Faqih Publishing mengucapkan Selamat Idul Fitri 1448 H.'],
            '2027-05-17' => ['name' => 'Hari Raya Idul Adha 1448 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Selamat Hari Raya Idul Adha 1448 H. Semoga semangat berkurban membawa keberkahan bagi sesama.'],
            '2027-06-06' => ['name' => 'Tahun Baru Islam 1 Muharram 1449 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Selamat Tahun Baru Islam 1449 H. Mari berhijrah menuju karya yang lebih bermanfaat.'],
            '2027-08-15' => ['name' => 'Maulid Nabi Muhammad SAW 1449 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Meneladani suri teladan terbaik, Nabi Muhammad SAW, dalam ilmu, amal, dan akhlak.'],

            // 2028
            '2028-01-28' => ['name' => 'Marhaban ya Ramadhan 1449 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Selamat menyambut bulan suci Ramadhan 1449 H penuh rahmat dan ampunan.'],
            '2028-02-13' => ['name' => "Nuzulul Qur'an 1449 H", 'pillar' => 'Hari Besar Islam', 'theme' => 'Menghidupkan semangat Iqra di malam peringatan Nuzulul Qur\'an 1449 H.'],
            '2028-02-27' => ['name' => 'Hari Raya Idul Fitri 1449 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Taqabbalallahu minna wa minkum. Selamat Hari Raya Idul Fitri 1449 H.'],
            '2028-05-05' => ['name' => 'Hari Raya Idul Adha 1449 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Selamat Hari Raya Idul Adha 1449 H.'],
            '2028-05-25' => ['name' => 'Tahun Baru Islam 1 Muharram 1450 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Selamat Tahun Baru Islam 1450 H.'],
            '2028-08-03' => ['name' => 'Maulid Nabi Muhammad SAW 1450 H', 'pillar' => 'Hari Besar Islam', 'theme' => 'Selamat memperingati Maulid Nabi Muhammad SAW 1450 H.'],
        ];

        return ['fixed' => $fixedNational, 'islamic' => $islamicByDate];
    }

    /**
     * Cek apakah suatu tanggal merupakan Hari Besar Nasional atau Hari Besar Islam.
     */
    public static function holidayOnDate(Carbon $date): ?array
    {
        $catalog = self::holidayCatalog();
        $ymd = $date->format('Y-m-d');
        $md = $date->format('m-d');

        if (isset($catalog['islamic'][$ymd])) {
            return array_merge($catalog['islamic'][$ymd], ['date' => $ymd]);
        }
        if (isset($catalog['fixed'][$md])) {
            return array_merge($catalog['fixed'][$md], ['date' => $ymd]);
        }
        return null;
    }

    /**
     * Pilar konten harian resmi Senin–Jumat (5x seminggu).
     */
    public static function weekdayPillar(int $isoDayOfWeek, int $weekOfYear = 1): array
    {
        $topics = [
            1 => [ // Senin
                'pillar' => 'Tips Menulis',
                'variants' => [
                    ['title' => 'Tips Menulis: Cara Mengatasi Writer\'s Block dalam 15 Menit', 'theme' => 'Langkah praktis memulai paragraf pertama tanpa menunggu mood sempurna.'],
                    ['title' => 'Tips Menulis: Teknik Membuat Kerangka Bab Buku yang Rapi', 'theme' => 'Menyusun outline bab agar naskah mengalir terstruktur dari pendahuluan sampai penutup.'],
                    ['title' => 'Tips Menulis: Mengubah Skripsi & Tesis Menjadi Buku Referensi', 'theme' => 'Panduan ringkas mengonversi karya ilmiah agar enak dibaca khalayak luas dan ber-ISBN.'],
                    ['title' => 'Tips Menulis: Kebiasaan Menulis 500 Kata Setiap Hari', 'theme' => 'Konsistensi kecil setiap hari yang dalam 2 bulan bisa melahirkan 1 naskah buku utuh.'],
                ],
            ],
            2 => [ // Selasa
                'pillar' => 'Edukasi Penerbitan',
                'variants' => [
                    ['title' => 'Edukasi ISBN: Syarat Wajib Pengajuan ISBN Perpusnas RI', 'theme' => 'Mengenal komponen wajib buku agar pengajuan ISBN resmi disetujui cepat.'],
                    ['title' => 'Edukasi Pracetak: Memilih Ukuran Buku (A5 vs Unesco) yang Tepat', 'theme' => 'Perbedaan karakter buku novel, referensi akademik, dan modul ajar.'],
                    ['title' => 'Edukasi HKI: Pentingnya Melindungi Hak Cipta Karya Tulis Anda', 'theme' => 'Mengapa pendaftaran HKI melindungi nilai intelektual penulis dan dosen.'],
                    ['title' => 'Edukasi Tata Letak: Mengapa Layout Profesional Menentukan Kenyamanan Baca', 'theme' => 'Peran margin, tipografi, dan ritme halaman dalam meningkatkan kelas sebuah buku.'],
                ],
            ],
            3 => [ // Rabu
                'pillar' => 'Sorotan Literasi & Katalog',
                'variants' => [
                    ['title' => 'Kutipan Literasi: Menulis adalah Mengikat Ilmu agar Abadi', 'theme' => 'Refleksi literasi bersama karya-karya terbaik terbitan Faqih Publishing.'],
                    ['title' => 'Rekomendasi Bacaan: Karya Unggulan Katalog Faqih Publishing', 'theme' => 'Mengulas buku pilihan terbitan CV. Faqih Karya Publishing yang tersedia di katalog resmi.'],
                    ['title' => 'Inspirasi Penulis: Satu Buku Bisa Mengubah Banyak Kehidupan', 'theme' => 'Dorongan positif bagi calon penulis yang masih menyimpan draf di laptop.'],
                    ['title' => 'Jejak Aksara: Mengapa Setiap Pemikiran Layak Dibukukan', 'theme' => 'Pentingnya dokumentasi gagasan agar menjadi rujukan lintas generasi.'],
                ],
            ],
            4 => [ // Kamis
                'pillar' => 'Layanan & Paket Penerbitan',
                'variants' => [
                    ['title' => 'Terbitkan Buku Anda dengan Proses Transparan & ISBN Resmi', 'theme' => 'Layanan penerbitan lengkap: penyuntingan, desain sampul eksklusif, tata letak, hingga cetak.'],
                    ['title' => 'Layanan Konversi KTI, Skripsi & Book Chapter untuk Dosen', 'theme' => 'Solusi penerbitan buku ajar dan monograf berkualitas untuk kebutuhan akademik.'],
                    ['title' => 'Cetak Buku Berkualitas Mulai Jumlah Terjangkau', 'theme' => 'Fasilitas cetak ulang dan harga khusus penulis di CV. Faqih Karya Publishing.'],
                    ['title' => 'Alur Penerbitan Mudah: Dari Naskah Mentah Hingga Siap Edar', 'theme' => 'Pantau seluruh progres naskah, pilihan sampul, hingga royalti langsung dari Portal Penulis.'],
                ],
            ],
            5 => [ // Jumat
                'pillar' => 'Jumat Berkah & Refleksi',
                'variants' => [
                    ['title' => 'Jumat Berkah: Ilmu yang Bermanfaat adalah Amal Jariyah', 'theme' => 'Pengingat lembut agar setiap tulisan yang kita lahirkan membawa keberkahan yang terus mengalir.'],
                    ['title' => 'Refleksi Jumat: Menulis dengan Niat Lurus & Adab Keilmuan', 'theme' => 'Menjaga kejujuran ilmiah dan ketulusan dalam menebar manfaat lewat aksara.'],
                    ['title' => 'Jumat Penuh Berkah: Ikatlah Ilmu dengan Menuliskannya', 'theme' => 'Hikmah para ulama tentang keutamaan mencatat dan mewariskan ilmu dalam bentuk buku.'],
                    ['title' => 'Semangat Jumat: Awali Karya Kebaikan Hari Ini', 'theme' => 'Doa dan motivasi bagi seluruh penulis serta pembaca setia Faqih Publishing.'],
                ],
            ],
        ];

        $cfg = $topics[$isoDayOfWeek] ?? $topics[1];
        $idx = abs($weekOfYear) % count($cfg['variants']);
        $chosen = $cfg['variants'][$idx];

        return [
            'pillar' => $cfg['pillar'],
            'title' => $chosen['title'],
            'theme' => $chosen['theme'],
        ];
    }

    /**
     * Daftar slot kalender untuk N hari ke depan:
     * - Senin s/d Jumat: konten harian (kecuali jika jatuh Hari Besar Nasional/Islam, maka diganti konten Hari Besar)
     * - Sabtu & Minggu: LIBUR, KECUALI jika jatuh Hari Besar Nasional/Islam (tetap masuk jadwal!)
     */
    public static function upcomingSlots(int $days = 14, ?Carbon $from = null): array
    {
        $start = ($from ? $from->copy() : Carbon::now(self::TIMEZONE))->startOfDay();
        $end = $start->copy()->addDays(max(1, $days) - 1);

        $existingByDate = SocialPost::whereIn('content_type', ['daily', 'holiday'])
            ->whereNotNull('scheduled_date')
            ->whereBetween('scheduled_date', [$start->format('Y-m-d'), $end->format('Y-m-d')])
            ->get()
            ->keyBy(fn (SocialPost $p) => $p->scheduled_date?->format('Y-m-d'));

        $dayNames = [1 => 'Senin', 2 => 'Selasa', 3 => 'Rabu', 4 => 'Kamis', 5 => 'Jumat', 6 => 'Sabtu', 7 => 'Minggu'];
        $slots = [];

        for ($i = 0; $i < $days; $i++) {
            $d = $start->copy()->addDays($i);
            $ymd = $d->format('Y-m-d');
            $isoDow = (int) $d->dayOfWeekIso; // 1=Mon .. 7=Sun
            $holiday = self::holidayOnDate($d);

            if ($holiday) {
                $contentType = 'holiday';
                $pillar = $holiday['pillar'];
                $title = $holiday['name'];
                $theme = $holiday['theme'];
            } elseif ($isoDow >= 1 && $isoDow <= 5) {
                $contentType = 'daily';
                $daily = self::weekdayPillar($isoDow, (int) $d->isoWeek);
                $pillar = $daily['pillar'];
                $title = $daily['title'];
                $theme = $daily['theme'];
            } else {
                // Sabtu/Minggu bukan hari besar -> lewati
                continue;
            }

            /** @var SocialPost|null $existing */
            $existing = $existingByDate->get($ymd);
            $scheduledAt = Carbon::parse("{$ymd} " . self::DEFAULT_PUBLISH_HOUR . ':00', self::TIMEZONE);

            $slots[] = [
                'date' => $ymd,
                'day_name' => $dayNames[$isoDow] ?? '',
                'content_type' => $contentType,
                'pillar' => $pillar,
                'title' => $title,
                'theme' => $theme,
                'suggested_at' => $scheduledAt->toIso8601String(),
                'suggested_at_local' => $scheduledAt->format('Y-m-d\TH:i'),
                'already_queued' => (bool) $existing,
                'existing_post_id' => $existing?->id,
                'existing_status' => $existing?->status,
            ];
        }

        return $slots;
    }

    /**
     * Daftar Hari Besar Nasional & Islam yang akan datang dalam N hari ke depan.
     */
    public static function upcomingHolidays(int $days = 90, ?Carbon $from = null): array
    {
        $start = ($from ? $from->copy() : Carbon::now(self::TIMEZONE))->startOfDay();
        $list = [];
        for ($i = 0; $i < $days; $i++) {
            $d = $start->copy()->addDays($i);
            $h = self::holidayOnDate($d);
            if ($h) {
                $h['days_left'] = $i;
                $h['formatted_date'] = $d->translatedFormat('d F Y');
                $list[] = $h;
            }
        }
        return $list;
    }

    /**
     * Susun draf caption siap tinjau untuk slot konten harian atau Hari Besar.
     */
    public static function generateDraftCaption(array $slot, ?Book $featuredBook = null): string
    {
        $isHoliday = ($slot['content_type'] ?? 'daily') === 'holiday';
        $title = $slot['title'] ?? 'Inspirasi Literasi Faqih Publishing';
        $theme = $slot['theme'] ?? '';
        $pillar = $slot['pillar'] ?? 'Literasi';

        if ($isHoliday) {
            return "✨ {$title} ✨\n\n"
                . "{$theme}\n\n"
                . "Segenap keluarga besar CV. Faqih Karya Publishing mengucapkan selamat memperingati {$title}. Semoga semangat kebaikan, ilmu, dan karya nyata senantiasa menyertai langkah kita semua.\n\n"
                . "📖 Wujudkan naskah impian Anda bersama Faqih Publishing:\n"
                . "🌐 faqihpublishing.web.id\n\n"
                . "#FaqihPublishing #" . preg_replace('/[^A-Za-z0-9]/', '', $pillar) . " #PenerbitBukuIndonesia #LiterasiNusantara #PenerbitISBN";
        }

        if ($pillar === 'Sorotan Literasi & Katalog' && $featuredBook) {
            return "📚 {$title}\n\n"
                . "Kenalkan salah satu karya pilihan dari katalog resmi kami:\n"
                . "📖 \"{$featuredBook->title}\"\n"
                . "✍️ Penulis: {$featuredBook->author}\n\n"
                . "{$theme}\n\n"
                . "Dapatkan buku ini langsung melalui katalog resmi kami atau mulai terbitkan buku Anda sendiri!\n"
                . "🌐 faqihpublishing.web.id/katalog\n\n"
                . "#FaqihPublishing #KatalogBuku #RekomendasiBuku #PenerbitBuku #LiterasiIndonesia";
        }

        return "✍️ {$title}\n\n"
            . "{$theme}\n\n"
            . "Punya naskah yang sudah lama tersimpan atau ingin menerbitkan buku ajar, novel, maupun antologi ber-ISBN resmi Perpusnas RI?\n\n"
            . "Tim Redaksi Faqih Publishing siap mendampingi dari penyuntingan, desain sampul eksklusif, tata letak rapi, hingga pengurusan ISBN & cetak.\n\n"
            . "📩 Kirim naskah atau konsultasi gratis via:\n"
            . "🌐 faqihpublishing.web.id\n\n"
            . "#FaqihPublishing #TipsMenulis #PenerbitBuku #PenerbitISBN #PenulisIndonesia #Literasi";
    }

    /**
     * Siapkan draf konten untuk N hari ke depan (mode Semi-Otomatis: status pending_approval).
     */
    public static function ensureUpcomingDrafts(int $days = 7, string $createdBy = 'Tim Kreatif Redaksi'): array
    {
        $slots = self::upcomingSlots($days);
        $featuredBook = Book::whereNotNull('cover_image')->where('cover_image', '!=', '')->latest('id')->first();
        $defaultImage = null;
        if ($featuredBook && !empty($featuredBook->cover_image)) {
            $coverUrl = (string) $featuredBook->cover_image;
            $defaultImage = str_starts_with($coverUrl, 'http')
                ? $coverUrl
                : rtrim((string) config('app.url'), '/') . '/' . ltrim($coverUrl, '/');
        }

        $created = [];
        foreach ($slots as $slot) {
            if ($slot['already_queued']) {
                continue;
            }
            $post = SocialPost::create([
                'project_id' => null,
                'content_type' => $slot['content_type'],
                'title' => $slot['title'],
                'pillar' => $slot['pillar'],
                'scheduled_date' => $slot['date'],
                'platform' => 'both',
                'caption' => self::generateDraftCaption($slot, $featuredBook),
                'image_kind' => 'editorial',
                'image_url' => $defaultImage,
                'status' => 'pending_approval',
                'scheduled_at' => Carbon::parse($slot['suggested_at'])->setTimezone(config('app.timezone', 'UTC')),
                'created_by' => $createdBy,
            ]);
            $created[] = $post;
        }

        return $created;
    }
}
