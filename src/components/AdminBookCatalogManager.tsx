import { notify } from '../lib/notify';
import { uploadToStorage } from '../lib/storageService';
import React, { useState } from 'react';
import { Book, BookProject, CoAuthor } from '../types';
import { sortBooksNewestFirst } from '../lib/bookUtils';
import { SyncService } from '../lib/syncService';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  BookOpen, 
  ShoppingBag, 
  MessageCircle, 
  Award, 
  QrCode, 
  X, 
  Save, 
  CheckCircle2, 
  Upload,
  ExternalLink,
  UserCheck,
  Users,
  UserPlus
} from 'lucide-react';

interface AdminBookCatalogManagerProps {
  books: Book[];
  projects?: BookProject[];
  onUpdateBooks?: (updatedBooks: Book[]) => void;
}

export const AdminBookCatalogManager: React.FC<AdminBookCatalogManagerProps> = ({
  books,
  projects = [],
  onUpdateBooks
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // Form State for Add / Edit Book
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorType, setAuthorType] = useState<'single' | 'multiple'>('single');
  const [coAuthors, setCoAuthors] = useState<CoAuthor[]>([]);
  const [authorEmail, setAuthorEmail] = useState('');
  const [projectId, setProjectId] = useState('');
  const [authorAvatar, setAuthorAvatar] = useState('');
  const [authorBio, setAuthorBio] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publishingType, setPublishingType] = useState<'ISBN' | 'QRCBN'>('ISBN');
  const [category, setCategory] = useState('Pengembangan Diri');
  const [pageCount, setPageCount] = useState<number>(200);
  const [bookSize, setBookSize] = useState('14 x 20 cm');
  const [paperType, setPaperType] = useState('Bookpaper Premium 57gr');
  const [coverType, setCoverType] = useState('Softcover Doff Spot UV');
  const [publishYear, setPublishYear] = useState<number>(2026);
  const [weightGrams, setWeightGrams] = useState<number>(350);
  const [price, setPrice] = useState<number>(85000);
  const [discountPrice, setDiscountPrice] = useState<number>(75000);
  const [stockCount, setStockCount] = useState<number>(100);
  const [soldCount, setSoldCount] = useState<number>(0);
  const [synopsis, setSynopsis] = useState('');
  const [tableOfContentsText, setTableOfContentsText] = useState('');
  const [sampleChapterText, setSampleChapterText] = useState('');
  const [samplePdfUrl, setSamplePdfUrl] = useState('');
  const [shopeeUrl, setShopeeUrl] = useState('');
  const [tokopediaUrl, setTokopediaUrl] = useState('');
  const [googlePlayBooksUrl, setGooglePlayBooksUrl] = useState('');
  const [whatsappBuyUrl, setWhatsappBuyUrl] = useState('');
  const [officialWebsiteBuyUrl, setOfficialWebsiteBuyUrl] = useState('');
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewRelease, setIsNewRelease] = useState(true);

  const openAddModal = () => {
    setEditingBook(null);
    setTitle('');
    setSubtitle('');
    setAuthorName('');
    setAuthorType('single');
    setCoAuthors([]);
    setAuthorEmail('');
    setProjectId('');
    setAuthorAvatar('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200');
    setAuthorBio('Penulis berpengalaman terdaftar resmi di Faqih Publishing.');
    setCoverImage('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600');
    setIsbn(`978-623-${Math.floor(1000 + Math.random() * 9000)}-0-1`);
    setPublishingType('ISBN');
    setCategory('Pengembangan Diri');
    setPageCount(180);
    setBookSize('14 x 20 cm');
    setPaperType('Bookpaper Premium 57gr');
    setCoverType('Softcover Doff Spot UV');
    setPublishYear(2026);
    setWeightGrams(350);
    setPrice(79000);
    setDiscountPrice(69000);
    setStockCount(50);
    setSoldCount(10);
    setSynopsis('Buku pilihan terbitan resmi CV Faqih Karya Publishing dengan pembahasan komprehensif.');
    setTableOfContentsText("Prakata Penerbit\nBab 1: Pendahuluan\nBab 2: Landasan Utama\nBab 3: Implementasi Praktis\nPenutup & Daftar Pustaka");
    setSampleChapterText("Sampel bab draf isi buku ini dapat dibaca oleh calon pembaca sebelum membeli...");
    setSamplePdfUrl('');
    setShopeeUrl('');
    setTokopediaUrl('');
    setGooglePlayBooksUrl('');
    setWhatsappBuyUrl('');
    setOfficialWebsiteBuyUrl('');
    setIsBestSeller(false);
    setIsNewRelease(true);
    setShowModal(true);
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setTitle(book.title);
    setSubtitle(book.subtitle || '');
    setAuthorName(book.authorName);
    setAuthorType(book.authorType || (book.coAuthors && book.coAuthors.length > 0 ? 'multiple' : 'single'));
    setCoAuthors(book.coAuthors || []);
    setAuthorEmail(book.authorEmail || '');
    setProjectId(book.projectId || '');
    setAuthorAvatar(book.authorPhotoUrl || book.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200');
    setAuthorBio(book.authorBio || 'Penulis berpengalaman terdaftar resmi di Faqih Publishing.');
    setCoverImage(book.coverImage);
    setIsbn(book.isbn);
    setPublishingType((book.publishingType as 'ISBN' | 'QRCBN') || 'ISBN');
    setCategory(book.categories[0] || 'Umum');
    setPageCount(book.pageCount || 200);
    setBookSize(book.bookSize || '14 x 20 cm');
    setPaperType(book.paperType || 'Bookpaper Premium 57gr');
    setCoverType(book.coverType || 'Softcover Doff Spot UV');
    setPublishYear(book.publishYear || 2026);
    setWeightGrams(book.weightGrams || 350);
    setPrice(book.price);
    setDiscountPrice(book.discountPrice || book.price);
    setStockCount(book.stockCount);
    setSoldCount(book.soldCount);
    setSynopsis(book.synopsis || '');
    setTableOfContentsText(book.tableOfContents ? book.tableOfContents.join('\n') : "Prakata\nBab 1: Pendahuluan\nBab 2: Pembahasan\nPenutup");
    setSampleChapterText(book.sampleChapterText || '');
    setSamplePdfUrl(book.samplePdfUrl || '');
    setShopeeUrl(book.shopeeUrl || '');
    setTokopediaUrl(book.tokopediaUrl || '');
    setGooglePlayBooksUrl(book.googlePlayBooksUrl || '');
    setWhatsappBuyUrl(book.whatsappBuyUrl || '');
    setOfficialWebsiteBuyUrl(book.officialWebsiteBuyUrl || '');
    setIsBestSeller(book.isBestSeller || false);
    setIsNewRelease(book.isNewRelease || false);
    setShowModal(true);
  };

  const handleAddCoAuthor = () => {
    setCoAuthors(prev => [
      ...prev,
      { name: '', role: `Penulis ${prev.length + 2}`, affiliation: '', email: '' }
    ]);
  };

  const handleRemoveCoAuthor = (index: number) => {
    setCoAuthors(prev => prev.filter((_, i) => i !== index));
  };

  const handleCoAuthorChange = (index: number, field: keyof CoAuthor, value: string) => {
    setCoAuthors(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleFormatCombinedAuthorNames = () => {
    const validCo = coAuthors.filter(c => c.name.trim() !== '');
    if (!authorName.trim()) return;
    if (validCo.length === 0) return;
    const names = [authorName.trim(), ...validCo.map(c => c.name.trim())];
    let formatted = '';
    if (names.length === 2) {
      formatted = `${names[0]} & ${names[1]}`;
    } else {
      formatted = `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`;
    }
    setAuthorName(formatted);
  };

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !authorName) {
      notify.alert('Mohon lengkapi Judul Buku dan Nama Penulis!');
      return;
    }

    const validCoAuthors = coAuthors.filter(c => c.name.trim() !== '');
    const effectiveAuthorType = authorType === 'multiple' && validCoAuthors.length > 0 ? 'multiple' : 'single';

    const parsedTOC = tableOfContentsText
      ? tableOfContentsText.split('\n').map(line => line.trim()).filter(Boolean)
      : ['Prakata', 'Bab 1: Pendahuluan', 'Penutup'];

    const bookPayload: Book = {
      id: editingBook ? editingBook.id : `book-${Date.now()}`,
      title,
      subtitle,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      authorId: editingBook ? editingBook.authorId : `auth-${Date.now()}`,
      authorName,
      primaryAuthorName: authorName.split(',')[0].split('&')[0].trim(),
      authorType: effectiveAuthorType,
      coAuthors: validCoAuthors.length > 0 ? validCoAuthors : undefined,
      authorEmail: authorEmail.trim() || undefined,
      projectId: projectId || undefined,
      authorAvatar,
      authorPhotoUrl: authorAvatar,
      authorBio,
      coverImage: coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      synopsis: synopsis || 'Buku pilihan terbitan resmi CV Faqih Karya Publishing.',
      tableOfContents: parsedTOC,
      sampleChapterText: sampleChapterText || 'Sampel bab draf buku ini...',
      samplePdfUrl,
      isbn: isbn || '978-623-00000-0-0',
      publishingType,
      categories: [category],
      pageCount: Number(pageCount),
      bookSize: bookSize || '14 x 20 cm',
      paperType: paperType || 'Bookpaper Premium 57gr',
      coverType: coverType || 'Softcover Doff Spot UV',
      weightGrams: Number(weightGrams) || 350,
      publishYear: Number(publishYear) || 2026,
      price: Number(price),
      discountPrice: Number(discountPrice),
      rating: editingBook?.rating || 4.9,
      reviewCount: editingBook?.reviewCount || 12,
      isBestSeller,
      isNewRelease,
      shopeeUrl,
      tokopediaUrl,
      googlePlayBooksUrl,
      whatsappBuyUrl,
      officialWebsiteBuyUrl,
      salesChannels: ['whatsapp', 'shopee', 'google_play', 'website'],
      directBuyAvailable: true,
      stockCount: Number(stockCount),
      soldCount: Number(soldCount),
      createdAt: (editingBook as any)?.createdAt || new Date().toISOString(),
      createdTimestamp: (editingBook as any)?.createdTimestamp || Date.now()
    };

    let updatedList: Book[];
    if (editingBook) {
      updatedList = books.map(b => b.id === editingBook.id ? bookPayload : b);
    } else {
      updatedList = [bookPayload, ...books];
    }

    if (onUpdateBooks) {
      onUpdateBooks(updatedList);
    }

    setShowModal(false);
    notify.alert(`Buku "${title}" berhasil ${editingBook ? 'diperbarui' : 'ditambahkan ke live katalog'}!`);
  };

  const handleDeleteBook = async (id: string, bookTitle: string) => {
    if (await notify.confirm(`Apakah Anda yakin ingin menghapus buku "${bookTitle}" dari katalog terbit?`)) {
      const filtered = books.filter(b => b.id !== id);
      await SyncService.deleteDoc('books', id);
      if (onUpdateBooks) {
        onUpdateBooks(filtered);
      }
    }
  };

  const filteredBooks = sortBooksNewestFirst(
    books.filter(b => 
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.isbn.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="space-y-6 pt-4">
      
      {/* Top Banner Action */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
              Menu Upload & Kelola Katalog
            </span>
            <span className="text-xs text-slate-400 font-mono">Live Sync Web Catalog</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-white mt-1">
            Katalog Buku Terbit CV Faqih ({books.length} Judul)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Tambah judul baru, upload cover, atur harga HET, serta atur tautan penjualan 4 channel (WhatsApp, Shopee, Google Play Books, & Website).
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 shrink-0 transform hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>Upload & Tambah Buku Baru</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Cari judul buku, nama penulis, atau nomor ISBN/QRCBN..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent text-xs text-white focus:outline-none"
        />
      </div>

      {/* Books Table / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBooks.map((b) => (
          <div key={b.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all space-y-4 flex flex-col justify-between shadow-lg">
            
            <div className="space-y-3">
              <div className="flex gap-4">
                <img
                  src={b.coverImage}
                  alt={b.title}
                  className="w-20 h-28 object-cover rounded-xl border border-slate-800 shadow"
                />
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {b.publishingType || 'ISBN'}
                    </span>
                    {b.isBestSeller && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        Best Seller
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif font-bold text-sm text-white line-clamp-2 leading-snug">
                    {b.title}
                  </h3>
                  <p className="text-xs text-slate-400">Penulis: <strong className="text-slate-200">{b.authorName}</strong></p>
                  <p className="font-mono text-[11px] text-amber-400 font-semibold">{b.isbn}</p>
                </div>
              </div>

              {/* Price & Stock info */}
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Harga Jual (HET)</span>
                  <span className="font-serif font-bold text-amber-400">
                    Rp {(b.discountPrice || b.price).toLocaleString('id-ID')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Terjual / Stok</span>
                  <span className="font-mono text-white font-bold">
                    {b.soldCount} / {b.stockCount} pcs
                  </span>
                </div>
              </div>

              {/* 4 Channels Status Pills */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">4 Sales Channels Active:</span>
                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  <span className="px-2 py-1 rounded bg-slate-950 border border-emerald-500/30 text-emerald-300 flex items-center justify-between">
                    <span>WhatsApp</span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  </span>
                  <span className="px-2 py-1 rounded bg-slate-950 border border-amber-500/30 text-amber-300 flex items-center justify-between">
                    <span>Shopee</span>
                    <CheckCircle2 className="w-3 h-3 text-amber-400" />
                  </span>
                  <span className="px-2 py-1 rounded bg-slate-950 border border-sky-500/30 text-sky-300 flex items-center justify-between">
                    <span>Google Play</span>
                    <CheckCircle2 className="w-3 h-3 text-sky-400" />
                  </span>
                  <span className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 flex items-center justify-between">
                    <span>Website</span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => openEditModal(b)}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border border-slate-700"
              >
                <Edit className="w-3.5 h-3.5 text-amber-400" />
                <span>Edit Details</span>
              </button>

              <button
                onClick={() => handleDeleteBook(b.id, b.title)}
                className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors"
                title="Hapus Buku"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Add / Edit Book Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl relative animate-scaleIn">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    {editingBook ? `Edit Katalog Buku: "${editingBook.title}"` : 'Upload & Form Buku Terbit Baru'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Lengkapi metadata, legalitas, serta tautan 4 channel penjualan
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveBook} className="p-6 overflow-y-auto space-y-6 flex-grow text-xs">
              
              {/* Basic Meta & Author Info */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1 flex items-center justify-between">
                  <span>1. Informasi Utama & Profil Penulis</span>
                  <span className="text-[10px] text-slate-400 normal-case">Tampil di halaman detail buku</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-300 mb-1">Judul Utama Buku *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Metode Penelitian Bahasa Arab"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Anak Judul / Subtitle</label>
                    <input
                      type="text"
                      placeholder="Contoh: Pendekatan Kualitatif & Kuantitatif"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  {/* Link to Author Account */}
                  {projects.length > 0 && (
                    <div className="sm:col-span-2 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                      <label className="font-bold text-amber-300 text-xs flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-amber-400" />
                        <span>Tautkan ke Akun Penulis / Proyek Terdaftar (Opsional)</span>
                      </label>
                      <select
                        value={projectId}
                        onChange={(e) => {
                          const pId = e.target.value;
                          setProjectId(pId);
                          const found = projects.find(p => p.id === pId);
                          if (found) {
                            if (found.authorName) setAuthorName(found.authorName);
                            if (found.authorEmail) setAuthorEmail(found.authorEmail);
                            if (found.title && !title) setTitle(found.title);
                          }
                        }}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-medium text-xs focus:outline-none"
                      >
                        <option value="">-- Pilih Akun Penulis Terdaftar (Untuk Auto Sync Portal Penulis) --</option>
                        {projects.map(p => (
                          <option key={p.id} value={p.id}>
                            [{p.projectNumber}] {p.authorName} ({p.authorEmail}) - "{p.title}"
                          </option>
                        ))}
                      </select>
                      <p className="text-[10px] text-slate-400">
                        Jika ditautkan, buku ini dan data penjualan yang diinput akan otomatis muncul di Portal Penulis tersebut.
                      </p>
                    </div>
                  )}

                  {/* Segmented Author Type Selector */}
                  <div className="sm:col-span-2 space-y-2 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
                    <label className="block font-semibold text-slate-300 text-xs">
                      Jumlah & Susunan Penulis:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAuthorType('single')}
                        className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                          authorType === 'single'
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-850'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Penulis Tunggal (1 Orang)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAuthorType('multiple');
                          if (coAuthors.length === 0) {
                            setCoAuthors([{ name: '', role: 'Penulis 2', affiliation: '', email: '' }]);
                          }
                        }}
                        className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                          authorType === 'multiple'
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-850'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Lebih dari 1 Penulis ({coAuthors.length + 1} Orang)</span>
                      </button>
                    </div>
                  </div>

                  {/* Primary Author Name */}
                  <div className={authorType === 'multiple' ? 'sm:col-span-2' : ''}>
                    <label className="block font-semibold text-slate-300 mb-1">
                      {authorType === 'multiple' ? 'Nama Penulis Utama (Ketua / Penulis 1) *' : 'Nama Penulis / Penyusun *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Dr. Budi Santoso, M.Pd."
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  {/* Multiple Co-Authors Section */}
                  {authorType === 'multiple' && (
                    <div className="sm:col-span-2 space-y-3 bg-slate-950 p-4 rounded-2xl border border-amber-500/30">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-bold text-amber-400 text-xs flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-amber-400" />
                            Daftar Rekan Penulis (Co-Authors / Kontributor / Editor)
                          </h5>
                          <p className="text-[11px] text-slate-400">
                            Masukkan data semua penulis pendamping naskah buku
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddCoAuthor}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah Co-Author</span>
                        </button>
                      </div>

                      {coAuthors.map((ca, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              Penulis #{idx + 2}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCoAuthor(idx)}
                              className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 hover:underline"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div className="sm:col-span-1">
                              <label className="text-[10px] text-slate-400 block mb-0.5">Nama Lengkap & Gelar *</label>
                              <input
                                type="text"
                                placeholder="Contoh: Siti Aminah, M.Sc."
                                value={ca.name}
                                onChange={(e) => handleCoAuthorChange(idx, 'name', e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white text-xs focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-400 block mb-0.5">Peran / Kontribusi</label>
                              <select
                                value={ca.role || 'Penulis 2'}
                                onChange={(e) => handleCoAuthorChange(idx, 'role', e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white text-xs focus:outline-none"
                              >
                                <option value="Penulis 2">Penulis 2</option>
                                <option value="Penulis 3">Penulis 3</option>
                                <option value="Penulis 4">Penulis 4</option>
                                <option value="Co-Author">Co-Author</option>
                                <option value="Editor / Penyusun">Editor / Penyusun</option>
                                <option value="Kontributor Naskah">Kontributor Naskah</option>
                                <option value="Dosen Pembimbing">Dosen Pembimbing</option>
                                <option value="Penulis Mahasiswa">Penulis Mahasiswa</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-400 block mb-0.5">Afiliasi / Universitas</label>
                              <input
                                type="text"
                                placeholder="Contoh: Universitas Indonesia"
                                value={ca.affiliation || ''}
                                onChange={(e) => handleCoAuthorChange(idx, 'affiliation', e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white text-xs focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}

                      {coAuthors.filter(c => c.name.trim() !== '').length > 0 && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="text-[11px] text-slate-300">
                            <span className="text-amber-400 font-bold">Format Cover: </span>
                            {[authorName.trim(), ...coAuthors.filter(c => c.name.trim()).map(c => c.name.trim())].join(', ')}
                          </div>
                          <button
                            type="button"
                            onClick={handleFormatCombinedAuthorNames}
                            className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] shrink-0"
                            title="Formatkan ke nama cover buku"
                          >
                            Formatkan Gabungan Nama
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Email Akun Penulis (Sinkronasi)</label>
                    <input
                      type="email"
                      placeholder="Contoh: penulis@gmail.com"
                      value={authorEmail}
                      onChange={(e) => setAuthorEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-400 font-mono text-xs focus:outline-none"
                    />
                  </div>

                  {/* Foto Penulis */}
                  <div className="sm:col-span-2 space-y-2 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <label className="block font-semibold text-slate-300">Foto Penulis Buku</label>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-800 shrink-0 border border-amber-500/30">
                        <img src={authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'} alt="Author Avatar" className="w-full h-full object-cover" />
                      </div>
                      <input
                        type="url"
                        placeholder="https://... URL Foto Penulis"
                        value={authorAvatar}
                        onChange={(e) => setAuthorAvatar(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-xs font-mono focus:outline-none"
                      />
                      <label className="cursor-pointer px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 flex items-center gap-1.5 font-bold text-xs shrink-0 transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                notify.alert("Mengunggah foto penulis...");
                                const url = await uploadToStorage(file, `authors/${Date.now()}_${file.name}`);
                                setAuthorAvatar(url);
                                notify.alert("Foto penulis berhasil diunggah!");
                              } catch (err) {
                                console.error(err);
                                notify.alert("Gagal mengunggah foto.");
                              }
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Bio Penulis */}
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-300 mb-1">Profil & Riwayat Singkat Penulis</label>
                    <textarea
                      rows={2}
                      placeholder="Tuliskan biografi singkat, latar belakang, dan rekam jejak akademis/karya penulis..."
                      value={authorBio}
                      onChange={(e) => setAuthorBio(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Sampel Bab & Daftar Isi Buku */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1 flex items-center justify-between">
                  <span>2. Sampel Bab & Daftar Isi Buku</span>
                  <span className="text-[10px] text-slate-400 normal-case">Untuk pratinjau pembaca</span>
                </h4>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Daftar Isi Buku (Tulis 1 bab per baris)</label>
                    <textarea
                      rows={4}
                      placeholder={"Prakata Penerbit\nBab 1: Pendahuluan\nBab 2: Kerangka Teori & Metodologi\nBab 3: Analisis & Pembahasan\nPenutup & Daftar Pustaka"}
                      value={tableOfContentsText}
                      onChange={(e) => setTableOfContentsText(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Sistem akan secara otomatis menyusun baris-baris di atas menjadi susunan Daftar Isi di web.</p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Sampel Teks Bab Pratinjau (Sample Chapter Text)</label>
                    <textarea
                      rows={3}
                      placeholder="Ketik atau tempel teks pratinjau bab 1 agar pembaca dapat membaca langsung sampel isi buku..."
                      value={sampleChapterText}
                      onChange={(e) => setSampleChapterText(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Link File PDF Sampel Bab (Atau Upload PDF)</label>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <input
                        type="url"
                        placeholder="https://... URL File PDF Pratinjau Sampel Bab"
                        value={samplePdfUrl}
                        onChange={(e) => setSamplePdfUrl(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-xs font-mono focus:outline-none"
                      />
                      <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center gap-2 font-bold text-xs transition-colors shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>Upload File PDF</span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                notify.alert("Mengunggah file PDF sampel bab...");
                                const url = await uploadToStorage(file, `sample_pdfs/${Date.now()}_${file.name}`);
                                setSamplePdfUrl(url);
                                notify.alert("PDF Sampel bab berhasil diunggah!");
                              } catch (err) {
                                console.error(err);
                                notify.alert("Gagal mengunggah PDF.");
                              }
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cover, Legalitas & Spesifikasi Fisik */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                  3. Cover Image, Legalitas & Spesifikasi Fisik
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-2">
                    <label className="block font-semibold text-slate-300">Foto Cover Buku *</label>
                    <div className="flex flex-col sm:flex-row items-stretch gap-3">
                      <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center gap-2 font-bold text-xs transition-colors shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>Upload Cover</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                notify.alert("Mengunggah cover...");
                                const url = await uploadToStorage(file, `covers/${Date.now()}_${file.name}`);
                                setCoverImage(url);
                                notify.alert("Upload cover berhasil!");
                              } catch (err) {
                                console.error(err);
                                notify.alert("Gagal mengunggah cover.");
                              }
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                      
                      <input
                        type="url"
                        required
                        placeholder="Atau tempel URL foto/gambar cover..."
                        value={coverImage}
                        onChange={(e) => setCoverImage(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none text-xs"
                      />
                    </div>

                    {coverImage && (
                      <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                        <img src={coverImage} alt="Cover Preview" className="w-10 h-14 object-cover rounded-lg border border-slate-700 shadow" />
                        <div className="text-[11px]">
                          <p className="font-bold text-emerald-400">Gambar Cover Terpilih</p>
                          <p className="text-slate-400 truncate max-w-xs">{coverImage.startsWith('data:') ? 'Foto Lokal Diunggah (Base64)' : coverImage}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Jenis Legalitas</label>
                    <select
                      value={publishingType}
                      onChange={(e) => setPublishingType(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    >
                      <option value="ISBN">ISBN (Perpusnas RI)</option>
                      <option value="QRCBN">QRCBN (Digital Barcode)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Nomor {publishingType === 'QRCBN' ? 'QRCBN' : 'ISBN Perpusnas'}
                    </label>
                    <input
                      type="text"
                      value={isbn}
                      onChange={(e) => setIsbn(e.target.value)}
                      placeholder={publishingType === 'QRCBN' ? 'QRCBN-2026-XXXX' : '978-623-xxxx-x-x'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 font-mono text-amber-400 font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Jumlah Halaman</label>
                    <input
                      type="number"
                      value={pageCount}
                      onChange={(e) => setPageCount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Kategori / Genre</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Ukuran Buku</label>
                    <input
                      type="text"
                      value={bookSize}
                      onChange={(e) => setBookSize(e.target.value)}
                      placeholder="14 x 20 cm / 15.5 x 23 cm"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Jenis Kertas Isi</label>
                    <input
                      type="text"
                      value={paperType}
                      onChange={(e) => setPaperType(e.target.value)}
                      placeholder="Bookpaper Premium 57gr / HVS 70gr"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Jenis Cover Buku</label>
                    <input
                      type="text"
                      value={coverType}
                      onChange={(e) => setCoverType(e.target.value)}
                      placeholder="Softcover Doff Spot UV / Hardcover"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-amber-300 mb-1">Berat Buku per Eksemplar (Gram)</label>
                    <input
                      type="number"
                      min="50"
                      step="50"
                      value={weightGrams}
                      onChange={(e) => setWeightGrams(Number(e.target.value) || 350)}
                      placeholder="350"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-300 font-mono font-bold focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">*Digunakan untuk kalkulasi ongkir ekspedisi real-time</p>
                  </div>
                </div>
              </div>

              {/* Prices & Inventory */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                  4. Harga Jual & Stok Fisik
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Harga Normal (Rp)</label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Harga HET Diskon (Rp)</label>
                    <input
                      type="number"
                      value={discountPrice}
                      onChange={(e) => setDiscountPrice(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-400 font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Stok Fisik Gudang</label>
                    <input
                      type="number"
                      value={stockCount}
                      onChange={(e) => setStockCount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Terjual (SoldCount)</label>
                    <input
                      type="number"
                      value={soldCount}
                      onChange={(e) => setSoldCount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 5 Sales Channels URLs */}
              <div className="space-y-4">
                <div className="border-b border-slate-800 pb-1">
                  <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                    5. Link Penjualan Marketplace & External Stores
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    * Catatan: Jika link dibiarkan kosong, tombol untuk toko marketplace tersebut akan secara otomatis <strong>TIDAK BISA DIKLIK (DISABLED)</strong> di halaman web.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-amber-400 mb-1">Link Shopee Official Store</label>
                    <input
                      type="url"
                      value={shopeeUrl}
                      onChange={(e) => setShopeeUrl(e.target.value)}
                      placeholder="https://shopee.co.id/product/..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-sky-400 mb-1">Link E-Book Google Play Books</label>
                    <input
                      type="url"
                      value={googlePlayBooksUrl}
                      onChange={(e) => setGooglePlayBooksUrl(e.target.value)}
                      placeholder="https://play.google.com/store/books/details/..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-emerald-400 mb-1">Link Tokopedia Official Store</label>
                    <input
                      type="url"
                      value={tokopediaUrl}
                      onChange={(e) => setTokopediaUrl(e.target.value)}
                      placeholder="https://tokopedia.com/..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-emerald-400 mb-1">Link Direct WhatsApp Redaksi</label>
                    <input
                      type="url"
                      value={whatsappBuyUrl}
                      onChange={(e) => setWhatsappBuyUrl(e.target.value)}
                      placeholder="https://wa.me/6281234567890?text=..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-300 mb-1">Link Landing Page / Website Resmi</label>
                    <input
                      type="url"
                      value={officialWebsiteBuyUrl}
                      onChange={(e) => setOfficialWebsiteBuyUrl(e.target.value)}
                      placeholder="https://faqihpublishing.com/katalog/buku-xxx"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Synopsis */}
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Sinopsis Ringkas Buku</label>
                <textarea
                  rows={3}
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                  placeholder="Tulis ringkasan uraian buku yang menarik calon pembaca..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                />
              </div>

              {/* Footer Save Button inside modal */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-2 shadow"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan ke Katalog Live</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
