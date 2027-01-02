@extends('layouts.app')
@section('title', 'Artikel & Edukasi ISBN — Faqih Publishing')

@section('content')
<section class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <h1 class="font-display text-4xl font-bold text-navy-900 mb-8">Artikel & Edukasi Penerbitan</h1>
    <div class="space-y-6">
        @foreach($articles as $art)
            <a href="{{ route('article.detail', $art->slug) }}" class="block bg-white rounded-3xl p-7 border border-ivory-200 hover:shadow-lg transition">
                <span class="text-xs font-bold uppercase text-gold-600">{{ $art->category }} • {{ $art->read_time }}</span>
                <h2 class="font-display text-2xl font-bold text-navy-900 mt-1">{{ $art->title }}</h2>
                <p class="text-sm text-slate-600 mt-2">{{ $art->excerpt }}</p>
            </a>
        @endforeach
    </div>
    @if($articles->hasPages())
        <div class="mt-10">
            {{ $articles->links() }}
        </div>
    @endif
</section>
@endsection
