<?php

namespace App\Console\Commands;

use App\Models\Article;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\ProjectMessage;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class MigrateFromFirebase extends Command
{
    protected $signature = 'faqih:migrate-firebase
        {--file= : Jalur file backup JSON (server_storage.json / firestore_dump.json)}
        {--live : Tarik data langsung dari Firebase Firestore REST API}
        {--project-id=sigma-tempest-kg02f : Firebase Project ID}
        {--database-id=ai-studio-faqihpublishingp-eeb33e45-fd95-43ee-8091-ea6819ee80a8 : Firestore Database ID}
        {--api-key= : Firebase Web API Key}
        {--service-account= : Jalur file Firebase Service Account JSON (opsional)}
        {--token= : Opsional Bearer/OAuth token jika Firestore Rules mewajibkan autentikasi}';

    protected $description = 'Migrasi seluruh database Faqih Publishing dari Firebase Firestore atau backup JSON secara utuh & idempoten (tanpa duplikasi)';

    public function handle(): int
    {
        $stats = ['packages' => 0, 'books' => 0, 'projects' => 0, 'articles' => 0, 'royalties' => 0, 'orders_invoices' => 0, 'cms' => 0];

        if ($this->option('live')) {
            $this->info('Menghubungkan ke Firebase Firestore REST API (runQuery)...');
            $projectId = $this->option('project-id') ?: env('FIREBASE_PROJECT_ID', 'sigma-tempest-kg02f');
            $dbId = $this->option('database-id') ?: env('FIREBASE_DATABASE_ID', 'ai-studio-faqihpublishingp-eeb33e45-fd95-43ee-8091-ea6819ee80a8');
            $apiKey = $this->option('api-key') ?: env('FIREBASE_API_KEY', 'AIzaSyADB5pMHl3BWnHgCvRa71sVQ0elgeegBFM');
            $caBundle = $this->detectCaBundle();

            $token = $this->option('token') ?: env('FIREBASE_ACCESS_TOKEN', '');
            $saPath = $this->option('service-account');
            if ($saPath && file_exists($saPath)) {
                $this->info('Mengautentikasi menggunakan Firebase Service Account JSON...');
                $token = $this->mintServiceAccountToken($saPath, $caBundle);
                if (!$token) {
                    $this->error('Gagal menukar Firebase Service Account JSON menjadi OAuth2 Access Token.');
                    return self::FAILURE;
                }
            }

            $runQueryUrl = "https://firestore.googleapis.com/v1/projects/{$projectId}/databases/{$dbId}/documents:runQuery"
                . ($apiKey && !$token ? '?key=' . urlencode($apiKey) : '');

            $collections = [
                'publishing_packages' => ['key' => 'packages', 'fn' => fn ($rows) => $this->importPackages($rows)],
                'books' => ['key' => 'books', 'fn' => fn ($rows) => $this->importBooks($rows)],
                'book_projects' => ['key' => 'projects', 'fn' => fn ($rows) => $this->importProjects($rows)],
                'articles' => ['key' => 'articles', 'fn' => fn ($rows) => $this->importArticles($rows)],
                'royalty_records' => ['key' => 'royalties', 'fn' => fn ($rows) => $this->importRoyalties($rows)],
                'book_orders' => ['key' => 'orders_invoices', 'fn' => fn ($rows) => $this->importOrdersAndInvoices($rows)],
                'site_cms_config' => ['key' => 'cms', 'fn' => fn ($rows) => $this->importCms($rows[0] ?? [])],
            ];

            foreach ($collections as $col => $cfg) {
                try {
                    $client = Http::timeout(30);
                    if ($caBundle) {
                        $client = $client->withOptions(['verify' => $caBundle]);
                    }
                    if ($token) {
                        $client = $client->withToken($token);
                    }
                    $resp = $client->post($runQueryUrl, [
                        'structuredQuery' => [
                            'from' => [['collectionId' => $col]],
                            'limit' => 500,
                        ],
                    ]);
                    if ($resp->failed()) {
                        $this->warn("  [{$col}] Tidak dapat diakses ({$resp->status()}). Pastikan Firestore Rules mengizinkan baca.");
                        continue;
                    }
                    $rows = $resp->json();
                    $allParsed = [];
                    if (is_array($rows)) {
                        foreach ($rows as $row) {
                            if (!empty($row['document'])) {
                                $allParsed[] = $this->decodeFirestoreDoc($row['document']);
                            }
                        }
                    }
                    $imported = ($cfg['fn'])($allParsed);
                    $stats[$cfg['key']] += $imported;
                    $this->info("  [{$col}] Berhasil menarik " . count($allParsed) . " dokumen ({$imported} disinkronkan).");
                } catch (\Throwable $e) {
                    $this->warn("  [{$col}] Gagal: " . $e->getMessage());
                }
            }
        }

        $file = $this->option('file');
        if ($file) {
            if (!file_exists($file)) {
                $this->error("File backup tidak ditemukan: {$file}");
                return self::FAILURE;
            }
            $this->info("Membaca backup JSON: {$file}");
            $raw = preg_replace('/^\xEF\xBB\xBF/', '', file_get_contents($file));
            $data = json_decode($raw, true);
            if (!is_array($data)) {
                $this->error('Format JSON tidak valid.');
                return self::FAILURE;
            }

            if (!empty($data['packages'])) {
                $stats['packages'] += $this->importPackages($data['packages']);
            }
            if (!empty($data['books'])) {
                $stats['books'] += $this->importBooks($data['books']);
            }
            if (!empty($data['projects'])) {
                $stats['projects'] += $this->importProjects($data['projects']);
            }
            if (!empty($data['articles'])) {
                $stats['articles'] += $this->importArticles($data['articles']);
            }
            if (!empty($data['royalties'])) {
                $stats['royalties'] += $this->importRoyalties($data['royalties']);
            }
            if (!empty($data['orders'])) {
                $stats['orders_invoices'] += $this->importOrdersAndInvoices($data['orders']);
            }
            if (!empty($data['book_orders'])) {
                $stats['orders_invoices'] += $this->importOrdersAndInvoices($data['book_orders']);
            }
            if (!empty($data['cms']) && is_array($data['cms'])) {
                $stats['cms'] += $this->importCms($data['cms']);
            }
        }

        if (!$this->option('live') && !$file) {
            $this->error('Sertakan --live atau --file="<path/server_storage.json>"');
            return self::FAILURE;
        }

        $this->newLine();
        $this->info('=== RINGKASAN MIGRASI FIREBASE -> LARAVEL ===');
        foreach ($stats as $k => $v) {
            $this->line("  - {$k}: {$v} data disinkronkan");
        }
        return self::SUCCESS;
    }

    protected function detectCaBundle(): ?string
    {
        if (ini_get('curl.cainfo') && file_exists((string) ini_get('curl.cainfo'))) {
            return (string) ini_get('curl.cainfo');
        }
        $candidates = [
            'C:\\Program Files\\Git\\etc\\pki\\ca-trust\\extracted\\pem\\tls-ca-bundle.pem',
            'C:\\Program Files\\Git\\mingw64\\ssl\\certs\\ca-bundle.crt',
            'C:\\Program Files\\Git\\usr\\ssl\\certs\\ca-bundle.crt',
            '/etc/ssl/certs/ca-certificates.crt',
        ];
        foreach ($candidates as $path) {
            if (file_exists($path)) {
                return $path;
            }
        }
        return null;
    }

    protected function decodeFirestoreDoc(array $doc): array
    {
        $out = [];
        if (!empty($doc['name'])) {
            $out['id'] = basename($doc['name']);
        }
        foreach (($doc['fields'] ?? []) as $k => $val) {
            $out[$k] = $this->decodeFirestoreValue($val);
        }
        return $out;
    }

    protected function decodeFirestoreValue(array $val): mixed
    {
        if (array_key_exists('stringValue', $val)) return $val['stringValue'];
        if (array_key_exists('integerValue', $val)) return (int) $val['integerValue'];
        if (array_key_exists('doubleValue', $val)) return (float) $val['doubleValue'];
        if (array_key_exists('booleanValue', $val)) return (bool) $val['booleanValue'];
        if (array_key_exists('nullValue', $val)) return null;
        if (array_key_exists('timestampValue', $val)) return $val['timestampValue'];
        if (array_key_exists('arrayValue', $val)) {
            return array_map(fn ($v) => $this->decodeFirestoreValue($v), $val['arrayValue']['values'] ?? []);
        }
        if (array_key_exists('mapValue', $val)) {
            $res = [];
            foreach (($val['mapValue']['fields'] ?? []) as $mk => $mv) {
                $res[$mk] = $this->decodeFirestoreValue($mv);
            }
            return $res;
        }
        return null;
    }

    protected function importPackages(array $rows): int
    {
        $count = 0;
        foreach ($rows as $idx => $p) {
            if (empty($p['name'])) continue;
            $slug = Str::slug($p['name']);
            $isSpecial = !str_contains(strtolower($p['name']), 'hemat') && !str_contains(strtolower($p['name']), 'basic');
            PublishingPackage::updateOrCreate(['slug' => $slug], [
                'name' => $p['name'],
                'tagline' => $p['tagline'] ?? '',
                'price' => (int) ($p['price'] ?? 0),
                'original_price' => isset($p['originalPrice']) ? (int) $p['originalPrice'] : null,
                'popular' => (bool) ($p['popular'] ?? false),
                'allows_cover_revision' => $isSpecial,
                'max_cover_revisions' => str_contains(strtolower($p['name']), 'premium') ? 99 : ($isSpecial ? 3 : 0),
                'cover_options_count' => str_contains(strtolower($p['name']), 'premium') ? 3 : ($isSpecial ? 3 : 1),
                'target_author' => $p['targetAuthor'] ?? 'Penulis Umum',
                'included_copies' => (int) ($p['includedCopies'] ?? 5),
                'royalty_percentage' => $p['royaltyPercentage'] ?? '100% Mandiri',
                'turnaround_time' => $p['turnaroundTime'] ?? '14 Hari Kerja',
                'features' => is_array($p['features'] ?? null) ? $p['features'] : [],
                'sort_order' => (int) ($p['order'] ?? $idx),
            ]);
            $count++;
        }
        return $count;
    }

    protected function saveDataUriImage(?string $value, string $subFolder, string $fileSlug): ?string
    {
        if (!$value) {
            return null;
        }
        $trimmed = trim($value);
        if (preg_match('/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/s', $trimmed, $m)) {
            $ext = strtolower($m[1]);
            if ($ext === 'jpeg') $ext = 'jpg';
            if (!in_array($ext, ['jpg', 'png', 'webp', 'gif'], true)) $ext = 'jpg';
            $binary = base64_decode($m[2], true);
            if ($binary !== false && strlen($binary) > 64) {
                $dir = public_path($subFolder);
                if (!is_dir($dir)) {
                    @mkdir($dir, 0755, true);
                }
                $safeName = Str::slug(Str::limit($fileSlug, 80, '')) . '.' . $ext;
                @file_put_contents($dir . DIRECTORY_SEPARATOR . $safeName, $binary);
                return '/' . trim($subFolder, '/') . '/' . $safeName;
            }
            return null;
        }
        return Str::limit($trimmed, 245, '');
    }

    protected function importBooks(array $rows): int
    {
        $count = 0;
        foreach ($rows as $b) {
            if (empty($b['title'])) continue;
            $slug = Str::limit(!empty($b['slug']) ? (string) $b['slug'] : Str::slug($b['title']), 180, '');
            $cat = is_array($b['categories'] ?? null) ? ($b['categories'][0] ?? 'Umum') : ($b['category'] ?? 'Umum');

            $coverUrl = $this->saveDataUriImage($b['coverImage'] ?? null, 'covers', $slug) ?: '/logo.png';
            $avatarUrl = $this->saveDataUriImage($b['authorAvatar'] ?? $b['authorPhotoUrl'] ?? null, 'authors', $slug . '-author');

            try {
                Book::updateOrCreate(['slug' => $slug], [
                    'title' => Str::limit((string) $b['title'], 240, ''),
                    'subtitle' => !empty($b['subtitle']) ? Str::limit((string) $b['subtitle'], 240, '') : null,
                    'author_name' => Str::limit((string) ($b['authorName'] ?? $b['author_name'] ?? 'Penulis'), 240, ''),
                    'author_avatar' => $avatarUrl,
                    'author_bio' => $b['authorBio'] ?? null,
                    'cover_image' => $coverUrl,
                    'isbn' => Str::limit((string) ($b['isbn'] ?? 'Sementara Proses'), 100, ''),
                    'publishing_type' => Str::limit((string) ($b['publishingType'] ?? 'ISBN'), 40, ''),
                    'book_size' => Str::limit((string) ($b['bookSize'] ?? '14,8 x 21 cm'), 80, ''),
                    'paper_type' => Str::limit((string) ($b['paperType'] ?? 'Bookpaper Premium'), 80, ''),
                    'cover_type' => Str::limit((string) ($b['coverType'] ?? 'Softcover Doff'), 80, ''),
                    'page_count' => (int) ($b['pageCount'] ?? 120),
                    'publish_year' => (int) ($b['publishYear'] ?? date('Y')),
                    'price' => (int) ($b['price'] ?? 75000),
                    'discount_price' => !empty($b['discountPrice']) ? (int) $b['discountPrice'] : null,
                    'category' => Str::limit((string) $cat, 100, ''),
                    'synopsis' => $b['synopsis'] ?? '',
                    'sample_chapter_text' => $b['sampleChapterText'] ?? null,
                    'shopee_url' => !empty($b['shopeeUrl']) ? Str::limit((string) $b['shopeeUrl'], 245, '') : null,
                    'tokopedia_url' => !empty($b['tokopediaUrl']) ? Str::limit((string) $b['tokopediaUrl'], 245, '') : null,
                    'google_play_url' => !empty($b['googlePlayBooksUrl']) ? Str::limit((string) $b['googlePlayBooksUrl'], 245, '') : null,
                    'whatsapp_buy_url' => Str::limit((string) ($b['whatsappBuyUrl'] ?? ('https://wa.me/' . config('faqih.whatsapp'))), 245, ''),
                    'direct_buy_available' => (bool) ($b['directBuyAvailable'] ?? true),
                    'is_best_seller' => (bool) ($b['isBestSeller'] ?? false),
                    'is_new_release' => (bool) ($b['isNewRelease'] ?? true),
                    'stock_count' => (int) ($b['stockCount'] ?? 50),
                    'sold_count' => (int) ($b['soldCount'] ?? 0),
                ]);
                $count++;
            } catch (\Throwable $e) {
                $this->warn("    [book:{$slug}] Gagal simpan: " . $e->getMessage());
            }
        }
        return $count;
    }

    protected function importProjects(array $rows): int
    {
        $count = 0;
        foreach ($rows as $p) {
            if (empty($p['title'])) continue;
            $extId = $p['id'] ?? $p['projectNumber'] ?? Str::slug($p['title']);
            $projNum = $p['projectNumber'] ?? ('FKP-' . date('Y') . '-' . str_pad((string) ($count + 100), 3, '0', STR_PAD_LEFT));
            $email = $p['authorEmail'] ?? (Str::slug($p['authorName'] ?? 'penulis') . '@faqihpublishing.com');

            $user = User::firstOrCreate(
                ['email' => $email],
                [
                    'name' => $p['authorName'] ?? 'Penulis',
                    'role' => 'author',
                    'phone' => $p['authorPhone'] ?? null,
                    'password' => Hash::make($p['authorPassword'] ?? 'penulis123'),
                ]
            );

            $pkg = null;
            if (!empty($p['selectedPackage'])) {
                $pkg = PublishingPackage::where('name', 'like', '%' . explode(' ', $p['selectedPackage'])[1] ?? $p['selectedPackage'] . '%')->first();
            }

            $statusMap = [
                'Draft' => 'NASKAH_MASUK',
                'Menunggu Editing' => 'NASKAH_MASUK',
                'Desain Cover' => 'MENUNGGU_PILIHAN_PENULIS',
                'Layout' => 'PROSES_LAYOUT',
                'Approval Penulis' => 'MENUNGGU_APPROVAL_NASKAH',
                'Proses ISBN' => 'SIAP_PENGAJUAN_ISBN',
                'Cetak' => 'SIAP_CETAK',
                'Selesai' => 'TERBIT',
            ];
            $mappedStatus = $statusMap[$p['status'] ?? ''] ?? 'NASKAH_MASUK';

            $slug = Str::slug($p['title']) . '-' . Str::lower(Str::substr(preg_replace('/[^a-zA-Z0-9]/', '', $extId), -4));
            $existing = ManuscriptProject::where('external_firebase_id', $extId)
                ->orWhere('project_number', $projNum)
                ->first();

            $payload = [
                'project_number' => $projNum,
                'external_firebase_id' => $extId,
                'user_id' => $user->id,
                'package_id' => $pkg?->id ?? PublishingPackage::where('popular', true)->value('id'),
                'title' => $p['title'],
                'genre' => str_contains(strtolower($p['genre'] ?? ''), 'hukum') || str_contains(strtolower($p['genre'] ?? ''), 'ajar') ? 'academic' : 'novel',
                'book_size' => 'a5',
                'author_name' => $p['authorName'] ?? 'Penulis',
                'author_email' => $email,
                'author_phone' => $p['authorPhone'] ?? '-',
                'publishing_type' => str_contains($p['publishingType'] ?? 'ISBN', 'QRCBN') ? 'QRCBN' : 'ISBN',
                'estimated_pages' => (int) ($p['estimatedPageCount'] ?? 150),
                'actual_pages' => isset($p['actualPageCount']) ? (int) $p['actualPageCount'] : null,
                'isbn_code' => $p['isbnNumber'] ?? null,
                'status' => $mappedStatus,
                'editor_assigned' => $p['editorAssigned'] ?? 'Tim Redaksi',
                'designer_assigned' => $p['designerAssigned'] ?? 'Tim Desain Redaksi',
                'vendor_name' => $p['vendorName'] ?? null,
                'current_stage_deadline' => $p['currentStageDeadline'] ?? null,
                'stage_deadlines' => $p['stageDeadlines'] ?? null,
                'publishing_fee_amount' => (int) ($p['publishingFeeAmount'] ?? 0),
                'publishing_fee_status' => $p['publishingFeeStatus'] ?? 'Unpaid',
                'publishing_fee_note' => $p['publishingFeeNote'] ?? null,
                'author_print_price_per_copy' => (int) ($p['authorPrintPricePerCopy'] ?? 25000),
                'author_print_order_copies' => (int) ($p['authorPrintOrderCopies'] ?? 0),
                'author_print_order_total' => (int) ($p['authorPrintOrderTotalAmount'] ?? 0),
                'author_print_order_status' => $p['authorPrintOrderStatus'] ?? 'None',
                'shopee_link' => $p['shopeeLink'] ?? null,
                'tokopedia_link' => $p['tokopediaLink'] ?? null,
                'notes' => $p['notes'] ?? null,
            ];

            if ($existing) {
                $existing->update($payload);
                $project = $existing;
            } else {
                $payload['slug'] = $slug;
                $project = ManuscriptProject::create($payload);
            }

            // Migrasikan riwayat pesan chat & statusHistory
            if (!empty($p['chatMessages']) && $project->messages()->count() === 0) {
                foreach ($p['chatMessages'] as $msg) {
                    ProjectMessage::create([
                        'project_id' => $project->id,
                        'sender_role' => ($msg['senderRole'] ?? 'admin') === 'author' ? 'author' : 'admin',
                        'sender_name' => $msg['senderName'] ?? 'Redaksi',
                        'message' => $msg['text'] ?? '',
                    ]);
                }
            }
            if (!empty($p['statusHistory']) && $project->logs()->count() === 0) {
                foreach ($p['statusHistory'] as $h) {
                    ProjectLog::create([
                        'project_id' => $project->id,
                        'actor' => $h['updatedBy'] ?? 'Redaksi',
                        'action' => strtoupper($h['status'] ?? 'UPDATE'),
                        'message' => $h['note'] ?? '',
                    ]);
                }
            }
            $count++;
        }
        return $count;
    }

    protected function importArticles(array $rows): int
    {
        $count = 0;
        foreach ($rows as $a) {
            if (empty($a['title'])) continue;
            $slug = !empty($a['slug']) ? $a['slug'] : Str::slug($a['title']);
            Article::updateOrCreate(['slug' => $slug], [
                'title' => $a['title'],
                'category' => $a['category'] ?? 'Penerbitan',
                'author' => $a['author'] ?? 'Tim Redaksi',
                'author_role' => $a['authorRole'] ?? 'Editor',
                'read_time' => $a['readTime'] ?? '5 Menit Baca',
                'cover_image' => $a['coverImage'] ?? null,
                'excerpt' => $a['excerpt'] ?? '',
                'content' => $a['content'] ?? '',
                'published_at' => now(),
            ]);
            $count++;
        }
        return $count;
    }

    protected function importRoyalties(array $rows): int
    {
        $count = 0;
        foreach ($rows as $r) {
            if (empty($r['bookTitle'])) continue;
            $extId = $r['id'] ?? md5(($r['bookTitle'] ?? '') . ($r['payoutDate'] ?? '') . ($r['copiesSold'] ?? 0));
            RoyaltyRecord::updateOrCreate(['external_firebase_id' => $extId], [
                'book_title' => $r['bookTitle'],
                'author_name' => $r['authorName'] ?? 'Penulis',
                'author_email' => $r['authorEmail'] ?? null,
                'channel' => $r['channel'] ?? 'Shopee',
                'copies_sold' => (int) ($r['copiesSold'] ?? 1),
                'unit_price' => (int) ($r['unitPrice'] ?? 0),
                'gross_revenue' => (int) ($r['totalGrossRevenue'] ?? 0),
                'author_royalty_amount' => (int) ($r['authorRoyaltyAmount'] ?? 0),
                'publisher_net_profit' => (int) ($r['publisherNetProfit'] ?? 0),
                'payout_status' => $r['payoutStatus'] ?? 'Pending',
                'payout_date' => !empty($r['payoutDate']) ? $r['payoutDate'] : null,
                'bank_account_details' => $r['bankAccountDetails'] ?? null,
            ]);
            $count++;
        }
        return $count;
    }

    protected function mintServiceAccountToken(string $saPath, ?string $caBundle): ?string
    {
        $sa = json_decode((string) file_get_contents($saPath), true);
        if (!is_array($sa) || empty($sa['client_email']) || empty($sa['private_key'])) {
            return null;
        }
        $now = time();
        $b64 = fn (string $s) => rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
        $header = $b64(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
        $claims = $b64(json_encode([
            'iss' => $sa['client_email'],
            'scope' => 'https://www.googleapis.com/auth/datastore',
            'aud' => $sa['token_uri'] ?? 'https://oauth2.googleapis.com/token',
            'iat' => $now,
            'exp' => $now + 3600,
        ]));
        $sig = '';
        if (!openssl_sign("{$header}.{$claims}", $sig, $sa['private_key'], OPENSSL_ALGO_SHA256)) {
            return null;
        }
        $jwt = "{$header}.{$claims}." . $b64($sig);
        $client = Http::asForm()->timeout(20);
        if ($caBundle) {
            $client = $client->withOptions(['verify' => $caBundle]);
        }
        $resp = $client->post($sa['token_uri'] ?? 'https://oauth2.googleapis.com/token', [
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $jwt,
        ]);
        return $resp->successful() ? $resp->json('access_token') : null;
    }

    protected function importOrdersAndInvoices(array $rows): int
    {
        $count = 0;
        foreach ($rows as $o) {
            $invNum = trim((string) ($o['invoiceNumber'] ?? $o['id'] ?? ''));
            if ($invNum === '') continue;

            $snap = is_array($o['invoiceSnapshot'] ?? null) ? $o['invoiceSnapshot'] : null;
            $statusRaw = strtoupper((string) ($snap['paymentStatus'] ?? $o['paymentStatus'] ?? 'PENDING'));
            $normStatus = in_array($statusRaw, ['PAID', 'COMPLETED', 'SHIPPED', 'LUNAS', 'VERIFIED'], true) ? 'LUNAS' : 'PENDING';

            $items = [];
            if ($snap && !empty($snap['items']) && is_array($snap['items'])) {
                foreach ($snap['items'] as $it) {
                    $qty = max(1, (int) ($it['quantity'] ?? 1));
                    $unit = (int) ($it['unitPrice'] ?? 0);
                    $items[] = [
                        'description' => (string) ($it['description'] ?? 'Item'),
                        'quantity' => $qty,
                        'unit_price' => $unit,
                        'total' => (int) ($it['total'] ?? ($qty * $unit)),
                    ];
                }
            } elseif (!empty($o['items']) && is_array($o['items'])) {
                foreach ($o['items'] as $it) {
                    $title = $it['book']['title'] ?? $it['description'] ?? 'Buku Faqih Publishing';
                    $qty = max(1, (int) ($it['quantity'] ?? 1));
                    $unit = (int) ($it['book']['discountPrice'] ?? $it['book']['price'] ?? $it['unitPrice'] ?? 0);
                    $items[] = [
                        'description' => (string) $title,
                        'quantity' => $qty,
                        'unit_price' => $unit,
                        'total' => $qty * $unit,
                    ];
                }
            }

            $total = (int) ($snap['totalAmount'] ?? $o['grandTotal'] ?? $o['totalAmount'] ?? array_sum(array_column($items, 'total')));
            $subtotal = (int) ($snap['subtotal'] ?? $o['subtotal'] ?? $total);
            $discount = (int) ($snap['discount'] ?? 0);

            ManualInvoice::updateOrCreate(['invoice_number' => $invNum], [
                'invoice_date' => (string) ($snap['invoiceDate'] ?? (!empty($o['createdAt']) ? date('d F Y', strtotime((string) $o['createdAt'])) : date('d F Y'))),
                'customer_name' => (string) ($snap['customerName'] ?? $o['customerName'] ?? 'Pelanggan'),
                'customer_email' => $snap['customerEmail'] ?? $o['customerEmail'] ?? null,
                'customer_phone' => $snap['customerPhone'] ?? $o['customerPhone'] ?? null,
                'customer_address' => $snap['customerAddress'] ?? $o['shippingAddress'] ?? null,
                'payment_method' => (string) ($snap['paymentMethod'] ?? $o['paymentMethod'] ?? 'Transfer Bank'),
                'payment_status' => $normStatus,
                'payment_type' => (string) ($snap['paymentType'] ?? 'STORE_ORDER'),
                'book_title' => $snap['bookTitle'] ?? ($items[0]['description'] ?? null),
                'items' => !empty($items) ? $items : [['description' => 'Transaksi Firebase', 'quantity' => 1, 'unit_price' => $total, 'total' => $total]],
                'subtotal' => $subtotal,
                'discount' => $discount,
                'total_amount' => $total,
                'notes' => $snap['notes'] ?? $o['notes'] ?? null,
            ]);
            $count++;
        }
        return $count;
    }

    protected function importCms(array $cms): int
    {
        if (empty($cms)) return 0;
        $keys = ['brandName', 'companyLegalName', 'phone', 'whatsappNumber', 'email', 'address', 'officialBankAccounts', 'heroHeadline', 'heroSubheadline'];
        $saved = 0;
        foreach ($keys as $k) {
            if (isset($cms[$k])) {
                SiteSetting::setValue($k, $cms[$k]);
                $saved++;
            }
        }
        return $saved;
    }
}
