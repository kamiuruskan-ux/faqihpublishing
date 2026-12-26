@extends('layouts.app')
@section('title', 'Masuk Portal Penulis & Admin — Faqih Publishing')

@section('content')
<section class="max-w-md mx-auto px-4 py-16">
    <div class="bg-white rounded-3xl p-8 border border-ivory-200 shadow-lg">
        <div class="text-center mb-6">
            <img src="/logo.png" alt="Logo" class="h-14 mx-auto rounded-xl mb-3">
            <h1 class="font-display text-2xl font-bold text-navy-900">Portal Faqih Publishing</h1>
            <p class="text-xs text-slate-500 mt-1">Masuk sebagai Penulis (pilih/revisi cover & preview naskah) atau Admin Redaksi</p>
        </div>

        <form action="{{ route('login.post') }}" method="POST" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Email</label>
                <input type="email" name="email" value="{{ old('email') }}" required class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>
            <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Kata Sandi</label>
                <input type="password" name="password" required class="w-full px-4 py-3 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
            </div>
            <button type="submit" class="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm transition">
                Masuk Sekarang
            </button>
        </form>

        <div class="mt-6 pt-5 border-t border-ivory-200 text-xs text-slate-600 space-y-2">
            <p class="font-bold text-navy-900">Akun Demo Siap Uji Coba:</p>
            <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200">
                <p><strong>Admin Redaksi AI:</strong> <code>admin@faqihpublishing.com</code> / <code>admin123</code></p>
                <p class="mt-1"><strong>Penulis (Novel 3 Cover):</strong> <code>abdi@faqihpublishing.com</code> / <code>penulis123</code></p>
                <p class="mt-1"><strong>Penulis (Book Chapter):</strong> <code>noviyan@untidar.ac.id</code> / <code>penulis123</code></p>
            </div>
        </div>
    </div>
</section>
@endsection
