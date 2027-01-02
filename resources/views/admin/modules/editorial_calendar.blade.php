@php
    $pendingEditorial = $editorialPosts->where('status', 'pending_approval');
    $scheduledEditorial = $editorialPosts->where('status', 'scheduled');
    $historyEditorial = $editorialPosts->whereIn('status', ['published', 'failed']);
    $tz = \App\Services\EditorialCalendarService::TIMEZONE;
@endphp

<div class="space-y-6">
    <!-- Header & Ringkasan Kalender Konten -->
    <div class="bg-white rounded-3xl border border-ivory-200 p-6 sm:p-8 shadow-xs">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
                <div class="flex flex-wrap items-center gap-2">
                    <span class="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-navy-900 text-gold-400">
                        Mode Semi-Otomatis
                    </span>
                    <span class="px-3 py-1 rounded-full text-[11px] font-semibold {{ $metaConfigured ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200' }}">
                        {{ $metaConfigured ? 'Instagram & Facebook Terhubung' : 'Koneksi Meta Belum Diatur (Edit CMS)' }}
                    </span>
                </div>
                <h2 class="font-display text-2xl sm:text-3xl font-bold text-navy-900 mt-2">Kalender Konten Harian & Hari Besar</h2>
                <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                    Jadwal rutin <strong>Senin–Jumat (08:00 WITA)</strong> plus peringatan <strong>Hari Besar Nasional & Hari Besar Islam</strong> (termasuk jika jatuh di akhir pekan). Setiap draf menunggu persetujuan redaksi sebelum ditayangkan otomatis ke Instagram &amp; Facebook.
                </p>
            </div>
            <div class="flex flex-wrap items-center gap-2.5 shrink-0">
                <form method="POST" action="{{ route('admin.editorial.generate') }}">
                    @csrf
                    <input type="hidden" name="days" value="7">
                    <button type="submit" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-navy-900/20 bg-ivory-50 hover:bg-ivory-100 text-navy-900 text-xs font-bold transition">
                        <svg class="w-4 h-4 text-gold-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                        Siapkan Draf 7 Hari
                    </button>
                </form>
                <button type="button" onclick="document.getElementById('modal-editorial-carousel').classList.remove('hidden')" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-bold shadow-xs transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
                    Carousel Sorotan Buku
                </button>
                <button type="button" onclick="document.getElementById('modal-editorial-create').classList.remove('hidden')" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold shadow-xs transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                    Buat Konten Manual
                </button>
            </div>
        </div>

        <!-- Ringkasan Statistik -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div class="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                <div class="text-[11px] font-bold uppercase tracking-wider text-amber-700">Menunggu Persetujuan</div>
                <div class="font-display text-2xl font-bold text-navy-900 mt-1">{{ $pendingEditorial->count() }}</div>
            </div>
            <div class="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
                <div class="text-[11px] font-bold uppercase tracking-wider text-sky-700">Disetujui &amp; Terjadwal</div>
                <div class="font-display text-2xl font-bold text-navy-900 mt-1">{{ $scheduledEditorial->count() }}</div>
            </div>
            <div class="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Sudah Tayang</div>
                <div class="font-display text-2xl font-bold text-navy-900 mt-1">{{ $editorialPosts->where('status', 'published')->count() }}</div>
            </div>
            <div class="rounded-2xl border border-ivory-200 bg-ivory-50 p-4">
                <div class="text-[11px] font-bold uppercase tracking-wider text-slate-600">Hari Besar (90 Hari)</div>
                <div class="font-display text-2xl font-bold text-navy-900 mt-1">{{ count($upcomingHolidays) }}</div>
            </div>
        </div>

        <!-- Sub-Tab Navigasi -->
        <div class="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-ivory-200">
            <button type="button" onclick="switchEditorialSubtab('pending', this)" class="editorial-subtab-btn px-4 py-2 rounded-xl text-xs font-bold bg-navy-900 text-white transition">
                Menunggu Persetujuan ({{ $pendingEditorial->count() }})
            </button>
            <button type="button" onclick="switchEditorialSubtab('scheduled', this)" class="editorial-subtab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-ivory-100 text-slate-700 hover:bg-ivory-200 transition">
                Terjadwal &amp; Riwayat ({{ $scheduledEditorial->count() + $historyEditorial->count() }})
            </button>
            <button type="button" onclick="switchEditorialSubtab('calendar', this)" class="editorial-subtab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-ivory-100 text-slate-700 hover:bg-ivory-200 transition">
                Peta 14 Hari &amp; Hari Besar
            </button>
        </div>
    </div>

    <!-- SUBTAB 1: MENUNGGU PERSETUJUAN REDAKSI -->
    <div id="editorial-subtab-pending" class="editorial-subtab-panel space-y-4">
        @if($pendingEditorial->isEmpty())
            <div class="bg-white rounded-3xl border border-ivory-200 p-10 text-center">
                <div class="w-12 h-12 rounded-2xl bg-ivory-100 text-navy-900 flex items-center justify-center mx-auto">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <h3 class="font-display text-xl font-bold text-navy-900 mt-3">Antrean Persetujuan Bersih</h3>
                <p class="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    Belum ada draf yang menunggu persetujuan. Klik <strong>Siapkan Draf 7 Hari</strong> untuk membuat jadwal Senin–Jumat &amp; Hari Besar, atau tunggu tim kreatif mengunggah poster mingguan.
                </p>
            </div>
        @else
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                @foreach($pendingEditorial as $post)
                    @php
                        $localDt = $post->scheduled_at ? $post->scheduled_at->copy()->setTimezone($tz) : null;
                        $isHoliday = $post->content_type === 'holiday';
                        $slides = $post->allMediaUrls();
                        $slideCount = count($slides);
                    @endphp
                    <div class="bg-white rounded-3xl border {{ $isHoliday ? 'border-gold-400/70' : 'border-ivory-200' }} p-5 shadow-xs flex flex-col justify-between gap-4">
                        <form method="POST" action="{{ route('admin.editorial.update', $post) }}" enctype="multipart/form-data" class="space-y-4">
                            @csrf
                            <div class="flex items-start justify-between gap-3">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider {{ $isHoliday ? 'bg-gold-500/20 text-gold-700' : 'bg-navy-900/10 text-navy-900' }}">
                                        {{ $post->pillar ?: ($isHoliday ? 'Hari Besar' : 'Konten Harian') }}
                                    </span>
                                    @if($slideCount > 1)
                                        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                                            Carousel {{ $slideCount }} Slide
                                        </span>
                                    @elseif($post->carousel_status === 'queued_for_design')
                                        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                                            Antrean Desain Carousel 5 Slide
                                        </span>
                                    @endif
                                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                        Menunggu Persetujuan
                                    </span>
                                </div>
                                <span class="text-[11px] font-semibold text-slate-500 shrink-0">
                                    {{ $localDt ? $localDt->format('d M Y, H:i') . ' WITA' : 'Belum dijadwalkan' }}
                                </span>
                            </div>

                            <!-- Preview Poster / Carousel -->
                            <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                                <div class="sm:col-span-4">
                                    @if($slideCount > 1)
                                        <div class="relative rounded-2xl overflow-hidden border border-ivory-200 bg-ivory-50 aspect-[4/5]" data-carousel-slides='@json($slides)' data-carousel-idx="0">
                                            <a href="{{ $slides[0] }}" target="_blank" class="carousel-link block w-full h-full">
                                                <img src="{{ $slides[0] }}" alt="{{ $post->title }}" class="carousel-img w-full h-full object-contain">
                                            </a>
                                            <button type="button" onclick="stepEditorialCarousel(this, -1)" class="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-navy-900/80 text-white text-xs font-bold hover:bg-navy-900">‹</button>
                                            <button type="button" onclick="stepEditorialCarousel(this, 1)" class="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-navy-900/80 text-white text-xs font-bold hover:bg-navy-900">›</button>
                                            <span class="carousel-counter absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-navy-900/80 text-white text-[10px] font-bold">1 / {{ $slideCount }}</span>
                                        </div>
                                    @elseif($slideCount === 1)
                                        <a href="{{ $slides[0] }}" target="_blank" class="block rounded-2xl overflow-hidden border border-ivory-200 bg-ivory-50 aspect-[4/5]">
                                            <img src="{{ $slides[0] }}" alt="{{ $post->title }}" class="w-full h-full object-contain">
                                        </a>
                                    @else
                                        <div class="rounded-2xl border border-dashed border-amber-300 bg-amber-50/50 aspect-[4/5] flex flex-col items-center justify-center p-3 text-center">
                                            <span class="text-[11px] font-bold text-amber-700">{{ $post->carousel_status === 'queued_for_design' ? 'Menunggu Slide Carousel' : 'Poster Belum Ada' }}</span>
                                            <span class="text-[10px] text-amber-600 mt-1">Unggah gambar di bawah atau tunggu Tim Kreatif.</span>
                                        </div>
                                    @endif
                                    @if($post->source_manuscript_path || $post->source_cover_path)
                                        <div class="flex flex-wrap gap-1 mt-1.5">
                                            @if($post->source_manuscript_path)
                                                <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-semibold">Naskah Terlampir</span>
                                            @endif
                                            @if($post->source_cover_path)
                                                <span class="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[10px] font-semibold">Cover Terlampir</span>
                                            @endif
                                        </div>
                                    @endif
                                    <label class="block mt-2">
                                        <span class="text-[10px] font-semibold text-slate-500 block mb-1">Ganti Poster / Unggah Multi-Slide</span>
                                        <input type="file" name="posters[]" accept="image/png,image/jpeg" multiple class="block w-full text-[11px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-ivory-100 file:text-navy-900 hover:file:bg-ivory-200">
                                    </label>
                                </div>
                                <div class="sm:col-span-8 space-y-2.5">
                                    <div>
                                        <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Judul / Tema Konten</label>
                                        <input type="text" name="title" value="{{ $post->title }}" required class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2 text-xs font-semibold text-navy-900 focus:border-navy-900 focus:outline-none">
                                    </div>
                                    <div class="grid grid-cols-2 gap-2">
                                        <div>
                                            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Platform</label>
                                            <select name="platform" class="mt-1 w-full rounded-xl border border-ivory-200 px-2.5 py-2 text-xs text-navy-900">
                                                <option value="both" {{ $post->platform === 'both' ? 'selected' : '' }}>IG &amp; Facebook</option>
                                                <option value="instagram" {{ $post->platform === 'instagram' ? 'selected' : '' }}>Instagram saja</option>
                                                <option value="facebook" {{ $post->platform === 'facebook' ? 'selected' : '' }}>Facebook saja</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Jadwal Tayang (WITA)</label>
                                            <input type="datetime-local" name="scheduled_at" value="{{ $localDt ? $localDt->format('Y-m-d\TH:i') : '' }}" class="mt-1 w-full rounded-xl border border-ivory-200 px-2.5 py-2 text-xs text-navy-900">
                                        </div>
                                    </div>
                                    <div>
                                        <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Caption &amp; Hashtag</label>
                                        <textarea name="caption" rows="5" required class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2 text-xs text-slate-700 leading-relaxed focus:border-navy-900 focus:outline-none">{{ $post->caption }}</textarea>
                                    </div>
                                </div>
                            </div>

                            <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-ivory-100">
                                <button type="submit" class="px-3.5 py-2 rounded-xl border border-ivory-200 bg-ivory-50 hover:bg-ivory-100 text-navy-900 text-xs font-bold transition">
                                    Simpan Perubahan
                                </button>
                            </div>
                        </form>

                        <!-- Tombol Aksi Persetujuan & Publikasi -->
                        <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-ivory-200">
                            <form method="POST" action="{{ route('admin.social-post.delete', $post) }}" onsubmit="return confirm('Hapus draf konten ini?')">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition">
                                    Hapus
                                </button>
                            </form>
                            <div class="flex flex-wrap items-center gap-2">
                                @if($post->pillar === 'Sorotan Literasi & Katalog' || $post->book_id || $post->source_manuscript_path)
                                    <form method="POST" action="{{ route('admin.editorial.carousel.regenerate', $post) }}">
                                        @csrf
                                        <input type="hidden" name="mode" value="queue_studio">
                                        <button type="submit" class="px-3.5 py-2 rounded-xl border border-gold-500/40 bg-gold-500/10 hover:bg-gold-500/20 text-navy-900 text-xs font-bold transition">
                                            {{ $post->carousel_status === 'queued_for_design' ? 'Menunggu Tim Kreatif...' : 'Proses Ulang Tim Kreatif' }}
                                        </button>
                                    </form>
                                @endif
                                <form method="POST" action="{{ route('admin.editorial.publish-now', $post) }}" onsubmit="return confirm('Publikasikan konten ini sekarang ke media sosial?')">
                                    @csrf
                                    <button type="submit" class="px-3.5 py-2 rounded-xl border border-navy-900/20 bg-white hover:bg-ivory-100 text-navy-900 text-xs font-bold transition">
                                        Terbitkan Sekarang
                                    </button>
                                </form>
                                <form method="POST" action="{{ route('admin.editorial.approve', $post) }}">
                                    @csrf
                                    <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition">
                                        Setujui &amp; Jadwalkan
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                @endforeach
            </div>
        @endif
    </div>

    <!-- SUBTAB 2: TERJADWAL & RIWAYAT TAYANG -->
    <div id="editorial-subtab-scheduled" class="editorial-subtab-panel hidden space-y-4">
        <div class="bg-white rounded-3xl border border-ivory-200 p-6 shadow-xs overflow-x-auto">
            <h3 class="font-display text-lg font-bold text-navy-900 mb-4">Antrean Terjadwal &amp; Riwayat Publikasi</h3>
            @php $list = $scheduledEditorial->concat($historyEditorial); @endphp
            @if($list->isEmpty())
                <p class="text-xs text-slate-500 py-6 text-center">Belum ada konten yang disetujui atau ditayangkan.</p>
            @else
                <table class="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr class="border-b border-ivory-200 text-[11px] uppercase tracking-wider text-slate-500">
                            <th class="py-2.5 pr-3">Poster &amp; Tema</th>
                            <th class="py-2.5 px-3">Kategori</th>
                            <th class="py-2.5 px-3">Platform</th>
                            <th class="py-2.5 px-3">Jadwal / Terbit (WITA)</th>
                            <th class="py-2.5 px-3">Status</th>
                            <th class="py-2.5 pl-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @foreach($list as $post)
                            @php
                                $when = ($post->published_at ?? $post->scheduled_at)?->copy()->setTimezone($tz);
                                $rowSlides = $post->allMediaUrls();
                                $badgeClass = match ($post->status) {
                                    'published' => 'bg-emerald-100 text-emerald-800',
                                    'scheduled' => 'bg-sky-100 text-sky-800',
                                    'failed' => 'bg-rose-100 text-rose-800',
                                    default => 'bg-amber-100 text-amber-800',
                                };
                                $statusLabel = match ($post->status) {
                                    'published' => 'Terbit',
                                    'scheduled' => 'Terjadwal',
                                    'failed' => 'Gagal',
                                    default => $post->status,
                                };
                                $previewPayload = [
                                    'title' => $post->title ?: 'Konten Media Sosial',
                                    'pillar' => $post->pillar ?: 'Konten Harian',
                                    'platform' => $post->platform === 'both' ? 'Instagram & Facebook' : strtoupper((string) $post->platform),
                                    'when' => $when ? $when->format('d M Y, H:i') . ' WITA' : '-',
                                    'status' => $statusLabel,
                                    'approved_by' => $post->approved_by ?: '-',
                                    'caption' => (string) $post->caption,
                                    'slides' => $rowSlides,
                                    'error' => $post->error_message ?: '',
                                ];
                            @endphp
                            <tr class="align-top hover:bg-ivory-50/70 transition">
                                <td class="py-3 pr-3">
                                    <button type="button" onclick="openEditorialPreview(this)" data-preview='@json($previewPayload)' class="flex items-start gap-3 text-left group w-full">
                                        @if(!empty($rowSlides))
                                            <div class="relative w-12 h-14 rounded-lg overflow-hidden border border-ivory-200 bg-ivory-50 shrink-0 group-hover:ring-2 group-hover:ring-gold-500 transition">
                                                <img src="{{ $rowSlides[0] }}" alt="" class="w-full h-full object-cover">
                                                @if(count($rowSlides) > 1)
                                                    <span class="absolute bottom-0.5 right-0.5 px-1 rounded bg-navy-900/85 text-white text-[9px] font-bold">{{ count($rowSlides) }}</span>
                                                @endif
                                            </div>
                                        @endif
                                        <div>
                                            <div class="font-bold text-navy-900 group-hover:text-gold-600 transition flex items-center gap-1.5">
                                                <span>{{ $post->title ?: 'Konten Media Sosial' }}</span>
                                                <span class="text-[10px] font-semibold text-slate-400 group-hover:text-gold-600">(Lihat Pratinjau)</span>
                                            </div>
                                            <div class="text-[11px] text-slate-500 line-clamp-2 max-w-md mt-0.5">{{ $post->caption }}</div>
                                            @if($post->error_message)
                                                <div class="text-[11px] text-rose-600 mt-1 font-medium">{{ $post->error_message }}</div>
                                            @endif
                                        </div>
                                    </button>
                                </td>
                                <td class="py-3 px-3 whitespace-nowrap">
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold {{ $post->content_type === 'holiday' ? 'bg-gold-500/20 text-gold-700' : 'bg-ivory-100 text-slate-700' }}">
                                        {{ $post->pillar ?: 'Konten Harian' }}
                                    </span>
                                </td>
                                <td class="py-3 px-3 whitespace-nowrap uppercase font-semibold text-slate-600">
                                    {{ $post->platform === 'both' ? 'IG & FB' : $post->platform }}
                                </td>
                                <td class="py-3 px-3 whitespace-nowrap text-slate-600">
                                    {{ $when ? $when->format('d M Y, H:i') : '-' }}
                                </td>
                                <td class="py-3 px-3 whitespace-nowrap">
                                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold {{ $badgeClass }}">{{ $statusLabel }}</span>
                                    @if($post->approved_by)
                                        <div class="text-[10px] text-slate-400 mt-1">ACC: {{ $post->approved_by }}</div>
                                    @endif
                                </td>
                                <td class="py-3 pl-3 text-right whitespace-nowrap">
                                    <div class="inline-flex items-center gap-1.5">
                                        @if($post->status !== 'published' || !empty($post->error_message))
                                            <form method="POST" action="{{ route('admin.editorial.publish-now', $post) }}">
                                                @csrf
                                                <button type="submit" class="px-2.5 py-1.5 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-[11px] font-bold transition">
                                                    {{ $post->status === 'published' ? 'Kirim Ulang IG/FB' : ($post->status === 'failed' ? 'Coba Lagi' : 'Terbitkan') }}
                                                </button>
                                            </form>
                                        @endif
                                        <form method="POST" action="{{ route('admin.social-post.delete', $post) }}" onsubmit="return confirm('Hapus catatan ini?')">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-semibold">
                                                Hapus
                                            </button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            @endif
        </div>
    </div>

    <!-- SUBTAB 3: PETA 14 HARI & DAFTAR HARI BESAR NASIONAL / ISLAM -->
    <div id="editorial-subtab-calendar" class="editorial-subtab-panel hidden grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-7 bg-white rounded-3xl border border-ivory-200 p-6 shadow-xs">
            <h3 class="font-display text-lg font-bold text-navy-900">Peta Jadwal 14 Hari Mendatang</h3>
            <p class="text-xs text-slate-500 mt-0.5 mb-4">Aktif Senin–Jumat, ditambah otomatis bila ada Hari Besar Nasional atau Hari Besar Islam di akhir pekan.</p>
            <div class="space-y-2.5">
                @foreach($upcomingSlots as $slot)
                    <div class="flex items-center justify-between gap-3 p-3.5 rounded-2xl border {{ $slot['content_type'] === 'holiday' ? 'border-gold-400/70 bg-gold-500/5' : 'border-ivory-200 bg-ivory-50/40' }}">
                        <div>
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="text-xs font-bold text-navy-900">{{ $slot['day_name'] }}, {{ \Carbon\Carbon::parse($slot['date'])->format('d M Y') }}</span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold {{ $slot['content_type'] === 'holiday' ? 'bg-gold-500/20 text-gold-700' : 'bg-navy-900/10 text-navy-900' }}">
                                    {{ $slot['pillar'] }}
                                </span>
                            </div>
                            <div class="text-xs text-slate-700 font-medium mt-1">{{ $slot['title'] }}</div>
                        </div>
                        <div class="shrink-0">
                            @if($slot['already_queued'])
                                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold {{ $slot['existing_status'] === 'published' ? 'bg-emerald-100 text-emerald-800' : ($slot['existing_status'] === 'scheduled' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800') }}">
                                    {{ $slot['existing_status'] === 'published' ? 'Terbit' : ($slot['existing_status'] === 'scheduled' ? 'Terjadwal' : 'Draf Siap') }}
                                </span>
                            @else
                                <span class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">Slot Terbuka</span>
                            @endif
                        </div>
                    </div>
                @endforeach
            </div>
        </div>

        <div class="lg:col-span-5 bg-white rounded-3xl border border-ivory-200 p-6 shadow-xs">
            <h3 class="font-display text-lg font-bold text-navy-900">Hari Besar Nasional &amp; Islam (90 Hari)</h3>
            <p class="text-xs text-slate-500 mt-0.5 mb-4">Hanya mencakup Hari Besar Nasional umum &amp; Hari Besar Agama Islam.</p>
            @if(empty($upcomingHolidays))
                <p class="text-xs text-slate-500 py-4">Tidak ada Hari Besar dalam 90 hari ke depan.</p>
            @else
                <div class="space-y-2.5">
                    @foreach($upcomingHolidays as $h)
                        <div class="p-3.5 rounded-2xl border border-ivory-200 bg-ivory-50/50">
                            <div class="flex items-center justify-between gap-2">
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold {{ $h['pillar'] === 'Hari Besar Islam' ? 'bg-emerald-100 text-emerald-800' : 'bg-gold-500/20 text-gold-700' }}">
                                    {{ $h['pillar'] }}
                                </span>
                                <span class="text-[11px] font-bold text-navy-900">{{ $h['days_left'] === 0 ? 'Hari Ini' : 'H-' . $h['days_left'] }}</span>
                            </div>
                            <div class="font-bold text-xs text-navy-900 mt-1.5">{{ $h['name'] }}</div>
                            <div class="text-[11px] text-slate-500 mt-0.5">{{ \Carbon\Carbon::parse($h['date'])->format('d M Y') }}</div>
                        </div>
                    @endforeach
                </div>
            @endif
        </div>
    </div>
</div>

<!-- Modal Pratinjau Konten Terjadwal / Terbit (Poster + Carousel + Salin Caption) -->
<div id="modal-editorial-preview" class="hidden fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-xs flex items-center justify-center p-4" onclick="if(event.target === this) closeEditorialPreview()">
    <div class="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 max-h-[90vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-4 mb-4">
            <div>
                <div class="flex flex-wrap items-center gap-2">
                    <span id="ep-pillar" class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gold-500/20 text-gold-700"></span>
                    <span id="ep-platform" class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-navy-900/10 text-navy-900"></span>
                    <span id="ep-status" class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800"></span>
                </div>
                <h3 id="ep-title" class="font-display text-xl sm:text-2xl font-bold text-navy-900 mt-1.5"></h3>
                <p class="text-[11px] text-slate-500 mt-0.5">
                    Jadwal/Terbit: <strong id="ep-when" class="text-navy-900"></strong> • ACC: <span id="ep-approved"></span>
                </p>
            </div>
            <button type="button" onclick="closeEditorialPreview()" class="w-9 h-9 rounded-full bg-ivory-100 hover:bg-ivory-200 font-bold text-slate-600 shrink-0">✕</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div class="md:col-span-5 space-y-2">
                <div id="ep-media-box" class="relative rounded-2xl overflow-hidden border border-ivory-200 bg-ivory-50 aspect-[4/5] flex items-center justify-center">
                    <img id="ep-img" src="" alt="Pratinjau Poster" class="w-full h-full object-contain">
                    <button type="button" id="ep-prev" onclick="stepPreviewModal(-1)" class="hidden absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-navy-900/80 text-white text-sm font-bold hover:bg-navy-900">‹</button>
                    <button type="button" id="ep-next" onclick="stepPreviewModal(1)" class="hidden absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-navy-900/80 text-white text-sm font-bold hover:bg-navy-900">›</button>
                    <span id="ep-counter" class="hidden absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-navy-900/85 text-white text-[11px] font-bold"></span>
                </div>
                <a id="ep-open-full" href="#" target="_blank" class="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50 hover:bg-ivory-100 text-navy-900 text-xs font-bold transition">
                    Buka Gambar Ukuran Penuh ↗
                </a>
            </div>

            <div class="md:col-span-7 flex flex-col gap-3">
                <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Teks Caption &amp; Hashtag</span>
                    <button type="button" id="ep-copy-btn" onclick="copyEditorialPreviewCaption()" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">
                        Salin Caption
                    </button>
                </div>
                <textarea id="ep-caption" readonly rows="12" class="w-full rounded-2xl border border-ivory-200 bg-ivory-50/70 p-4 text-xs text-slate-800 leading-relaxed focus:outline-none select-all"></textarea>
                <div id="ep-error" class="hidden rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 font-medium"></div>
            </div>
        </div>
    </div>
</div>

<!-- Modal Buat Carousel Sorotan Buku (5 Slide) -->
<div id="modal-editorial-carousel" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
            <div>
                <span class="text-[11px] font-bold uppercase tracking-widest text-gold-600">Sorotan Literasi &amp; Katalog</span>
                <h3 class="font-display text-2xl font-bold text-navy-900">Buat Carousel Kutipan Buku (5 Slide)</h3>
                <p class="text-xs text-slate-500 mt-0.5">Pilih buku dari katalog website atau unggah naskah &amp; cover buku yang belum tersedia di website.</p>
            </div>
            <button type="button" onclick="document.getElementById('modal-editorial-carousel').classList.add('hidden')" class="w-9 h-9 rounded-full bg-ivory-100 hover:bg-ivory-200 font-bold text-slate-600">✕</button>
        </div>
        <form method="POST" action="{{ route('admin.editorial.carousel.store') }}" enctype="multipart/form-data" class="space-y-4">
            @csrf
            <div>
                <label class="text-xs font-bold text-navy-900">Pilih Buku dari Katalog Website (Opsional)</label>
                <select name="book_id" id="carousel-book-select" onchange="fillCarouselBookMeta(this)" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                    <option value="">— Buku Baru / Belum Tersedia di Katalog —</option>
                    @foreach($books as $b)
                        <option value="{{ $b->id }}" data-title="{{ $b->title }}" data-author="{{ $b->author_name }}">
                            {{ $b->title }} — {{ $b->author_name }}
                        </option>
                    @endforeach
                </select>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label class="text-xs font-bold text-navy-900">Judul Buku</label>
                    <input type="text" name="book_title" id="carousel-book-title" required placeholder="Otomatis terisi atau ketik judul buku..." class="mt-1 w-full rounded-xl border border-ivory-200 px-3.5 py-2.5 text-xs">
                </div>
                <div>
                    <label class="text-xs font-bold text-navy-900">Nama Penulis</label>
                    <input type="text" name="book_author" id="carousel-book-author" placeholder="Otomatis terisi atau ketik nama penulis..." class="mt-1 w-full rounded-xl border border-ivory-200 px-3.5 py-2.5 text-xs">
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                    <label class="text-xs font-bold text-navy-900">Gaya Carousel</label>
                    <select name="carousel_style" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                        <option value="quotes">Carousel Kutipan (Fiksi / Refleksi)</option>
                        <option value="takeaways">Carousel Intisari (Non-Fiksi / Ajar)</option>
                    </select>
                </div>
                <div>
                    <label class="text-xs font-bold text-navy-900">Platform</label>
                    <select name="platform" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                        <option value="both">Instagram &amp; Facebook</option>
                        <option value="instagram">Instagram saja</option>
                        <option value="facebook">Facebook saja</option>
                    </select>
                </div>
                <div>
                    <label class="text-xs font-bold text-navy-900">Jadwal Tayang (WITA)</label>
                    <input type="datetime-local" name="scheduled_at" value="{{ now()->setTimezone($tz)->next(\Carbon\Carbon::WEDNESDAY)->setTime(8, 0)->format('Y-m-d\TH:i') }}" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                </div>
            </div>

            <!-- Pendaftaran Otomatis ke Katalog Buku (untuk buku baru yang belum ada di katalog) -->
            <div id="carousel-catalog-fields" class="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="auto_register_catalog" value="1" checked class="rounded border-emerald-400 text-navy-900">
                    <span class="text-xs font-bold text-navy-900">Daftarkan buku ini secara otomatis ke Katalog Buku website (agar link langsung mengarah ke halaman buku)</span>
                </label>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700">Harga (Rp)</label>
                        <input type="number" name="book_price" value="85000" min="10000" step="1000" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                    </div>
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700">Kategori (Otomatis / Ketik)</label>
                        <input type="text" name="book_category" list="carousel-category-list" placeholder="Otomatis dari isi buku" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                        <datalist id="carousel-category-list">
                            <option value="Keislaman & Refleksi"></option>
                            <option value="Fiksi & Sastra"></option>
                            <option value="Akademik & Referensi"></option>
                            <option value="Hukum & Ekonomi"></option>
                            <option value="Pendidikan & Ajar"></option>
                            <option value="Pengembangan Diri"></option>
                        </datalist>
                    </div>
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700">Jml. Halaman</label>
                        <input type="number" name="book_pages" min="20" placeholder="Otomatis dari PDF" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                    </div>
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700">Legalitas (ISBN / QRCBN)</label>
                        <select name="book_publishing_type" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                            <option value="ISBN">ISBN</option>
                            <option value="QRCBN">QRCBN</option>
                            <option value="ISBN & QRCBN">ISBN &amp; QRCBN</option>
                        </select>
                    </div>
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700">Nomor ISBN / QRCBN</label>
                        <input type="text" name="book_isbn" placeholder="Otomatis dari PDF" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                    </div>
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700">Ukuran Buku</label>
                        <select name="book_size" id="carousel-book-size" onchange="toggleCustomBookSize('carousel-book-size', 'carousel-custom-size-wrap')" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                            <option value="14,8 x 21 cm (A5)">A5 (14,8 × 21 cm)</option>
                            <option value="15,5 x 23 cm (UNESCO)">UNESCO (15,5 × 23 cm)</option>
                            <option value="custom">Ukuran Custom</option>
                        </select>
                    </div>
                    <div id="carousel-custom-size-wrap" class="hidden col-span-2 sm:col-span-3">
                        <label class="text-[11px] font-semibold text-slate-700">Ukuran Buku Custom</label>
                        <input type="text" name="custom_book_size" id="carousel-custom-size-input" maxlength="60" placeholder="Contoh: 14 × 20 cm (B6) atau 17,6 × 25 cm (B5)" class="mt-1 w-full rounded-xl border border-gold-400 bg-white px-3 py-2 text-xs">
                    </div>
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700">Jenis Kertas</label>
                        <input type="text" name="paper_type" value="Bookpaper Premium 55gr" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                    </div>
                    <div class="col-span-1 sm:col-span-2">
                        <label class="text-[11px] font-semibold text-slate-700">Jenis Sampul</label>
                        <input type="text" name="cover_type" value="Softcover Doff" class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-2.5 py-2 text-xs">
                    </div>
                </div>
                <!-- Opsi Pre-Order (Harga Normal vs Harga Pre-Order & Keterangan PO) -->
                <div class="rounded-xl border border-amber-300/70 bg-amber-50/70 p-3 space-y-2.5">
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="is_preorder" value="1" onchange="document.getElementById('carousel-po-box').classList.toggle('hidden', !this.checked)" class="rounded border-amber-400 text-navy-900">
                        <span class="text-xs font-bold text-amber-950">Aktifkan Mode Pre-Order (Harga Normal vs Harga Pre-Order + Keterangan PO)</span>
                    </label>
                    <div id="carousel-po-box" class="hidden grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                            <label class="text-[11px] font-semibold text-amber-900">Harga Pre-Order (Rp)</label>
                            <input type="number" name="preorder_price" min="10000" step="1000" placeholder="Contoh: 69000" class="mt-1 w-full rounded-xl border border-amber-300 bg-white px-2.5 py-2 text-xs">
                        </div>
                        <div>
                            <label class="text-[11px] font-semibold text-amber-900">Batas Tanggal PO</label>
                            <input type="date" name="preorder_end_date" class="mt-1 w-full rounded-xl border border-amber-300 bg-white px-2.5 py-2 text-xs">
                        </div>
                        <div>
                            <label class="text-[11px] font-semibold text-amber-900">Keterangan PO / Bonus</label>
                            <input type="text" name="preorder_note" placeholder="Contoh: Bonus TTD Penulis & Pembatas Buku" class="mt-1 w-full rounded-xl border border-amber-300 bg-white px-2.5 py-2 text-xs">
                        </div>
                    </div>
                </div>
                <div>
                    <label class="text-[11px] font-semibold text-slate-700">Sinopsis Singkat untuk Halaman Katalog (Opsional — Otomatis dari Naskah)</label>
                    <textarea name="book_synopsis" rows="2" placeholder="Biarkan kosong agar diringkas otomatis dari naskah PDF/DOCX..." class="mt-1 w-full rounded-xl border border-ivory-200 bg-white px-3 py-2 text-xs"></textarea>
                </div>
            </div>

            <!-- Upload Naskah & Cover untuk buku yang belum ada berkasnya di website -->
            <div class="rounded-2xl border border-gold-400/50 bg-gold-500/5 p-4 space-y-3">
                <div class="text-xs font-bold text-navy-900">Unggah Naskah &amp; Cover Buku (Jika Belum Ada di Website)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700 block mb-1">File Naskah Buku (.docx / .pdf / .txt)</label>
                        <input type="file" name="manuscript" accept=".docx,.pdf,.txt" class="block w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-white file:text-navy-900">
                        <span class="text-[10px] text-slate-500">Dipakai Tim Kreatif untuk memetik kutipan asli dari isi buku.</span>
                    </div>
                    <div>
                        <label class="text-[11px] font-semibold text-slate-700 block mb-1">File Cover Buku (.png / .jpg)</label>
                        <input type="file" name="cover" accept="image/png,image/jpeg" class="block w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-white file:text-navy-900">
                        <span class="text-[10px] text-slate-500">Ditampilkan di slide penutup ajakan baca/beli buku.</span>
                    </div>
                </div>
            </div>

            <div>
                <label class="text-xs font-bold text-navy-900">Atau Unggah Slide Carousel Sendiri (Opsional, 2–10 Gambar)</label>
                <input type="file" name="slides[]" accept="image/png,image/jpeg" multiple class="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-ivory-100 file:text-navy-900">
                <span class="text-[10px] text-slate-500">Kosongkan bila ingin Tim Kreatif Redaksi merancang 5 slide carousel secara otomatis dari naskah.</span>
            </div>

            <div>
                <label class="text-xs font-bold text-navy-900">Caption (Opsional — Otomatis Disiapkan Jika Kosong)</label>
                <textarea name="caption" rows="3" placeholder="Biarkan kosong agar sistem menyusun caption & ajakan baca otomatis..." class="mt-1 w-full rounded-xl border border-ivory-200 px-3.5 py-2.5 text-xs"></textarea>
            </div>

            <div class="flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-editorial-carousel').classList.add('hidden')" class="px-4 py-2.5 rounded-xl bg-ivory-100 text-slate-700 text-xs font-bold">Batal</button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">Simpan &amp; Kirim ke Tim Kreatif</button>
            </div>
        </form>
    </div>
</div>

<!-- Modal Buat Konten Manual -->
<div id="modal-editorial-create" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
            <div>
                <span class="text-[11px] font-bold uppercase tracking-widest text-gold-600">Kalender Redaksi</span>
                <h3 class="font-display text-2xl font-bold text-navy-900">Buat Konten Media Sosial</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-editorial-create').classList.add('hidden')" class="w-9 h-9 rounded-full bg-ivory-100 hover:bg-ivory-200 font-bold text-slate-600">✕</button>
        </div>
        <form method="POST" action="{{ route('admin.editorial.store') }}" enctype="multipart/form-data" class="space-y-4">
            @csrf
            <div>
                <label class="text-xs font-bold text-navy-900">Judul / Tema Konten</label>
                <input type="text" name="title" required placeholder="Contoh: Tips Menulis Buku Ajar untuk Dosen" class="mt-1 w-full rounded-xl border border-ivory-200 px-3.5 py-2.5 text-xs">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="text-xs font-bold text-navy-900">Jenis Konten</label>
                    <select name="content_type" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                        <option value="daily">Konten Harian</option>
                        <option value="holiday">Hari Besar Nasional / Islam</option>
                    </select>
                </div>
                <div>
                    <label class="text-xs font-bold text-navy-900">Kategori / Pilar</label>
                    <input type="text" name="pillar" placeholder="Tips Menulis / Hari Besar Islam" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="text-xs font-bold text-navy-900">Platform Tujuan</label>
                    <select name="platform" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                        <option value="both">Instagram &amp; Facebook</option>
                        <option value="instagram">Instagram saja</option>
                        <option value="facebook">Facebook saja</option>
                    </select>
                </div>
                <div>
                    <label class="text-xs font-bold text-navy-900">Jadwal Tayang (WITA)</label>
                    <input type="datetime-local" name="scheduled_at" value="{{ now()->setTimezone($tz)->addDay()->format('Y-m-d\T08:00') }}" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                </div>
            </div>
            <div>
                <label class="text-xs font-bold text-navy-900">Unggah Poster Visual (PNG/JPG)</label>
                <input type="file" name="poster" accept="image/png,image/jpeg" class="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-ivory-100 file:text-navy-900">
            </div>
            <div>
                <label class="text-xs font-bold text-navy-900">Caption &amp; Hashtag</label>
                <textarea name="caption" rows="5" required placeholder="Tulis caption elegan untuk Instagram & Facebook..." class="mt-1 w-full rounded-xl border border-ivory-200 px-3.5 py-2.5 text-xs leading-relaxed"></textarea>
            </div>
            <div>
                <label class="text-xs font-bold text-navy-900">Tindakan</label>
                <select name="mode" class="mt-1 w-full rounded-xl border border-ivory-200 px-3 py-2.5 text-xs">
                    <option value="pending">Simpan ke Antrean Persetujuan</option>
                    <option value="schedule">Langsung Setujui &amp; Jadwalkan</option>
                    <option value="now">Terbitkan Sekarang</option>
                </select>
            </div>
            <div class="flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-editorial-create').classList.add('hidden')" class="px-4 py-2.5 rounded-xl bg-ivory-100 text-slate-700 text-xs font-bold">Batal</button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">Simpan Konten</button>
            </div>
        </form>
    </div>
</div>

<script>
let _epSlides = [];
let _epIdx = 0;

function openEditorialPreview(btn) {
    const data = JSON.parse(btn.getAttribute('data-preview') || '{}');
    _epSlides = Array.isArray(data.slides) ? data.slides : [];
    _epIdx = 0;

    document.getElementById('ep-pillar').textContent = data.pillar || 'Konten Harian';
    document.getElementById('ep-platform').textContent = data.platform || 'IG & FB';
    document.getElementById('ep-status').textContent = data.status || '';
    document.getElementById('ep-title').textContent = data.title || '';
    document.getElementById('ep-when').textContent = data.when || '-';
    document.getElementById('ep-approved').textContent = data.approved_by || '-';
    document.getElementById('ep-caption').value = data.caption || '';

    const errBox = document.getElementById('ep-error');
    if (data.error) {
        errBox.textContent = data.error;
        errBox.classList.remove('hidden');
    } else {
        errBox.classList.add('hidden');
    }

    const copyBtn = document.getElementById('ep-copy-btn');
    copyBtn.textContent = 'Salin Caption';

    renderPreviewModalSlide();
    document.getElementById('modal-editorial-preview').classList.remove('hidden');
}

function closeEditorialPreview() {
    document.getElementById('modal-editorial-preview').classList.add('hidden');
}

function renderPreviewModalSlide() {
    const img = document.getElementById('ep-img');
    const full = document.getElementById('ep-open-full');
    const prev = document.getElementById('ep-prev');
    const next = document.getElementById('ep-next');
    const counter = document.getElementById('ep-counter');

    if (_epSlides.length > 0) {
        img.src = _epSlides[_epIdx];
        img.classList.remove('hidden');
        full.href = _epSlides[_epIdx];
        full.classList.remove('hidden');
    } else {
        img.classList.add('hidden');
        full.classList.add('hidden');
    }

    if (_epSlides.length > 1) {
        prev.classList.remove('hidden');
        next.classList.remove('hidden');
        counter.textContent = (_epIdx + 1) + ' / ' + _epSlides.length;
        counter.classList.remove('hidden');
    } else {
        prev.classList.add('hidden');
        next.classList.add('hidden');
        counter.classList.add('hidden');
    }
}

function stepPreviewModal(delta) {
    if (_epSlides.length <= 1) return;
    _epIdx = (_epIdx + delta + _epSlides.length) % _epSlides.length;
    renderPreviewModalSlide();
}

function copyEditorialPreviewCaption() {
    const ta = document.getElementById('ep-caption');
    const btn = document.getElementById('ep-copy-btn');
    if (!ta) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(() => {
            btn.textContent = '✓ Tersalin!';
            setTimeout(() => { btn.textContent = 'Salin Caption'; }, 2000);
        });
    } else {
        ta.select();
        document.execCommand('copy');
        btn.textContent = '✓ Tersalin!';
        setTimeout(() => { btn.textContent = 'Salin Caption'; }, 2000);
    }
}

function fillCarouselBookMeta(sel) {
    const opt = sel.options[sel.selectedIndex];
    const catBox = document.getElementById('carousel-catalog-fields');
    if (catBox) {
        if (sel.value) catBox.classList.add('hidden');
        else catBox.classList.remove('hidden');
    }
    if (!opt) return;
    const t = opt.getAttribute('data-title') || '';
    const a = opt.getAttribute('data-author') || '';
    if (t) document.getElementById('carousel-book-title').value = t;
    if (a) document.getElementById('carousel-book-author').value = a;
}

function stepEditorialCarousel(btn, delta) {
    const box = btn.closest('[data-carousel-slides]');
    if (!box) return;
    const slides = JSON.parse(box.getAttribute('data-carousel-slides') || '[]');
    if (!slides.length) return;
    let idx = parseInt(box.getAttribute('data-carousel-idx') || '0', 10);
    idx = (idx + delta + slides.length) % slides.length;
    box.setAttribute('data-carousel-idx', String(idx));
    const img = box.querySelector('.carousel-img');
    const link = box.querySelector('.carousel-link');
    const counter = box.querySelector('.carousel-counter');
    if (img) img.src = slides[idx];
    if (link) link.href = slides[idx];
    if (counter) counter.textContent = (idx + 1) + ' / ' + slides.length;
}

function switchEditorialSubtab(name, btn) {
    document.querySelectorAll('.editorial-subtab-panel').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById('editorial-subtab-' + name);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('.editorial-subtab-btn').forEach(b => {
        b.classList.remove('bg-navy-900', 'text-white', 'font-bold');
        b.classList.add('bg-ivory-100', 'text-slate-700', 'font-semibold');
    });
    if (btn) {
        btn.classList.remove('bg-ivory-100', 'text-slate-700', 'font-semibold');
        btn.classList.add('bg-navy-900', 'text-white', 'font-bold');
    }
}
</script>
