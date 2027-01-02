<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class PublicController extends Controller
{
    public function home()
    {
        $packages = PublishingPackage::orderBy('sort_order')->get();
        $allBooks = Book::latest()->get();
        $articles = Article::latest('published_at')->take(3)->get();

        // Hitung penjualan REAL per buku dari Buku Besar Penjualan (RoyaltyRecord) + Pesanan Website (BookOrder) + sold_count
        $royaltyByTitle = RoyaltyRecord::selectRaw('LOWER(book_title) as t, SUM(copies_sold) as total')
            ->groupBy('t')->pluck('total', 't');
        $ordersByBookId = BookOrder::selectRaw('book_id, SUM(quantity) as total')
            ->where('payment_status', 'Paid')
            ->whereNotNull('book_id')->groupBy('book_id')->pluck('total', 'book_id');

        $enrichedBooks = $allBooks->map(function ($b) use ($royaltyByTitle, $ordersByBookId) {
            $realSold = (int) ($b->sold_count ?? 0)
                + (int) ($royaltyByTitle[strtolower($b->title)] ?? 0)
                + (int) ($ordersByBookId[$b->id] ?? 0);
            $b->real_sold_count = $realSold;
            return $b;
        });

        $bestSellerBooks = $enrichedBooks
            ->sortByDesc(fn ($b) => ($b->real_sold_count * 1000) + ($b->is_best_seller ? 1 : 0))
            ->take(5)
            ->values();

        $thisMonthBooks = $enrichedBooks
            ->filter(fn ($b) => $b->created_at && $b->created_at->year === now()->year && $b->created_at->month === now()->month)
            ->take(5)
            ->values();
        if ($thisMonthBooks->isEmpty()) {
            $thisMonthBooks = $enrichedBooks->take(5)->values();
        }

        $books = $bestSellerBooks->take(4);
        $stats = [
            'books' => max(250, $allBooks->count() + 242),
            'projects' => ManuscriptProject::count(),
            'isbn' => '240+',
            'rating' => '4.9/5',
        ];

        return view('public.home', compact('packages', 'books', 'bestSellerBooks', 'thisMonthBooks', 'articles', 'stats'));
    }

    public function catalog(Request $request)
    {
        $query = Book::query();
        if ($request->filled('q')) {
            $q = $request->q;
            $query->where(fn ($sub) => $sub->where('title', 'like', "%{$q}%")->orWhere('author_name', 'like', "%{$q}%"));
        }
        if ($request->filled('category') && $request->category !== 'Semua') {
            $query->where('category', $request->category);
        }
        $books = $query->latest()->paginate(12)->withQueryString();
        $categories = Book::distinct()->pluck('category');

        return view('public.catalog', compact('books', 'categories'));
    }

    public function bookDetail(string $slug)
    {
        $book = Book::where('slug', $slug)->firstOrFail();
        $related = Book::where('id', '!=', $book->id)->take(3)->get();

        return view('public.book-detail', compact('book', 'related'));
    }

    public function storeBookOrder(Request $request, Book $book)
    {
        abort_unless($book->direct_buy_available ?? true, 403, 'Pemesanan langsung website tidak aktif untuk buku ini.');

        $data = $request->validate([
            'quantity' => 'required|integer|min:1|max:500',
            'customer_name' => 'required|string|max:160',
            'customer_email' => 'nullable|email|max:160',
            'customer_phone' => 'required|string|max:40',
            'shipping_address' => 'required|string|max:500',
            'city' => 'required|string|max:120',
            'postal_code' => 'nullable|string|max:20',
            'courier' => 'required|string|max:80',
            'payment_method' => 'required|string|max:100',
            'receipt' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:10240',
            'notes' => 'nullable|string|max:500',
        ]);

        $shippingRates = [
            'JNE Reguler' => 22000,
            'J&T Express' => 20000,
            'SiCepat REG' => 21000,
            'Pos Kilat Khusus' => 18000,
            'Ambil di Kantor Redaksi Palu' => 0,
        ];
        $shippingCost = $shippingRates[$data['courier']] ?? 22000;
        $unitPrice = (int) ($book->discount_price ?: $book->price);
        $subtotal = $unitPrice * $data['quantity'];
        $totalAmount = $subtotal + $shippingCost;

        $receiptPath = null;
        if ($request->hasFile('receipt')) {
            $dir = storage_path('app/order_receipts');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $fileName = 'order_' . time() . '_' . rand(100, 999) . '.' . $request->file('receipt')->getClientOriginalExtension();
            $request->file('receipt')->move($dir, $fileName);
            $receiptPath = $dir . DIRECTORY_SEPARATOR . $fileName;
        }

        $invNum = 'INV-WEB/FKP/' . date('Y') . '/' . str_pad((string) ((int) BookOrder::max('id') + 1), 3, '0', STR_PAD_LEFT) . '-' . rand(10, 99);
        $accessToken = Str::random(32);

        $order = DB::transaction(function () use ($invNum, $accessToken, $book, $data, $unitPrice, $subtotal, $shippingCost, $totalAmount, $receiptPath) {
            $order = BookOrder::create([
                'invoice_number' => $invNum,
                'access_token' => $accessToken,
                'book_id' => $book->id,
                'book_title' => $book->title,
                'quantity' => $data['quantity'],
                'unit_price' => $unitPrice,
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'total_amount' => $totalAmount,
                'courier' => $data['courier'],
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'] ?? null,
                'customer_phone' => $data['customer_phone'],
                'shipping_address' => $data['shipping_address'],
                'city' => $data['city'],
                'postal_code' => $data['postal_code'] ?? null,
                'payment_method' => $data['payment_method'],
                'payment_status' => 'Pending',
                'receipt_path' => $receiptPath,
                'notes' => $data['notes'] ?? null,
            ]);

            // Sinkronkan otomatis ke Riwayat Invoice di Modul Keuangan
            $items = [
                [
                    'description' => "Buku: {$book->title} ({$book->author_name})",
                    'quantity' => $data['quantity'],
                    'unit_price' => $unitPrice,
                    'total' => $subtotal,
                ],
            ];
            if ($shippingCost > 0) {
                $items[] = [
                    'description' => "Ongkos Kirim ({$data['courier']} — {$data['city']})",
                    'quantity' => 1,
                    'unit_price' => $shippingCost,
                    'total' => $shippingCost,
                ];
            }

            ManualInvoice::create([
                'project_id' => $book->project_id,
                'user_id' => $book->user_id,
                'invoice_number' => $invNum,
                'invoice_date' => now()->format('d F Y'),
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'] ?? null,
                'customer_phone' => $data['customer_phone'],
                'customer_address' => trim($data['shipping_address'] . ', ' . $data['city'] . ' ' . ($data['postal_code'] ?? '')),
                'payment_method' => $data['payment_method'],
                'payment_status' => 'PENDING',
                'payment_type' => 'STORE_ORDER',
                'book_title' => $book->title,
                'items' => $items,
                'subtotal' => $totalAmount,
                'discount' => 0,
                'total_amount' => $totalAmount,
                'notes' => ($data['notes'] ?? null) ?: 'Pesanan langsung dari Katalog Website Resmi Faqih Publishing.',
            ]);

            return $order;
        });

        $verified = (array) $request->session()->get('verified_order_invoices', []);
        $verified[] = $invNum;
        $request->session()->put('verified_order_invoices', array_values(array_unique($verified)));

        return redirect()->route('book.order.show', ['invoiceNumber' => urlencode($invNum), 'token' => $accessToken])
            ->with('success', "Pesanan buku Anda ({$invNum}) berhasil tercatat! Silakan selesaikan pembayaran dan konfirmasi ke Redaksi.");
    }

    public function showBookOrder(Request $request, string $invoiceNumber)
    {
        $decoded = urldecode($invoiceNumber);
        $order = BookOrder::where('invoice_number', $decoded)->firstOrFail();

        if ($order->access_token && !(Auth::check() && Auth::user()->isAdmin())) {
            $providedToken = (string) $request->query('token', '');
            $inSession = in_array($order->invoice_number, (array) $request->session()->get('verified_order_invoices', []), true);
            abort_unless($inSession || ($providedToken !== '' && hash_equals($order->access_token, $providedToken)), 403, 'Tautan pesanan memerlukan token verifikasi yang valid.');
        }

        return view('public.order-confirmation', compact('order'));
    }

    public function packages()
    {
        $packages = PublishingPackage::orderBy('sort_order')->get();
        return view('public.packages', compact('packages'));
    }

    public function articles()
    {
        $articles = Article::latest('published_at')->paginate(10);
        return view('public.articles', compact('articles'));
    }

    public function articleDetail(string $slug)
    {
        $article = Article::where('slug', $slug)->firstOrFail();
        return view('public.article-detail', compact('article'));
    }

    public function about()
    {
        $booksCount = Book::count();
        $packages = PublishingPackage::orderBy('sort_order')->get();
        return view('public.about', compact('booksCount', 'packages'));
    }

    public function sitemap()
    {
        $urls = [
            ['loc' => route('home'), 'changefreq' => 'daily', 'priority' => '1.0'],
            ['loc' => route('catalog'), 'changefreq' => 'daily', 'priority' => '0.9'],
            ['loc' => route('packages'), 'changefreq' => 'weekly', 'priority' => '0.8'],
            ['loc' => route('articles'), 'changefreq' => 'daily', 'priority' => '0.8'],
            ['loc' => route('about'), 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['loc' => route('kirim-naskah'), 'changefreq' => 'monthly', 'priority' => '0.8'],
        ];

        foreach (Book::select('slug', 'updated_at')->latest()->get() as $book) {
            $urls[] = [
                'loc' => route('book.detail', $book->slug),
                'lastmod' => $book->updated_at?->toAtomString(),
                'changefreq' => 'weekly',
                'priority' => '0.8',
            ];
        }

        foreach (Article::select('slug', 'updated_at', 'published_at')->latest('published_at')->get() as $article) {
            $urls[] = [
                'loc' => route('article.detail', $article->slug),
                'lastmod' => ($article->updated_at ?: $article->published_at)?->toAtomString(),
                'changefreq' => 'monthly',
                'priority' => '0.7',
            ];
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
        foreach ($urls as $u) {
            $xml .= "  <url>\n";
            $xml .= '    <loc>' . e($u['loc']) . "</loc>\n";
            if (!empty($u['lastmod'])) {
                $xml .= '    <lastmod>' . e($u['lastmod']) . "</lastmod>\n";
            }
            $xml .= '    <changefreq>' . e($u['changefreq']) . "</changefreq>\n";
            $xml .= '    <priority>' . e($u['priority']) . "</priority>\n";
            $xml .= "  </url>\n";
        }
        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public function downloadStatementTemplate()
    {
        $path = \App\Models\SiteSetting::getValue('templateStatementPath');
        $name = \App\Models\SiteSetting::getValue('templateStatementName', 'Template_Surat_Pernyataan_Keaslian_Karya.docx');
        if ($path && file_exists($path)) {
            return response()->download($path, $name);
        }

        // Fallback otomatis jika admin belum mengunggah file kustom: buat dokumen Word (.doc) resmi siap pakai
        $html = "<html><head><meta charset='UTF-8'></head><body style='font-family:Times New Roman,serif;line-height:1.6;padding:30px;'>"
            . "<h2 style='text-align:center;'>SURAT PERNYATAAN KEASLIAN KARYA</h2>"
            . "<p>Yang bertanda tangan di bawah ini:</p>"
            . "<p>Nama Lengkap : ............................................................<br>"
            . "NIK / Identitas : ............................................................<br>"
            . "Alamat : ............................................................<br>"
            . "No. WhatsApp / Email : ............................................................</p>"
            . "<p>Dengan ini menyatakan dengan sesungguhnya bahwa naskah buku berjudul:</p>"
            . "<p><strong>\"................................................................................\"</strong></p>"
            . "<p>adalah benar-benar hasil karya asli saya sendiri, bukan merupakan hasil plagiasi, tidak melanggar hak cipta pihak lain, dan tidak sedang dalam proses penerbitan di penerbit lain. Saya memberikan persetujuan kepada <strong>CV. Faqih Karya Publishing</strong> untuk mengurus legalitas ISBN di Perpustakaan Nasional RI dan menerbitkan naskah tersebut.</p>"
            . "<p>Demikian surat pernyataan ini saya buat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>"
            . "<br><p style='text-align:right;'>......................, ...................... " . date('Y') . "<br><br><em>(Materai Rp10.000 &amp; Tanda Tangan)</em><br><br><br>( ........................................ )</p>"
            . "</body></html>";

        return response($html, 200, [
            'Content-Type' => 'application/msword; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="Template_Surat_Pernyataan_Keaslian_FaqihPublishing.doc"',
        ]);
    }

    public function serveBookOrderReceipt(BookOrder $order)
    {
        abort_unless(Auth::check() && Auth::user()->isAdmin(), 403);
        abort_unless($order->receipt_path && file_exists($order->receipt_path), 404);
        return response()->file($order->receipt_path);
    }

    public function submitForm()
    {
        $packages = PublishingPackage::orderBy('sort_order')->get();
        return view('public.kirim-naskah', compact('packages'));
    }

    public function storeSubmission(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'required|email|max:160',
            'author_phone' => 'required|string|max:40',
            'author_password' => 'nullable|string|min:6|max:64',
            'genre' => 'required|in:auto,novel,academic',
            'book_size' => 'required|in:a5,unesco,custom',
            'custom_book_size' => 'required_if:book_size,custom|nullable|string|max:60',
            'publishing_type' => 'required|in:ISBN,QRCBN,ISBN & QRCBN',
            'package_id' => 'required|exists:publishing_packages,id',
            'manuscript' => 'required|file|mimes:docx|max:25600',
            'notes' => 'nullable|string|max:2000',
        ]);

        $plainPasswordForDisplay = null;
        $isNewAccount = false;
        $requiresExistingLogin = false;
        $loggedInUser = Auth::user();
        $normalizedEmail = strtolower(trim($data['author_email']));

        if (!$loggedInUser) {
            $existing = User::where('email', $normalizedEmail)->first();
            if ($existing) {
                // Keamanan: JANGAN pernah auto-login ke akun yang sudah terdaftar tanpa verifikasi kata sandi!
                $user = $existing;
                $requiresExistingLogin = true;
            } else {
                $isNewAccount = true;
                $plainPasswordForDisplay = trim((string) ($data['author_password'] ?? ''));
                if ($plainPasswordForDisplay === '') {
                    $plainPasswordForDisplay = 'FKP-' . rand(100000, 999999);
                }
                $user = User::create([
                    'name' => $data['author_name'],
                    'email' => $normalizedEmail,
                    'role' => 'author',
                    'phone' => $data['author_phone'],
                    'password' => Hash::make($plainPasswordForDisplay),
                ]);
                Auth::login($user);
            }
        } elseif ($loggedInUser->isAdmin() && $normalizedEmail !== strtolower($loggedInUser->email)) {
            // Jika admin mengunggah naskah atas nama penulis, tautkan proyek ke akun penulis (bukan akun admin)
            $existing = User::where('email', $normalizedEmail)->first();
            if ($existing) {
                $user = $existing;
            } else {
                $isNewAccount = true;
                $plainPasswordForDisplay = 'FKP-' . rand(100000, 999999);
                $user = User::create([
                    'name' => $data['author_name'],
                    'email' => $normalizedEmail,
                    'role' => 'author',
                    'phone' => $data['author_phone'],
                    'password' => Hash::make($plainPasswordForDisplay),
                ]);
            }
        } else {
            $user = $loggedInUser;
        }

        $baseSlug = Str::slug($data['title']);
        $slug = $baseSlug;
        $counter = 2;
        while (ManuscriptProject::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        $uploadDir = storage_path('app/manuscripts');
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        $fileName = $slug . '_' . time() . '.docx';
        $request->file('manuscript')->move($uploadDir, $fileName);
        $docxFullPath = $uploadDir . DIRECTORY_SEPARATOR . $fileName;

        $package = PublishingPackage::findOrFail($data['package_id']);
        $projNum = ManuscriptProject::generateProjectNumber();
        $months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        $edition = 'Cetakan Pertama, ' . $months[(int) date('n') - 1] . ' ' . date('Y');

        $bookSize = $data['book_size'] === 'custom'
            ? trim((string) ($data['custom_book_size'] ?? ''))
            : $data['book_size'];

        $project = ManuscriptProject::create([
            'project_number' => $projNum,
            'slug' => $slug,
            'user_id' => $user->id,
            'package_id' => $package->id,
            'title' => $data['title'],
            'genre' => $data['genre'],
            'book_size' => $bookSize,
            'author_name' => $data['author_name'],
            'author_email' => $data['author_email'],
            'author_phone' => $data['author_phone'],
            'publishing_type' => $data['publishing_type'],
            'edition' => $edition,
            'publish_year' => date('Y'),
            'status' => 'NASKAH_MASUK',
            'publishing_fee_amount' => $package->price,
            'publishing_fee_status' => 'Unpaid',
            'editor_assigned' => 'Tim Redaksi CV. Faqih Karya Publishing',
            'designer_assigned' => 'Tim Desain Grafis Redaksi',
            'manuscript_docx_path' => $docxFullPath,
            'notes' => $data['notes'] ?? null,
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => $data['author_name'],
            'action' => 'NASKAH_DITERIMA',
            'message' => "Naskah \"{$project->title}\" ({$projNum}) berhasil diterima redaksi pada {$package->name}. Menunggu verifikasi dan perancangan desain sampul oleh Tim Redaksi.",
        ]);

        if ($requiresExistingLogin) {
            return redirect()->route('login')
                ->with('success', "Naskah \"{$project->title}\" berhasil diterima dengan nomor proyek {$projNum}! Karena email {$user->email} sudah terdaftar, silakan masuk menggunakan kata sandi akun Anda untuk memantau proyek.");
        }

        return redirect()->route('portal.project', $project->slug)
            ->with('success', "Naskah berhasil dikirim dengan nomor proyek {$projNum}! Tim Redaksi kami akan segera memverifikasi naskah dan menyiapkan konsep desain sampul Anda.")
            ->with('new_author_credentials', [
                'project_number' => $projNum,
                'email' => $user->email,
                'password' => $plainPasswordForDisplay,
                'is_new' => $isNewAccount,
                'login_url' => route('login'),
                'title' => $project->title,
            ]);
    }
}
