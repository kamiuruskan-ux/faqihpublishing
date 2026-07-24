import { uploadToStorage } from '../lib/storageService';
import React, { useState } from 'react';
import { Book } from '../types';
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
  ExternalLink
} from 'lucide-react';

interface AdminBookCatalogManagerProps {
  books: Book[];
  onUpdateBooks?: (updatedBooks: Book[]) => void;
}

export const AdminBookCatalogManager: React.FC<AdminBookCatalogManagerProps> = ({
  books,
  onUpdateBooks
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // Form State for Add / Edit Book
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publishingType, setPublishingType] = useState<'ISBN' | 'QRCBN'>('ISBN');
  const [category, setCategory] = useState('Pengembangan Diri');
  const [pageCount, setPageCount] = useState<number>(200);
  const [price, setPrice] = useState<number>(85000);
  const [discountPrice, setDiscountPrice] = useState<number>(75000);
  const [stockCount, setStockCount] = useState<number>(100);
  const [soldCount, setSoldCount] = useState<number>(0);
  const [synopsis, setSynopsis] = useState('');
  const [shopeeUrl, setShopeeUrl] = useState('');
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
    setCoverImage('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600');
    setIsbn(`978-623-${Math.floor(1000 + Math.random() * 9000)}-0-1`);
    setPublishingType('ISBN');
    setCategory('Pengembangan Diri');
    setPageCount(180);
    setPrice(79000);
    setDiscountPrice(69000);
    setStockCount(50);
    setSoldCount(10);
    setSynopsis('');
    setShopeeUrl('https://shopee.co.id');
    setGooglePlayBooksUrl('https://play.google.com/store/books');
    setWhatsappBuyUrl('https://wa.me/6281234567890');
    setOfficialWebsiteBuyUrl('https://faqihpublishing.com/katalog');
    setIsBestSeller(false);
    setIsNewRelease(true);
    setShowModal(true);
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setTitle(book.title);
    setSubtitle(book.subtitle || '');
    setAuthorName(book.authorName);
    setCoverImage(book.coverImage);
    setIsbn(book.isbn);
    setPublishingType((book.publishingType as 'ISBN' | 'QRCBN') || 'ISBN');
    setCategory(book.categories[0] || 'Umum');
    setPageCount(book.pageCount);
    setPrice(book.price);
    setDiscountPrice(book.discountPrice || book.price);
    setStockCount(book.stockCount);
    setSoldCount(book.soldCount);
    setSynopsis(book.synopsis);
    setShopeeUrl(book.shopeeUrl || 'https://shopee.co.id');
    setGooglePlayBooksUrl(book.googlePlayBooksUrl || 'https://play.google.com/store/books');
    setWhatsappBuyUrl(book.whatsappBuyUrl || 'https://wa.me/6281234567890');
    setOfficialWebsiteBuyUrl(book.officialWebsiteBuyUrl || 'https://faqihpublishing.com/katalog');
    setIsBestSeller(book.isBestSeller || false);
    setIsNewRelease(book.isNewRelease || false);
    setShowModal(true);
  };

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !authorName) {
      alert('Mohon lengkapi Judul Buku dan Nama Penulis!');
      return;
    }

    const bookPayload: Book = {
      id: editingBook ? editingBook.id : `book-${Date.now()}`,
      title,
      subtitle,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      authorId: editingBook ? editingBook.authorId : `auth-${Date.now()}`,
      authorName,
      authorAvatar: editingBook?.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      coverImage: coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      synopsis: synopsis || 'Buku pilihan terbitan resmi CV Faqih Karya Publishing.',
      tableOfContents: editingBook?.tableOfContents || ['Prakata', 'Bab 1: Pendahuluan', 'Bab 2: Isi Utama', 'Penutup'],
      sampleChapterText: editingBook?.sampleChapterText || 'Sampel bab draf buku ini...',
      isbn: isbn || '978-623-00000-0-0',
      publishingType,
      categories: [category],
      pageCount: Number(pageCount),
      bookSize: '14 x 20 cm',
      paperType: 'Bookpaper Premium 57gr',
      coverType: 'Softcover Doff Spot UV',
      publishYear: 2026,
      price: Number(price),
      discountPrice: Number(discountPrice),
      rating: editingBook?.rating || 4.9,
      reviewCount: editingBook?.reviewCount || 12,
      isBestSeller,
      isNewRelease,
      shopeeUrl,
      googlePlayBooksUrl,
      whatsappBuyUrl,
      officialWebsiteBuyUrl,
      salesChannels: ['whatsapp', 'shopee', 'google_play', 'website'],
      directBuyAvailable: true,
      stockCount: Number(stockCount),
      soldCount: Number(soldCount)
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
    alert(`Buku "${title}" berhasil ${editingBook ? 'diperbarui' : 'ditambahkan ke live katalog'}!`);
  };

  const handleDeleteBook = (id: string, bookTitle: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus buku "${bookTitle}" dari katalog terbit?`)) {
      const filtered = books.filter(b => b.id !== id);
      if (onUpdateBooks) {
        onUpdateBooks(filtered);
      }
    }
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.isbn.toLowerCase().includes(searchTerm.toLowerCase())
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
              
              {/* Basic Meta */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                  1. Informasi Utama Buku
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-300 mb-1">Judul Buku *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Langkah Kecil Memeluk Hari"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Anak Judul / Subtitle</label>
                    <input
                      type="text"
                      placeholder="Contoh: Catatan Reflektif Menemukan Kedamaian"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Nama Penulis / Penyusun *</label>
                    <input
                      type="text"
                      required
                      placeholder="Aradhana Putra, M.Psi."
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Cover & Legal Standard */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                  2. Cover Image & Legalitas (ISBN / QRCBN)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-2">
                    <label className="block font-semibold text-slate-300">Foto Cover Buku *</label>
                    <div className="flex flex-col sm:flex-row items-stretch gap-3">
                      <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center gap-2 font-bold text-xs transition-colors shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>Upload Foto Langsung</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                alert("Mengunggah gambar...");
                                const url = await uploadToStorage(file, `covers/${Date.now()}_${file.name}`);
                                setCoverImage(url);
                                alert("Upload berhasil!");
                              } catch (err) {
                                console.error(err);
                                alert("Gagal mengunggah gambar.");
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
                      Nomor Registrasi {publishingType === 'QRCBN' ? 'QRCBN' : 'ISBN Perpusnas'}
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
                    <label className="block font-semibold text-slate-300 mb-1">Kategori Genre</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Prices & Inventory */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                  3. Harga Jual & Stok
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Harga Cetak Normal (Rp)</label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Harga Diskon (HET Web)</label>
                    <input
                      type="number"
                      value={discountPrice}
                      onChange={(e) => setDiscountPrice(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-400 font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Jumlah Stok Fisik</label>
                    <input
                      type="number"
                      value={stockCount}
                      onChange={(e) => setStockCount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Jumlah Buku Terjual</label>
                    <input
                      type="number"
                      value={soldCount}
                      onChange={(e) => setSoldCount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 4 Sales Channels URLs */}
              <div className="space-y-4">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-1">
                  4. Link Penjualan 4 Channel Resmi
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-emerald-400 mb-1">1. Link Order WhatsApp Redaksi</label>
                    <input
                      type="url"
                      value={whatsappBuyUrl}
                      onChange={(e) => setWhatsappBuyUrl(e.target.value)}
                      placeholder="https://wa.me/6281234567890?text=Pesan%20Buku"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-amber-400 mb-1">2. Link Shopee Official Store</label>
                    <input
                      type="url"
                      value={shopeeUrl}
                      onChange={(e) => setShopeeUrl(e.target.value)}
                      placeholder="https://shopee.co.id/buku-faqih"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-sky-400 mb-1">3. Link E-Book Google Play Books</label>
                    <input
                      type="url"
                      value={googlePlayBooksUrl}
                      onChange={(e) => setGooglePlayBooksUrl(e.target.value)}
                      placeholder="https://play.google.com/store/books"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">4. Link Order Website Resmi</label>
                    <input
                      type="url"
                      value={officialWebsiteBuyUrl}
                      onChange={(e) => setOfficialWebsiteBuyUrl(e.target.value)}
                      placeholder="https://faqihpublishing.com/katalog"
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
                  placeholder="Tulis ringkasan isi buku..."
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
