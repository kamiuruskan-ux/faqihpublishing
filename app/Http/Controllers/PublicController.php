<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Book;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\PublishingPackage;
use App\Models\User;
use App\Services\FaqihAgentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class PublicController extends Controller
{
    public function home()
    {
        $packages = PublishingPackage::orderBy('sort_order')->get();
        $books = Book::orderByDesc('is_best_seller')->take(4)->get();
        $articles = Article::latest('published_at')->take(3)->get();
        $stats = [
            'books' => max(250, Book::count() + 242),
            'projects' => ManuscriptProject::count(),
            'isbn' => '240+',
            'rating' => '4.9/5',
        ];

        return view('public.home', compact('packages', 'books', 'articles', 'stats'));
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
        $books = $query->latest()->get();
        $categories = Book::distinct()->pluck('category');

        return view('public.catalog', compact('books', 'categories'));
    }

    public function bookDetail(string $slug)
    {
        $book = Book::where('slug', $slug)->firstOrFail();
        $related = Book::where('id', '!=', $book->id)->take(3)->get();

        return view('public.book-detail', compact('book', 'related'));
    }

    public function packages()
    {
        $packages = PublishingPackage::orderBy('sort_order')->get();
        return view('public.packages', compact('packages'));
    }

    public function articles()
    {
        $articles = Article::latest('published_at')->get();
        return view('public.articles', compact('articles'));
    }

    public function articleDetail(string $slug)
    {
        $article = Article::where('slug', $slug)->firstOrFail();
        return view('public.article-detail', compact('article'));
    }

    public function submitForm()
    {
        $packages = PublishingPackage::orderBy('sort_order')->get();
        return view('public.kirim-naskah', compact('packages'));
    }

    public function storeSubmission(Request $request, FaqihAgentService $agent)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'required|email|max:160',
            'author_phone' => 'required|string|max:40',
            'genre' => 'required|in:auto,novel,academic',
            'book_size' => 'required|in:a5,unesco',
            'publishing_type' => 'required|in:ISBN,QRCBN',
            'package_id' => 'nullable|exists:publishing_packages,id',
            'manuscript' => 'required|file|mimes:docx|max:25600',
            'notes' => 'nullable|string|max:2000',
            'auto_propose_cover' => 'nullable|boolean',
        ]);

        // Buat atau temukan akun penulis agar bisa langsung pantau & pilih cover di Portal Penulis
        $user = Auth::user();
        if (!$user) {
            $user = User::firstOrCreate(
                ['email' => $data['author_email']],
                [
                    'name' => $data['author_name'],
                    'role' => 'author',
                    'phone' => $data['author_phone'],
                    'password' => Hash::make('penulis123'),
                ]
            );
            Auth::login($user);
        }

        $baseSlug = Str::slug($data['title']);
        $slug = $baseSlug;
        $counter = 2;
        while (ManuscriptProject::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        // Simpan file naskah (.docx) ke storage lokal
        $uploadDir = storage_path('app/manuscripts');
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        $fileName = $slug . '_' . time() . '.docx';
        $request->file('manuscript')->move($uploadDir, $fileName);
        $docxFullPath = $uploadDir . DIRECTORY_SEPARATOR . $fileName;

        $projNum = 'FKP-' . date('Y') . '-' . str_pad((string) (ManuscriptProject::count() + 1), 3, '0', STR_PAD_LEFT);
        $months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        $edition = 'Cetakan Pertama, ' . $months[(int) date('n') - 1] . ' ' . date('Y');

        $project = ManuscriptProject::create([
            'project_number' => $projNum,
            'slug' => $slug,
            'user_id' => $user->id,
            'package_id' => $data['package_id'] ?? PublishingPackage::first()?->id,
            'title' => $data['title'],
            'genre' => $data['genre'],
            'book_size' => $data['book_size'],
            'author_name' => $data['author_name'],
            'author_email' => $data['author_email'],
            'author_phone' => $data['author_phone'],
            'publishing_type' => $data['publishing_type'],
            'edition' => $edition,
            'publish_year' => date('Y'),
            'status' => 'NASKAH_MASUK',
            'manuscript_docx_path' => $docxFullPath,
            'notes' => $data['notes'] ?? null,
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => $data['author_name'],
            'action' => 'SUBMIT_MANUSCRIPT',
            'message' => "Naskah \"{$project->title}\" ({$projNum}) berhasil diunggah ke sistem.",
        ]);

        // Otomatis jalankan AI Agent 0 untuk membuat 3 Bahasa Desain Cover jika dicentang!
        $msg = "Naskah berhasil dikirim dengan nomor proyek {$projNum}!";
        if ($request->boolean('auto_propose_cover', true)) {
            try {
                $agent->proposeCovers($project);
                $msg = "Naskah berhasil dikirim ({$projNum}) & AI Agent 0 langsung menyiapkan 3 Bahasa Desain Cover untuk Anda pilih!";
            } catch (\Throwable $e) {
                $msg = "Naskah berhasil dikirim ({$projNum}), namun Agent Cover tertunda: " . $e->getMessage();
            }
        }

        return redirect()->route('portal.project', $project->slug)->with('success', $msg);
    }
}
