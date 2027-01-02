<!DOCTYPE html>
<html lang="id" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    @php
        $metaTitle = trim($__env->yieldContent('title')) ?: (($cms['brandName'] ?? 'Faqih Publishing') . ' — Penerbit Buku Ber-ISBN Resmi');
        $metaDesc = trim($__env->yieldContent('meta_description')) ?: ($cms['tagline'] ?? 'Penerbit buku indie & mitra self-publishing profesional ber-ISBN resmi Perpustakaan Nasional RI.');
        $ogImage = trim($__env->yieldContent('og_image')) ?: url('/logo.png');
        $ogType = trim($__env->yieldContent('og_type')) ?: 'website';
    @endphp
    <title>{{ $metaTitle }}</title>
    <meta name="description" content="{{ \Illuminate\Support\Str::limit(strip_tags($metaDesc), 160) }}">
    <link rel="canonical" href="{{ url()->current() }}">
    <meta property="og:site_name" content="{{ $cms['brandName'] ?? 'Faqih Publishing' }}">
    <meta property="og:type" content="{{ $ogType }}">
    <meta property="og:title" content="{{ $metaTitle }}">
    <meta property="og:description" content="{{ \Illuminate\Support\Str::limit(strip_tags($metaDesc), 200) }}">
    <meta property="og:image" content="{{ $ogImage }}">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $metaTitle }}">
    <meta name="twitter:description" content="{{ \Illuminate\Support\Str::limit(strip_tags($metaDesc), 200) }}">
    <meta name="twitter:image" content="{{ $ogImage }}">
    <link rel="icon" type="image/png" href="/logo.png">
    @if(file_exists(public_path('build/manifest.json')) && !app()->runningUnitTests())
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @else
        <script src="https://cdn.tailwindcss.com"></script>
        <script>
            tailwind.config = {
                theme: {
                    extend: {
                        fontFamily: {
                            serif: ['"Playfair Display"', 'Georgia', 'serif'],
                            sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
                        },
                        colors: {
                            navy: { 950: '#091224', 900: '#0F1C36', 800: '#192C52', 700: '#243E73' },
                            gold: { 400: '#DFB662', 500: '#C99A45', 600: '#A97D2E' },
                            ivory: { 50: '#FDFBF7', 100: '#F7F3EA', 200: '#ECE4D3' },
                            faqih: { 400: '#67CBEB', 500: '#3EB8E0', 600: '#2198C1', 700: '#177597' }
                        }
                    }
                }
            }
        </script>
    @endif
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #FDFBF7; color: #0F1C36; }
        .font-display { font-family: 'Playfair Display', Georgia, serif; }
        [x-cloak] { display: none !important; }

        /* Efek Scroll Progress Gold Hairline */
        #scroll-progress {
            position: fixed; top: 0; left: 0; height: 2.5px; width: 0%; z-index: 60;
            background: linear-gradient(90deg, #C99A45, #DFB662, #3EB8E0);
            transition: width 80ms linear;
            pointer-events: none;
        }

        /* Header Elevation saat Scroll */
        header.site-header { transition: box-shadow 300ms ease, background-color 300ms ease; }
        header.site-header.is-scrolled { box-shadow: 0 10px 30px -12px rgba(9, 18, 36, 0.12); background-color: rgba(255, 255, 255, 0.97); }

        /* Scroll Reveal Elegan */
        .reveal-up {
            opacity: 0;
            transform: translateY(26px);
            transition: opacity 720ms cubic-bezier(0.16, 1, 0.3, 1), transform 720ms cubic-bezier(0.16, 1, 0.3, 1);
            will-change: opacity, transform;
        }
        .reveal-up.is-visible { opacity: 1; transform: translateY(0); }
        .reveal-delay-1 { transition-delay: 80ms; }
        .reveal-delay-2 { transition-delay: 160ms; }
        .reveal-delay-3 { transition-delay: 240ms; }
        .reveal-delay-4 { transition-delay: 320ms; }

        /* Transisi Pindah Tab Halus (tanpa transform agar position:fixed modal tidak terpotong!) */
        @keyframes tabPanelEnter {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .tab-enter { animation: tabPanelEnter 260ms ease-out forwards; }

        /* Transisi Popup Modal Elegan */
        @keyframes modalReveal {
            from { opacity: 0; transform: translateY(14px) scale(0.97); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .modal-reveal { animation: modalReveal 280ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        /* Luxury Card Hover Micro-Interaction */
        .luxury-card {
            transition: transform 360ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 360ms cubic-bezier(0.16, 1, 0.3, 1), border-color 300ms ease;
        }
        .luxury-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 40px -18px rgba(15, 28, 54, 0.14);
            border-color: rgba(201, 154, 69, 0.45);
        }

        /* Hero Showcase Slide Transition */
        .hero-slide-enter {
            animation: heroBookSwap 580ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes heroBookSwap {
            from { opacity: 0; transform: translateX(18px) scale(0.97); }
            to { opacity: 1; transform: translateX(0) scale(1); }
        }

        /* Ambient Gold Glow di Hero */
        @keyframes slowFloat {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-8px); }
        }
        .float-ambient { animation: slowFloat 6s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
            .reveal-up { opacity: 1 !important; transform: none !important; transition: none !important; }
            .tab-enter, .modal-reveal, .hero-slide-enter, .float-ambient { animation: none !important; }
        }
    </style>
</head>
<body class="min-h-screen flex flex-col antialiased selection:bg-gold-500 selection:text-white">
    <div id="scroll-progress" class="print:hidden"></div>
    @php
        $navItems = $cms['navMenuItems'] ?? [
            ['id' => 'home', 'label' => 'Beranda', 'route' => 'home', 'enabled' => true],
            ['id' => 'catalog', 'label' => 'Katalog Buku', 'route' => 'catalog', 'enabled' => true],
            ['id' => 'packages', 'label' => 'Paket & Tarif', 'route' => 'packages', 'enabled' => true],
            ['id' => 'articles', 'label' => 'Artikel & Edukasi', 'route' => 'articles', 'enabled' => true],
            ['id' => 'about', 'label' => 'Tentang Kami', 'route' => 'about', 'enabled' => true],
        ];
    @endphp
    <header id="site-header" class="site-header sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-ivory-200/80 shadow-xs" x-data="{ open: false }">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-20 gap-4">
                <a href="{{ route('home') }}" class="flex items-center gap-3 group shrink-0">
                    <img src="/logo.png" alt="{{ $cms['brandName'] ?? 'Faqih Publishing' }}" class="h-11 w-auto rounded-lg shadow-xs group-hover:scale-105 transition">
                    <div>
                        <span class="font-display text-xl font-bold text-navy-900 tracking-tight block leading-none">{{ $cms['brandName'] ?? 'Faqih Publishing' }}</span>
                        <span class="text-[11px] font-semibold tracking-wider text-faqih-600">{{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}</span>
                    </div>
                </a>

                <nav class="hidden lg:flex items-center gap-6 text-sm font-semibold text-navy-800">
                    @foreach($navItems as $item)
                        @if(!empty($item['enabled']) && \Illuminate\Support\Facades\Route::has($item['route'] ?? ''))
                            <a href="{{ route($item['route']) }}" class="hover:text-gold-600 transition {{ request()->routeIs($item['route'] . '*') ? 'text-gold-600 font-bold' : '' }}">
                                {{ $item['label'] }}
                            </a>
                        @endif
                    @endforeach
                </nav>

                <div class="hidden md:flex items-center gap-2.5 shrink-0">
                    @auth
                        @if(auth()->user()->isSuperAdmin())
                            <a href="{{ route('admin.dashboard') }}" class="px-4 py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold shadow-xs transition">🛡️ Super Admin CMS</a>
                        @elseif(auth()->user()->isAdmin())
                            <a href="{{ route('admin.dashboard') }}" class="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition">Panel Redaksi</a>
                        @else
                            <a href="{{ route('portal.index') }}" class="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition">Portal Penulis</a>
                        @endif
                        <form action="{{ route('logout') }}" method="POST">
                            @csrf
                            <button class="px-3 py-2 rounded-xl border border-ivory-200 text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">Keluar</button>
                        </form>
                    @else
                        <a href="{{ route('login') }}" class="px-4 py-2 rounded-xl border border-navy-900/15 text-xs font-bold text-navy-900 hover:bg-ivory-100 transition">Masuk Portal</a>
                    @endauth
                    <a href="{{ route('kirim-naskah') }}" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold shadow-sm transition">
                        Kirim Naskah
                    </a>
                </div>

                <button @click="open = !open" class="md:hidden p-2 rounded-lg text-navy-900 hover:bg-ivory-100">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
                </button>
            </div>
        </div>
        <div x-show="open" x-cloak class="md:hidden border-t border-ivory-200 bg-white px-4 py-4 space-y-2 text-sm font-semibold">
            @foreach($navItems as $item)
                @if(!empty($item['enabled']) && \Illuminate\Support\Facades\Route::has($item['route'] ?? ''))
                    <a href="{{ route($item['route']) }}" class="block py-2">{{ $item['label'] }}</a>
                @endif
            @endforeach
            <a href="{{ route('kirim-naskah') }}" class="block py-2 text-gold-600">Kirim Naskah</a>
            @auth
                <a href="{{ auth()->user()->isAdmin() ? route('admin.dashboard') : route('portal.index') }}" class="block py-2 text-navy-900">{{ auth()->user()->roleLabel() }}</a>
            @else
                <a href="{{ route('login') }}" class="block py-2 text-navy-900">Masuk Portal</a>
            @endauth
        </div>
    </header>

    @if(session('success'))
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 w-full">
            <div class="rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-5 py-4 text-sm font-medium whitespace-pre-line shadow-xs">
                {{ session('success') }}
            </div>
        </div>
    @endif
    @if(session('error'))
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 w-full">
            <div class="rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 px-5 py-4 text-sm font-medium whitespace-pre-line shadow-xs">
                {{ session('error') }}
            </div>
        </div>
    @endif
    @if($errors->any())
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 w-full">
            <div class="rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 px-5 py-4 text-sm">
                <ul class="list-disc pl-5 space-y-1">
                    @foreach($errors->all() as $err)
                        <li>{{ $err }}</li>
                    @endforeach
                </ul>
            </div>
        </div>
    @endif

    <main class="flex-1">
        @yield('content')
    </main>

    <footer class="bg-navy-950 text-slate-300 mt-20 border-t border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
            <div class="md:col-span-2">
                <div class="flex items-center gap-3 mb-4">
                    <img src="/logo.png" alt="Logo" class="h-11 rounded-lg bg-white p-1">
                    <div>
                        <p class="font-display text-xl font-bold text-white">{{ $cms['companyLegalName'] ?? config('faqih.company_name') }}</p>
                        <p class="text-xs text-faqih-400 font-semibold">{{ $cms['tagline'] ?? config('faqih.tagline') }}</p>
                    </div>
                </div>
                <p class="text-sm text-slate-400 leading-relaxed max-w-lg">
                    {{ $cms['footerDescription'] ?? 'Penerbit buku indie & mitra self-publishing profesional terpercaya di Indonesia.' }}
                </p>
            </div>
            <div>
                <h4 class="text-white font-bold text-sm uppercase tracking-wider mb-4">Navigasi</h4>
                <ul class="space-y-2.5 text-sm">
                    <li><a href="{{ route('catalog') }}" class="hover:text-gold-400 transition">Katalog Buku</a></li>
                    <li><a href="{{ route('packages') }}" class="hover:text-gold-400 transition">Paket Penerbitan</a></li>
                    <li><a href="{{ route('about') }}" class="hover:text-gold-400 transition">Tentang Kami</a></li>
                    <li><a href="{{ route('kirim-naskah') }}" class="hover:text-gold-400 transition">Kirim Naskah Online</a></li>
                    <li><a href="{{ route('login') }}" class="hover:text-gold-400 transition">Portal Penulis & Redaksi</a></li>
                </ul>
            </div>
            <div>
                <h4 class="text-white font-bold text-sm uppercase tracking-wider mb-4">Redaksi & Kontak</h4>
                <ul class="space-y-2 text-sm text-slate-400">
                    <li>{{ $cms['address'] ?? config('faqih.address') }}</li>
                    <li>WA Redaksi: <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}" class="text-gold-400 hover:underline">{{ $cms['phone'] ?? config('faqih.phone_display') }}</a></li>
                    <li>Email: {{ $cms['email'] ?? config('faqih.email') }}</li>
                    <li>Instagram: {{ config('faqih.instagram') }}</li>
                </ul>
            </div>
        </div>
        <div class="border-t border-white/10 py-5 text-center text-xs text-slate-500">
            {{ $cms['footerCopyright'] ?? ('© ' . date('Y') . ' ' . config('faqih.company_name') . '. Seluruh Hak Cipta Dilindungi Undang-Undang.') }}
        </div>
    </footer>

    <script>
        document.addEventListener('DOMContentLoaded', () => {
            // 1. Scroll Progress Bar & Sticky Header Elevation
            const bar = document.getElementById('scroll-progress');
            const header = document.getElementById('site-header');
            const onScroll = () => {
                const top = window.scrollY || document.documentElement.scrollTop;
                const docH = document.documentElement.scrollHeight - window.innerHeight;
                if (bar && docH > 0) bar.style.width = Math.min(100, (top / docH) * 100) + '%';
                if (header) header.classList.toggle('is-scrolled', top > 16);
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();

            // 2. IntersectionObserver Scroll Reveal Elegan
            const reveals = document.querySelectorAll('.reveal-up');
            if ('IntersectionObserver' in window && reveals.length) {
                const io = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            io.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
                reveals.forEach(el => io.observe(el));
            } else {
                reveals.forEach(el => el.classList.add('is-visible'));
            }
            // 3. Teleport semua Popup Modal ke document.body agar selalu 100% center & full-viewport (tidak pernah terpotong container!)
            document.querySelectorAll('[id^="modal-"]').forEach(modal => {
                if (modal.parentElement !== document.body) {
                    document.body.appendChild(modal);
                }
            });
        });
    </script>
</body>
</html>
