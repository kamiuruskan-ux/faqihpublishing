@php
    $usersPayload = $users->map(fn ($u) => [
        'id' => $u->id,
        'update_url' => route('admin.users.update', $u),
        'name' => $u->name,
        'email' => $u->email,
        'phone' => $u->phone ?? '',
        'role' => $u->role,
    ])->values();
@endphp

<div class="space-y-6">
    @if(session('generated_user_credential'))
        @php
            $cred = session('generated_user_credential');
            $waPhone = preg_replace('/[^0-9]/', '', (string) ($cred['phone'] ?? ''));
            if (str_starts_with($waPhone, '0')) $waPhone = '62' . substr($waPhone, 1);
            $waText = "Halo {$cred['name']}, berikut akses login Portal " . ($cms['brandName'] ?? 'Faqih Publishing') . ":\nURL: " . route('login') . "\nEmail: {$cred['email']}\nKata Sandi: {$cred['password']}\nPeran: {$cred['role']}";
        @endphp
        <div class="bg-navy-900 text-white rounded-3xl p-6 border border-gold-500/40 shadow-lg space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <span class="px-2.5 py-1 rounded-full bg-gold-500 text-navy-950 text-[10px] font-extrabold uppercase">Kredensial Siap Dikirim</span>
                    <h3 class="font-display text-2xl font-bold mt-1.5">{{ $cred['name'] }} ({{ $cred['role'] }})</h3>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button type="button" onclick="copyTextCredential('{{ addslashes($waText) }}', this)" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition">Salin Kredensial</button>
                    @if($waPhone)
                        <a href="https://wa.me/{{ $waPhone }}?text={{ urlencode($waText) }}" target="_blank" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-navy-950 text-xs font-extrabold transition">Kirim via WhatsApp ↗</a>
                    @endif
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-white/5 p-4 rounded-2xl border border-white/10">
                <div><span class="text-slate-400 block">Email Login</span><strong class="font-mono text-sm">{{ $cred['email'] }}</strong></div>
                <div><span class="text-slate-400 block">Kata Sandi Baru</span><strong class="font-mono text-sm text-gold-400">{{ $cred['password'] }}</strong></div>
                <div><span class="text-slate-400 block">Halaman Login</span><strong class="font-mono text-xs">{{ route('login') }}</strong></div>
            </div>
        </div>
    @endif

    <div class="bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Khusus Super Admin</span>
                <h2 class="font-display text-2xl font-bold text-navy-900">Manajemen User &amp; Kredensial Akses ({{ $users->count() }})</h2>
                <p class="text-xs text-slate-500 mt-0.5">Kelola akun Super Admin, Admin Redaksi, dan Penulis — tambah akun, ubah peran, atau reset kata sandi 1-klik.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <input type="text" id="user-search" oninput="filterUsersTable()" placeholder="Cari nama / email / WA..." class="px-3.5 py-2 rounded-xl border border-ivory-200 text-xs w-48">
                <select id="user-role-filter" onchange="filterUsersTable()" class="px-3 py-2 rounded-xl border border-ivory-200 text-xs bg-white">
                    <option value="">Semua Peran</option>
                    <option value="superadmin">Super Admin CMS</option>
                    <option value="admin">Admin Redaksi</option>
                    <option value="author">Penulis</option>
                </select>
                <button type="button" onclick="openAddUserModal()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold transition">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                    Tambah User Baru
                </button>
            </div>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-6 py-3.5">Nama &amp; Kontak</th>
                        <th class="px-4 py-3.5">Email Login</th>
                        <th class="px-4 py-3.5">Peran Akses</th>
                        <th class="px-4 py-3.5">Terdaftar</th>
                        <th class="px-6 py-3.5 text-right">Kelola Kredensial</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @foreach($users as $u)
                        <tr class="user-row hover:bg-ivory-50/60" data-role="{{ $u->role }}" data-search="{{ strtolower($u->name . ' ' . $u->email . ' ' . ($u->phone ?? '')) }}">
                            <td class="px-6 py-4">
                                <div class="font-bold text-navy-900 text-sm">{{ $u->name }}</div>
                                <div class="text-slate-500">{{ $u->phone ?: 'No. WA belum diisi' }}</div>
                            </td>
                            <td class="px-4 py-4 font-mono font-semibold text-navy-900">{{ $u->email }}</td>
                            <td class="px-4 py-4">
                                <span class="px-2.5 py-1 rounded-full font-bold text-[11px] {{ $u->role === 'superadmin' ? 'bg-gold-500/20 text-gold-600' : ($u->role === 'admin' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900') }}">
                                    {{ $u->roleLabel() }}
                                </span>
                            </td>
                            <td class="px-4 py-4 text-slate-500">{{ $u->created_at?->format('d M Y') }}</td>
                            <td class="px-6 py-4 text-right whitespace-nowrap space-x-1.5">
                                <button type="button" onclick="openEditUserModal({{ $u->id }})" class="px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-bold transition">Edit</button>
                                <form method="POST" action="{{ route('admin.users.reset-password', $u) }}" onsubmit="return confirm('Reset kata sandi {{ $u->name }} ke kata sandi acak baru?')" class="inline">
                                    @csrf
                                    <button class="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 font-bold">Reset Sandi</button>
                                </form>
                                @if($u->id !== auth()->id())
                                    <form method="POST" action="{{ route('admin.users.delete', $u) }}" onsubmit="return confirm('Hapus permanen akun {{ $u->email }}?')" class="inline">
                                        @csrf @method('DELETE')
                                        <button class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Hapus</button>
                                    </form>
                                @endif
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
</div>

<!-- MODAL TAMBAH / EDIT USER & KREDENSIAL -->
<div id="modal-user-form" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 modal-reveal">
        <div class="flex items-center justify-between mb-5">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Manajemen Akses</span>
                <h3 id="user-modal-title" class="font-display text-2xl font-bold text-navy-900">Tambah User Baru</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-user-form').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 text-slate-500 font-bold">✕</button>
        </div>

        <form id="user-crud-form" method="POST" action="{{ route('admin.users.store') }}" class="space-y-3.5 text-xs">
            @csrf
            <div><label class="block font-bold text-navy-900 mb-1">Nama Lengkap *</label><input type="text" name="name" id="uf-name" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Email Login *</label><input type="email" name="email" id="uf-email" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="grid grid-cols-2 gap-3">
                <div><label class="block font-bold text-navy-900 mb-1">Nomor WhatsApp</label><input type="text" name="phone" id="uf-phone" placeholder="08..." class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Peran Akses *</label>
                    <select name="role" id="uf-role" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white font-bold">
                        <option value="author">Penulis</option>
                        <option value="admin">Admin Redaksi</option>
                        <option value="superadmin">Super Admin CMS</option>
                    </select>
                </div>
            </div>
            <div>
                <label class="block font-bold text-navy-900 mb-1" id="uf-pass-label">Kata Sandi *</label>
                <div class="flex gap-2">
                    <input type="text" name="password" id="uf-password" placeholder="Minimal 6 karakter" class="flex-1 px-3.5 py-2.5 rounded-xl border border-ivory-200 font-mono">
                    <button type="button" onclick="generateUserPassword()" class="px-3 py-2 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-navy-900 font-bold whitespace-nowrap">Acak Sandi</button>
                </div>
            </div>
            <div class="flex justify-end gap-2 pt-3 border-t border-ivory-100">
                <button type="button" onclick="document.getElementById('modal-user-form').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" id="user-modal-submit" class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan User</button>
            </div>
        </form>
    </div>
</div>

<script>
const _adminUsers = @json($usersPayload);
const _userStoreUrl = "{{ route('admin.users.store') }}";

function filterUsersTable() {
    const q = (document.getElementById('user-search')?.value || '').toLowerCase();
    const role = document.getElementById('user-role-filter')?.value || '';
    document.querySelectorAll('.user-row').forEach(r => {
        const okQ = !q || (r.dataset.search || '').includes(q);
        const okR = !role || r.dataset.role === role;
        r.style.display = (okQ && okR) ? '' : 'none';
    });
}

function generateUserPassword() {
    const code = 'FKP-' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('uf-password').value = code;
}

function openAddUserModal() {
    const f = document.getElementById('user-crud-form');
    f.action = _userStoreUrl;
    f.reset();
    document.getElementById('user-modal-title').textContent = 'Tambah User Baru';
    document.getElementById('user-modal-submit').textContent = 'Simpan User Baru';
    const pw = document.getElementById('uf-password');
    pw.name = 'password';
    pw.required = true;
    pw.value = 'FKP-' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('uf-pass-label').textContent = 'Kata Sandi Awal *';
    document.getElementById('modal-user-form').classList.remove('hidden');
}

function openEditUserModal(userId) {
    const u = _adminUsers.find(x => String(x.id) === String(userId));
    if (!u) return;
    const f = document.getElementById('user-crud-form');
    f.action = u.update_url;
    document.getElementById('user-modal-title').textContent = 'Edit User: ' + u.name;
    document.getElementById('user-modal-submit').textContent = 'Simpan Perubahan';
    document.getElementById('uf-name').value = u.name || '';
    document.getElementById('uf-email').value = u.email || '';
    document.getElementById('uf-phone').value = u.phone || '';
    document.getElementById('uf-role').value = u.role || 'author';
    const pw = document.getElementById('uf-password');
    pw.name = 'new_password';
    pw.required = false;
    pw.value = '';
    document.getElementById('uf-pass-label').textContent = 'Kata Sandi Baru (Kosongkan jika tidak diubah)';
    document.getElementById('modal-user-form').classList.remove('hidden');
}

function copyTextCredential(text, btn) {
    navigator.clipboard?.writeText(text).then(() => {
        const old = btn.textContent;
        btn.textContent = '✓ Tersalin!';
        setTimeout(() => btn.textContent = old, 2000);
    });
}
</script>
