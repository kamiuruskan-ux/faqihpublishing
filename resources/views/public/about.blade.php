@extends('layouts.app')
@section('title', 'Tentang Kami — ' . ($cms['brandName'] ?? 'Faqih Publishing'))

@section('content')
<section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
    <div class="bg-navy-900 text-white rounded-3xl p-10 sm:p-14 shadow-xl">
        <span class="px-3.5 py-1 rounded-full bg-gold-500/20 text-gold-400 text-xs font-bold uppercase tracking-widest">Profil Perusahaan</span>
        <h1 class="font-display text-4xl sm:text-5xl font-bold mt-4">{{ $cms['aboutTitle'] ?? 'Tentang CV. Faqih Karya Publishing' }}</h1>
        <p class="text-slate-300 text-base leading-relaxed max-w-3xl mt-4">
            {{ $cms['aboutDescription'] ?? 'Kami adalah rumah penerbitan buku independen dan akademik yang berdedikasi membantu penulis melahirkan karya bermutu ber-ISBN resmi.' }}
        </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="bg-white rounded-3xl p-8 border border-ivory-200 shadow-xs space-y-3">
            <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Visi & Komitmen</span>
            <h2 class="font-display text-2xl font-bold text-navy-900">{{ $cms['aboutVisionTitle'] ?? 'Visi Penerbitan' }}</h2>
            <p class="text-sm text-slate-600 leading-relaxed">{{ $cms['aboutVisionDesc'] ?? '' }}</p>
        </div>

        <div class="bg-white rounded-3xl p-8 border border-ivory-200 shadow-xs space-y-3">
            <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Legalitas Resmi</span>
            <h2 class="font-display text-2xl font-bold text-navy-900">{{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}</h2>
            <ul class="text-sm text-slate-600 space-y-2">
                <li>✓ <strong>{{ $cms['aboutLegalIsbnId'] ?? 'Anggota Resmi Layanan ISBN Perpusnas RI' }}</strong></li>
                <li>✓ <strong>{{ $cms['aboutLegalNib'] ?? 'Badan Usaha Resmi Terdaftar Kemenkumham' }}</strong></li>
                <li>✓ Kantor Redaksi: {{ $cms['address'] ?? '' }}</li>
                <li>✓ Kontak Resmi: {{ $cms['phone'] ?? '' }} • {{ $cms['email'] ?? '' }}</li>
            </ul>
        </div>
    </div>
</section>
@endsection
