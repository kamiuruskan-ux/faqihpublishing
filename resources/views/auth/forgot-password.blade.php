@extends('layouts.app')
@section('title', 'Lupa Kata Sandi — ' . ($cms['brandName'] ?? 'Faqih Publishing'))

@section('content')
<section class="max-w-md mx-auto px-4 py-16">
    <div class="bg-white rounded-3xl p-8 sm:p-9 border border-ivory-200 shadow-xl">
        <div class="text-center mb-6">
            <img src="/logo.png" alt="Logo" class="h-12 mx-auto rounded-xl mb-3 shadow-xs">
            <h1 class="font-display text-2xl font-bold text-navy-900">Lupa Kata Sandi</h1>
            <p class="text-xs text-slate-500 mt-1.5">Masukkan email akun Portal Penulis Anda untuk menerima tautan pengaturan ulang kata sandi.</p>
        </div>

        <form action="{{ route('password.email') }}" method="POST" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Terdaftar</label>
                <input type="email" name="email" value="{{ old('email') }}" required autocomplete="email" placeholder="penulis@email.com" class="w-full px-4 py-3 rounded-xl border border-ivory-200 bg-ivory-50/40 focus:bg-white focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm">
            </div>
            <button type="submit" class="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold text-sm shadow-md transition">
                Kirim Tautan Reset Sandi →
            </button>
        </form>

        <div class="mt-6 pt-5 border-t border-ivory-100 text-center space-y-2 text-xs text-slate-500">
            <a href="{{ route('login') }}" class="font-bold text-navy-900 hover:text-gold-600">← Kembali ke Halaman Masuk</a>
            <p class="text-[11px]">Butuh bantuan cepat? <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}?text={{ urlencode('Halo Tim Redaksi Faqih Publishing, saya butuh bantuan reset kata sandi akun Portal Penulis.') }}" target="_blank" class="text-gold-600 font-semibold hover:underline">Hubungi WhatsApp Redaksi</a></p>
        </div>
    </div>
</section>
@endsection
