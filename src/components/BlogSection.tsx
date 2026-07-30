import React, { useState } from 'react';
import { Article, ViewMode } from '../types';
import { INITIAL_ARTICLES } from '../data/mockData';
import { Search, Calendar, Clock, User, ArrowLeft, ArrowRight, Tag, FileText } from 'lucide-react';

interface BlogSectionProps {
  onNavigate: (view: ViewMode) => void;
  articles?: Article[];
}

export const BlogSection: React.FC<BlogSectionProps> = ({ onNavigate, articles }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const articleList = articles && articles.length > 0 ? articles : INITIAL_ARTICLES;

  const categories = ['Semua', 'Menulis', 'Penerbitan', 'ISBN', 'Self Publishing', 'Tips Penulis', 'Marketing Buku'];

  const filteredArticles = articleList.filter(art => {
    if (selectedCategory === 'Semua') return true;
    return art.category === selectedCategory;
  });

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Article Reader View */}
        {selectedArticle ? (
          <div className="max-w-4xl mx-auto space-y-8">
            <button
              onClick={() => setSelectedArticle(null)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Artikel
            </button>

            <div className="space-y-4">
              <span className="text-xs font-bold px-3 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                {selectedArticle.category}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
                {selectedArticle.title}
              </h1>

              <div className="flex items-center gap-6 text-xs text-slate-400 pb-4 border-b border-slate-800">
                <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-amber-400" /> {selectedArticle.author} ({selectedArticle.authorRole})</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {selectedArticle.date}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {selectedArticle.readTime}</span>
              </div>
            </div>

            <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-800">
              <img src={selectedArticle.coverImage} alt={selectedArticle.title} className="w-full h-full object-cover" />
            </div>

            <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4 whitespace-pre-line">
              {selectedArticle.content}
            </div>

            <div className="pt-6 border-t border-slate-800 flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-400" />
              <div className="flex flex-wrap gap-2 text-xs">
                {selectedArticle.tags.map((t, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400">
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Main Blog List View */
          <div className="space-y-10">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-400 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20">
                Faqih Journal
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
                Artikel, Panduan ISBN & Tips Menulis Buku
              </h1>
              <p className="text-slate-400 text-sm">
                Temukan referensi komprehensif mengenai teknik penulisan novel, regulasi ISBN Perpusnas terbaru, serta strategi pemasaran buku.
              </p>
            </div>

            {/* Category Pills */}
            <div className="flex items-center justify-center flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Article Cards Grid */}
            {filteredArticles.length === 0 ? (
              <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
                <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                <h3 className="font-serif text-base font-bold text-white">Belum Ada Artikel Published</h3>
                <p className="text-slate-400 text-xs max-w-sm mx-auto">
                  Belum ada artikel atau jurnal yang diterbitkan. Anda dapat menambahkan artikel publikasi baru melalui Panel CMS Admin.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {filteredArticles.map(art => (
                  <div
                    key={art.id}
                    onClick={() => setSelectedArticle(art)}
                    className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-amber-500/40 cursor-pointer transition-all hover:shadow-xl group flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden bg-slate-950">
                        <img src={art.coverImage} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>

                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span className="font-bold text-amber-400">{art.category}</span>
                          <span>{art.readTime}</span>
                        </div>

                        <h3 className="font-serif text-lg font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-2">
                          {art.title}
                        </h3>

                        <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                          {art.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="p-6 pt-0 border-t border-slate-800/60 mt-2 flex items-center justify-between text-xs text-slate-400">
                      <span>{art.date}</span>
                      <span className="font-semibold text-amber-400 group-hover:underline flex items-center gap-1">
                        Baca Artikel <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
