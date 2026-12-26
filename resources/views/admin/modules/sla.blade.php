<div class="space-y-6">
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">Pemantauan SLA, Penanggung Jawab & Chat Penulis</h2>
                <p class="text-xs text-slate-500">Atur Editor, Desainer, dan target deadline tahap aktif secara langsung serta balas pesan penulis dari satu layar.</p>
            </div>
            <div class="flex gap-2 text-xs font-bold">
                <span class="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">Terlambat: {{ $stats['sla_overdue'] }}</span>
                <span class="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">Mendekati Tenggat: {{ $stats['sla_warning'] }}</span>
            </div>
        </div>

        <div class="space-y-5">
            @foreach($projects as $proj)
                @php $sla = $proj->slaStatus(); @endphp
                <div class="p-5 rounded-2xl border {{ $sla['code'] === 'overdue' ? 'border-rose-300 bg-rose-50/30' : ($sla['code'] === 'warning' ? 'border-amber-300 bg-amber-50/30' : 'border-ivory-200 bg-ivory-50/40') }} space-y-4">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div>
                            <div class="flex items-center gap-2 flex-wrap">
                                <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-navy-900 text-white">{{ $proj->displayProjectNumber() }}</span>
                                <h3 class="font-bold text-navy-900">{{ $proj->title }}</h3>
                                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold {{ $sla['code'] === 'overdue' ? 'bg-rose-600 text-white' : ($sla['code'] === 'warning' ? 'bg-amber-500 text-navy-950' : 'bg-emerald-100 text-emerald-800') }}">{{ $sla['label'] }}</span>
                            </div>
                            <p class="text-xs text-slate-500 mt-1">Penulis: {{ $proj->author_name }} • {{ $proj->messages->count() }} pesan chat • {{ $proj->logs->count() }} log riwayat</p>
                        </div>
                        <a href="{{ route('admin.project.show', $proj) }}" class="text-xs font-bold text-faqih-700 hover:underline whitespace-nowrap">Buka Detail Lengkap →</a>
                    </div>

                    <form method="POST" action="{{ route('admin.project.operational', $proj) }}" class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs items-end">
                        @csrf
                        <div class="sm:col-span-3">
                            <label class="block font-bold text-slate-600 mb-1">Status Alur</label>
                            <select name="status" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                                @foreach(['NASKAH_MASUK','PROSES_COVER','MENUNGGU_PILIHAN_PENULIS','REVISI_COVER','COVER_DISETUJUI_PENULIS','PROSES_LAYOUT','MENUNGGU_APPROVAL_NASKAH','SIAP_PENGAJUAN_ISBN','SIAP_CETAK','TERBIT'] as $st)
                                    <option value="{{ $st }}" @selected($proj->status === $st)>{{ $st }}</option>
                                @endforeach
                            </select>
                        </div>
                        <div class="sm:col-span-3">
                            <label class="block font-bold text-slate-600 mb-1">Editor</label>
                            <input type="text" name="editor_assigned" value="{{ $proj->editor_assigned }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                        </div>
                        <div class="sm:col-span-2">
                            <label class="block font-bold text-slate-600 mb-1">Desainer</label>
                            <input type="text" name="designer_assigned" value="{{ $proj->designer_assigned }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                        </div>
                        <div class="sm:col-span-2">
                            <label class="block font-bold text-slate-600 mb-1">Tenggat SLA</label>
                            <input type="date" name="current_stage_deadline" value="{{ $proj->current_stage_deadline?->format('Y-m-d') }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                        </div>
                        <div class="sm:col-span-2">
                            <button class="w-full py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold">Simpan SLA</button>
                        </div>
                    </form>

                    <!-- Balas Chat Cepat ke Penulis -->
                    <div class="pt-3 border-t border-ivory-200/80 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                        <div class="flex-1 text-xs text-slate-600">
                            @if($proj->messages->last())
                                <span class="font-bold text-navy-900">Pesan terakhir ({{ $proj->messages->last()->sender_name }}):</span>
                                "{{ \Illuminate\Support\Str::limit($proj->messages->last()->message, 90) }}"
                            @else
                                <span class="text-slate-400">Belum ada percakapan dengan penulis.</span>
                            @endif
                        </div>
                        <form method="POST" action="{{ route('portal.message.store', $proj) }}" class="flex gap-2 sm:w-96">
                            @csrf
                            <input type="text" name="message" required placeholder="Kirim update cepat ke penulis..." class="flex-1 px-3 py-1.5 rounded-xl border border-ivory-200 bg-white text-xs">
                            <button class="px-3.5 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-bold text-xs">Kirim</button>
                        </form>
                    </div>
                </div>
            @endforeach
        </div>
    </div>
</div>
