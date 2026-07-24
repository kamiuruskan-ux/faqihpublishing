import os

with open('src/components/Hero.tsx', 'r') as f:
    content = f.read()

# Replace hardcoded Headline
old_headline = """<h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
              Wujudkan Impian Menerbitkan <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-sky-200 to-amber-400">Buku Ber-ISBN</span> Resmi
            </h1>"""

new_headline = """<h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
              {siteCMS?.heroHeadline || 'Wujudkan Impian Menerbitkan Buku Ber-ISBN Resmi'}
            </h1>"""

# Replace hardcoded Subheadline
old_subhead = """<p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
              Faqih Publishing membantu penulis, akademisi, dan praktisi merilis buku impian secara profesional. Dari editing EBI, desain cover elegan, layout indah, pengurusan ISBN Perpusnas, hingga cetak & distribusi marketplace.
            </p>"""

new_subhead = """<p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
              {siteCMS?.heroSubheadline || 'Faqih Publishing membantu penulis, akademisi, dan praktisi merilis buku impian secara profesional. Dari editing EBI, desain cover elegan, layout indah, pengurusan ISBN Perpusnas, hingga cetak & distribusi marketplace.'}
            </p>"""

content = content.replace(old_headline, new_headline)
content = content.replace(old_subhead, new_subhead)

# Replace tagline
old_tagline = """<div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Penerbit Buku Indie & Self Publishing Terpercaya</span>
              </div>"""

new_tagline = """<div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{siteCMS?.tagline || 'Penerbit Buku Indie & Self Publishing Terpercaya'}</span>
              </div>"""

content = content.replace(old_tagline, new_tagline)

with open('src/components/Hero.tsx', 'w') as f:
    f.write(content)
