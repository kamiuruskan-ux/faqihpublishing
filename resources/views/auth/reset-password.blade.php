@extends('layouts.app')
@section('title', 'Atur Ulang Kata Sandi — ' . ($cms['brandName'] ?? 'Faqih Publishing'))

@section('content')
<section class="max-w-md mx-auto px-4 py-16">
    <div class="bg-white rounded-3xl p-8 sm:p-9 border border-ivory-200 shadow-xl">
        <div class="text-center mb-6">
            <img src="/logo.png" alt="Logo" class="h-12 mx-auto rounded-xl mb-3 shadow-xs">
            <h1 class="font-display text-2xl font-bold text-navy-900">Atur Ulang Kata Sandi</h1>
            <p class="text-xs text-slate-500 mt-1.5">Buat kata sandi baru minimal 8 karakter untuk akun Portal Penulis Anda.</p>
        </div>

        <form action="{{ route('password.update') }}" method="POST" class="space-y-4">
            @csrf
            <input type="hidden" name="token" value="{{ $token }}">
            <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Akun</label>
                <input type="email" name="email" value="{{ old('email', $email) }}" required class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-ivory-50/40 focus:bg-white focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm">
            </div>
            <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Kata Sandi Baru</label>
                <input type="password" name="password" required minlength="8" autocomplete="new-password" placeholder="Minimal 8 karakter" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-ivory-50/40 focus:bg-white focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm">
            </div>
            <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Konfirmasi Kata Sandi Baru</label>
                <input type="password" name="password_confirmation" required minlength="8" autocomplete="new-password" placeholder="Ulangi kata sandi baru" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-ivory-50/40 focus:bg-white focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm">
            </div>
            <button type="submit" class="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold text-sm shadow-md transition">
                Simpan Kata Sandi Baru →
            </button>
        </form>
    </div>
</section>
@endsection
