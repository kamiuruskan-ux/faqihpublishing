<div class="space-y-6">
    <!-- KPI Utama -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
            <span class="text-[11px] font-bold uppercase text-slate-400">Total Proyek Naskah</span>
            <div class="font-display text-4xl font-bold text-navy-900 mt-1">{{ $stats['total_projects'] }}</div>
            <p class="text-xs text-slate-500 mt-1">{{ $stats['waiting_cover'] }} dalam tahap sampul & layout</p>
        </div>
        <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
            <span class="text-[11px] font-bold uppercase text-emerald-700">Katalog Buku Terbit</span>
            <div class="font-display text-4xl font-bold text-emerald-700 mt-1">{{ $stats['books'] }}</div>
            <p class="text-xs text-slate-500 mt-1">{{ $stats['ready_isbn'] }} siap pengajuan ISBN</p>
        </div>
        <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
            <span class="text-[11px] font-bold uppercase text-gold-600">Total Omzet Penjualan</span>
            <div class="font-display text-2xl font-bold text-navy-900 mt-2">Rp {{ number_format($stats['total_gross_revenue'], 0, ',', '.') }}</div>
            <p class="text-xs text-slate-500 mt-1">Royalti menunggu: Rp {{ number_format($stats['total_royalty_pending'], 0, ',', '.') }}</p>
        </div>
        <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
            <span class="text-[11px] font-bold uppercase {{ $stats['sla_overdue'] > 0 ? 'text-rose-600' : 'text-faqih-700' }}">Status Pemantauan SLA</span>
            <div class="font-display text-4xl font-bold {{ $stats['sla_overdue'] > 0 ? 'text-rose-600' : 'text-faqih-700' }} mt-1">{{ $stats['sla_overdue'] }}</div>
            <p class="text-xs text-slate-500 mt-1">Melewati tenggat • {{ $stats['sla_warning'] }} mendekati tenggat</p>
        </div>
    </div>

    <!-- Antrean Prioritas Redaksi & Akses Cepat -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs">
            <div class="flex items-center justify-between mb-4">
                <h3 class="font-display text-2xl font-bold text-navy-900">Antrean Prioritas Redaksi</h3>
                <button type="button" onclick="switchAdminTab('projects')" class="text-xs font-bold text-gold-600 hover:underline">Lihat Semua Naskah →</button>
            </div>
            <div class="space-y-3">
                @forelse($projects->take(5) as $proj)
                    @php $sla = $proj->slaStatus(); @endphp
                    <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <div class="flex items-center gap-2 flex-wrap">
                                <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-navy-900 text-white">{{ $proj->displayProjectNumber() }}</span>
                                <span class="font-bold text-navy-900 text-sm">{{ $proj->title }}</span>
                            </div>
                            <p class="text-xs text-slate-500 mt-1">{{ $proj->author_name }} • {{ $proj->statusLabel() }} • SLA: <strong class="{{ $sla['code'] === 'overdue' ? 'text-rose-600' : ($sla['code'] === 'warning' ? 'text-amber-600' : 'text-emerald-700') }}">{{ $sla['label'] }}</strong></p>
                        </div>
                        <a href="{{ route('admin.project.show', $proj) }}" class="px-4 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold whitespace-nowrap transition">Buka Produksi →</a>
                    </div>
                @empty
                    <p class="text-sm text-slate-400 text-center py-8">Belum ada proyek naskah.</p>
                @endforelse
            </div>
        </div>

        <div class="lg:col-span-4 space-y-4">
            <div class="bg-navy-900 text-white rounded-3xl p-6 shadow-md space-y-3">
                <span class="text-[11px] font-bold uppercase tracking-widest text-gold-400">Ringkasan Tugas Hari Ini</span>
                <h3 class="font-display text-2xl font-bold">Tindakan Diperlukan</h3>
                <ul class="space-y-2 text-xs text-slate-300">
                    <li class="flex justify-between py-1.5 border-b border-white/10"><span>Permintaan Revisi Sampul</span><strong class="text-gold-400">{{ $stats['revision_requests'] }}</strong></li>
                    <li class="flex justify-between py-1.5 border-b border-white/10"><span>Verifikasi Bukti Transfer</span><strong class="text-gold-400">{{ $stats['pending_payments'] }}</strong></li>
                    <li class="flex justify-between py-1.5 border-b border-white/10"><span>Siap Pengajuan ISBN</span><strong class="text-emerald-400">{{ $stats['ready_isbn'] }}</strong></li>
                    <li class="flex justify-between py-1.5"><span>Artikel Edukasi Aktif</span><strong class="text-white">{{ $stats['articles'] }}</strong></li>
                </ul>
                <div class="pt-2 flex flex-col gap-2">
                    <button type="button" onclick="switchAdminTab('manuscripts-monitoring')" class="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-xs transition">Pantau SLA & Chat Penulis</button>
                    <button type="button" onclick="switchAdminTab('royalties')" class="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition">Cek Pembayaran & Royalti</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Monitor Antrean Studio Bridge & Production Jobs -->
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
                <h3 class="font-display text-2xl font-bold text-navy-900">Monitor Antrean Agent Studio</h3>
                <p class="text-xs text-slate-500 mt-0.5">
                    Status Studio Bridge:
                    <strong class="{{ ($studioBridgeOnline ?? false) ? 'text-emerald-700' : 'text-slate-600' }}">{{ ($studioBridgeOnline ?? false) ? 'Online (Aktif)' : 'Offline' }}</strong>
                    @if($studioBridgeLastSeen ?? null)
                        • Ping terakhir {{ $studioBridgeLastSeen->diffForHumans() }}
                    @endif
                </p>
            </div>
        </div>
        @if(isset($productionJobs) && $productionJobs->count() > 0)
            <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                    <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                        <tr>
                            <th class="px-4 py-2.5">Job &amp; Proyek</th>
                            <th class="px-4 py-2.5">Jenis Tugas</th>
                            <th class="px-4 py-2.5">Status</th>
                            <th class="px-4 py-2.5">Catatan</th>
                            <th class="px-4 py-2.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @foreach($productionJobs->take(10) as $job)
                            @php
                                $jBadge = match ($job->status) {
                                    'completed' => 'bg-emerald-100 text-emerald-800',
                                    'processing' => 'bg-sky-100 text-sky-800',
                                    'queued' => 'bg-amber-100 text-amber-800',
                                    default => 'bg-rose-100 text-rose-800',
                                };
                            @endphp
                            <tr class="hover:bg-ivory-50/50">
                                <td class="px-4 py-2.5">
                                    <span class="font-mono font-bold text-slate-500">#{{ $job->id }}</span>
                                    @if($job->project)
                                        <a href="{{ route('admin.project.show', $job->project) }}" class="ml-1.5 font-bold text-navy-900 hover:text-gold-600">{{ $job->project->title }}</a>
                                    @else
                                        <span class="ml-1.5 text-slate-400">Proyek dihapus</span>
                                    @endif
                                </td>
                                <td class="px-4 py-2.5 font-mono text-[11px] text-slate-700">{{ $job->job_type }}</td>
                                <td class="px-4 py-2.5">
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase {{ $jBadge }}">{{ $job->status }}</span>
                                </td>
                                <td class="px-4 py-2.5 text-slate-500 max-w-xs truncate">{{ $job->result_message ?: ($job->created_at?->diffForHumans() ?? '-') }}</td>
                                <td class="px-4 py-2.5 text-right whitespace-nowrap space-x-1">
                                    @if(in_array($job->status, ['failed', 'processing'], true))
                                        <form method="POST" action="{{ route('admin.studio-jobs.retry', $job) }}" class="inline">
                                            @csrf
                                            <button class="px-2.5 py-1 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-bold">Retry</button>
                                        </form>
                                    @endif
                                    @if(in_array($job->status, ['queued', 'processing'], true))
                                        <form method="POST" action="{{ route('admin.studio-jobs.cancel', $job) }}" onsubmit="return confirm('Batalkan job #{{ $job->id }}?')" class="inline">
                                            @csrf
                                            <button class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Batalkan</button>
                                        </form>
                                    @endif
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @else
            <p class="text-xs text-slate-400 text-center py-4">Belum ada riwayat antrean Agent Studio.</p>
        @endif
    </div>
</div>
