@extends('layouts.app')
@section('title', 'Kirim Naskah & Buat 3 Opsi Cover AI — Faqih Publishing')

@section('content')
<section class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <div class="text-center mb-10">
        <span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 text-gold-600 text-xs font-bold uppercase tracking-wider mb-3">✨ Terhubung Langsung ke AI Production Agent</span>
        <h1 class="font-display text-4xl font-bold text-navy-900">Kirim Naskah Buku Anda</h1>
        <p class="text-slate-600 mt-2 text-sm sm:text-base">Unggah naskah mentah (.docx) Anda. AI Agent 0 langsung membaca struktur naskah dan merancang <strong>3 Bahasa Desain Cover</strong> (Abstrak, Berkarakter, Tipografi) untuk Anda pilih di Portal Penulis.</p>
    </div>

    <form action="{{ route('kirim-naskah.store') }}" method="POST" enctype="multipart/form-data" class="bg-white rounded-3xl p-8 sm:p-10 border border-ivory-200 shadow-lg space-y-6" x-data="{ submitting: false }" @submit="submitting = true">
        @csrf
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="md:col-span-2">
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Judul Buku / Book Chapter *</label>
                <input type="text" name="title" value="{{ old('title') }}" required placeholder="Contoh: Dua Jarak yang Bertemu" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Nama Penulis (sesuai Cover) *</label>
                <input type="text" name="author_name" value="{{ old('author_name', auth()->user()->name ?? '') }}" required placeholder="Contoh: Moh. Abdi Anugrah" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Nomor WhatsApp Aktif *</label>
                <input type="text" name="author_phone" value="{{ old('author_phone', auth()->user()->phone ?? '') }}" required placeholder="0851xxxxxxxx" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Email Penulis (untuk akses Portal) *</label>
                <input type="email" name="author_email" value="{{ old('author_email', auth()->user()->email ?? '') }}" required placeholder="penulis@email.com" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Pilih Paket Penerbitan</label>
                <select name="package_id" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-white">
                    @foreach($packages as $pkg)
                        <option value="{{ $pkg->id }}" @selected(request('package') == $pkg->id || $pkg->popular)>
                            {{ $pkg->name }} — Rp {{ number_format($pkg->price, 0, ',', '.') }}
                        </option>
                    @endforeach
                </select>
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Jenis Naskah *</label>
                <select name="genre" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-white">
                    <option value="auto">Deteksi Otomatis oleh AI (Rekomendasi)</option>
                    <option value="novel">Novel / Fiksi / Sastra / Inspiratif</option>
                    <option value="academic">Akademik / Buku Ajar / Book Chapter (Footnote & Tabel Utuh)</option>
                </select>
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Ukuran Cetak & Legalitas *</label>
                <div class="grid grid-cols-2 gap-3">
                    <select name="book_size" class="px-3 py-3 rounded-xl border border-ivory-200 bg-white text-sm">
                        <option value="a5">A5 (14,8 × 21 cm)</option>
                        <option value="unesco">UNESCO (15,5 × 23 cm)</option>
                    </select>
                    <select name="publishing_type" class="px-3 py-3 rounded-xl border border-ivory-200 bg-white text-sm">
                        <option value="ISBN">ISBN Perpusnas</option>
                        <option value="QRCBN">QRCBN</option>
                    </select>
                </div>
            </div>

            <div class="md:col-span-2">
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Unggah File Naskah Mentah (.docx, maks. 25 MB) *</label>
                <input type="file" name="manuscript" accept=".docx" required class="w-full px-4 py-3.5 rounded-xl border-2 border-dashed border-gold-500/40 bg-ivory-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-navy-900 file:text-white file:font-semibold">
            </div>

            <div class="md:col-span-2">
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Catatan Khusus untuk Desainer / Editor (Opsional)</label>
                <textarea name="notes" rows="3" placeholder="Contoh: Nuansa cover hangat senja, jangan ubah istilah teknis hukum..." class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none"></textarea>
            </div>

            <div class="md:col-span-2 bg-navy-900/5 rounded-2xl p-4 flex items-center gap-3">
                <input type="checkbox" name="auto_propose_cover" value="1" checked id="autoCover" class="w-5 h-5 accent-gold-500">
                <label for="autoCover" class="text-sm font-semibold text-navy-900">
                    Langsung jalankan <strong>AI Agent 0</strong> untuk membuat 3 Bahasa Desain Cover + Mockup 3D otomatis setelah unggah (±20 detik)
                </label>
            </div>
        </div>

        <button type="submit" :disabled="submitting" class="w-full py-4 rounded-2xl bg-gold-500 hover:bg-gold-600 text-white font-extrabold text-base shadow-lg transition disabled:opacity-60">
            <span x-show="!submitting">🚀 Kirim Naskah & Buat 3 Opsi Cover AI</span>
            <span x-show="submitting" x-cloak>⏳ Sedang mengunggah & menjalankan AI Agent 0... Mohon tunggu ±20 detik...</span>
        </button>
    </form>
</section>
@endsection
