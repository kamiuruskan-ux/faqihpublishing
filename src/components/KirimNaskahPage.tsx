import { notify } from '../lib/notify';
import { uploadToStorage, uploadFileWithRetention } from '../lib/storageService';
import { downloadSuratKeaslianDoc } from '../lib/documentGenerator';
import React, { useState, useEffect } from 'react';
import { ViewMode, SiteCMSConfig, UserSession, BookProject, PublishingPackage, CoAuthor } from '../types';
import { INITIAL_PACKAGES } from '../data/mockData';
import { 
  Send, 
  Sparkles, 
  FileText, 
  User, 
  Package, 
  CheckCircle2, 
  Upload, 
  BrainCircuit, 
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Award,
  Lock,
  Download,
  Key,
  Users,
  Plus,
  Trash2
} from 'lucide-react';

interface KirimNaskahPageProps {
  onNavigate: (view: ViewMode) => void;
  onProjectCreated?: (newProject: any) => void;
  siteCMS?: SiteCMSConfig;
  userSession?: UserSession;
  projects?: BookProject[];
  packages?: PublishingPackage[];
  initialPackage?: string;
}

export const KirimNaskahPage: React.FC<KirimNaskahPageProps> = ({
  onNavigate,
  onProjectCreated,
  siteCMS,
  userSession,
  projects = [],
  packages = [],
  initialPackage
}) => {
  const availablePackages = packages && packages.length > 0 ? packages : INITIAL_PACKAGES;

  const [step, setStep] = useState<number>(1);

  // Form state
  const [authorName, setAuthorName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [authorPassword, setAuthorPassword] = useState('');

  // Multiple authors state
  const [authorType, setAuthorType] = useState<'single' | 'multiple'>('single');
  const [authorAffiliation, setAuthorAffiliation] = useState('');
  const [coAuthors, setCoAuthors] = useState<CoAuthor[]>([]);

  const handleAddCoAuthor = () => {
    setCoAuthors(prev => [
      ...prev,
      {
        name: '',
        role: `Penulis ${prev.length + 2}`,
        affiliation: '',
        email: '',
        phone: ''
      }
    ]);
  };

  const handleRemoveCoAuthor = (index: number) => {
    setCoAuthors(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateCoAuthor = (index: number, field: keyof CoAuthor, value: string) => {
    setCoAuthors(prev => prev.map((item, idx) => idx === index ? { ...item, [field]: value } : item));
  };

  // Preview formatted author name
  const validCoAuthors = coAuthors.filter(c => c.name && c.name.trim() !== '');
  const allAuthorNames = authorType === 'multiple' && validCoAuthors.length > 0
    ? [authorName.trim(), ...validCoAuthors.map(c => c.name.trim())].filter(Boolean)
    : [authorName.trim()].filter(Boolean);

  const formattedAuthorsDisplay = allAuthorNames.length > 2
    ? `${allAuthorNames.slice(0, -1).join(', ')} & ${allAuthorNames[allAuthorNames.length - 1]}`
    : allAuthorNames.join(' & ');

  // Prefill when logged in as author
  React.useEffect(() => {
    if (userSession && userSession.role === 'author') {
      if (userSession.email && !email) setEmail(userSession.email);
      if (userSession.authorName && !authorName) setAuthorName(userSession.authorName);

      const existing = projects.find(p => p.authorEmail.toLowerCase() === userSession.email?.toLowerCase());
      if (existing) {
        if (existing.authorPhone && !phone) setPhone(existing.authorPhone);
        if (existing.authorPassword && !authorPassword) setAuthorPassword(existing.authorPassword);
      }
    }
  }, [userSession, projects]);

  const existingAuthorProjects = projects.filter(
    p => email.trim() && p.authorEmail.toLowerCase() === email.trim().toLowerCase()
  );

  const [bookTitle, setBookTitle] = useState('');
  const [genre, setGenre] = useState('Pengembangan Diri');
  const [pageCount, setPageCount] = useState<number>(180);
  const [synopsis, setSynopsis] = useState('');

  const [selectedPackage, setSelectedPackage] = useState<string>(() => {
    if (initialPackage && availablePackages.some(p => p.name === initialPackage)) {
      return initialPackage;
    }
    return availablePackages[0]?.name || 'Paket Reguler';
  });

  useEffect(() => {
    if (initialPackage && availablePackages.some(p => p.name === initialPackage)) {
      setSelectedPackage(initialPackage);
      return;
    }
    if (availablePackages.length > 0 && !availablePackages.some(p => p.name === selectedPackage)) {
      setSelectedPackage(availablePackages[0].name);
    }
  }, [availablePackages, initialPackage]);

  const [publishingType, setPublishingType] = useState<string>('ISBN_QRCBN');
  const [fileName, setFileName] = useState('');
  const [uploadedManuscriptUrl, setUploadedManuscriptUrl] = useState('');
  const [suratKeaslianMode, setSuratKeaslianMode] = useState<'link' | 'file'>('link');
  const [suratKeaslianLink, setSuratKeaslianLink] = useState('');
  const [suratKeaslianFileName, setSuratKeaslianFileName] = useState('');
  const [suratKeaslianUploadedAt, setSuratKeaslianUploadedAt] = useState('');
  const [suratKeaslianExpiresAt, setSuratKeaslianExpiresAt] = useState('');
  const [isUploadingSurat, setIsUploadingSurat] = useState(false);

  // AI Analysis state
  const [analyzingAI, setAnalyzingAI] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);

  // Success tracking state
  const [generatedProjectNo, setGeneratedProjectNo] = useState('');

  // Template URLs fallback
  const statementUrl = siteCMS?.templateStatementUrl || 'https://docs.google.com/document/d/1Template_Surat_Pernyataan_Keaslian_Karya_CV_Faqih/edit?usp=sharing';
  const manuscriptUrl = siteCMS?.templateManuscriptUrl || 'https://docs.google.com/document/d/1Template_Naskah_Buku_CV_Faqih_Publishing/edit?usp=sharing';

  // Run AI Analysis
  const handleRunAIAnalysis = async () => {
    if (!synopsis) return;
    setAnalyzingAI(true);
    try {
      const res = await fetch('/api/analyze-manuscript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bookTitle,
          synopsis: synopsis,
          genre: genre,
          pageCount: Number(pageCount)
        })
      });
      const data = await res.json();
      if (data.analysis) {
        setAiAnalysisResult(data.analysis);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingAI(false);
    }
  };

  const handleSubmitManuscript = (e: React.FormEvent) => {
    e.preventDefault();
    const currentYear = new Date().getFullYear();
    const uniqueSuffix = `${Date.now().toString().slice(-3)}${Math.floor(10 + Math.random() * 90)}`;
    const projNo = `AKS-${currentYear}-${uniqueSuffix}`;
    setGeneratedProjectNo(projNo);

    const chosenPkgObj = availablePackages.find(p => p.name === selectedPackage);
    const targetCopies = chosenPkgObj ? chosenPkgObj.includedCopies : 15;
    const packageFee = chosenPkgObj ? chosenPkgObj.price : 0;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const finalAuthorName = formattedAuthorsDisplay || authorName || 'Penulis Baru';

    const newProject = {
      id: `prj-${Date.now()}`,
      projectNumber: projNo,
      title: bookTitle || 'Naskah Tanpa Judul',
      genre,
      authorName: finalAuthorName,
      primaryAuthorName: authorName.trim(),
      authorType,
      coAuthors: validCoAuthors,
      authorEmail: email,
      authorPhone: phone,
      authorPassword: authorPassword || '123456',
      status: 'Menunggu Editing',
      selectedPackage,
      publishingFeeAmount: packageFee,
      publishingFeeStatus: 'PendingPayment' as const,
      publishingType: publishingType || 'ISBN_QRCBN',
      estimatedPageCount: Number(pageCount),
      targetCopies,
      progressPercent: 15,
      manuscriptFileUrl: uploadedManuscriptUrl || undefined,
      statementFileUrl: suratKeaslianLink || undefined,
      statementFileName: suratKeaslianFileName || undefined,
      statementUploadedAt: suratKeaslianUploadedAt || (suratKeaslianLink ? new Date().toISOString() : undefined),
      statementExpiresAt: suratKeaslianExpiresAt || (suratKeaslianLink ? new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() : undefined),
      coverApprovalStatus: 'Pending' as const,
      layoutApprovalStatus: 'Pending' as const,
      startDate: new Date().toISOString().split('T')[0],
      updatedAt: nowStr,
      estimatedCompletionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: `Naskah baru dikirim via web.${suratKeaslianLink ? ` Surat Statement Keaslian: ${suratKeaslianLink}` : ''}`,
      statusHistory: [
        {
          id: `hist-${Date.now()}`,
          status: 'Menunggu Editing' as const,
          timestamp: nowStr,
          updatedBy: 'Sistem Redaksi',
          note: 'Naskah berhasil masuk ke sistem redaksi & pendaftaran antrean terbit.'
        }
      ]
    };

    if (onProjectCreated) {
      onProjectCreated(newProject);
    }

    setStep(4); // Success step
  };

  return (
    <div className="py-12 bg-slate-950 text-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-3 mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            Form Penerbitan Resmi
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Formulir Pengiriman Naskah Buku
          </h1>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Kirimkan draf naskah Anda untuk mendapatkan analisis kelayakan terbit gratis dan penawaran paket terbit ber-ISBN dari CV Faqih Karya Publishing.
          </p>
        </div>

        {/* Download Templates Banner */}
        <div className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
              <Download className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Template Dokumen Resmi Penulis</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">Siap Unduh</span>
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Unduh format baku Naskah Buku & Surat Keaslian Karya yang disiapkan oleh Tim Redaksi CV Faqih Karya Publishing.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
            <a
              href={manuscriptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-none px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Template Naskah Buku</span>
            </a>
            <a
              href={statementUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-none px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Template Surat Keaslian</span>
            </a>
          </div>
        </div>

        {/* Wizard Progress Stepper */}
        {step < 4 && (
          <div className="flex items-center justify-between mb-10 border-b border-slate-800 pb-6 text-xs font-semibold">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-amber-400' : 'text-slate-600'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800'}`}>1</div>
              <span>Data Penulis</span>
            </div>
            <div className="h-0.5 w-8 bg-slate-800" />
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-amber-400' : 'text-slate-600'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800'}`}>2</div>
              <span>Detail Naskah & AI Analysis</span>
            </div>
            <div className="h-0.5 w-8 bg-slate-800" />
            <div className={`flex items-center gap-2 ${step >= 3 ? 'text-amber-400' : 'text-slate-600'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800'}`}>3</div>
              <span>Pilih Paket & Upload</span>
            </div>
          </div>
        )}

        {/* Card Container */}
        <div className="bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-2xl">
          
          {/* STEP 1: Author Info */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-amber-400" />
                  <span>Langkah 1: Identitas Penulis</span>
                </h3>

                {userSession?.role === 'author' && (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 self-start">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Sesi Login Penulis Aktif
                  </span>
                )}
              </div>

              {existingAuthorProjects.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-amber-400" />
                      Akun Penulis Terdeteksi: {existingAuthorProjects[0].authorName}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30">
                      {existingAuthorProjects.length} Naskah Terdaftar
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Email <strong className="text-amber-300">{email}</strong> telah memiliki {existingAuthorProjects.length} naskah terdaftar ({existingAuthorProjects.map(p => `"${p.title}"`).join(', ')}).
                    Naskah baru ini akan otomatis ditambahkan ke akun Anda <strong>tanpa menghapus data naskah terdahulu</strong>.
                  </p>
                </div>
              )}

              {/* Mode Kepenulisan: Tunggal vs Lebih dari 1 */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-400" />
                    <span>Jumlah / Kategori Penulis Naskah:</span>
                  </label>
                  <span className="text-[10px] text-amber-400 font-mono">
                    {authorType === 'single' ? 'Penulis Tunggal (1 Orang)' : `Kolaborasi (${validCoAuthors.length + 1} Penulis)`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAuthorType('single')}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                      authorType === 'single'
                        ? 'bg-amber-500/15 border-amber-500 text-white font-bold ring-1 ring-amber-500/30'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${authorType === 'single' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">Penulis Tunggal (Individu)</p>
                      <p className="text-[10px] opacity-75">Karya ditulis oleh 1 orang penulis mandiri</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthorType('multiple');
                      if (coAuthors.length === 0) {
                        handleAddCoAuthor();
                      }
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                      authorType === 'multiple'
                        ? 'bg-amber-500/15 border-amber-500 text-white font-bold ring-1 ring-amber-500/30'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${authorType === 'multiple' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">Lebih dari 1 Penulis (Kolaborasi / Tim)</p>
                      <p className="text-[10px] opacity-75">Buku bersama, dosen & mahasiswa, antologi, bunga rampai</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Input Penulis Utama */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className={authorType === 'multiple' ? 'sm:col-span-1' : 'sm:col-span-2'}>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    {authorType === 'multiple' ? 'Nama Penulis Utama (Ketua / Koordinator Naskah) *' : 'Nama Lengkap / Nama Pena Penulis *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={authorType === 'multiple' ? "Contoh: Dr. Budi Santoso, M.Pd. (Penulis 1)" : "Contoh: Aradhana Putra, M.Psi."}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                  {authorType === 'multiple' && (
                    <p className="text-[10px] text-slate-400 mt-1">
                      Penulis Utama akan menjadi penanggung jawab naskah, menerima info redaksi, dan akun login portal.
                    </p>
                  )}
                </div>

                {authorType === 'multiple' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">
                      Afiliasi / Instansi Penulis Utama (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Universitas Gadjah Mada / Guru SMA 1"
                      value={authorAffiliation}
                      onChange={(e) => setAuthorAffiliation(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                )}

                {/* Co-Authors Dynamic Section */}
                {authorType === 'multiple' && (
                  <div className="sm:col-span-2 space-y-4 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                          <Users className="w-4 h-4" /> Daftar Penulis Tambahan / Co-Authors
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Masukkan seluruh penulis kedua, ketiga, atau kontributor yang namanya akan dicantumkan di buku & sertifikat.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddCoAuthor}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Tambah Penulis ({coAuthors.length + 2})</span>
                      </button>
                    </div>

                    {coAuthors.length === 0 ? (
                      <div className="p-4 rounded-xl border border-dashed border-slate-800 text-center space-y-2">
                        <p className="text-xs text-slate-400">Belum ada penulis tambahan yang ditambahkan.</p>
                        <button
                          type="button"
                          onClick={handleAddCoAuthor}
                          className="text-xs font-bold text-amber-400 hover:underline inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Klik di sini untuk menambah Penulis 2 (Co-Author)
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {coAuthors.map((ca, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 space-y-3 relative transition-all"
                          >
                            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                              <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                                <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px] font-mono font-bold">
                                  {idx + 2}
                                </span>
                                <span>Penulis Tambahan #{idx + 2}</span>
                              </span>

                              <button
                                type="button"
                                onClick={() => handleRemoveCoAuthor(idx)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                title="Hapus Penulis Ini"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                              <div className="sm:col-span-5">
                                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                                  Nama Lengkap & Gelar *
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Contoh: Siti Aminah, S.Si., M.Sc."
                                  value={ca.name}
                                  onChange={(e) => handleUpdateCoAuthor(idx, 'name', e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                />
                              </div>

                              <div className="sm:col-span-3">
                                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                                  Peran / Kategori
                                </label>
                                <select
                                  value={ca.role || `Penulis ${idx + 2}`}
                                  onChange={(e) => handleUpdateCoAuthor(idx, 'role', e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                >
                                  <option value={`Penulis ${idx + 2}`}>Penulis {idx + 2}</option>
                                  <option value="Penulis Pendamping">Penulis Pendamping</option>
                                  <option value="Co-Author">Co-Author</option>
                                  <option value="Editor / Penyusun">Editor / Penyusun</option>
                                  <option value="Kontributor Bab">Kontributor Bab</option>
                                  <option value="Pembimbing / Promotor">Pembimbing / Promotor</option>
                                  <option value="Anggota Tim">Anggota Tim</option>
                                </select>
                              </div>

                              <div className="sm:col-span-4">
                                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                                  Afiliasi / Instansi (Opsional)
                                </label>
                                <input
                                  type="text"
                                  placeholder="Contoh: Universitas Indonesia"
                                  value={ca.affiliation || ''}
                                  onChange={(e) => handleUpdateCoAuthor(idx, 'affiliation', e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Live Preview Box */}
                    {authorType === 'multiple' && (
                      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Pratinjau Format Nama di Sampul Buku & Legalitas ISBN:</span>
                        </div>
                        <p className="font-serif font-bold text-sm text-white">
                          {formattedAuthorsDisplay || authorName || 'Nama-nama Penulis Buku'}
                        </p>
                        <p className="text-[10px] text-slate-300">
                          Format gabungan di atas akan otomatis tercantum pada halaman judul, cover, sertifikat penerbitan, dan pendaftaran metadata resmi di Perpusnas RI.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Nomor WhatsApp Aktif (Koordinator) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 081234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Alamat Email (Akun Portal) *</label>
                  <input
                    type="email"
                    required
                    placeholder="email.penulis@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Kota Dominan Domisili *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Yogyakarta / Jakarta"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                  <label className="block text-xs font-bold text-amber-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-amber-400" /> Buat Password Akun Penulis *
                    </span>
                    <span className="text-[10px] text-amber-400 font-mono">Portal Penulis</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Masukkan password pilihan Anda (Min. 6 karakter)"
                    value={authorPassword}
                    onChange={(e) => setAuthorPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
                  />
                  <p className="text-[10px] text-slate-300">
                    💡 Password ini digunakan oleh Penulis Utama / Koordinator untuk login di Portal Penulis memantau progres naskah.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  disabled={!authorName || !phone || !email || !authorPassword}
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs disabled:opacity-40 transition-all flex items-center gap-2"
                >
                  <span>Lanjut: Detail Naskah</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Manuscript Info & AI Analysis */}
          {step === 2 && (
            <div className="space-y-6">
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <span>Langkah 2: Detail Naskah & Sinopsis</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Judul Naskah Buku *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Langkah Kecil Memeluk Hari"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Kategori / Genre *</label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Pengembangan Diri">Pengembangan Diri / Psikologi</option>
                    <option value="Novel / Fiksi">Novel / Fiksi Sastra</option>
                    <option value="Akademik">Akademik / Buku Teks Dosen</option>
                    <option value="Bisnis">Bisnis & Manajemen</option>
                    <option value="Puisi">Puisi & Antologi Cerpen</option>
                    <option value="Agama & Spiritualitas">Agama & Spiritualitas</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Estimasi Jumlah Halaman Draf ({pageCount} Halaman)
                </label>
                <input
                  type="number"
                  value={pageCount}
                  onChange={(e) => setPageCount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-300">
                    Sinopsis Ringkas / Draf Sampel Bab Pertama *
                  </label>
                  <button
                    type="button"
                    onClick={handleRunAIAnalysis}
                    disabled={!synopsis || analyzingAI}
                    className="text-xs font-semibold text-amber-400 hover:underline flex items-center gap-1 disabled:opacity-40"
                  >
                    {analyzingAI ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BrainCircuit className="w-3.5 h-3.5" />}
                    <span>Analisis Potensi AI Gemini</span>
                  </button>
                </div>

                <textarea
                  rows={4}
                  required
                  placeholder="Tuliskan sinopsis singkat mengenai isi buku Anda, keunikan topik, dan sasaran pembacanya..."
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              {/* AI Analysis Result Card */}
              {aiAnalysisResult && (
                <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" /> Hasil Analisis Redaksi AI Faqih:
                    </span>
                    <span className="font-mono font-extrabold px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                      Skor Potensi Pasar: {aiAnalysisResult.score}/100
                    </span>
                  </div>

                  <p className="text-slate-300 leading-relaxed italic">
                    "{aiAnalysisResult.aiNotes}"
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-slate-300">
                    <div>
                      <strong className="text-amber-400 block mb-1">Keunggulan Utama Naskah:</strong>
                      <ul className="list-disc list-inside space-y-1 text-[11px]">
                        {aiAnalysisResult.strengthPoints?.map((pt: string, idx: number) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <strong className="text-amber-400 block mb-1">Rekomendasi Editor:</strong>
                      <ul className="list-disc list-inside space-y-1 text-[11px]">
                        {aiAnalysisResult.suggestions?.map((sug: string, idx: number) => (
                          <li key={idx}>{sug}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Kembali
                </button>

                <button
                  type="button"
                  disabled={!bookTitle || !synopsis}
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs disabled:opacity-40 transition-all flex items-center gap-2"
                >
                  <span>Lanjut: Pilih Paket Terbit</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {/* STEP 3: Package Selection & File Attachment */}
          {step === 3 && (
            <form onSubmit={handleSubmitManuscript} className="space-y-6">
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-400" />
                <span>Langkah 3: Pilih Paket Terbit & Lampirkan Berkas</span>
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-3">Pilih Paket Terbit yang Diinginkan *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availablePackages.map((p) => (
                    <div
                      key={p.id || p.name}
                      onClick={() => setSelectedPackage(p.name)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all relative flex flex-col justify-between ${
                        selectedPackage === p.name
                          ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/40'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-serif font-bold text-sm text-white">{p.name}</h4>
                          {p.popular && (
                            <span className="text-[9px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-bold uppercase shrink-0">
                              Populer
                            </span>
                          )}
                        </div>
                        <p className="text-amber-400 font-serif font-bold text-base mt-1">
                          Rp {p.price ? p.price.toLocaleString('id-ID') : '0'}
                        </p>
                        <p className="text-[11px] text-slate-300 font-medium mt-1">
                          ✓ {p.includedCopies || 0} Eksemplar • {p.turnaroundTime || 'Proses Cepat'}
                        </p>
                        {p.tagline && (
                          <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                            {p.tagline}
                          </p>
                        )}
                      </div>
                      
                      <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                        <span className="text-emerald-400 font-bold">•</span> Termasuk ISBN / Legalitas Terbit
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upload Manuscript File Box */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Unggah File Naskah (.docx / .pdf) *</label>
                <div className="border-2 border-dashed border-slate-700 hover:border-amber-500/50 rounded-2xl p-6 text-center cursor-pointer bg-slate-950/60 transition-all">
                  <Upload className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-white mb-1">
                    {fileName ? `File Naskah Terlampir: ${fileName}` : 'Klik atau seret file naskah Anda ke sini'}
                  </p>
                  <p className="text-[11px] text-slate-500">Format yang didukung: DOCX, PDF (Maksimal 25MB)</p>
                  <input
                    type="file"
                    accept=".docx,.pdf"
                    onChange={async (e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        try {
                          notify.alert("Mengunggah naskah...");
                          const url = await uploadToStorage(file, `naskah/${Date.now()}_${file.name}`);
                          setFileName(file.name);
                          setUploadedManuscriptUrl(url);
                          notify.alert("Upload naskah berhasil!");
                        } catch (err) {
                          console.error(err);
                          notify.alert("Gagal mengunggah file.");
                        }
                      }
                    }}
                    className="hidden"
                    id="manuscript-file-input"
                  />
                  <label htmlFor="manuscript-file-input" className="mt-3 inline-block px-4 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer hover:bg-slate-700">
                    Pilih File Naskah dari Komputer
                  </label>
                </div>
              </div>

              {/* Upload Surat Pernyataan Keaslian Karya (For ISBN) */}
              <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-white">Surat Statement Keaslian Karya (Khusus ISBN)</h4>
                      <p className="text-[11px] text-slate-300">Wajib dilampirkan untuk verifikasi pengurusan ISBN di Perpusnas RI.</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadSuratKeaslianDoc({
                      authorName: formattedAuthorsDisplay || authorName,
                      bookTitle,
                      authorAddress: city,
                      authorPhone: phone
                    })}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shrink-0 text-center flex items-center gap-1.5 shadow transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Template Surat (.doc)</span>
                  </button>
                </div>

                {/* Switcher Mode: Link vs Upload File */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="radio"
                        name="suratMode"
                        checked={suratKeaslianMode === 'link'}
                        onChange={() => setSuratKeaslianMode('link')}
                        className="text-amber-500 focus:ring-amber-500"
                      />
                      <span>Lampirkan Tautan / Link Berkas (Google Drive / PDF Link)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="radio"
                        name="suratMode"
                        checked={suratKeaslianMode === 'file'}
                        onChange={() => setSuratKeaslianMode('file')}
                        className="text-amber-500 focus:ring-amber-500"
                      />
                      <span>Unggah File Scan / Foto (.pdf / .jpg)</span>
                    </label>
                  </div>

                  {suratKeaslianMode === 'link' ? (
                    <div className="space-y-1">
                      <input
                        type="url"
                        value={suratKeaslianLink}
                        onChange={(e) => {
                          setSuratKeaslianLink(e.target.value);
                          if (e.target.value) {
                            setSuratKeaslianFileName('Tautan Dokumen Eksternal');
                            setSuratKeaslianUploadedAt(new Date().toISOString());
                            setSuratKeaslianExpiresAt(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString());
                          }
                        }}
                        placeholder="https://drive.google.com/file/d/xxxx/view atau https://dropbox.com/..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                      <p className="text-[10px] text-slate-400">
                        *Tempel tautan Google Drive / Cloud storage Surat Pernyataan yang telah ditandatangani.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="border border-slate-800 rounded-xl p-3 bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400">Pilih file scan Surat Pernyataan (.pdf / .docx / .jpg):</span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          disabled={isUploadingSurat}
                          onChange={async (e) => {
                            if (e.target.files && e.target.files[0]) {
                              const file = e.target.files[0];
                              setIsUploadingSurat(true);
                              try {
                                const uploadRes = await uploadFileWithRetention(file, 'statements');
                                setSuratKeaslianLink(uploadRes.url);
                                setSuratKeaslianFileName(uploadRes.fileName || file.name);
                                setSuratKeaslianUploadedAt(uploadRes.uploadedAt);
                                setSuratKeaslianExpiresAt(uploadRes.expiresAt);
                                notify.alert(`✓ Berhasil mengunggah Surat Pernyataan!\nDokumen tersimpan aman dengan masa simpan aktif 3 bulan (90 hari).`);
                              } catch (err) {
                                console.error(err);
                                notify.alert("Gagal mengunggah file. Silakan coba lagi.");
                              } finally {
                                setIsUploadingSurat(false);
                              }
                            }
                          }}
                          className="text-xs text-slate-300 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-slate-200 file:font-semibold"
                        />
                      </div>

                      {suratKeaslianLink && (
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]">
                          <span className="font-semibold flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            File siap: {suratKeaslianFileName || 'Dokumen Surat Pernyataan'}
                          </span>
                          <span className="text-slate-400 text-[10px]">
                            Masa Simpan: Maksimal 3 Bulan (90 Hari)
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-1">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Kerahasiaan Naskah Dijamin 100%
                </div>
                <p>Naskah Anda tidak akan disebarluaskan atau diterbitkan tanpa persetujuan tertulis resmi.</p>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Kembali
                </button>

                <button
                  type="submit"
                  className="px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Naskah & Dapatkan ISBN</span>
                </button>
              </div>

            </form>
          )}

          {/* STEP 4: Success Confirmation */}
          {step === 4 && (
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border-2 border-emerald-500/40">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-bold text-white">
                  Naskah Berhasil Dikirim!
                </h3>
                <p className="text-slate-300 text-xs max-w-md mx-auto leading-relaxed">
                  Terima kasih, <strong>{authorName}</strong>. Naskah berjudul <strong>"{bookTitle}"</strong> telah terdaftar di database penerbitan CV Faqih Karya Publishing.
                </p>

                {existingAuthorProjects.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 max-w-md mx-auto text-xs text-emerald-300 font-medium space-y-1">
                    <div className="font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span>Naskah Tambahan Berhasil Terhubung Ke Akun Anda!</span>
                    </div>
                    <p className="text-slate-300 text-[11px]">
                      Anda sekarang memiliki <strong>{existingAuthorProjects.length + 1} judul naskah terdaftar</strong> di bawah akun email <strong>{email}</strong>.
                    </p>
                  </div>
                )}
              </div>

              {/* Automatic Author Login Credentials Box */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-amber-500/30 max-w-md mx-auto text-left space-y-3 text-xs shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-amber-400 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-amber-400" /> Kredensial Login Portal Penulis (Otomatis Aktif)
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                    Siap Digunakan
                  </span>
                </div>

                <div className="space-y-2 font-sans">
                  <div className="flex justify-between border-b border-slate-800/80 pb-2">
                    <span className="text-slate-400">ID Registrasi Proyek / Kode Akses:</span>
                    <span className="font-mono font-bold text-amber-300 text-sm">{generatedProjectNo}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/80 pb-2">
                    <span className="text-slate-400">Email Akun Penulis:</span>
                    <span className="font-mono font-semibold text-white">{email}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/80 pb-2">
                    <span className="text-slate-400">Password Akun Penulis:</span>
                    <span className="font-mono font-bold text-amber-400">{authorPassword || '123456'}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/80 pb-2">
                    <span className="text-slate-400">Paket Terbit Dipilih:</span>
                    <span className="font-bold text-white">{selectedPackage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status Operasional:</span>
                    <span className="text-emerald-400 font-bold">Menunggu Editing</span>
                  </div>
                </div>

                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const creds = `KREDENSIAL LOGIN PORTAL PENULIS CV FAQIH KARYA PUBLISHING:\n- ID Proyek / Kode Akses: ${generatedProjectNo}\n- Email: ${email}\n- Password: ${authorPassword || '123456'}\n- Judul Naskah: ${bookTitle}\n\nGunakan Email/ID dan Password di atas untuk login di Portal Penulis.`;
                      navigator.clipboard.writeText(creds);
                      notify.alert(`✅ Kredensial Login Berhasil Disalin!\n\n${creds}`);
                    }}
                    className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-[11px] transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>Salin Kredensial Login & Password</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => onNavigate('author-dashboard')}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4" />
                  <span>Masuk Portal Penulis Sekarang</span>
                </button>

                <button
                  onClick={() => onNavigate('catalog')}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all"
                >
                  Lihat Katalog Buku
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
