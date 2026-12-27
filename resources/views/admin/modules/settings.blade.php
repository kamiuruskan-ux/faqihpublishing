<div class="space-y-6">
    <!-- 1. Migrasi Utuh Database Firebase ke Laravel -->
    <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Khusus Super Admin CMS</span>
                <h2 class="font-display text-2xl font-bold text-navy-900">Migrasi Utuh Data Firebase ke Laravel & Backup Database</h2>
                <p class="text-xs text-slate-600 mt-1">Pindahkan seluruh Katalog Buku, Proyek Naskah, Chat Penulis, Riwayat Status, Paket, Artikel, Royalti, dan Pengaturan CMS secara idempoten (tanpa duplikasi).</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <a href="{{ route('admin.export.json') }}" class="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold">⬇ Ekspor Full Backup (.json)</a>
                <a href="{{ route('admin.export.royalties.csv') }}" class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50 hover:bg-ivory-100 text-navy-900 text-xs font-bold">⬇ Ekspor Royalti (.csv)</a>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form method="POST" action="{{ route('admin.firebase.migrate') }}" enctype="multipart/form-data" class="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-4">
                @csrf
                <input type="hidden" name="mode" value="file">
                <div>
                    <span class="px-2.5 py-1 rounded-full bg-navy-900 text-white text-[10px] font-bold uppercase">Opsi 1 — Disarankan</span>
                    <h3 class="font-display text-lg font-bold text-navy-900 mt-2">Impor dari Berkas JSON Backup Firebase</h3>
                    <p class="text-xs text-slate-600 mt-1">Unggah file <code>server_storage.json</code> atau hasil ekspor JSON koleksi Firestore dari website lama Anda.</p>
                </div>
                <div>
                    <label class="block text-xs font-bold text-navy-900 mb-1">Pilih File JSON (.json)</label>
                    <input type="file" name="backup_json" required accept=".json,.txt" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                </div>
                <button class="w-full py-3 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold transition">Jalankan Migrasi dari JSON</button>
            </form>

            <form method="POST" action="{{ route('admin.firebase.migrate') }}" enctype="multipart/form-data" class="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-3">
                @csrf
                <input type="hidden" name="mode" value="live">
                <div>
                    <span class="px-2.5 py-1 rounded-full bg-gold-500 text-navy-950 text-[10px] font-bold uppercase">Opsi 2 — Cloud Firestore Langsung</span>
                    <h3 class="font-display text-lg font-bold text-navy-900 mt-2">Tarik Langsung 7 Koleksi dari Cloud Firestore</h3>
                    <p class="text-xs text-slate-600 mt-1">Otomatis menarik <code>books</code>, <code>book_projects</code>, <code>book_orders</code> (invoice), <code>publishing_packages</code>, <code>royalty_records</code>, <code>articles</code>, &amp; <code>site_cms_config</code>.</p>
                </div>
                <div class="space-y-2.5 text-xs">
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Firebase Project ID</label>
                        <input type="text" name="project_id" value="sigma-tempest-kg02f" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-mono">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Firestore Database ID</label>
                        <input type="text" name="database_id" value="ai-studio-faqihpublishingp-eeb33e45-fd95-43ee-8091-ea6819ee80a8" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-mono">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Firebase Service Account Key (.json — Paling Aman, Opsional)</label>
                        <input type="file" name="service_account_json" accept=".json" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                        <p class="text-[11px] text-slate-500 mt-1">Unduh dari Firebase Console → Settings → Service accounts → Generate new private key. (Kosongkan jika read rules di tab Security Firestore dibuka sementara.)</p>
                    </div>
                </div>
                <button class="w-full py-3 rounded-xl bg-faqih-600 hover:bg-faqih-700 text-white text-xs font-extrabold transition">Sinkronisasi Langsung dari Firestore</button>
            </form>
        </div>
    </div>

    <!-- Pintasan Manajemen User -->
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h3 class="font-display text-xl font-bold text-navy-900">Manajemen Akun &amp; Kredensial Pengguna</h3>
            <p class="text-xs text-slate-500 mt-0.5">Kelola akun Super Admin, Admin Redaksi, Penulis, dan reset kata sandi kini tersedia di modul khusus <strong>Manajemen User</strong>.</p>
        </div>
        <button type="button" onclick="switchAdminTab('users')" class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold whitespace-nowrap transition">Buka Manajemen User →</button>
    </div>
</div>
