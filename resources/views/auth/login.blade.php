@extends('layouts.app')
@section('title', 'Masuk Portal — ' . ($cms['brandName'] ?? 'Faqih Publishing'))

@section('content')
<section class="max-w-md mx-auto px-4 py-16">
    <div class="bg-white rounded-3xl p-8 sm:p-9 border border-ivory-200 shadow-xl reveal-up">
        <div class="text-center mb-7">
            <img src="/logo.png" alt="Logo" class="h-14 mx-auto rounded-xl mb-3 shadow-xs">
            <h1 class="font-display text-2xl sm:text-3xl font-bold text-navy-900">Portal {{ $cms['brandName'] ?? 'Faqih Publishing' }}</h1>
            <p class="text-xs text-slate-500 mt-1.5">Masuk menggunakan Email, Username, atau Nomor Proyek Naskah Anda</p>
        </div>

        <form action="{{ route('login.post') }}" method="POST" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email / Nomor Proyek</label>
                <input type="text" name="email" value="{{ old('email') }}" required autocomplete="username" placeholder="Contoh: FKP-2026-001 atau email@anda.com" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-ivory-50/40 focus:bg-white focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm transition">
            </div>
            <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Kata Sandi</label>
                <input type="password" name="password" required autocomplete="current-password" placeholder="Masukkan kata sandi akun Anda" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-ivory-50/40 focus:bg-white focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm transition">
            </div>
            <div class="flex items-center justify-between text-xs pt-1">
                <label class="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input type="checkbox" name="remember" value="1" class="rounded border-ivory-200">
                    Ingat sesi saya
                </label>
                <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}?text={{ urlencode('Halo Tim Redaksi Faqih Publishing, saya lupa kata sandi akun Portal Penulis saya.') }}" target="_blank" class="font-semibold text-gold-600 hover:underline">Lupa kata sandi?</a>
            </div>
            <button type="submit" class="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold text-sm shadow-md transition duration-200">
                Masuk ke Portal →
            </button>
        </form>

        <div class="mt-7 pt-5 border-t border-ivory-100 text-center space-y-2 text-xs text-slate-500">
            <p>Belum memiliki akun Portal Penulis?</p>
            <a href="{{ route('kirim-naskah') }}" class="inline-flex items-center gap-1.5 font-bold text-navy-900 hover:text-gold-600 transition">
                Kirim Naskah untuk Mendapatkan Akses Portal →
            </a>
        </div>
    </div>
</section>
@endsection
