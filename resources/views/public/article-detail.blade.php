@extends('layouts.app')
@section('title', $article->title . ' — Faqih Publishing')
@section('meta_description', $article->excerpt ?: \Illuminate\Support\Str::limit(strip_tags((string) $article->content), 155))
@section('og_type', 'article')

@section('content')
<article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <a href="{{ route('articles') }}" class="text-sm font-semibold text-slate-500 hover:text-navy-900">← Kembali ke Artikel</a>
    <span class="block mt-6 text-xs font-bold uppercase text-gold-600">{{ $article->category }} • {{ $article->read_time }}</span>
    <h1 class="font-display text-3xl sm:text-4xl font-bold text-navy-900 mt-2">{{ $article->title }}</h1>
    <p class="text-xs text-slate-500 mt-2">Oleh {{ $article->author }} ({{ $article->author_role }})</p>
    <div class="mt-8 bg-white rounded-3xl p-8 border border-ivory-200 text-slate-700 leading-relaxed whitespace-pre-line text-base">
        {{ $article->content }}
    </div>
</article>
@endsection
