<?php

namespace App\Services;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class CmsConfigService
{
    public const CACHE_KEY = 'faqih_cms_config_v1';
    public static function defaults(): array
    {
        return [
            'brandName' => 'Faqih Publishing',
            'companyLegalName' => 'CV. Faqih Karya Publishing',
            'tagline' => 'Platform Penerbit Buku Indie & Akademik Ber-ISBN Resmi',
            'heroHeadline' => 'Wujudkan Impian Menerbitkan dan Memeluk Buku Sendiri',
            'heroSubheadline' => 'Faqih Publishing (CV. Faqih Karya Publishing) membantu penulis, akademisi, dan praktisi merilis buku impian secara profesional — dari penyuntingan EYD V, perancangan sampul elegan, tata letak presisi, pengurusan ISBN Perpusnas RI, hingga distribusi marketplace.',
            'ctaHeadline' => 'Siap Menerbitkan Karya Terbaik Anda?',
            'ctaSubheadline' => 'Konsultasikan naskah Anda bersama Tim Redaksi kami hari ini dan wujudkan buku ber-ISBN resmi dengan standar mutu tinggi.',
            'phone' => '+62 851-5531-7760',
            'whatsappNumber' => '6285155317760',
            'email' => 'faqihpublishing@gmail.com',
            'address' => 'Jl. Kebun Sari, Kompleks Kampung Peradaban, Ruko No.3, Petobo, Palu Selatan, Palu, Sulawesi Tengah',
            'footerDescription' => 'Penerbit buku indie & mitra self-publishing profesional terpercaya di Indonesia. Mendampingi penulis dari penyuntingan EYD V, perancangan sampul eksklusif, tata letak presisi A5/UNESCO, pengurusan ISBN resmi Perpustakaan Nasional RI, hingga distribusi marketplace.',
            'footerCopyright' => '© 2026 CV. Faqih Karya Publishing. Seluruh Hak Cipta Dilindungi Undang-Undang.',
            'showStats' => true,
            'showIsbnVsQrcbn' => true,
            'showPackagesSection' => true,
            'statsMode' => 'auto',
            'statBooksPublished' => '150+',
            'statAuthorsRegistered' => '320+',
            'statIsbnIssued' => '100% Resmi',
            'statAuthorRating' => '4.9 / 5.0',
            'defaultAuthorPrintPrice' => 25000,
            'slaCoverDays' => 3,
            'slaLayoutDays' => 5,
            'slaIsbnDays' => 10,
            'slaCetakDays' => 7,
            'aboutTitle' => 'Tentang CV. Faqih Karya Publishing',
            'aboutDescription' => 'Kami adalah rumah penerbitan buku independen dan akademik yang berdedikasi membantu para penulis, dosen, peneliti, serta praktisi melahirkan karya literasi bermutu tinggi dengan legalitas ISBN resmi Perpustakaan Nasional RI.',
            'aboutVisionTitle' => 'Visi Penerbitan',
            'aboutVisionDesc' => 'Menjadi mitra penerbitan buku terdepan yang menghadirkan kualitas pracetak setara penerbit mayor dengan transparansi royalti penuh bagi penulis Indonesia.',
            'aboutLegalIsbnId' => 'Anggota Resmi Layanan ISBN Perpusnas RI',
            'aboutLegalNib' => 'CV. Faqih Karya Publishing — Terdaftar Resmi Kemenkumham',
            'navMenuItems' => [
                ['id' => 'home', 'label' => 'Beranda', 'route' => 'home', 'enabled' => true],
                ['id' => 'catalog', 'label' => 'Katalog Buku', 'route' => 'catalog', 'enabled' => true],
                ['id' => 'packages', 'label' => 'Paket & Tarif', 'route' => 'packages', 'enabled' => true],
                ['id' => 'articles', 'label' => 'Artikel & Edukasi', 'route' => 'articles', 'enabled' => true],
                ['id' => 'about', 'label' => 'Tentang Kami', 'route' => 'about', 'enabled' => true],
            ],
            'featuresList' => [
                ['id' => 'f1', 'title' => '3 Opsi Desain Sampul & Mockup Studio', 'description' => 'Tim desain menyiapkan 3 konsep sampul elegan lengkap dengan Mockup 3D Katalog dan Mockup Foto Studio.', 'enabled' => true],
                ['id' => 'f2', 'title' => 'Tata Letak Presisi A5 & UNESCO', 'description' => 'Layout isi diselaraskan dengan tema sampul, daftar isi otomatis, catatan kaki & tabel rapi.', 'enabled' => true],
                ['id' => 'f3', 'title' => 'Legalitas ISBN Resmi Perpusnas RI', 'description' => 'Pengurusan lengkap halaman hak cipta, KDT, barcode EAN-13, dan surat pernyataan keaslian karya.', 'enabled' => true],
                ['id' => 'f4', 'title' => 'Transparansi Royalti & Portal Penulis', 'description' => 'Pantau progres penerbitan secara langsung, unduh invoice resmi, dan akses laporan penjualan real-time.', 'enabled' => true],
            ],
            'officialBankAccounts' => [
                ['bankName' => 'Bank BCA', 'accountNumber' => '783-091-8899', 'accountHolder' => 'CV Faqih Karya Publishing'],
                ['bankName' => 'Bank Mandiri', 'accountNumber' => '137-00-1928-0012', 'accountHolder' => 'CV Faqih Karya Publishing'],
                ['bankName' => 'Bank BRI', 'accountNumber' => '0112-01-002891-50-3', 'accountHolder' => 'CV Faqih Karya Publishing'],
                ['bankName' => 'Bank Syariah Indonesia (BSI)', 'accountNumber' => '718-2930-112', 'accountHolder' => 'CV Faqih Karya Publishing'],
            ],
            'testimonials' => [
                ['name' => 'Dr. Hendra Wijaya, M.Ag.', 'role' => 'Dosen & Penulis Buku Ajar', 'quote' => 'Proses pengurusan ISBN resmi di Faqih Publishing sangat cepat dan transparan. Layouter-nya sangat memahami standar tata letak akademik. Sangat membantu pengumpulan KUM dosen!', 'rating' => 5],
                ['name' => 'Tasyah Lestari Amelia, M.Pd.', 'role' => 'Penulis Buku Sujud yang Menuntun', 'quote' => 'Sangat puas dengan kualitas cetakan bookpaper dan finishing sampulnya. Royalti 100% dari penjualan mandiri dicatat rapi dan ditransfer tepat waktu setiap bulan.', 'rating' => 5],
                ['name' => 'Tim Redaksi & Praktisi', 'role' => 'Penulis Buku Best Seller', 'quote' => 'Tim redaksi Faqih Publishing komunikatif sekali. Draf naskah dibimbing dari awal penyuntingan EYD V hingga tayang di etalase website, Shopee & Tokopedia.', 'rating' => 5],
            ],
            'templateStatementPath' => null,
            'templateStatementName' => null,
        ];
    }

    public static function all(): array
    {
        try {
            if (!Schema::hasTable('site_settings')) {
                return self::defaults();
            }
            return Cache::remember(self::CACHE_KEY, 300, function () {
                $config = self::defaults();
                $rows = SiteSetting::all();
                foreach ($rows as $row) {
                    $val = $row->value;
                    $decoded = json_decode((string) $val, true);
                    if (json_last_error() === JSON_ERROR_NONE && (is_array($decoded) || is_bool($decoded) || is_int($decoded))) {
                        $config[$row->key] = $decoded;
                    } elseif ($val !== null && $val !== '') {
                        $config[$row->key] = $val;
                    }
                }
                return $config;
            });
        } catch (\Throwable) {
            return self::defaults();
        }
    }

    public static function forgetCache(): void
    {
        try {
            Cache::forget(self::CACHE_KEY);
        } catch (\Throwable) {
        }
    }

    public static function saveMany(array $pairs): void
    {
        foreach ($pairs as $key => $value) {
            SiteSetting::setValue($key, $value);
        }
        self::forgetCache();
    }
}
