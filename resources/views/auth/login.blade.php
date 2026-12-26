@extends('layouts.app')
@section('title', 'Masuk Portal — ' . ($cms['brandName'] ?? 'Faqih Publishing'))

@section('content')
<section class="max-w-md mx-auto px-4 py-14">
    <div class="bg-white rounded-3xl p-8 border border-ivory-200 shadow-lg">
        <div class="text-center mb-6">
            <img src="/logo.png" alt="Logo" class="h-14 mx-auto rounded-xl mb-3">
            <h1 class="font-display text-2xl font-bold text-navy-900">Portal {{ $cms['brandName'] ?? 'Faqih Publishing' }}</h1>
            <p class="text-xs text-slate-500 mt-1">Masuk sebagai Penulis, Admin Redaksi, atau Super Admin CMS</p>
        </div>

        <form action="{{ route('login.post') }}" method="POST" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Email / Username / Nomor Proyek</label>
                <input type="text" name="email" value="{{ old('email') }}" required placeholder="Contoh: FKP-2026-001 atau email Anda" class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm">
            </div>
            <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Kata Sandi</label>
                <input type="password" name="password" required class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm">
            </div>
            <button type="submit" class="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold text-sm transition">
                Masuk Sekarang
            </button>
        </form>

        <div class="mt-6 pt-5 border-t border-ivory-200 text-xs text-slate-600 space-y-2">
            <p class="font-bold text-navy-900">Akses 3 Peran Pengujian:</p>
            <div class="bg-ivory-50 p-3.5 rounded-xl border border-ivory-200 space-y-1.5">
                <p><strong>🛡️ Super Admin CMS (11 Modul):</strong><br><code>superadmin@faqihpublishing.com</code> / <code>FaqihSuper2026!</code></p>
                <p><strong>📋 Admin Redaksi (Operasional):</strong><br><code>admin@faqihpublishing.com</code> / <code>admin123</code></p>
                <p><strong>✍️ Portal Penulis (atau ketik <code>FKP-2026-001</code>):</strong><br><code>abdi@faqihpublishing.com</code> / <code>penulis123</code></p>
            </div>
        </div>
    </div>
</section>
@endsection
