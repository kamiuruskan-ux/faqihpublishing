<div class="space-y-6">
    <div class="bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">Progres Naskah & Alur Penerbitan</h2>
                <p class="text-xs text-slate-500 mt-0.5">Kelola seluruh tahapan naskah mulai dari desain 3 konsep sampul, revisi, tata letak isi, pracetak, hingga terbit ISBN.</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <input type="text" id="proj-search" oninput="filterProjectsTable()" placeholder="Cari judul / penulis / no. proyek..." class="px-3.5 py-2 rounded-xl border border-ivory-200 text-xs w-56">
                <select id="proj-status-filter" onchange="filterProjectsTable()" class="px-3 py-2 rounded-xl border border-ivory-200 text-xs bg-white">
                    <option value="">Semua Status</option>
                    <option value="NASKAH_MASUK">Naskah Masuk</option>
                    <option value="MENUNGGU_PILIHAN_PENULIS">Menunggu Pilihan Cover</option>
                    <option value="REVISI_COVER">Permintaan Revisi Cover</option>
                    <option value="COVER_DISETUJUI_PENULIS">Cover Disetujui</option>
                    <option value="SIAP_PENGAJUAN_ISBN">Siap Pengajuan ISBN</option>
                    <option value="SIAP_CETAK">Siap Cetak</option>
                    <option value="TERBIT">Resmi Terbit</option>
                </select>
                <button type="button" onclick="document.getElementById('modal-input-naskah').classList.remove('hidden')" class="px-4 py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-xs shadow-xs transition">
                    + Input Naskah Baru
                </button>
            </div>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-sm text-left" id="projects-table">
                <thead class="bg-ivory-50 text-xs uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-6 py-3.5">No. Proyek & Judul Naskah</th>
                        <th class="px-4 py-3.5">Paket & Spesifikasi</th>
                        <th class="px-4 py-3.5">Status Alur</th>
                        <th class="px-4 py-3.5">Pembayaran</th>
                        <th class="px-4 py-3.5">ISBN / QRCBN</th>
                        <th class="px-6 py-3.5 text-right">Ruang Produksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($projects as $proj)
                        <tr class="project-row hover:bg-ivory-50/70" data-status="{{ $proj->status }}" data-search="{{ strtolower($proj->displayProjectNumber() . ' ' . $proj->title . ' ' . $proj->author_name) }}">
                            <td class="px-6 py-4">
                                <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-ivory-200 text-navy-900">{{ $proj->displayProjectNumber() }}</span>
                                <div class="font-bold text-navy-900 mt-1">{{ $proj->title }}</div>
                                <div class="text-xs text-slate-500">{{ $proj->author_name }} • {{ $proj->author_email }}</div>
                                @if($proj->status === 'REVISI_COVER')
                                    <span class="inline-block mt-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">⚠ Permintaan Revisi Sampul Aktif</span>
                                @endif
                            </td>
                            <td class="px-4 py-4 text-xs">
                                <div class="font-semibold text-navy-900">{{ $proj->package?->name ?? 'Reguler' }}</div>
                                <div class="text-slate-500">{{ $proj->book_size === 'unesco' ? 'UNESCO 15,5×23' : 'A5 14,8×21' }} • {{ $proj->proposals->count() }} opsi cover</div>
                            </td>
                            <td class="px-4 py-4">
                                <span class="px-3 py-1 rounded-full text-xs font-bold bg-faqih-500/15 text-faqih-700">{{ $proj->statusLabel() }}</span>
                                <div class="w-28 h-1.5 bg-ivory-200 rounded-full mt-2 overflow-hidden">
                                    <div class="h-full bg-gold-500 rounded-full" style="width: {{ $proj->progressPercent() }}%"></div>
                                </div>
                            </td>
                            <td class="px-4 py-4 text-xs">
                                <span class="px-2.5 py-1 rounded-full font-bold {{ $proj->publishing_fee_status === 'Verified' ? 'bg-emerald-100 text-emerald-800' : ($proj->publishing_fee_status === 'PendingVerification' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600') }}">
                                    {{ $proj->publishing_fee_status }}
                                </span>
                            </td>
                            <td class="px-4 py-4 text-xs font-mono font-semibold text-slate-700">
                                {{ $proj->isbn_code ?: 'Menunggu' }}
                            </td>
                            <td class="px-6 py-4 text-right whitespace-nowrap space-x-1.5">
                                <a href="{{ route('admin.project.show', $proj) }}" class="inline-block px-4 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">Kelola Produksi →</a>
                                <form method="POST" action="{{ route('admin.project.delete', $proj) }}" onsubmit="return confirm('Hapus proyek naskah {{ addslashes($proj->title) }}?')" class="inline">
                                    @csrf @method('DELETE')
                                    <button class="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">Hapus</button>
                                </form>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="6" class="px-6 py-12 text-center text-slate-400">Belum ada proyek naskah masuk.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>

<script>
function filterProjectsTable() {
    const q = (document.getElementById('proj-search')?.value || '').toLowerCase();
    const st = document.getElementById('proj-status-filter')?.value || '';
    document.querySelectorAll('.project-row').forEach(row => {
        const matchQ = !q || (row.dataset.search || '').includes(q);
        const matchSt = !st || row.dataset.status === st;
        row.style.display = (matchQ && matchSt) ? '' : 'none';
    });
}
</script>
