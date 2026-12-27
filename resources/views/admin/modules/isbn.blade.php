<div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs space-y-5">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Divisi Legalitas &amp; Perpustakaan Nasional RI</span>
            <h2 class="font-display text-2xl font-bold text-navy-900">Pusat Pengajuan ISBN / QRCBN &amp; Berkas Perpusnas</h2>
            <p class="text-xs text-slate-500 mt-1">Unduh lampiran preliminaries, dummy lengkap, surat pernyataan keaslian, dan pasang nomor ISBN 1-klik ke naskah &amp; barcode sampul.</p>
        </div>
        <a href="{{ route('template.statement.download') }}" class="px-4 py-2 rounded-xl border border-ivory-200 bg-ivory-50 hover:bg-ivory-100 text-navy-900 text-xs font-bold whitespace-nowrap">⬇ Unduh Template Surat Aktif</a>
    </div>

    <!-- Upload Template Surat Pernyataan Keaslian Karya (Admin & Super Admin) -->
    <form method="POST" action="{{ route('admin.template.statement.upload') }}" enctype="multipart/form-data" class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end text-xs">
        @csrf
        <div class="flex-1">
            <label class="block font-bold text-navy-900 mb-1">Unggah / Perbarui Template Surat Pernyataan Keaslian Karya (.docx / .pdf)</label>
            <input type="file" name="template_file" required accept=".docx,.doc,.pdf" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
        </div>
        <button class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Unggah Template untuk Penulis</button>
    </form>

    <div class="space-y-4">
        @foreach($projects as $proj)
            <div class="p-5 rounded-2xl bg-ivory-50 border border-ivory-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div class="space-y-1.5">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-navy-900 text-white">{{ $proj->displayProjectNumber() }}</span>
                        <h3 class="font-bold text-navy-900">{{ $proj->title }}</h3>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold {{ $proj->isbn_code ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                            {{ $proj->publishing_type }}: {{ $proj->isbn_code ?: 'Belum Terbit' }}
                        </span>
                    </div>
                    <p class="text-xs text-slate-600">{{ $proj->author_name }} • {{ $proj->kolasi ?: ($proj->actual_pages ?: $proj->estimated_pages) . ' hlm' }} • {{ $proj->perpusnas_verdict ?: 'Menunggu proses pracetak' }}</p>
                    <div class="flex flex-wrap gap-2 pt-1 text-[11px]">
                        @if($proj->perpusnas_prelim_pdf)
                            <a href="{{ route('asset.project', [$proj, 'perpusnas_prelim']) }}?download=1" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">⬇ Preliminaries PDF</a>
                        @endif
                        @if($proj->perpusnas_dummy_pdf)
                            <a href="{{ route('asset.project', [$proj, 'perpusnas_dummy']) }}?download=1" class="px-2.5 py-1 rounded-lg bg-navy-900 text-white font-bold">⬇ Dummy PDF</a>
                        @endif
                        @if($proj->perpusnas_surat_docx)
                            <a href="{{ route('asset.project', [$proj, 'perpusnas_surat']) }}?download=1" class="px-2.5 py-1 rounded-lg bg-faqih-600 text-white font-bold">⬇ Surat Keaslian</a>
                        @endif
                        @if($proj->statement_file_path)
                            <a href="{{ route('asset.project', [$proj, 'statement']) }}" target="_blank" class="px-2.5 py-1 rounded-lg bg-gold-500 text-navy-950 font-bold">📄 Surat Bermaterai Penulis ↗</a>
                        @endif
                    </div>
                </div>

                <form method="POST" action="{{ route('admin.project.inject-isbn', $proj) }}" class="flex flex-wrap sm:flex-nowrap gap-2 items-center">
                    @csrf
                    <select name="type" class="px-2.5 py-2 rounded-xl border border-ivory-200 bg-white text-xs font-bold">
                        <option value="ISBN" @selected($proj->publishing_type === 'ISBN')>ISBN</option>
                        <option value="QRCBN" @selected($proj->publishing_type === 'QRCBN')>QRCBN</option>
                    </select>
                    <input type="text" name="code" required value="{{ $proj->isbn_code }}" placeholder="978-623-xxxx-xx-x" class="px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs font-mono w-44">
                    <button class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap">Pasang ISBN</button>
                </form>
            </div>
        @endforeach
    </div>
</div>
