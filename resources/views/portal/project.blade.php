@extends('layouts.app')
@section('title', $project->title . ' — Portal Penulis')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <!-- Header Proyek -->
    <div class="bg-navy-900 text-white rounded-3xl p-7 sm:p-8 shadow-xl">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
                <a href="{{ route('portal.index') }}" class="text-xs font-semibold text-slate-300 hover:text-gold-400">← Kembali ke Daftar Naskah</a>
                <h1 class="font-display text-3xl sm:text-4xl font-bold mt-2">{{ $project->title }}</h1>
                <p class="text-sm text-slate-300 mt-1">
                    Penulis: <strong class="text-white">{{ $project->author_name }}</strong>
                    • Paket: <strong class="text-gold-400">{{ $project->package?->name ?? 'Penerbitan Resmi' }}</strong>
                    • Ukuran: {{ $project->book_size === 'unesco' ? 'UNESCO 15,5 × 23 cm' : 'A5 14,8 × 21 cm' }}
                    • {{ $project->publishing_type }}: <strong class="text-gold-400">{{ $project->isbn_code ?: 'Dalam Proses' }}</strong>
                </p>
                <div class="mt-3 flex flex-wrap gap-2 text-xs">
                    @if($project->editor_assigned)
                        <span class="px-3 py-1 rounded-full bg-white/10 text-slate-200">Editor: {{ $project->editor_assigned }}</span>
                    @endif
                    @if($project->designer_assigned)
                        <span class="px-3 py-1 rounded-full bg-white/10 text-slate-200">Desainer: {{ $project->designer_assigned }}</span>
                    @endif
                    @if($project->current_stage_deadline)
                        <span class="px-3 py-1 rounded-full bg-gold-500/20 text-gold-300">Target Tahap: {{ $project->current_stage_deadline->format('d M Y') }}</span>
                    @endif
                    @if($project->tracking_resi)
                        <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">Resi Pengiriman: {{ $project->tracking_resi }}</span>
                    @endif
                </div>
            </div>
            <div class="flex flex-col items-start lg:items-end gap-2">
                <span class="px-4 py-1.5 rounded-full bg-gold-500 text-navy-950 font-extrabold text-xs uppercase tracking-wider">{{ $project->statusLabel() }}</span>
                <div class="flex flex-wrap gap-2 mt-1">
                    <a href="{{ route('portal.invoice', $project->slug) }}" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition">🧾 Cetak Invoice</a>
                    @if($project->shopee_link)
                        <a href="{{ $project->shopee_link }}" target="_blank" class="px-3 py-2 rounded-xl bg-orange-500/90 text-white text-xs font-bold">Shopee</a>
                    @endif
                    @if($project->tokopedia_link)
                        <a href="{{ $project->tokopedia_link }}" target="_blank" class="px-3 py-2 rounded-xl bg-green-600/90 text-white text-xs font-bold">Tokopedia</a>
                    @endif
                    @if(auth()->user()->isAdmin())
                        <a href="{{ route('admin.project.show', $project) }}" class="px-4 py-2 rounded-xl bg-faqih-500 text-navy-950 text-xs font-extrabold">Buka Panel Redaksi →</a>
                    @endif
                </div>
            </div>
        </div>
        <div class="mt-6">
            <div class="flex justify-between text-xs text-slate-300 mb-1.5">
                <span>Tahap Produksi Naskah</span>
                <span class="font-bold text-gold-400">{{ $project->progressPercent() }}%</span>
            </div>
            <div class="h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-faqih-500 to-gold-400 rounded-full" style="width: {{ $project->progressPercent() }}%"></div>
            </div>
        </div>
    </div>

    <!-- TAHAP 1: PEMILIHAN DESAIN SAMPUL & MOCKUP -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Tahap 1 — Pilihan Sampul Buku</span>
                <h2 class="font-display text-2xl sm:text-3xl font-bold text-navy-900">Opsi Desain Sampul & Mockup Profesional</h2>
                <p class="text-sm text-slate-600 mt-1">Bandingkan 3 bahasa desain sampul yang disiapkan Tim Desain Redaksi. Klik tab di atas gambar untuk melihat <strong>Mockup 3D Katalog</strong>, <strong>Foto Studio</strong>, atau <strong>Desain Datar</strong>.</p>
            </div>
            @if($project->approved_cover_option)
                <div class="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    ✓ Sampul Terpilih: {{ strtoupper($project->approved_cover_version) }} / {{ $project->approved_cover_option }}
                </div>
            @endif
        </div>

        @forelse($proposalsByVersion as $version => $items)
            <div class="mb-8 last:mb-0">
                <div class="flex items-center gap-3 mb-4">
                    <span class="px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-bold uppercase">Versi {{ $version }}</span>
                    @if($items->first()->revision_notes)
                        <span class="text-xs text-slate-500 italic">Catatan Revisi: "{{ $items->first()->revision_notes }}"</span>
                    @endif
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    @foreach($items->sortBy('option_id') as $prop)
                        @php
                            $urlMockup = route('asset.cover', [$prop, 'mockup']);
                            $urlPhoto = route('asset.cover', [$prop, 'photo']);
                            $urlFront = route('asset.cover', [$prop, 'front']);
                        @endphp
                        <div class="rounded-3xl border-2 {{ $prop->is_approved ? 'border-emerald-500 bg-emerald-50/30' : 'border-ivory-200 bg-ivory-50/40' }} overflow-hidden flex flex-col justify-between shadow-xs" data-cover-card="{{ $prop->id }}">
                            <div>
                                <!-- Switcher 3 Tampilan Mockup -->
                                <div class="p-2.5 bg-white border-b border-ivory-200 flex items-center justify-center gap-1.5 text-[11px] font-bold">
                                    <button type="button" onclick="switchCoverView({{ $prop->id }}, 'mockup', '{{ $urlMockup }}', this)" class="cover-tab-{{ $prop->id }} px-2.5 py-1.5 rounded-lg bg-navy-900 text-white transition">Mockup 3D</button>
                                    <button type="button" onclick="switchCoverView({{ $prop->id }}, 'photo', '{{ $urlPhoto }}', this)" class="cover-tab-{{ $prop->id }} px-2.5 py-1.5 rounded-lg bg-ivory-100 text-slate-600 hover:bg-ivory-200 transition">Foto Studio</button>
                                    <button type="button" onclick="switchCoverView({{ $prop->id }}, 'front', '{{ $urlFront }}', this)" class="cover-tab-{{ $prop->id }} px-2.5 py-1.5 rounded-lg bg-ivory-100 text-slate-600 hover:bg-ivory-200 transition">Desain Datar</button>
                                </div>

                                <div class="bg-ivory-100 relative overflow-hidden aspect-[4/3] flex items-center justify-center">
                                    <img id="cover-img-{{ $prop->id }}" src="{{ $urlMockup }}" alt="{{ $prop->name }}" class="w-full h-full object-cover transition duration-300">
                                    <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-navy-900/85 text-gold-400 text-[11px] font-extrabold">{{ $prop->design_language ?: strtoupper($prop->option_id) }}</span>
                                    @if($prop->is_approved)
                                        <span class="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shadow">✓ Pilihan Anda</span>
                                    @endif
                                </div>

                                <div class="p-5">
                                    <h3 class="font-display text-xl font-bold text-navy-900">{{ $prop->name }}</h3>
                                    <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">{{ $prop->concept }}</p>
                                    <div class="mt-3 flex flex-wrap gap-2 text-[11px]">
                                        <a href="{{ $urlMockup }}" target="_blank" class="text-faqih-700 font-semibold hover:underline">Buka Mockup 3D ↗</a>
                                        <span class="text-slate-300">•</span>
                                        <a href="{{ $urlPhoto }}" target="_blank" class="text-faqih-700 font-semibold hover:underline">Buka Foto Studio ↗</a>
                                        <span class="text-slate-300">•</span>
                                        <a href="{{ $urlFront }}" target="_blank" class="text-slate-500 hover:underline">Desain Datar ↗</a>
                                    </div>
                                </div>
                            </div>

                            <div class="p-5 pt-0">
                                <form method="POST" action="{{ route('portal.cover.approve', [$project, $prop]) }}" onsubmit="return confirm('Konfirmasi memilih desain sampul ini? Tim Redaksi akan menggunakan pilihan ini sebagai tema tata letak buku Anda.')">
                                    @csrf
                                    <button class="w-full py-3 rounded-xl font-bold text-xs transition {{ $prop->is_approved ? 'bg-emerald-600 text-white' : 'bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white' }}">
                                        {{ $prop->is_approved ? '✓ Sampul Telah Dipilih' : 'Pilih & Setujui Sampul Ini' }}
                                    </button>
                                </form>
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        @empty
            <div class="p-10 rounded-2xl bg-ivory-50 text-center border border-dashed border-ivory-200">
                <p class="font-bold text-navy-900">Tim Desain Redaksi sedang menyiapkan 3 opsi desain sampul untuk naskah Anda.</p>
                <p class="text-xs text-slate-500 mt-1">Anda akan segera dapat melihat Mockup 3D Katalog dan Foto Studio di halaman ini begitu desain selesai diunggah redaksi.</p>
            </div>
        @endforelse

        <!-- Permintaan Revisi Cover — HANYA AKTIF UNTUK PAKET KHUSUS -->
        @if($project->proposals->count() > 0)
            @if($project->canRequestCoverRevision())
                <div class="mt-8 p-6 rounded-2xl bg-ivory-50 border border-ivory-200">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div>
                            <h3 class="font-display text-xl font-bold text-navy-900">Ajukan Permintaan Revisi Sampul</h3>
                            <p class="text-xs text-slate-600 mt-0.5">Fasilitas khusus <strong>{{ $project->package?->name }}</strong>. Sampaikan catatan perbaikan warna, judul, atau ilustrasi agar Tim Desain Redaksi menyiapkan versi terbaru.</p>
                        </div>
                        <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold whitespace-nowrap">
                            Sisa Kuota Revisi: {{ $project->remainingCoverRevisions() }}x
                        </span>
                    </div>

                    @if($project->status === 'REVISI_COVER' && $project->pending_revision_notes)
                        <div class="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                            <strong>Permintaan revisi terakhir Anda sedang dikerjakan Tim Desain Redaksi:</strong>
                            <p class="mt-1 italic">"{{ $project->pending_revision_notes }}" (Basis: {{ $project->pending_revision_base }})</p>
                        </div>
                    @endif

                    <form method="POST" action="{{ route('portal.cover.revise', $project) }}" class="grid grid-cols-1 md:grid-cols-12 gap-4">
                        @csrf
                        <div class="md:col-span-4">
                            <label class="block text-xs font-bold text-navy-900 mb-1">Basis Desain yang Ingin Direvisi</label>
                            <select name="base_choice" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white text-xs">
                                @foreach($project->proposals->take(6) as $p)
                                    <option value="{{ $p->version }}/{{ $p->option_id }}">{{ strtoupper($p->version) }} — {{ $p->name }}</option>
                                @endforeach
                            </select>
                        </div>
                        <div class="md:col-span-8">
                            <label class="block text-xs font-bold text-navy-900 mb-1">Catatan Revisi untuk Tim Desain Redaksi</label>
                            <input type="text" name="notes" required placeholder="Contoh: Perbesar ukuran judul, ganti warna judul menjadi emas hangat, dan sesuaikan nuansa latar lebih terang" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-white text-sm">
                        </div>
                        <div class="md:col-span-12">
                            <button class="px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-xs transition shadow-sm">
                                Kirim Permintaan Revisi ke Tim Desain
                            </button>
                        </div>
                    </form>
                </div>
            @else
                <div class="mt-8 p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 class="font-bold text-sm text-navy-900">🔒 Permintaan Revisi Sampul Tidak Aktif pada Paket Ini</h3>
                        <p class="text-xs text-slate-600 mt-1">
                            @if($project->package && !$project->package->allows_cover_revision)
                                Paket <strong>{{ $project->package->name }}</strong> mencakup pemilihan dari 3 opsi desain sampul siap pakai. Fasilitas permintaan revisi sampul khusus tersedia pada <strong>Paket Reguler</strong> dan <strong>Paket Premium</strong>.
                            @else
                                Kuota revisi sampul pada paket Anda ({{ $project->package?->max_cover_revisions ?? 0 }}x) telah terpakai seluruhnya.
                            @endif
                        </p>
                    </div>
                    <a href="https://wa.me/{{ config('faqih.whatsapp') }}?text={{ urlencode('Halo Redaksi Faqih Publishing, saya ingin konsultasi upgrade paket untuk revisi sampul buku: ' . $project->title) }}" target="_blank" class="px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold whitespace-nowrap hover:bg-navy-800 transition">
                        Konsultasi Upgrade Paket
                    </a>
                </div>
            @endif
        @endif
    </div>

    <!-- TAHAP 2: PREVIEW DUMMY NASKAH & COVER CETAK -->
    @if($project->preview_pdf_path || $project->fullwrap_cover_path)
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Tahap 2 — Pratinjau Tata Letak & Sampul Cetak</span>
                    <h2 class="font-display text-2xl sm:text-3xl font-bold text-navy-900">Dummy Naskah Ber-Watermark & Cover Full Wrap</h2>
                    <p class="text-sm text-slate-600 mt-1">Periksa hasil tata letak, daftar isi, halaman hak cipta, dan sampul utuh sebelum Anda menekan tombol ACC.</p>
                </div>
                @if(!$project->author_approved_manuscript_at)
                    <form method="POST" action="{{ route('portal.manuscript.approve', $project) }}" onsubmit="return confirm('Setujui (ACC) draf layout & cover ini untuk lanjut ke pengajuan ISBN Perpusnas?')">
                        @csrf
                        <button class="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg transition">
                            ✓ ACC Draf Naskah & Lanjut ISBN
                        </button>
                    </form>
                @else
                    <span class="px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">✓ Di-ACC Penulis pada {{ $project->author_approved_manuscript_at->format('d M Y H:i') }}</span>
                @endif
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                @if($project->preview_pdf_path)
                    <div class="lg:col-span-8">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs font-bold text-navy-900">📄 Pratinjau Isi Buku ({{ $project->actual_pages ?: $project->estimated_pages }} hal. — Watermark Resmi)</span>
                            <a href="{{ route('asset.project', [$project, 'preview_pdf']) }}?download=1" class="text-xs font-bold text-faqih-700 hover:underline">Unduh PDF Pratinjau ⬇</a>
                        </div>
                        <iframe src="{{ route('asset.project', [$project, 'preview_pdf']) }}" class="w-full h-[540px] rounded-2xl border border-ivory-200 bg-slate-100"></iframe>
                    </div>
                @endif
                @if($project->fullwrap_cover_path)
                    <div class="lg:col-span-4 space-y-4">
                        <span class="block text-xs font-bold text-navy-900">📘 Sampul Utuh (Belakang + Punggung + Depan)</span>
                        <a href="{{ route('asset.project', [$project, 'fullwrap']) }}" target="_blank" class="block rounded-2xl overflow-hidden border border-ivory-200 shadow-sm">
                            <img src="{{ route('asset.project', [$project, 'fullwrap']) }}" alt="Cover Full Wrap" class="w-full">
                        </a>
                        <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 text-xs text-slate-600 space-y-1">
                            <div><strong>Status Pengajuan ISBN:</strong> {{ $project->isbn_code ?: 'Menunggu Persetujuan Draf' }}</div>
                            <div><strong>Format Kertas:</strong> {{ $project->book_size === 'unesco' ? 'UNESCO (15,5 × 23 cm)' : 'A5 (14,8 × 21 cm)' }}</div>
                            <div><strong>Catatan Pracetak:</strong> File master bersih tanpa watermark akan dikirim ke percetakan setelah ISBN resmi terbit.</div>
                        </div>
                    </div>
                @endif
            </div>
        </div>
    @endif

    <!-- TAHAP 3: PEMBAYARAN PAKET, ORDER CETAK & CHAT REDAKSI -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Kolom Kiri: Pembayaran & Order Cetak -->
        <div class="lg:col-span-7 space-y-6">
            <!-- Pembayaran Paket Penerbitan -->
            <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-sm">
                <div class="flex items-center justify-between gap-3 mb-4">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Administrasi & Keuangan</span>
                        <h3 class="font-display text-2xl font-bold text-navy-900">Pembayaran Paket Penerbitan</h3>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-bold {{ $project->publishing_fee_status === 'Verified' ? 'bg-emerald-100 text-emerald-800' : ($project->publishing_fee_status === 'PendingVerification' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800') }}">
                        {{ $project->publishing_fee_status === 'Verified' ? '✓ Terverifikasi Lunas' : ($project->publishing_fee_status === 'PendingVerification' ? 'Menunggu Verifikasi' : 'Belum Dibayar') }}
                    </span>
                </div>

                <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 mb-5 flex items-center justify-between">
                    <div>
                        <div class="text-xs text-slate-500">Biaya {{ $project->package?->name ?? 'Paket Penerbitan' }}</div>
                        <div class="font-display text-2xl font-extrabold text-navy-900">Rp {{ number_format($project->publishing_fee_amount ?: ($project->package?->price ?? 1200000), 0, ',', '.') }}</div>
                    </div>
                    <a href="{{ route('portal.invoice', $project->slug) }}" class="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800">Lihat & Cetak Invoice</a>
                </div>

                <p class="text-xs font-bold text-navy-900 mb-2">Rekening Resmi CV. Faqih Karya Publishing:</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                    @foreach($bankAccounts as $bank)
                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <div class="font-bold text-navy-900">{{ $bank['bankName'] }}</div>
                            <div class="font-mono text-sm font-extrabold text-faqih-700 mt-0.5">{{ $bank['accountNumber'] }}</div>
                            <div class="text-slate-500 text-[11px]">a.n. {{ $bank['accountHolder'] }}</div>
                        </div>
                    @endforeach
                </div>

                <form method="POST" action="{{ route('portal.fee.upload', $project) }}" enctype="multipart/form-data" class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                    @csrf
                    <div class="flex-1">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Unggah Bukti Transfer (JPG/PNG/PDF)</label>
                        <input type="file" name="receipt" required accept=".jpg,.jpeg,.png,.pdf" class="w-full px-3 py-2 rounded-xl border border-ivory-200 text-xs bg-ivory-50">
                    </div>
                    <button class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition">Kirim Bukti Transfer</button>
                </form>
                @if($project->publishing_fee_receipt_path)
                    <a href="{{ route('asset.project', [$project, 'fee_receipt']) }}" target="_blank" class="inline-block mt-3 text-xs font-bold text-faqih-700 hover:underline">Lihat Bukti Transfer Terunggah ↗</a>
                @endif
            </div>

            <!-- Order Cetak Eksemplar Penulis -->
            <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-sm">
                <div class="flex items-center justify-between gap-3 mb-4">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Layanan Percetakan</span>
                        <h3 class="font-display text-2xl font-bold text-navy-900">Pesan Cetak Eksemplar Penulis</h3>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-bold bg-ivory-100 text-navy-900">
                        Status: {{ $project->author_print_order_status }}
                    </span>
                </div>

                @if($project->author_print_order_copies > 0)
                    <div class="mb-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                        Pesanan tercatat: <strong>{{ $project->author_print_order_copies }} eksemplar</strong> • Estimasi Total: <strong>Rp {{ number_format($project->author_print_order_total, 0, ',', '.') }}</strong>
                        @if($project->author_print_order_receipt_path)
                            — <a href="{{ route('asset.project', [$project, 'print_receipt']) }}" target="_blank" class="underline font-bold">Lihat Bukti Bayar ↗</a>
                        @endif
                    </div>
                @endif

                <form method="POST" action="{{ route('portal.print.order', $project) }}" enctype="multipart/form-data" class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    @csrf
                    <div class="sm:col-span-4">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Jumlah Eksemplar</label>
                        <input type="number" name="copies" min="1" max="5000" value="{{ max(10, $project->author_print_order_copies) }}" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                    </div>
                    <div class="sm:col-span-5">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Bukti Transfer (Opsional)</label>
                        <input type="file" name="receipt" accept=".jpg,.jpeg,.png,.pdf" class="w-full px-3 py-2 rounded-xl border border-ivory-200 text-xs bg-ivory-50">
                    </div>
                    <div class="sm:col-span-3">
                        <button class="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-xs transition">Pesan Cetak</button>
                    </div>
                </form>
                <p class="text-[11px] text-slate-500 mt-2">Harga khusus penulis: Rp {{ number_format($project->author_print_price_per_copy ?: 25000, 0, ',', '.') }} / eksemplar (Bookpaper 57 gsm, softcover laminasi doff/glossy).</p>
            </div>
        </div>

        <!-- Kolom Kanan: Chat Langsung dengan Tim Redaksi + Riwayat Progres -->
        <div class="lg:col-span-5 space-y-6">
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm flex flex-col">
                <div class="mb-4">
                    <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Komunikasi Redaksi</span>
                    <h3 class="font-display text-xl font-bold text-navy-900">Pesan Langsung dengan Tim Redaksi</h3>
                </div>
                <div class="space-y-3 max-h-80 overflow-y-auto pr-1 mb-4">
                    @forelse($project->messages as $msg)
                        <div class="p-3.5 rounded-2xl text-xs {{ $msg->sender_role === 'admin' ? 'bg-navy-900 text-white mr-6' : 'bg-ivory-100 text-navy-900 ml-6' }}">
                            <div class="flex items-center justify-between gap-2 mb-1 opacity-75 text-[10px] font-bold">
                                <span>{{ $msg->sender_name }} ({{ $msg->sender_role === 'admin' ? 'Redaksi' : 'Penulis' }})</span>
                                <span>{{ $msg->created_at->format('d M H:i') }}</span>
                            </div>
                            <p class="leading-relaxed whitespace-pre-line">{{ $msg->message }}</p>
                        </div>
                    @empty
                        <p class="text-xs text-slate-400 text-center py-6">Belum ada percakapan. Kirim pertanyaan atau catatan Anda kepada editor di bawah ini.</p>
                    @endforelse
                </div>
                <form method="POST" action="{{ route('portal.message.store', $project) }}" class="flex gap-2">
                    @csrf
                    <input type="text" name="message" required placeholder="Tulis pesan untuk Tim Redaksi..." class="flex-1 px-4 py-2.5 rounded-xl border border-ivory-200 text-xs focus:outline-none focus:ring-2 focus:ring-gold-500">
                    <button class="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold">Kirim</button>
                </form>
            </div>

            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm">
                <h3 class="font-display text-xl font-bold text-navy-900 mb-4">Riwayat Progres Redaksi</h3>
                <div class="space-y-3 max-h-72 overflow-y-auto">
                    @foreach($project->logs as $log)
                        <div class="flex items-start gap-3 text-xs border-b border-ivory-100 pb-3 last:border-0">
                            <span class="px-2 py-0.5 rounded-md bg-ivory-100 text-navy-900 font-bold whitespace-nowrap text-[10px]">{{ $log->created_at->format('d M H:i') }}</span>
                            <div>
                                <strong class="text-navy-900">{{ $log->actor }}</strong>
                                <p class="text-slate-600 mt-0.5">{{ $log->message }}</p>
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
</section>

<script>
function switchCoverView(proposalId, kind, url, btn) {
    const img = document.getElementById('cover-img-' + proposalId);
    if (img) {
        img.src = url;
        img.className = kind === 'front'
            ? 'w-full h-full object-contain bg-slate-900/5 p-2 transition duration-300'
            : 'w-full h-full object-cover transition duration-300';
    }
    document.querySelectorAll('.cover-tab-' + proposalId).forEach(el => {
        el.classList.remove('bg-navy-900', 'text-white');
        el.classList.add('bg-ivory-100', 'text-slate-600');
    });
    btn.classList.remove('bg-ivory-100', 'text-slate-600');
    btn.classList.add('bg-navy-900', 'text-white');
}
</script>
@endsection
