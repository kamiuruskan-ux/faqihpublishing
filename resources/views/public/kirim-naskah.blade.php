@extends('layouts.app')
@section('title', 'Kirim Naskah Penerbitan — Faqih Publishing')

@section('content')
<section class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <div class="text-center mb-10">
        <span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 text-gold-600 text-xs font-bold uppercase tracking-wider mb-3">Formulir Penerimaan Naskah Resmi</span>
        <h1 class="font-display text-4xl font-bold text-navy-900">Kirim Naskah Buku Anda</h1>
        <p class="text-slate-600 mt-2 text-sm sm:text-base">Unggah draf naskah (.docx) Anda. Tim Redaksi CV. Faqih Karya Publishing akan meninjau naskah dan menyiapkan konsep desain sampul yang dapat Anda pantau langsung di Portal Penulis.</p>
    </div>

    @php
        $prefillUser = (auth()->check() && !auth()->user()->isAdmin()) ? auth()->user() : null;
    @endphp

    <form action="{{ route('kirim-naskah.store') }}" method="POST" enctype="multipart/form-data" class="bg-white rounded-3xl p-8 sm:p-10 border border-ivory-200 shadow-lg space-y-6">
        @csrf
        @if(auth()->check() && auth()->user()->isAdmin())
            <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Mode Unggah Admin:</strong> Anda sedang masuk sebagai <strong>{{ auth()->user()->name }}</strong>. Silakan isi nama, nomor WhatsApp, dan email <strong>penulis asli</strong> (bukan akun admin) agar nama penulis terbaca dengan benar di sampul &amp; proyek.
            </div>
        @endif
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="md:col-span-2">
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Judul Buku / Book Chapter *</label>
                <input type="text" name="title" value="{{ old('title') }}" required placeholder="Contoh: Dua Jarak yang Bertemu" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Nama Penulis (sesuai Sampul) *</label>
                <input type="text" name="author_name" value="{{ old('author_name', $prefillUser->name ?? '') }}" required placeholder="Contoh: Moh. Abdi Anugrah" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Nomor WhatsApp Aktif *</label>
                <input type="text" name="author_phone" value="{{ old('author_phone', $prefillUser->phone ?? '') }}" required placeholder="0851xxxxxxxx" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Email Penulis (untuk akses Portal) *</label>
                <input type="email" name="author_email" value="{{ old('author_email', $prefillUser->email ?? '') }}" required placeholder="penulis@email.com" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>

            @guest
            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Buat Kata Sandi Portal Penulis (Opsional)</label>
                <input type="password" name="author_password" minlength="6" placeholder="Min. 6 karakter (kosongkan = otomatis)" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
                <p class="text-[11px] text-slate-500 mt-1">Kredensial login (Nomor Proyek, Email &amp; Kata Sandi) akan langsung ditampilkan setelah naskah terkirim.</p>
            </div>
            @endguest

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Pilih Paket Penerbitan *</label>
                <select name="package_id" required class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-white">
                    @foreach($packages as $pkg)
                        <option value="{{ $pkg->id }}" @selected(request('package') == $pkg->id || (!request('package') && $pkg->popular))>
                            {{ $pkg->name }} — Rp {{ number_format($pkg->price, 0, ',', '.') }}{{ $pkg->allows_cover_revision ? ' (Termasuk Revisi Sampul)' : '' }}
                        </option>
                    @endforeach
                </select>
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Kategori Naskah *</label>
                <select name="genre" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-white">
                    <option value="auto">Otomatis sesuai Struktur Naskah</option>
                    <option value="novel">Novel / Fiksi / Sastra / Inspiratif</option>
                    <option value="academic">Akademik / Buku Ajar / Book Chapter</option>
                </select>
            </div>

            <div>
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Ukuran Cetak & Legalitas *</label>
                <div class="grid grid-cols-2 gap-3">
                    <select name="book_size" id="public-book-size" onchange="togglePublicCustomSize()" class="px-3 py-3 rounded-xl border border-ivory-200 bg-white text-sm">
                        <option value="a5" @selected(old('book_size', 'a5') === 'a5')>A5 (14,8 × 21 cm)</option>
                        <option value="unesco" @selected(old('book_size') === 'unesco')>UNESCO (15,5 × 23 cm)</option>
                        <option value="custom" @selected(old('book_size') === 'custom')>Ukuran Custom</option>
                    </select>
                    <select name="publishing_type" class="px-3 py-3 rounded-xl border border-ivory-200 bg-white text-sm">
                        <option value="ISBN" @selected(old('publishing_type', 'ISBN') === 'ISBN')>ISBN Perpusnas</option>
                        <option value="QRCBN" @selected(old('publishing_type') === 'QRCBN')>QRCBN</option>
                        <option value="ISBN & QRCBN" @selected(old('publishing_type') === 'ISBN & QRCBN')>ISBN &amp; QRCBN</option>
                    </select>
                </div>
                <div id="public-custom-size-wrap" class="{{ old('book_size') === 'custom' ? '' : 'hidden' }} mt-2.5">
                    <input type="text" name="custom_book_size" id="public-custom-size-input" value="{{ old('custom_book_size') }}" maxlength="60" placeholder="Tuliskan ukuran buku custom, misal: 14 × 20 cm (B6) atau 17,6 × 25 cm (B5)" class="w-full px-4 py-2.5 rounded-xl border border-gold-400 bg-ivory-50 text-sm focus:ring-2 focus:ring-gold-500 focus:outline-none">
                </div>
            </div>

            <div class="md:col-span-2">
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Unggah File Naskah Mentah (.docx, maks. 25 MB) *</label>
                <input type="file" name="manuscript" accept=".docx" required class="w-full px-4 py-3.5 rounded-xl border-2 border-dashed border-gold-500/40 bg-ivory-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-navy-900 file:text-white file:font-semibold">
            </div>

            <div class="md:col-span-2">
                <label class="block text-sm font-bold text-navy-900 mb-1.5">Catatan untuk Tim Redaksi & Desainer (Opsional)</label>
                <textarea name="notes" rows="3" placeholder="Tuliskan referensi nuansa sampul, warna favorit, atau catatan penyuntingan khusus..." class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none"></textarea>
            </div>
        </div>

        <button type="submit" class="w-full py-4 rounded-2xl bg-gold-500 hover:bg-gold-600 text-white font-extrabold text-base shadow-lg transition">
            Kirim Naskah ke Tim Redaksi →
        </button>
    </form>
</section>
<script>
function togglePublicCustomSize() {
    const sel = document.getElementById('public-book-size');
    const wrap = document.getElementById('public-custom-size-wrap');
    const input = document.getElementById('public-custom-size-input');
    if (!sel || !wrap || !input) return;
    const isCustom = sel.value === 'custom';
    wrap.classList.toggle('hidden', !isCustom);
    input.required = isCustom;
    if (isCustom) input.focus();
}
</script>
@endsection
