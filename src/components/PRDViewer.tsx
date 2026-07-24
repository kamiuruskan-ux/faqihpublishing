import React, { useState } from 'react';
import { PRD_DATA } from '../data/mockData';
import { 
  FileText, 
  Copy, 
  Check, 
  Download, 
  Database, 
  Code2, 
  Search, 
  Layers, 
  Users, 
  Target, 
  ShieldCheck, 
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export const PRDViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'summary' | 'personas' | 'functional' | 'database' | 'api' | 'seo' | 'roadmap'>('all');

  const handleCopyMarkdown = () => {
    const markdown = `# PRODUCT REQUIREMENT DOCUMENT (PRD)
## PENERBIT BUKU INDIE - FAQIH PUBLISHING

### 1. EXECUTIVE SUMMARY
${PRD_DATA.executiveSummary}

### 2. BUSINESS GOALS
${PRD_DATA.businessGoals.map(g => `- **${g.title}**: ${g.description} (KPI: ${g.kpi})`).join('\n')}

### 3. USER PERSONAS
${PRD_DATA.userPersonas.map(p => `#### ${p.name} (${p.role})\nGoals: ${p.goals.join(', ')}\nPain Points: ${p.painPoints.join(', ')}`).join('\n\n')}

### 4. DATABASE ERD SCHEMA
${PRD_DATA.databaseSchema.map(t => `#### Table: ${t.table}\n${t.description}\nColumns: ${t.columns.map(c => `${c.name} (${c.type})`).join(', ')}`).join('\n\n')}

### 5. API DESIGN SPECIFICATION
${PRD_DATA.apiDesign.map(a => `- **${a.method} ${a.endpoint}**: ${a.description}`).join('\n')}
    `;

    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Document Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 p-8 rounded-3xl border border-slate-800 shadow-2xl mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-14 w-auto bg-white/10 backdrop-blur p-2 rounded-2xl border border-sky-500/20 shadow-lg flex items-center justify-center shrink-0">
                <img 
                  src="/logo.png" 
                  alt="Faqih Publishing Logo" 
                  className="h-10 w-auto object-contain"
                  onError={(e) => {
                    if ((e.target as HTMLImageElement).src.includes("Logo Faqih")) return;
                    (e.target as HTMLImageElement).src = "/logo.png";
                  }}
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-sky-500 text-slate-950">
                    FORMAL PRD DOCUMENT
                  </span>
                  <span className="text-xs text-slate-400 font-mono">v1.0 (Final Architecture)</span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">
                  Product Requirement Document (PRD) Faqih Publishing
                </h1>
                <p className="text-xs text-slate-400">
                  Arsitektur Sistem Website Penerbit Buku Indie, Platform Lead Gen, Katalog, dan Publishing Management System (PMS).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleCopyMarkdown}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all flex items-center gap-2 shadow"
              >
                {copied ? <Check className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Tersalin!' : 'Salin PRD Markdown'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Quick Filters */}
        <div className="flex border-b border-slate-800 overflow-x-auto pb-4 mb-8 gap-2 text-xs font-semibold">
          {[
            { id: 'all', label: 'Seluruh Dokumen PRD' },
            { id: 'summary', label: 'Executive Summary & Goals' },
            { id: 'personas', label: 'User Personas' },
            { id: 'functional', label: 'Functional Specs' },
            { id: 'database', label: 'Database ERD Schema' },
            { id: 'api', label: 'API Architecture' },
            { id: 'seo', label: 'SEO & Meta Strategy' },
            { id: 'roadmap', label: 'Roadmap & MVP Scope' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setActiveTab(f.id as any)}
              className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                activeTab === f.id
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Document Content Sections */}
        <div className="space-y-12">
          
          {/* SECTION 1: EXECUTIVE SUMMARY */}
          {(activeTab === 'all' || activeTab === 'summary') && (
            <section className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-amber-400 flex items-center gap-2">
                <FileText className="w-6 h-6" /> 1. Executive Summary & Visi Produk
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {PRD_DATA.executiveSummary}
              </p>

              <div className="pt-4 space-y-3">
                <h3 className="font-serif text-lg font-bold text-white">Target Tujuan Bisnis Utama (Business Goals):</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PRD_DATA.businessGoals.map(goal => (
                    <div key={goal.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                      <span className="text-xs font-bold text-amber-400 block">{goal.title}</span>
                      <p className="text-xs text-slate-300 leading-relaxed">{goal.description}</p>
                      <span className="text-[11px] text-emerald-400 font-mono block pt-1">KPI: {goal.kpi}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 2: USER PERSONAS */}
          {(activeTab === 'all' || activeTab === 'personas') && (
            <section className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-amber-400 flex items-center gap-2">
                <Users className="w-6 h-6" /> 2. User Persona & Target Audiens
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {PRD_DATA.userPersonas.map((persona, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <div>
                      <h3 className="font-bold text-white text-base">{persona.name}</h3>
                      <p className="text-xs text-amber-400 font-medium">{persona.role}</p>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Goals:</span>
                      <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                        {persona.goals.map((g, i) => <li key={i}>{g}</li>)}
                      </ul>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Pain Points:</span>
                      <ul className="list-disc list-inside space-y-1 text-xs text-slate-400">
                        {persona.painPoints.map((p, i) => <li key={i}>{p}</li>)}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 3: FUNCTIONAL REQUIREMENTS */}
          {(activeTab === 'all' || activeTab === 'functional') && (
            <section className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-amber-400 flex items-center gap-2">
                <Layers className="w-6 h-6" /> 3. Functional & Non-Functional Requirements
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {PRD_DATA.functionalRequirements.map((mod, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <h3 className="font-bold text-amber-300 text-sm font-serif">{mod.module}</h3>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {mod.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 4: DATABASE ERD SCHEMA */}
          {(activeTab === 'all' || activeTab === 'database') && (
            <section className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-amber-400 flex items-center gap-2">
                <Database className="w-6 h-6" /> 4. Rancangan Struktur Database (ERD)
              </h2>

              <div className="space-y-6">
                {PRD_DATA.databaseSchema.map((tbl, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-amber-400">Tabel: {tbl.table}</span>
                      <span className="text-xs text-slate-400">{tbl.description}</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-mono">
                          <tr>
                            <th className="p-2">Kolom</th>
                            <th className="p-2">Tipe Data</th>
                            <th className="p-2">Key</th>
                            <th className="p-2">Keterangan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-mono">
                          {tbl.columns.map((col, i) => (
                            <tr key={i}>
                              <td className="p-2 font-bold text-white">{col.name}</td>
                              <td className="p-2 text-amber-300">{col.type}</td>
                              <td className="p-2 text-emerald-400 font-bold">{col.key || '-'}</td>
                              <td className="p-2 text-slate-400 font-sans">{col.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 5: API DESIGN SPECIFICATION */}
          {(activeTab === 'all' || activeTab === 'api') && (
            <section className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-amber-400 flex items-center gap-2">
                <Code2 className="w-6 h-6" /> 5. Rancangan API Endpoint
              </h2>

              <div className="space-y-4">
                {PRD_DATA.apiDesign.map((api, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
                        api.method === 'POST' ? 'bg-emerald-500 text-slate-950' : 'bg-sky-500 text-slate-950'
                      }`}>
                        {api.method}
                      </span>
                      <span className="font-mono text-sm font-bold text-white">{api.endpoint}</span>
                    </div>
                    <p className="text-xs text-slate-300">{api.description}</p>
                    {api.payload && (
                      <pre className="p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-[11px] overflow-x-auto">
                        {api.payload}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 6: SEO STRATEGY */}
          {(activeTab === 'all' || activeTab === 'seo') && (
            <section className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-amber-400 flex items-center gap-2">
                <Search className="w-6 h-6" /> 6. Strategi SEO & Metadata Architecture
              </h2>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                <h3 className="font-bold text-white">Struktur Clean URL:</h3>
                <ul className="list-disc list-inside space-y-1 font-mono text-slate-300">
                  {PRD_DATA.seoStrategy.urlStructure.map((u, i) => <li key={i}>{u}</li>)}
                </ul>

                <h3 className="font-bold text-white pt-2">Schema.org Structured Data yang Diterapkan:</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-300">
                  {PRD_DATA.seoStrategy.schemaOrgTypes.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </section>
          )}

          {/* SECTION 7: ROADMAP & MVP PRIORITIES */}
          {(activeTab === 'all' || activeTab === 'roadmap') && (
            <section className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-amber-400 flex items-center gap-2">
                <Target className="w-6 h-6" /> 7. Roadmap Pengembangan & Prioritas MVP
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {PRD_DATA.roadmapMVP.map((phase, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                        {phase.timeline}
                      </span>
                      <h3 className="font-bold text-white text-sm mt-2">{phase.phase}</h3>
                    </div>

                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {phase.scope.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>

      </div>
    </div>
  );
};
