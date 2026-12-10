import { notify } from '../lib/notify';
import React, { useState, useMemo, useEffect } from 'react';
import { Book, RoyaltyRecord, BookProject, PublishingPackage, BookOrder, UserSession, SiteCMSConfig, InvoiceData, InvoiceItem } from '../types';
import { INITIAL_ROYALTY_RECORDS, INITIAL_ORDERS } from '../data/mockData';
import { InvoiceModal } from './InvoiceModal';
import { sendInvoiceViaWhatsApp } from '../lib/invoiceNotificationService';
import { 
  BarChart3, 
  DollarSign, 
  ShoppingBag, 
  MessageCircle, 
  BookOpen, 
  Globe, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  FileText, 
  Plus, 
  Send, 
  X, 
  Download,
  CreditCard,
  Search,
  Printer,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Calendar,
  Sparkles,
  ShieldCheck,
  Eye,
  PieChart,
  Receipt,
  Wallet,
  Landmark,
  FileSpreadsheet,
  Layers,
  Users,
  RotateCcw,
  Lock,
  Trash2,
  Edit3,
  MessageSquare,
  Mail,
  FileCheck,
  FileDown,
  Copy,
  ExternalLink
} from 'lucide-react';

interface AdminFinancialRoyaltyManagerProps {
  books?: Book[];
  projects?: BookProject[];
  packages?: PublishingPackage[];
  orders?: BookOrder[];
  royalties?: RoyaltyRecord[];
  siteCMS?: SiteCMSConfig;
  userSession?: UserSession;
  onUpdateRoyalties?: (royalties: RoyaltyRecord[]) => void;
  onUpdateOrders?: (orders: BookOrder[]) => void;
  onUpdateProjectDetails?: (project: BookProject) => void;
  onDeleteOrder?: (orderId: string) => void;
  onDeleteRoyalty?: (royaltyId: string) => void;
}

export interface CustomExpenseRecord {
  id: string;
  date: string;
  category: string;
  recipient: string;
  amount: number;
  invoiceNumber?: string;
  note?: string;
}

const INITIAL_CUSTOM_EXPENSES: CustomExpenseRecord[] = [
  {
    id: 'exp-101',
    date: '2026-07-20',
    category: 'Honor Freelance Editor/Desainer',
    recipient: 'Studio Creative Layout & Cover Pro',
    amount: 450000,
    invoiceNumber: 'INV/EXP/2026/001',
    note: 'Honor layouting bookpaper & desain cover spot UV'
  },
  {
    id: 'exp-102',
    date: '2026-07-22',
    category: 'Legalitas ISBN & Barcode',
    recipient: 'Layanan Deposit Perpusnas RI',
    amount: 150000,
    invoiceNumber: 'INV/EXP/2026/002',
    note: 'Biaya admin pengurusan ISBN resmi & QRCBN'
  }
];

const INITIAL_MANUAL_INVOICES: InvoiceData[] = [
  {
    id: 'inv-man-3675',
    invoiceNumber: 'INV-MANUAL/FKP/2026/3675',
    invoiceDate: '25 Agustus 2026',
    verifiedDate: '25 Agustus 2026',
    customerName: 'Israini',
    customerEmail: 'israini.author@gmail.com',
    customerPhone: '+62 822-5940-9730',
    customerAddress: 'Palu, Sulawesi Tengah',
    paymentMethod: 'Transfer Bank BCA',
    paymentStatus: 'VERIFIED',
    items: [
      {
        description: 'Biaya Paket Penerbitan Buku',
        quantity: 1,
        unitPrice: 1500000,
        total: 1500000
      }
    ],
    subtotal: 1500000,
    discount: 0,
    totalAmount: 1500000,
    paymentType: 'PUBLISHING_FEE',
    bookTitle: 'Kumpulan Naskah Israini',
    notes: '',
    createdAt: '2026-08-25T08:30:00.000Z'
  },
  {
    id: 'inv-man-2841',
    invoiceNumber: 'INV-MANUAL/FKP/2026/2841',
    invoiceDate: '24 Agustus 2026',
    verifiedDate: '24 Agustus 2026',
    customerName: 'Dr. Hendra Wijaya, M.Pd.',
    customerEmail: 'hendra.wijaya@univ.ac.id',
    customerPhone: '0812-4455-6677',
    customerAddress: 'Jl. Kaliurang KM 9, Sleman, D.I. Yogyakarta',
    paymentMethod: 'Transfer Bank Mandiri',
    paymentStatus: 'VERIFIED',
    items: [
      {
        description: 'Cetak Tambahan Buku Penulis (100 Eks, Bookpaper 72gr, Softcover)',
        quantity: 100,
        unitPrice: 28500,
        total: 2850000
      },
      {
        description: 'Pengurusan Sertifikat HKI / Hak Cipta Kemenkumham',
        quantity: 1,
        unitPrice: 400000,
        total: 400000
      }
    ],
    subtotal: 3250000,
    discount: 0,
    totalAmount: 3250000,
    paymentType: 'AUTHOR_PRINT_ORDER',
    bookTitle: 'Pengembangan Kurikulum Berbasis AI',
    notes: 'Proses cetak 100 eksemplar & sertifikat HKI resmi.',
    createdAt: '2026-08-24T14:15:00.000Z'
  },
  {
    id: 'inv-man-1904',
    invoiceNumber: 'INV-MANUAL/FKP/2026/1904',
    invoiceDate: '23 Agustus 2026',
    customerName: 'Siti Rahmawati, S.Hum.',
    customerEmail: 'siti.rahmawati@gmail.com',
    customerPhone: '0852-9988-1122',
    customerAddress: 'Makassar, Sulawesi Selatan',
    paymentMethod: 'Transfer Bank BRI',
    paymentStatus: 'PENDING',
    items: [
      {
        description: 'Paket Penerbitan Standar ISBN & Proofreading Eksklusif',
        quantity: 1,
        unitPrice: 1850000,
        total: 1850000
      }
    ],
    subtotal: 1850000,
    discount: 100000,
    discountNote: 'Voucher Penulis Baru',
    totalAmount: 1750000,
    paymentType: 'PUBLISHING_FEE',
    bookTitle: 'Geliat Sastra Pesisir Timur',
    notes: 'Menunggu konfirmasi bukti transfer rekening BRI redaksi.',
    createdAt: '2026-08-23T10:00:00.000Z'
  }
];

export interface AutoIngestedTransaction {
  id: string;
  sourceType: 'paket_terbit' | 'toko_buku' | 'cetak_penulis' | 'omnichannel' | 'manual_invoice';
  sourceTitle: string;
  invoiceNumber: string;
  payerName: string;
  payerEmail?: string;
  payerPhone?: string;
  date: string;
  grossAmount: number;
  category: string;
  status: 'Verified' | 'Paid' | 'Completed' | 'Pending';
  receiptUrl?: string;
  note?: string;
  rawProject?: BookProject;
  rawOrder?: BookOrder;
  rawInvoice?: InvoiceData;
}

export const AdminFinancialRoyaltyManager: React.FC<AdminFinancialRoyaltyManagerProps> = ({
  books = [],
  projects = [],
  packages = [],
  orders = [],
  royalties = [],
  siteCMS,
  userSession,
  onUpdateRoyalties,
  onUpdateOrders,
  onUpdateProjectDetails,
  onDeleteOrder,
  onDeleteRoyalty
}) => {
  const isSuperAdmin = userSession?.role === 'superadmin';

  // Manual Invoices History State (Persistent in localStorage)
  const [manualInvoices, setManualInvoices] = useState<InvoiceData[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_manual_invoices');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_MANUAL_INVOICES;
    } catch (e) {
      return INITIAL_MANUAL_INVOICES;
    }
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('faqih_manual_invoices', JSON.stringify(manualInvoices));
    } catch (e) {
      console.error('Failed saving manual invoices:', e);
    }
  }, [manualInvoices]);

  // Gabungkan riwayat invoice manual dari localStorage + orders (database/Firebase) agar seluruh invoice yang pernah dibuat selalu muncul
  const combinedManualInvoices = useMemo<InvoiceData[]>(() => {
    const byNumber = new Map<string, InvoiceData>();

    (manualInvoices || []).forEach(inv => {
      if (inv && inv.invoiceNumber) {
        byNumber.set(inv.invoiceNumber, inv);
      }
    });

    (orders || []).forEach(ord => {
      if (!ord) return;
      const invNum = ord.invoiceNumber || ord.id;
      const isManualOrder =
        (invNum && invNum.toUpperCase().includes('INV-MANUAL')) ||
        (ord.notes && ord.notes.includes('Invoice Manual')) ||
        Boolean(ord.invoiceSnapshot);

      if (!isManualOrder || !invNum) return;

      if (!byNumber.has(invNum)) {
        if (ord.invoiceSnapshot) {
          byNumber.set(invNum, ord.invoiceSnapshot);
        } else {
          const parsedDate = ord.createdAt
            ? new Date(ord.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
            : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
          const isPaidOrder = ['Paid', 'Completed', 'Shipped'].includes(ord.paymentStatus);
          const mappedItems = (ord.items || []).map((it, idx) => ({
            id: `item-${idx}`,
            description: it.book?.title || 'Layanan Penerbitan & Cetak',
            quantity: it.quantity || 1,
            unitPrice: it.book?.price || ord.totalAmount || 0,
            total: (it.quantity || 1) * (it.book?.price || ord.totalAmount || 0)
          }));
          const subtotal = ord.subtotal || mappedItems.reduce((s, i) => s + i.total, 0) || ord.totalAmount || 0;
          const totalAmount = ord.grandTotal || ord.totalAmount || subtotal;
          const discount = Math.max(0, subtotal - totalAmount);

          byNumber.set(invNum, {
            id: ord.id,
            invoiceNumber: invNum,
            invoiceDate: parsedDate,
            verifiedDate: isPaidOrder ? parsedDate : undefined,
            customerName: ord.customerName || 'Pelanggan / Penulis',
            customerEmail: ord.customerEmail || '',
            customerPhone: ord.customerPhone || '',
            customerAddress: ord.shippingAddress && ord.shippingAddress !== '-' ? ord.shippingAddress : '',
            paymentMethod: ord.paymentMethod || 'Transfer Bank',
            paymentStatus: isPaidOrder ? 'LUNAS' : 'PENDING',
            items: mappedItems.length > 0 ? mappedItems : [{
              description: 'Layanan Penerbitan & Cetak',
              quantity: 1,
              unitPrice: totalAmount,
              total: totalAmount
            }],
            subtotal,
            discount,
            totalAmount,
            paymentType: 'CUSTOM_SERVICE',
            bookTitle: ord.items?.[0]?.book?.title,
            notes: ord.notes ? ord.notes.replace(/^Invoice Manual\s*\([^)]*\):\s*/i, '') : '',
            createdAt: ord.createdAt
          });
        }
      }
    });

    return Array.from(byNumber.values()).sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [manualInvoices, orders]);

  // Helper: Bangun InvoiceData dari baris transaksi Ledger Pembayaran Terverifikasi
  const buildInvoiceFromTransaction = (tx: AutoIngestedTransaction): InvoiceData => {
    const matchedManual = combinedManualInvoices.find(inv => inv.invoiceNumber === tx.invoiceNumber);
    if (matchedManual) return matchedManual;

    if (tx.rawOrder?.invoiceSnapshot) {
      return tx.rawOrder.invoiceSnapshot;
    }

    const formattedDate = tx.date && !isNaN(new Date(tx.date).getTime())
      ? new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      : tx.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    if (tx.rawOrder) {
      const ord = tx.rawOrder;
      const items = (ord.items || []).map(it => ({
        description: it.book?.title || tx.category,
        quantity: it.quantity || 1,
        unitPrice: it.book?.price || tx.grossAmount,
        total: (it.quantity || 1) * (it.book?.price || tx.grossAmount)
      }));
      const subtotal = ord.subtotal || items.reduce((s, i) => s + i.total, 0) || tx.grossAmount;
      const totalAmount = ord.grandTotal || ord.totalAmount || tx.grossAmount;
      return {
        id: ord.id,
        invoiceNumber: tx.invoiceNumber,
        invoiceDate: formattedDate,
        verifiedDate: formattedDate,
        customerName: ord.customerName || tx.payerName,
        customerEmail: ord.customerEmail || tx.payerEmail,
        customerPhone: ord.customerPhone || tx.payerPhone,
        customerAddress: ord.shippingAddress && ord.shippingAddress !== '-' ? ord.shippingAddress : undefined,
        paymentMethod: ord.paymentMethod || 'Transfer Bank',
        paymentStatus: 'LUNAS',
        items: items.length > 0 ? items : [{ description: tx.category, quantity: 1, unitPrice: totalAmount, total: totalAmount }],
        subtotal,
        discount: Math.max(0, subtotal - totalAmount),
        totalAmount,
        paymentType: 'STORE_ORDER',
        bookTitle: ord.items?.[0]?.book?.title,
        notes: ord.notes || tx.note
      };
    }

    return {
      id: tx.id,
      invoiceNumber: tx.invoiceNumber,
      invoiceDate: formattedDate,
      verifiedDate: formattedDate,
      customerName: tx.payerName,
      customerEmail: tx.payerEmail,
      customerPhone: tx.payerPhone,
      customerAddress: tx.rawProject?.authorAddress,
      paymentMethod: 'Transfer Bank / QRIS',
      paymentStatus: 'LUNAS',
      items: [
        {
          description: tx.category,
          quantity: 1,
          unitPrice: tx.grossAmount,
          total: tx.grossAmount
        }
      ],
      subtotal: tx.grossAmount,
      discount: 0,
      totalAmount: tx.grossAmount,
      paymentType: tx.sourceType === 'paket_terbit' ? 'PUBLISHING_FEE' : tx.sourceType === 'cetak_penulis' ? 'AUTHOR_PRINT_ORDER' : 'STORE_ORDER',
      bookTitle: tx.rawProject?.title,
      projectNumber: tx.rawProject?.projectNumber,
      notes: tx.note
    };
  };

  // Manual Invoice Creation & Editing State
  const [showManualInvoiceModal, setShowManualInvoiceModal] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [invoiceModalData, setInvoiceModalData] = useState<InvoiceData | null>(null);

  // Filters for Manual Invoices
  const [manualInvoiceSearchQuery, setManualInvoiceSearchQuery] = useState('');
  const [manualInvoiceStatusFilter, setManualInvoiceStatusFilter] = useState<'Semua' | 'Lunas' | 'Pending'>('Semua');
  const [manualInvoiceTypeFilter, setManualInvoiceTypeFilter] = useState<string>('Semua');

  const [manualInvoiceForm, setManualInvoiceForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    paymentType: 'PUBLISHING_AND_PRINT' as 'PUBLISHING_FEE' | 'PUBLISHING_AND_PRINT' | 'AUTHOR_PRINT_ORDER' | 'STORE_ORDER' | 'CUSTOM_SERVICE' | 'CONSULTATION' | 'OTHER' | string,
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    bookTitle: '',
    paymentStatus: 'PENDING' as 'LUNAS' | 'VERIFIED' | 'PENDING' | 'Paid' | 'Pending',
    paymentMethod: 'Transfer Bank BCA',
    discount: 0,
    notes: '',
    items: [
      { description: 'Biaya Paket Penerbitan Buku', quantity: 1, unitPrice: 1500000 }
    ]
  });

  const handleOpenManualInvoiceModal = () => {
    setEditingInvoiceId(null);
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    setManualInvoiceForm({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      customerAddress: '',
      paymentType: 'PUBLISHING_AND_PRINT',
      invoiceNumber: `INV-MANUAL/FKP/${year}/${rand}`,
      invoiceDate: new Date().toISOString().split('T')[0],
      bookTitle: '',
      paymentStatus: 'PENDING',
      paymentMethod: 'Transfer Bank BCA',
      discount: 0,
      notes: '',
      items: [
        { description: 'Biaya Paket Penerbitan Buku', quantity: 1, unitPrice: 1500000 }
      ]
    });
    setShowManualInvoiceModal(true);
  };

  const handleEditManualInvoice = (invoice: InvoiceData) => {
    setEditingInvoiceId(invoice.id || invoice.invoiceNumber);
    setManualInvoiceForm({
      customerName: invoice.customerName,
      customerEmail: invoice.customerEmail || '',
      customerPhone: invoice.customerPhone || '',
      customerAddress: invoice.customerAddress || '',
      paymentType: (invoice.paymentType as any) || 'PUBLISHING_AND_PRINT',
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate ? new Date().toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      bookTitle: invoice.bookTitle || '',
      paymentStatus: (invoice.paymentStatus as any) || 'PENDING',
      paymentMethod: invoice.paymentMethod || 'Transfer Bank BCA',
      discount: invoice.discount || 0,
      notes: invoice.notes || '',
      items: invoice.items && invoice.items.length > 0 
        ? invoice.items.map(it => ({
            description: it.description,
            quantity: it.quantity,
            unitPrice: it.unitPrice
          }))
        : [{ description: 'Biaya Layanan Penerbitan', quantity: 1, unitPrice: invoice.totalAmount }]
    });
    setShowManualInvoiceModal(true);
  };

  const handleAddManualItem = () => {
    setManualInvoiceForm(prev => ({
      ...prev,
      items: [...prev.items, { description: 'Layanan Tambahan / Cetak', quantity: 1, unitPrice: 100000 }]
    }));
  };

  const handleRemoveManualItem = (index: number) => {
    setManualInvoiceForm(prev => ({
      ...prev,
      items: prev.items.filter((_, idx) => idx !== index)
    }));
  };

  const handleUpdateManualItem = (index: number, field: string, value: any) => {
    setManualInvoiceForm(prev => {
      const updatedItems = [...prev.items];
      updatedItems[index] = { ...updatedItems[index], [field]: value };
      return { ...prev, items: updatedItems };
    });
  };

  const handleDeleteManualInvoice = async (invId?: string, invNum?: string) => {
    if (!invId && !invNum) return;
    if (await notify.confirm(`Yakin ingin menghapus invoice #${invNum} dari riwayat?`)) {
      setManualInvoices(prev => prev.filter(inv => inv.id !== invId && inv.invoiceNumber !== invNum));
      if (onUpdateOrders) {
        onUpdateOrders(orders.filter(o => o.invoiceNumber !== invNum));
      }
    }
  };

  const handleToggleInvoiceStatus = (invId?: string, currentStatus?: string, invNumber?: string) => {
    const isNowPending = (currentStatus || '').toUpperCase() === 'PENDING';
    const newStatus = isNowPending ? 'VERIFIED' : 'PENDING';
    const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    const existsInLocal = manualInvoices.some(inv => inv.id === invId || inv.invoiceNumber === invId || (invNumber && inv.invoiceNumber === invNumber));
    if (existsInLocal) {
      setManualInvoices(prev => prev.map(inv => {
        if (inv.id === invId || inv.invoiceNumber === invId || (invNumber && inv.invoiceNumber === invNumber)) {
          return {
            ...inv,
            paymentStatus: newStatus as any,
            verifiedDate: newStatus === 'VERIFIED' ? todayStr : undefined
          };
        }
        return inv;
      }));
    } else {
      const targetInv = combinedManualInvoices.find(inv => inv.id === invId || (invNumber && inv.invoiceNumber === invNumber));
      if (targetInv) {
        setManualInvoices(prev => [
          {
            ...targetInv,
            paymentStatus: newStatus as any,
            verifiedDate: newStatus === 'VERIFIED' ? todayStr : undefined
          },
          ...prev
        ]);
      }
    }

    if (onUpdateOrders && invNumber) {
      const updatedOrders = orders.map(o => {
        if (o.invoiceNumber === invNumber) {
          return {
            ...o,
            paymentStatus: (newStatus === 'PENDING' ? 'Pending' : 'Paid') as BookOrder['paymentStatus'],
            invoiceSnapshot: o.invoiceSnapshot
              ? { ...o.invoiceSnapshot, paymentStatus: newStatus as any, verifiedDate: newStatus === 'VERIFIED' ? todayStr : undefined }
              : undefined
          };
        }
        return o;
      });
      onUpdateOrders(updatedOrders);
    }
  };

  const handleSubmitManualInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInvoiceForm.customerName.trim()) {
      notify.alert('Silakan masukkan nama pelanggan / penulis.');
      return;
    }
    if (manualInvoiceForm.items.length === 0) {
      notify.alert('Silakan tambahkan minimal 1 item tagihan.');
      return;
    }

    const subtotal = manualInvoiceForm.items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0),
      0
    );
    const totalAmount = Math.max(0, subtotal - (Number(manualInvoiceForm.discount) || 0));

    let formattedInvoiceDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    if (manualInvoiceForm.invoiceDate) {
      const parsed = new Date(manualInvoiceForm.invoiceDate);
      if (!isNaN(parsed.getTime())) {
        formattedInvoiceDate = parsed.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    }

    const invoiceRecord: InvoiceData = {
      id: editingInvoiceId || `inv-man-${Date.now()}`,
      invoiceNumber: manualInvoiceForm.invoiceNumber || `INV-MANUAL/FKP/${new Date().getFullYear()}/${Date.now().toString().slice(-4)}`,
      invoiceDate: formattedInvoiceDate,
      verifiedDate: manualInvoiceForm.paymentStatus !== 'PENDING' ? formattedInvoiceDate : undefined,
      customerName: manualInvoiceForm.customerName,
      customerEmail: manualInvoiceForm.customerEmail,
      customerPhone: manualInvoiceForm.customerPhone,
      customerAddress: manualInvoiceForm.customerAddress,
      paymentMethod: manualInvoiceForm.paymentMethod,
      paymentStatus: manualInvoiceForm.paymentStatus,
      items: manualInvoiceForm.items.map(it => ({
        description: it.description,
        quantity: Number(it.quantity) || 1,
        unitPrice: Number(it.unitPrice) || 0,
        total: (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0)
      })),
      subtotal,
      discount: Number(manualInvoiceForm.discount) || 0,
      totalAmount,
      paymentType: manualInvoiceForm.paymentType,
      bookTitle: manualInvoiceForm.bookTitle,
      notes: manualInvoiceForm.notes,
      updatedAt: new Date().toISOString()
    };

    if (editingInvoiceId) {
      // Update existing record in history (or insert if it came from orders)
      setManualInvoices(prev => {
        const exists = prev.some(inv => inv.id === editingInvoiceId || inv.invoiceNumber === invoiceRecord.invoiceNumber);
        if (exists) {
          return prev.map(inv =>
            (inv.id === editingInvoiceId || inv.invoiceNumber === invoiceRecord.invoiceNumber)
              ? invoiceRecord
              : inv
          );
        }
        return [invoiceRecord, ...prev];
      });
      notify.alert(`✓ Invoice #${invoiceRecord.invoiceNumber} berhasil diperbarui!`);
    } else {
      // Add new record to history
      invoiceRecord.createdAt = new Date().toISOString();
      setManualInvoices(prev => [invoiceRecord, ...prev]);
      notify.alert(`✓ Invoice Manual #${invoiceRecord.invoiceNumber} berhasil diterbitkan dan disimpan ke riwayat!`);
    }

    // Sync with order records if handler provided
    const dummyBook: Book = {
      id: 'custom-item',
      title: invoiceRecord.bookTitle || invoiceRecord.items[0]?.description || 'Layanan / Penjualan Custom',
      slug: 'custom-item',
      authorId: 'auth-custom',
      authorName: invoiceRecord.customerName,
      price: invoiceRecord.totalAmount,
      coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      categories: ['Umum'],
      category: 'Umum',
      synopsis: invoiceRecord.notes || 'Invoice Manual Faqih Publishing',
      pageCount: 100,
      bookSize: '14 x 20 cm',
      isbn: '-',
      publishYear: new Date().getFullYear(),
      rating: 5,
      reviewCount: 1,
      directBuyAvailable: true,
      stockCount: 100,
      soldCount: 1
    };

    const newOrderRecord: BookOrder = {
      id: `ord-man-${invoiceRecord.id || Date.now()}`,
      invoiceNumber: invoiceRecord.invoiceNumber,
      customerName: invoiceRecord.customerName,
      customerEmail: invoiceRecord.customerEmail || '',
      customerPhone: invoiceRecord.customerPhone || '',
      shippingAddress: invoiceRecord.customerAddress || '-',
      province: 'DI Yogyakarta',
      city: 'Yogyakarta',
      postalCode: '55000',
      courier: 'Pickup / Direct Express',
      courierCost: 0,
      shippingCost: 0,
      subtotal: invoiceRecord.subtotal,
      totalAmount: invoiceRecord.totalAmount,
      grandTotal: invoiceRecord.totalAmount,
      items: invoiceRecord.items.map((it, idx) => ({
        book: {
          ...dummyBook,
          id: `custom-item-${idx}`,
          title: it.description || dummyBook.title,
          price: it.unitPrice
        },
        quantity: it.quantity || 1
      })),
      paymentMethod: invoiceRecord.paymentMethod || 'Transfer Bank BCA',
      paymentStatus: invoiceRecord.paymentStatus === 'PENDING' ? 'Pending' : 'Paid',
      createdAt: invoiceRecord.createdAt || new Date().toISOString(),
      notes: `Invoice Manual (${invoiceRecord.paymentType}): ${invoiceRecord.notes || ''}`,
      invoiceSnapshot: invoiceRecord
    };

    if (onUpdateOrders) {
      const existingIdx = orders.findIndex(o => o.invoiceNumber === invoiceRecord.invoiceNumber);
      if (existingIdx >= 0) {
        const updated = [...orders];
        updated[existingIdx] = newOrderRecord;
        onUpdateOrders(updated);
      } else {
        onUpdateOrders([newOrderRecord, ...orders]);
      }
    }

    setShowManualInvoiceModal(false);
    setEditingInvoiceId(null);
    setActiveSubTab('manual_invoices');
    setInvoiceModalData(invoiceRecord);
  };

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'income_statement' | 'cash_flow' | 'expense_ledger' | 'auto_ledger' | 'royalty_ledger' | 'manual_invoices'>(
    userSession?.role === 'superadmin' ? 'overview' : 'manual_invoices'
  );
  const [periodFilter, setPeriodFilter] = useState<'semua' | 'bulan_ini' | 'bulan_lalu' | 'triwulan' | 'tahun_2026'>('semua');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [sourceFilter, setSourceFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Custom Expenses State
  const [customExpenses, setCustomExpenses] = useState<CustomExpenseRecord[]>(() => {
    try {
      const saved = localStorage.getItem('faqih_custom_expenses');
      return saved ? JSON.parse(saved) : INITIAL_CUSTOM_EXPENSES;
    } catch (e) {
      return INITIAL_CUSTOM_EXPENSES;
    }
  });

  // Modals state
  const [selectedReceiptUrl, setSelectedReceiptUrl] = useState<string | null>(null);
  const [selectedRecordForPayout, setSelectedRecordForPayout] = useState<RoyaltyRecord | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  // New Record Form Modal (Sales)
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [bookSearchQuery, setBookSearchQuery] = useState<string>('');
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [channel, setChannel] = useState<'whatsapp' | 'shopee' | 'google_play' | 'website' | 'harga_penulis' | 'konsinyasi'>('shopee');
  const [copiesSold, setCopiesSold] = useState<number>(50);
  const [unitPrice, setUnitPrice] = useState<number>(85000);
  const [royaltyRate, setRoyaltyRate] = useState<number>(20); // 20%
  const [bankAccount, setBankAccount] = useState('BCA - 8830192831 a.n. Penulis');

  // Expense Form Modal
  const [expCategory, setExpCategory] = useState<string>('Honor Freelance Editor/Desainer');
  const [expRecipient, setExpRecipient] = useState<string>('');
  const [expAmount, setExpAmount] = useState<number>(250000);
  const [expDate, setExpDate] = useState<string>('2026-07-28');
  const [expInvoice, setExpInvoice] = useState<string>('');
  const [expNote, setExpNote] = useState<string>('');

  // Helper date filter
  const isDateInPeriod = (dateStr?: string): boolean => {
    if (periodFilter === 'semua' || !dateStr) return true;
    const itemDate = new Date(dateStr);
    if (isNaN(itemDate.getTime())) return true;
    const now = new Date('2026-07-30T00:00:00Z');
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    if (periodFilter === 'bulan_ini') {
      return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
    }
    if (periodFilter === 'bulan_lalu') {
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      return itemDate.getMonth() === prevMonth && itemDate.getFullYear() === prevYear;
    }
    if (periodFilter === 'triwulan') {
      const qStartMonth = Math.floor(currentMonth / 3) * 3;
      return itemDate.getFullYear() === currentYear && itemDate.getMonth() >= qStartMonth && itemDate.getMonth() < qStartMonth + 3;
    }
    if (periodFilter === 'tahun_2026') {
      return itemDate.getFullYear() === 2026;
    }
    return true;
  };

  // Build Master Auto-Ingested Verified Transactions Ledger
  const autoIngestedTransactions = useMemo<AutoIngestedTransaction[]>(() => {
    const list: AutoIngestedTransaction[] = [];

    // 1. Ingest Verified Publishing Fees from Projects
    (projects || []).forEach(p => {
      if (p.publishingFeeStatus === 'Verified' || p.publishingFeeStatus === 'Paid' || p.publishingFeeReceiptUrl) {
        const foundPkg = packages.find(pkg => pkg.name.toLowerCase() === p.selectedPackage.toLowerCase());
        const pkgFee = p.publishingFeeAmount !== undefined ? p.publishingFeeAmount : (foundPkg?.price || 1500000);

        if (pkgFee > 0) {
          list.push({
            id: `tx-pkg-${p.id}`,
            sourceType: 'paket_terbit',
            sourceTitle: 'Pendapatan Paket Penerbitan Buku',
            invoiceNumber: `INV/PAKET/${p.projectNumber || p.id}`,
            payerName: p.authorName,
            payerEmail: p.authorEmail,
            payerPhone: p.authorPhone,
            date: p.updatedAt || p.startDate || '2026-07-22',
            grossAmount: pkgFee,
            category: `Biaya Paket Terbit (${p.selectedPackage})`,
            status: p.publishingFeeStatus === 'Verified' ? 'Verified' : 'Paid',
            receiptUrl: p.publishingFeeReceiptUrl,
            note: p.publishingFeeNote || 'Terverifikasi otomatis dari sistem pembayaran naskah.',
            rawProject: p
          });
        }
      }

      // 2. Ingest Verified Author Print Orders
      if ((p.authorPrintOrderStatus === 'Paid' || p.authorPrintOrderStatus === 'InProduction' || p.authorPrintOrderStatus === 'Shipped') && p.authorPrintOrderCopies) {
        const printTotal = p.authorPrintOrderTotalAmount || ((p.authorPrintOrderCopies || 0) * (p.authorPrintPricePerCopy || 30000));
        if (printTotal > 0) {
          list.push({
            id: `tx-print-${p.id}`,
            sourceType: 'cetak_penulis',
            sourceTitle: 'Pendapatan Cetak Ekstra Penulis',
            invoiceNumber: `INV/CETAK/${p.projectNumber || p.id}`,
            payerName: p.authorName,
            payerEmail: p.authorEmail,
            payerPhone: p.authorPhone,
            date: p.updatedAt || '2026-07-25',
            grossAmount: printTotal,
            category: `Cetak Ulang Penulis (${p.authorPrintOrderCopies} eksemplar @ Rp ${(p.authorPrintPricePerCopy || 30000).toLocaleString('id-ID')})`,
            status: 'Verified',
            receiptUrl: p.authorPrintOrderReceiptUrl || p.publishingFeeReceiptUrl,
            note: 'Order cetak ulang harga khusus penulis terkonfirmasi.',
            rawProject: p
          });
        }
      }
    });

    // 3. Ingest Paid Bookstore Orders (Web & Direct Checkout)
    (orders || []).forEach(o => {
      if (o.paymentStatus === 'Paid' || o.paymentStatus === 'Completed' || o.paymentStatus === 'Shipped') {
        const total = o.grandTotal || o.totalAmount || 0;
        if (total > 0) {
          const itemTitles = o.items.map(i => `${i.book.title} (${i.quantity}x)`).join(', ');
          list.push({
            id: `tx-ord-${o.id}`,
            sourceType: 'toko_buku',
            sourceTitle: 'Penjualan Buku Retail Website',
            invoiceNumber: o.invoiceNumber || o.id,
            payerName: o.customerName,
            payerEmail: o.customerEmail,
            payerPhone: o.customerPhone,
            date: o.createdAt ? o.createdAt.split('T')[0] : '2026-07-20',
            grossAmount: total,
            category: `Penjualan Toko: ${itemTitles}`,
            status: 'Verified',
            receiptUrl: o.paymentProofUrl,
            note: `Pengiriman via ${o.courier || 'JNE REG'} (${o.shippingAddress})`,
            rawOrder: o
          });
        }
      }
    });

    // 4. Ingest Omnichannel Royalty Sales Records
    (royalties || []).forEach(r => {
      if (r.totalGrossRevenue > 0) {
        list.push({
          id: `tx-roy-${r.id}`,
          sourceType: 'omnichannel',
          sourceTitle: `Penjualan Channel ${r.channel.toUpperCase()}`,
          invoiceNumber: `ROY-${r.id}`,
          payerName: `Konsumen ${r.channel.toUpperCase()}`,
          payerEmail: r.authorEmail,
          date: r.payoutDate && r.payoutDate !== '-' ? r.payoutDate : '2026-07-15',
          grossAmount: r.totalGrossRevenue,
          category: `Omnichannel: ${r.bookTitle} (${r.copiesSold} eks @ Rp ${r.unitPrice.toLocaleString('id-ID')})`,
          status: 'Verified',
          note: `Royalti Penulis: Rp ${r.authorRoyaltyAmount.toLocaleString('id-ID')} (${r.authorName})`
        });
      }
    });

    // Sort by Date Descending
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [projects, packages, orders, royalties]);

  // Filtered Auto Ingested Transactions by Date & Criteria
  const filteredAutoTransactions = useMemo(() => {
    return autoIngestedTransactions.filter(tx => {
      if (!isDateInPeriod(tx.date)) return false;
      if (sourceFilter !== 'Semua' && tx.sourceType !== sourceFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = tx.payerName.toLowerCase().includes(q);
        const matchTitle = tx.sourceTitle.toLowerCase().includes(q);
        const matchCategory = tx.category.toLowerCase().includes(q);
        const matchInv = tx.invoiceNumber.toLowerCase().includes(q);
        if (!matchName && !matchTitle && !matchCategory && !matchInv) return false;
      }
      return true;
    });
  }, [autoIngestedTransactions, periodFilter, sourceFilter, searchQuery]);

  // Core Financial Aggregations (Calculated dynamically)
  const financialTotals = useMemo(() => {
    // 1. Filtered Auto Ingested Revenue Streams
    const filteredTx = autoIngestedTransactions.filter(tx => isDateInPeriod(tx.date));

    // Revenue Breakdown
    const revPublishingFees = filteredTx.filter(t => t.sourceType === 'paket_terbit').reduce((s, t) => s + t.grossAmount, 0);
    const revAuthorPrint = filteredTx.filter(t => t.sourceType === 'cetak_penulis').reduce((s, t) => s + t.grossAmount, 0);
    const revBookStore = filteredTx.filter(t => t.sourceType === 'toko_buku' || t.sourceType === 'omnichannel').reduce((s, t) => s + t.grossAmount, 0);

    const totalGrossRevenue = revPublishingFees + revAuthorPrint + revBookStore;

    // 2. COGS / HPP (Beban Pokok Pendapatan)
    // HPP Percetakan: ~35% dari penjualan retail & 55% dari cetak ekstra penulis
    const cogsPrinting = Math.round((revBookStore * 0.32) + (revAuthorPrint * 0.55));
    // HPP ISBN & Hak Cipta: ~150,000 per paket terbit terverifikasi
    const verifiedProjectsCount = filteredTx.filter(t => t.sourceType === 'paket_terbit').length;
    const cogsIsbn = verifiedProjectsCount * 150000;
    // COGS Royalti Penulis: Hanya dihitung untuk penjualan umum retail (pembelian direct penulis royaltinya 0 karena sudah diskon HPP)
    const filteredRoyalties = (royalties || []).filter(r => isDateInPeriod(r.payoutDate && r.payoutDate !== '-' ? r.payoutDate : '2026-07-15'));
    const totalAuthorRoyalty = filteredRoyalties
      .filter(r => r.channel !== 'harga_penulis')
      .reduce((sum, r) => sum + (r.authorRoyaltyAmount || 0), 0);

    const totalCOGS = cogsPrinting + cogsIsbn + totalAuthorRoyalty;
    const grossProfit = totalGrossRevenue - totalCOGS;

    // 3. Beban Operasional (OpEx)
    // Honor Editorial & Designer Freelance: ~18% dari Pendapatan Biaya Terbit
    const opexFreelanceHonor = Math.round(revPublishingFees * 0.18);
    // Platform Merchant Gateway & Marketplace fees (Shopee/Google Play/QRIS ~ 3.5%)
    const opexMerchantFees = Math.round(revBookStore * 0.035);
    // Biaya Packing, Kardus, Bubble Wrap & Ekspedisi
    const opexPackagingLogistics = Math.round((revBookStore + revAuthorPrint) * 0.03);

    // Super Admin Input Custom OpEx
    const filteredCustomExpenses = customExpenses.filter(e => isDateInPeriod(e.date));
    const totalCustomOpEx = filteredCustomExpenses.reduce((s, e) => s + e.amount, 0);

    const totalOpEx = opexFreelanceHonor + opexMerchantFees + opexPackagingLogistics + totalCustomOpEx;

    // 4. Laba Bersih Operasional (Net Operating Profit)
    const netOperatingProfit = grossProfit - totalOpEx;
    const netProfitMargin = totalGrossRevenue > 0 ? ((netOperatingProfit / totalGrossRevenue) * 100).toFixed(1) : '0';

    // Royalty Payout Status
    const royaltyPaidAmount = filteredRoyalties
      .filter(r => r.channel !== 'harga_penulis' && r.payoutStatus === 'Lunas Ditransfer')
      .reduce((s, r) => s + (r.authorRoyaltyAmount || 0), 0);
    const royaltyPendingAmount = filteredRoyalties
      .filter(r => r.channel !== 'harga_penulis' && r.payoutStatus !== 'Lunas Ditransfer')
      .reduce((s, r) => s + (r.authorRoyaltyAmount || 0), 0);

    return {
      revPublishingFees,
      revAuthorPrint,
      revBookStore,
      totalGrossRevenue,
      cogsPrinting,
      cogsIsbn,
      totalAuthorRoyalty,
      totalCOGS,
      grossProfit,
      opexFreelanceHonor,
      opexMerchantFees,
      opexPackagingLogistics,
      totalCustomOpEx,
      totalOpEx,
      netOperatingProfit,
      netProfitMargin,
      royaltyPaidAmount,
      royaltyPendingAmount,
      transactionCount: filteredTx.length
    };
  }, [autoIngestedTransactions, royalties, customExpenses, periodFilter]);

  // Combine explicit royalty records with real-time bookstore orders & paid print discounts
  const combinedRoyaltyRecords = useMemo(() => {
    const list: RoyaltyRecord[] = [...(royalties || [])];

    // Ingest paid bookstore orders dynamically if not already in list
    (orders || []).forEach(order => {
      const isPaidOrder = order.paymentStatus === 'Paid' || order.paymentStatus === 'Completed' || order.paymentStatus === 'Shipped';
      if (!isPaidOrder) return;

      (order.items || []).forEach((item, idx) => {
        if (!item || !item.book) return;
        const b = item.book;
        const recId = `roy-ord-${order.id}-${idx}`;
        const alreadyExists = list.some(r => r.id === recId || (r.bookTitle.toLowerCase() === (b.title || '').toLowerCase() && r.copiesSold === item.quantity && r.totalGrossRevenue === item.quantity * b.price));

        if (!alreadyExists) {
          const copies = item.quantity || 1;
          const unitPrice = b.price || 85000;
          const gross = copies * unitPrice;
          const authorRoyalty = Math.round(gross * 0.20);
          const publisherProfit = gross - authorRoyalty;

          list.push({
            id: recId,
            projectId: b.projectId || 'p1',
            authorName: b.authorName || 'Penulis',
            authorEmail: b.authorEmail || `${(b.authorName || 'penulis').toLowerCase().replace(/\s+/g, '')}@email.com`,
            bookTitle: b.title,
            channel: 'website',
            copiesSold: copies,
            unitPrice: unitPrice,
            totalGrossRevenue: gross,
            authorRoyaltyAmount: authorRoyalty,
            publisherNetProfit: publisherProfit,
            payoutStatus: order.paymentStatus === 'Completed' ? 'Lunas Ditransfer' : 'Menunggu Pencairan',
            payoutDate: order.createdAt ? order.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
            bankAccountDetails: 'Pencairan Otomatis Website / Shopee'
          });
        }
      });
    });

    // Ingest paid extra print orders dynamically
    (projects || []).forEach(p => {
      const isPaidPrint = p.authorPrintOrderCopies && p.authorPrintOrderCopies > 0 &&
        ['Paid', 'InProduction', 'Shipped'].includes(p.authorPrintOrderStatus || '');

      if (isPaidPrint) {
        const recId = `roy-print-${p.id}`;
        const alreadyExists = list.some(r => r.id === recId || (r.projectId === p.id && r.channel === 'harga_penulis'));

        if (!alreadyExists) {
          const publicPrice = p.retailPrice || 85000;
          const authorPrice = p.authorPrintPricePerCopy || 45000;
          const copies = p.authorPrintOrderCopies || 20;
          const royaltyPerCopy = Math.max(0, publicPrice - authorPrice);
          const totalRoyalty = royaltyPerCopy * copies;

          list.push({
            id: recId,
            projectId: p.id,
            authorName: p.authorName || 'Penulis',
            authorEmail: p.authorEmail || '',
            bookTitle: p.title || 'Buku Penulis',
            channel: 'harga_penulis',
            copiesSold: copies,
            unitPrice: publicPrice,
            totalGrossRevenue: publicPrice * copies,
            authorRoyaltyAmount: totalRoyalty,
            publisherNetProfit: p.authorPrintOrderTotalAmount || (authorPrice * copies),
            payoutStatus: 'Terpotong Diskon Penulis',
            payoutDate: 'Terpotong di Pembayaran Cetak',
            bankAccountDetails: 'Langsung Terpotong Diskon Penulis'
          });
        }
      }
    });

    return list;
  }, [royalties, orders, projects]);

  // Royalty Records Filtered for Royalty Ledger Tab
  const filteredRoyalties = useMemo(() => {
    return combinedRoyaltyRecords.filter(r => {
      if (!isDateInPeriod(r.payoutDate && r.payoutDate !== '-' ? r.payoutDate : '2026-07-15')) return false;
      if (statusFilter !== 'Semua' && r.payoutStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return r.authorName.toLowerCase().includes(q) || r.bookTitle.toLowerCase().includes(q);
      }
      return true;
    });
  }, [combinedRoyaltyRecords, periodFilter, statusFilter, searchQuery]);

  // Manual Invoices Filtered for Manual Invoices History Tab
  const filteredManualInvoices = useMemo(() => {
    return (combinedManualInvoices || []).filter(inv => {
      // Search
      if (manualInvoiceSearchQuery.trim()) {
        const q = manualInvoiceSearchQuery.toLowerCase();
        const matchesNum = (inv.invoiceNumber || '').toLowerCase().includes(q);
        const matchesName = (inv.customerName || '').toLowerCase().includes(q);
        const matchesPhone = (inv.customerPhone || '').toLowerCase().includes(q);
        const matchesEmail = (inv.customerEmail || '').toLowerCase().includes(q);
        const matchesBook = (inv.bookTitle || '').toLowerCase().includes(q);
        const matchesItem = (inv.items || []).some(it => it.description.toLowerCase().includes(q));
        if (!matchesNum && !matchesName && !matchesPhone && !matchesEmail && !matchesBook && !matchesItem) {
          return false;
        }
      }

      // Status
      if (manualInvoiceStatusFilter === 'Lunas') {
        if (inv.paymentStatus === 'PENDING') return false;
      } else if (manualInvoiceStatusFilter === 'Pending') {
        if (inv.paymentStatus !== 'PENDING') return false;
      }

      // Type
      if (manualInvoiceTypeFilter !== 'Semua') {
        if (inv.paymentType !== manualInvoiceTypeFilter) return false;
      }

      return true;
    });
  }, [combinedManualInvoices, manualInvoiceSearchQuery, manualInvoiceStatusFilter, manualInvoiceTypeFilter]);

  const manualInvoiceStats = useMemo(() => {
    const totalCount = filteredManualInvoices.length;
    const totalGross = filteredManualInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    const paidInvoices = filteredManualInvoices.filter(inv => inv.paymentStatus !== 'PENDING');
    const paidCount = paidInvoices.length;
    const paidAmount = paidInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    const pendingInvoices = filteredManualInvoices.filter(inv => inv.paymentStatus === 'PENDING');
    const pendingCount = pendingInvoices.length;
    const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

    return {
      totalCount,
      totalGross,
      paidCount,
      paidAmount,
      pendingCount,
      pendingAmount
    };
  }, [filteredManualInvoices]);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expAmount || expAmount <= 0) {
      notify.alert('Silakan masukkan nominal pengeluaran yang valid');
      return;
    }
    const newExp: CustomExpenseRecord = {
      id: `exp-${Date.now()}`,
      date: expDate || new Date().toISOString().split('T')[0],
      category: expCategory,
      recipient: expRecipient.trim() || 'Vendor / Freelancer',
      amount: Number(expAmount),
      invoiceNumber: expInvoice.trim() || `EXP/${Date.now().toString().slice(-6)}`,
      note: expNote.trim()
    };
    const updated = [newExp, ...customExpenses];
    setCustomExpenses(updated);
    try { localStorage.setItem('faqih_custom_expenses', JSON.stringify(updated)); } catch (e) {}
    setShowExpenseModal(false);
    setExpRecipient('');
    setExpNote('');
    notify.alert('Pengeluaran operasional baru berhasil dicatat!');
  };

  const handleDeleteExpense = async (expId: string) => {
    if (await notify.confirm('Apakah Anda yakin ingin menghapus catatan pengeluaran ini?')) {
      const updated = customExpenses.filter(e => e.id !== expId);
      setCustomExpenses(updated);
      try { localStorage.setItem('faqih_custom_expenses', JSON.stringify(updated)); } catch (e) {}
    }
  };

  const handleResetFinancialData = async () => {
    if (await notify.confirm('Apakah Anda yakin ingin meriset seluruh data mockup keuangan, royalti, dan pengeluaran ke kondisi awal bersih?')) {
      try {
        localStorage.removeItem('faqih_custom_expenses');
        localStorage.removeItem('faqih_royalties');
        localStorage.removeItem('faqih_orders');
      } catch (e) {}
      setCustomExpenses(INITIAL_CUSTOM_EXPENSES);
      onUpdateRoyalties?.(INITIAL_ROYALTY_RECORDS);
      onUpdateOrders?.(INITIAL_ORDERS);
      notify.alert('Data mockup keuangan & royalti berhasil diriset ke kondisi bersih!');
    }
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName || !bookTitle) return;

    const gross = copiesSold * unitPrice;
    // Direct author orders (harga_penulis) do not pay out cash royalty because author got HPP discount
    const isAuthorDirectChannel = channel === 'harga_penulis';
    const authorAmount = isAuthorDirectChannel ? 0 : Math.round(gross * (royaltyRate / 100));
    const publisherProfit = Math.max(0, gross - authorAmount - Math.round(gross * 0.25));

    const foundBook = books.find(b => b.id === selectedBookId || b.title.toLowerCase() === bookTitle.toLowerCase());

    const newRec: RoyaltyRecord = {
      id: `roy-${Date.now()}`,
      projectId: foundBook?.projectId || 'p1',
      authorName,
      authorEmail: authorEmail.trim() || foundBook?.authorEmail || `${authorName.toLowerCase().replace(/\s+/g, '')}@email.com`,
      bookTitle,
      channel,
      copiesSold,
      unitPrice,
      totalGrossRevenue: gross,
      authorRoyaltyAmount: authorAmount,
      publisherNetProfit: publisherProfit,
      payoutStatus: 'Menunggu Pencairan',
      payoutDate: '-',
      bankAccountDetails: bankAccount
    };

    onUpdateRoyalties?.([newRec, ...(royalties || [])]);
    setShowAddModal(false);
    notify.alert('Rekam penjualan & royalti manual baru berhasil ditambahkan!');
  };

  const handleExecutePayout = (recId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const existingIndex = (royalties || []).findIndex(r => r.id === recId);

    if (existingIndex >= 0) {
      const updated = (royalties || []).map(r => {
        if (r.id === recId) {
          return {
            ...r,
            payoutStatus: 'Lunas Ditransfer',
            payoutDate: today
          };
        }
        return r;
      });
      onUpdateRoyalties?.(updated);
    } else {
      // Find from combinedRoyaltyRecords
      const foundDynamic = combinedRoyaltyRecords.find(r => r.id === recId);
      if (foundDynamic) {
        const confirmedRec: RoyaltyRecord = {
          ...foundDynamic,
          payoutStatus: 'Lunas Ditransfer',
          payoutDate: today
        };
        onUpdateRoyalties?.([confirmedRec, ...(royalties || [])]);
      }
    }

    setSelectedRecordForPayout(null);
    notify.alert('Status pembayaran royalti berhasil diubah menjadi Lunas Ditransfer!');
  };

  // Export Financial Ledger CSV
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID Transaksi,Jenis Sumber,Invoice/No Ref,Pembayar/Penulis,Tanggal,Kategori,Nominal (Rp),Status,Catatan\n";

    filteredAutoTransactions.forEach(t => {
      const row = [
        t.id,
        `"${t.sourceTitle}"`,
        `"${t.invoiceNumber}"`,
        `"${t.payerName}"`,
        t.date,
        `"${t.category}"`,
        t.grossAmount,
        t.status,
        `"${t.note || ''}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Keuangan_Faqih_Publishing_${periodFilter}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Financial Report
  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pt-4">
      
      {/* Printable Report Header Notice (Visible Only in Print Mode) */}
      <div className="hidden print:block space-y-4 p-8 bg-white text-black text-left">
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
          <div>
            <h1 className="text-2xl font-serif font-black uppercase tracking-wider text-slate-900">
              {siteCMS?.companyLegalName || 'CV FAQIH KARYA PUBLISHING'}
            </h1>
            <p className="text-xs text-slate-600 font-mono">Penerbitan Buku, Cetak, Percetakan & Layanan Self Publishing Resmi Perpusnas RI</p>
            <p className="text-xs text-slate-600">
              Alamat: {siteCMS?.address || siteCMS?.footerAddress || 'Jl. Kebun Sari, Kompleks Kampung Peradaban, Ruko No.3, Petobo, Palu Selatan, Palu, Sulawesi Tengah'} | Telp/WA: {siteCMS?.whatsappNumber || siteCMS?.phone || '085155317760'}
            </p>
          </div>
          <div className="text-right">
            <span className="px-3 py-1 bg-slate-100 border border-slate-300 text-xs font-bold uppercase rounded">LAPORAN KEUANGAN RESMI</span>
            <p className="text-xs text-slate-500 mt-1">Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
      </div>

      {/* TOP EXECUTIVE HEADER */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 print:hidden">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              isSuperAdmin 
                ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300' 
                : 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-300'
            }`}>
              <ShieldCheck className="w-3.5 h-3.5" />
              {isSuperAdmin ? '👑 Akses Super Admin (Laporan Laba Rugi & OpEx)' : '👤 Admin Operasional (Input Penjualan & Penerimaan)'}
            </span>
            <span className="text-xs text-slate-400 font-mono">CV Faqih Karya Publishing</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Laporan Keuangan & Rekapitulasi Omset Multi-Stream
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Sistem akuntansi terintegrasi otomatis: Menginput secara real-time pembayaran Paket Terbit terverifikasi, Order Cetak Penulis, dan Penjualan Retail Toko Buku.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleResetFinancialData}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-rose-950/40 border border-slate-700 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 font-bold text-xs transition-all flex items-center gap-1.5 shadow"
            title="Reset data mockup keuangan & royalti ke kondisi bersih"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>Reset Data Mockup</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition-all flex items-center gap-1.5 shadow"
            title="Ekspor data ledger ke file Excel CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={handlePrintReport}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition-all flex items-center gap-1.5 shadow"
            title="Cetak atau simpan laporan ke PDF"
          >
            <Printer className="w-3.5 h-3.5 text-sky-400" />
            <span>Cetak PDF</span>
          </button>

          <button
            onClick={handleOpenManualInvoiceModal}
            className="px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-sky-600/20"
          >
            <Receipt className="w-4 h-4" />
            <span>+ Buat Invoice Manual</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setShowExpenseModal(true)}
              className="px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-purple-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>+ Input Pengeluaran</span>
            </button>
          )}

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Input Penjualan</span>
          </button>
        </div>
      </div>

      {/* FILTER PERIODE & CONTROL BAR */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg print:hidden">
        
        {/* Period Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            Periode:
          </span>
          {[
            { id: 'semua', label: 'Semua Waktu' },
            { id: 'bulan_ini', label: 'Bulan Ini' },
            { id: 'bulan_lalu', label: 'Bulan Lalu' },
            { id: 'triwulan', label: 'Triwulan Ini' },
            { id: 'tahun_2026', label: 'Tahun 2026' }
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setPeriodFilter(p.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                periodFilter === p.id 
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
                  : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Sub-Tab Navigation Bar */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 shrink-0 overflow-x-auto">
          {[
            { id: 'overview', label: 'Ringkasan Eksekutif', icon: PieChart, superOnly: true },
            { id: 'income_statement', label: 'Laba Rugi (P&L)', icon: FileText, superOnly: true },
            { id: 'cash_flow', label: 'Arus Kas', icon: Landmark, superOnly: true },
            { id: 'manual_invoices', label: 'Riwayat Invoice Manual', icon: FileCheck, badge: combinedManualInvoices.length },
            { id: 'expense_ledger', label: 'Pengeluaran (OpEx)', icon: ArrowDownRight, superOnly: true, badge: customExpenses.length },
            { id: 'auto_ledger', label: 'Pembayaran Terverifikasi', icon: Receipt, badge: filteredAutoTransactions.length },
            { id: 'royalty_ledger', label: 'Royalti Penulis', icon: Wallet }
          ]
            .filter(tab => isSuperAdmin || !tab.superOnly)
            .map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                    activeSubTab === tab.id
                      ? 'bg-slate-800 text-white shadow border border-slate-700'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-amber-400" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </div>

      </div>

      {/* KPI METRICS SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:grid-cols-4">
        
        {/* Total Omset Kotor */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Omset Kotor Terverifikasi</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-2xl font-black text-emerald-400">
            Rp {financialTotals.totalGrossRevenue.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-slate-400 flex items-center gap-1">
            <span className="text-emerald-400 font-bold">3 Stream:</span> Biaya Terbit + Book Sales + Cetak
          </p>
        </div>

        {/* Pendapatan Biaya Paket Terbit */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Pendapatan Biaya Terbit (Paket)</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <p className="font-serif text-2xl font-black text-purple-400">
            Rp {financialTotals.revPublishingFees.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-slate-400">Ter-input otomatis dari proyek naskah</p>
        </div>

        {/* Laba Bersih Operasional */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-2xl group-hover:bg-sky-500/10 transition-all" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Laba Bersih Operasional (Net)</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <p className="font-serif text-2xl font-black text-sky-400">
            Rp {financialTotals.netOperatingProfit.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-sky-300 font-mono">
            Net Margin: {financialTotals.netProfitMargin}% (EBT)
          </p>
        </div>

        {/* Royalti Penulis Terhutang & Lunas */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Pool Royalti Hak Penulis</span>
            <BarChart3 className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-2xl font-black text-amber-400">
            Rp {financialTotals.totalAuthorRoyalty.toLocaleString('id-ID')}
          </p>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="text-emerald-400">Lunas: Rp {financialTotals.royaltyPaidAmount.toLocaleString('id-ID')}</span>
            <span className="text-amber-300">Pending: Rp {financialTotals.royaltyPendingAmount.toLocaleString('id-ID')}</span>
          </div>
        </div>

      </div>

      {/* SUB-TAB 1: OVERVIEW / RINGKASAN EKSEKUTIF */}
      {activeSubTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Revenue Breakdown by Source */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-amber-400" />
                  Struktur Pendapatan Menurut Sumber (3 Major Streams)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Kontribusi dari Biaya Terbit Paket Penulis, Penjualan Buku Retail, dan Order Cetak Ekstra Penulis.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono">
                Terverifikasi Sistem
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Stream 1: Paket Penerbitan */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-purple-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[11px] font-bold">
                    Stream 1: Biaya Terbit
                  </span>
                  <Layers className="w-4 h-4 text-purple-400" />
                </div>
                <h4 className="text-sm font-bold text-slate-200">Paket Penerbitan Buku</h4>
                <p className="font-serif text-2xl font-extrabold text-purple-400">
                  Rp {financialTotals.revPublishingFees.toLocaleString('id-ID')}
                </p>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-purple-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${financialTotals.totalGrossRevenue > 0 ? (financialTotals.revPublishingFees / financialTotals.totalGrossRevenue) * 100 : 0}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Porsi: {financialTotals.totalGrossRevenue > 0 ? Math.round((financialTotals.revPublishingFees / financialTotals.totalGrossRevenue) * 100) : 0}% dari total omset.
                </p>
              </div>

              {/* Stream 2: Book Sales */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                    Stream 2: Retail & Marketplace
                  </span>
                  <ShoppingBag className="w-4 h-4 text-emerald-400" />
                </div>
                <h4 className="text-sm font-bold text-slate-200">Penjualan Buku (Omnichannel)</h4>
                <p className="font-serif text-2xl font-extrabold text-emerald-400">
                  Rp {financialTotals.revBookStore.toLocaleString('id-ID')}
                </p>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${financialTotals.totalGrossRevenue > 0 ? (financialTotals.revBookStore / financialTotals.totalGrossRevenue) * 100 : 0}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Porsi: {financialTotals.totalGrossRevenue > 0 ? Math.round((financialTotals.revBookStore / financialTotals.totalGrossRevenue) * 100) : 0}% dari total omset.
                </p>
              </div>

              {/* Stream 3: Author Print Extra */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-sky-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-bold">
                    Stream 3: Order Cetak
                  </span>
                  <Printer className="w-4 h-4 text-sky-400" />
                </div>
                <h4 className="text-sm font-bold text-slate-200">Cetak Ekstra Penulis</h4>
                <p className="font-serif text-2xl font-extrabold text-sky-400">
                  Rp {financialTotals.revAuthorPrint.toLocaleString('id-ID')}
                </p>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-sky-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${financialTotals.totalGrossRevenue > 0 ? (financialTotals.revAuthorPrint / financialTotals.totalGrossRevenue) * 100 : 0}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Porsi: {financialTotals.totalGrossRevenue > 0 ? Math.round((financialTotals.revAuthorPrint / financialTotals.totalGrossRevenue) * 100) : 0}% dari total omset.
                </p>
              </div>

            </div>
          </div>

          {/* Quick Auto Ingested Preview Table */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-emerald-400" />
                  Transaksi Pembayaran Otomatis Terbaru (Terverifikasi)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Menampilkan pembayaran yang otomatis masuk ke pembukuan dari modul portal penulis & toko buku.
                </p>
              </div>
              <button
                onClick={() => setActiveSubTab('auto_ledger')}
                className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-all flex items-center gap-1"
              >
                <span>Lihat Semua ({filteredAutoTransactions.length})</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Sumber Transaksi</th>
                    <th className="py-3 px-4">No. Invois / Ref</th>
                    <th className="py-3 px-4">Pembayar / Penulis</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Nominal</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredAutoTransactions.slice(0, 5).map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-800/40 transition-all">
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          tx.sourceType === 'paket_terbit' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                          tx.sourceType === 'cetak_penulis' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' :
                          tx.sourceType === 'toko_buku' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {tx.sourceTitle}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-amber-300 font-semibold">{tx.invoiceNumber}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">{tx.payerName}</p>
                        <p className="text-[10px] text-slate-500">{tx.category}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">{tx.date}</td>
                      <td className="py-3.5 px-4 font-serif font-bold text-emerald-400 text-sm">
                        Rp {tx.grossAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Terverifikasi Lunas</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 2: LAPORAN LABA RUGI (INCOME STATEMENT / P&L) */}
      {activeSubTab === 'income_statement' && (
        <div className="p-6 sm:p-10 rounded-3xl bg-slate-900 border border-slate-800 space-y-8 shadow-2xl animate-fadeIn print:bg-white print:text-black print:p-0 print:border-none">
          
          {/* Header Statement */}
          <div className="border-b border-slate-800 pb-6 text-center space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-black text-white uppercase tracking-wider print:text-black">
              LAPORAN LABA RUGI OPERASIONAL
            </h2>
            <p className="text-xs font-mono text-amber-400 print:text-slate-700">CV FAQIH KARYA PUBLISHING</p>
            <p className="text-xs text-slate-400 print:text-slate-600">
              Periode Laporan: <strong className="text-white print:text-black uppercase">{periodFilter.replace('_', ' ')}</strong> (Diperbarui Real-time)
            </p>
          </div>

          {/* Income Statement Table */}
          <div className="space-y-6 font-sans">
            
            {/* SECTION I: PENDAPATAN USAHA */}
            <div className="space-y-3">
              <div className="p-3 bg-slate-800/80 border-l-4 border-emerald-500 rounded-r-lg font-bold text-sm text-emerald-300 print:bg-slate-100 print:text-black">
                I. PENDAPATAN USAHA (REVENUE)
              </div>
              
              <div className="pl-4 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">1.1 Pendapatan Paket Penerbitan Buku (Biaya Terbit Penulis)</span>
                  <span className="font-mono text-slate-200 font-bold print:text-black">Rp {financialTotals.revPublishingFees.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">1.2 Pendapatan Penjualan Buku Retail (Website & Marketplace)</span>
                  <span className="font-mono text-slate-200 font-bold print:text-black">Rp {financialTotals.revBookStore.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">1.3 Pendapatan Order Cetak Ekstra Penulis (Harga Khusus)</span>
                  <span className="font-mono text-slate-200 font-bold print:text-black">Rp {financialTotals.revAuthorPrint.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex justify-between p-3 bg-slate-950 rounded-xl font-bold text-sm text-emerald-400 border border-emerald-500/30 print:bg-slate-200 print:text-black">
                <span>JUMLAH PENDAPATAN USAHA (GROSS REVENUE)</span>
                <span className="font-serif text-base">Rp {financialTotals.totalGrossRevenue.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {/* SECTION II: BEBAN POKOK PENDAPATAN (HPP / COGS) */}
            <div className="space-y-3">
              <div className="p-3 bg-slate-800/80 border-l-4 border-amber-500 rounded-r-lg font-bold text-sm text-amber-300 print:bg-slate-100 print:text-black">
                II. BEBAN POKOK PENDAPATAN (HPP / COGS)
              </div>
              
              <div className="pl-4 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">2.1 HPP Percetakan Vendor, Kertas & Bahan Buku</span>
                  <span className="font-mono text-red-400 font-bold print:text-black">(Rp {financialTotals.cogsPrinting.toLocaleString('id-ID')})</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">2.2 HPP Layanan Legalitas ISBN & Hak Cipta Perpusnas</span>
                  <span className="font-mono text-red-400 font-bold print:text-black">(Rp {financialTotals.cogsIsbn.toLocaleString('id-ID')})</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">2.3 Beban Komisi & Hak Royalti Penulis</span>
                  <span className="font-mono text-red-400 font-bold print:text-black">(Rp {financialTotals.totalAuthorRoyalty.toLocaleString('id-ID')})</span>
                </div>
              </div>

              <div className="flex justify-between p-3 bg-slate-950 rounded-xl font-bold text-sm text-amber-400 border border-amber-500/30 print:bg-slate-200 print:text-black">
                <span>JUMLAH BEBAN POKOK PENDAPATAN (TOTAL COGS)</span>
                <span className="font-serif text-base">(Rp {financialTotals.totalCOGS.toLocaleString('id-ID')})</span>
              </div>
            </div>

            {/* SECTION III: LABA KOTOR */}
            <div className="flex justify-between p-4 bg-slate-800 border border-slate-700 rounded-2xl font-black text-base text-white print:bg-slate-300 print:text-black">
              <span>III. LABA KOTOR (GROSS PROFIT)</span>
              <span className="font-serif text-lg text-emerald-400 print:text-black">Rp {financialTotals.grossProfit.toLocaleString('id-ID')}</span>
            </div>

            {/* SECTION IV: BEBAN OPERASIONAL (OPEX) */}
            <div className="space-y-3">
              <div className="p-3 bg-slate-800/80 border-l-4 border-sky-500 rounded-r-lg font-bold text-sm text-sky-300 print:bg-slate-100 print:text-black">
                IV. BEBAN OPERASIONAL (OPERATIONAL EXPENSES / OPEX)
              </div>
              
              <div className="pl-4 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">4.1 Honor Substantive Editor, Layout Artist & Desainer Cover</span>
                  <span className="font-mono text-red-400 font-bold print:text-black">(Rp {financialTotals.opexFreelanceHonor.toLocaleString('id-ID')})</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">4.2 Fee Merchant Payment Gateway & Potongan Marketplace</span>
                  <span className="font-mono text-red-400 font-bold print:text-black">(Rp {financialTotals.opexMerchantFees.toLocaleString('id-ID')})</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 print:border-slate-200">
                  <span className="text-slate-300 print:text-black">4.3 Biaya Packing Kardus, Plastik Shrink & Logistik Pengiriman</span>
                  <span className="font-mono text-red-400 font-bold print:text-black">(Rp {financialTotals.opexPackagingLogistics.toLocaleString('id-ID')})</span>
                </div>
              </div>

              <div className="flex justify-between p-3 bg-slate-950 rounded-xl font-bold text-sm text-sky-400 border border-sky-500/30 print:bg-slate-200 print:text-black">
                <span>JUMLAH BEBAN OPERASIONAL (TOTAL OPEX)</span>
                <span className="font-serif text-base">(Rp {financialTotals.totalOpEx.toLocaleString('id-ID')})</span>
              </div>
            </div>

            {/* SECTION V: LABA BERSIH OPERASIONAL */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border-2 border-emerald-500 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl print:bg-slate-300 print:border-black">
              <div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider print:hidden">
                  NET OPERATING PROFIT
                </span>
                <h3 className="font-serif text-xl font-black text-white mt-1 print:text-black">
                  V. LABA BERSIH OPERASIONAL (EBT)
                </h3>
              </div>
              <div className="text-right">
                <p className="font-serif text-3xl font-black text-emerald-400 print:text-black">
                  Rp {financialTotals.netOperatingProfit.toLocaleString('id-ID')}
                </p>
                <p className="text-xs text-emerald-300 font-mono print:text-black">Net Margin: {financialTotals.netProfitMargin}%</p>
              </div>
            </div>

          </div>

          {/* Audit Signature Block (Visible in Print) */}
          <div className="hidden print:grid grid-cols-2 gap-8 pt-12 border-t border-slate-300 text-center text-xs">
            <div>
              <p className="font-bold">Disiapkan Oleh,</p>
              <div className="h-20" />
              <p className="font-bold underline">Manajer Keuangan & Akuntansi</p>
              <p className="text-slate-500">CV Faqih Karya Publishing</p>
            </div>
            <div>
              <p className="font-bold">Disetujui Oleh,</p>
              <div className="h-20" />
              <p className="font-bold underline">Direktur Utama / Owner</p>
              <p className="text-slate-500">CV Faqih Karya Publishing</p>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 3: LAPORAN ARUS KAS (CASH FLOW STATEMENT) */}
      {activeSubTab === 'cash_flow' && (
        <div className="p-6 sm:p-10 rounded-3xl bg-slate-900 border border-slate-800 space-y-8 shadow-2xl animate-fadeIn">
          <div className="border-b border-slate-800 pb-6">
            <h2 className="font-serif text-2xl font-bold text-white flex items-center gap-2">
              <Landmark className="w-6 h-6 text-amber-400" />
              Laporan Arus Kas Operasional (Cash Flow Statement)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Penerimaan arus kas masuk dari penulis/pembeli dan pengeluaran arus kas keluar operasional redaksi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* CASH INFLOWS */}
            <div className="p-6 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-emerald-400 text-sm flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                  ARUS KAS MASUK (INFLOWS)
                </h3>
                <span className="text-xs text-slate-400 font-mono">Penerimaan Realisasi</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-300">Penerimaan Biaya Paket Penerbitan Penulis</span>
                  <span className="font-bold text-emerald-400">Rp {financialTotals.revPublishingFees.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-300">Penerimaan Penjualan Buku Retail & Marketplace</span>
                  <span className="font-bold text-emerald-400">Rp {financialTotals.revBookStore.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-300">Penerimaan Order Cetak Ekstra Penulis</span>
                  <span className="font-bold text-emerald-400">Rp {financialTotals.revAuthorPrint.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex justify-between p-3 bg-slate-900 rounded-xl font-bold text-sm text-emerald-300 border border-emerald-500/30">
                <span>TOTAL ARUS KAS MASUK</span>
                <span>Rp {financialTotals.totalGrossRevenue.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {/* CASH OUTFLOWS */}
            <div className="p-6 rounded-2xl bg-slate-950/80 border border-red-500/30 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-red-400 text-sm flex items-center gap-2">
                  <ArrowDownRight className="w-4 h-4 text-red-400" />
                  ARUS KAS KELUAR (OUTFLOWS)
                </h3>
                <span className="text-xs text-slate-400 font-mono">Pengeluaran Operasional</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-300">Pembayaran Transfer Royalti Penulis</span>
                  <span className="font-bold text-red-400">Rp {financialTotals.royaltyPaidAmount.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-300">Pembayaran Percetakan Vendor & Kertas</span>
                  <span className="font-bold text-red-400">Rp {financialTotals.cogsPrinting.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-300">Pembayaran Honor Editor & Desainer Freelance</span>
                  <span className="font-bold text-red-400">Rp {financialTotals.opexFreelanceHonor.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex justify-between p-3 bg-slate-900 rounded-xl font-bold text-sm text-red-300 border border-red-500/30">
                <span>TOTAL ARUS KAS KELUAR</span>
                <span>Rp {(financialTotals.royaltyPaidAmount + financialTotals.cogsPrinting + financialTotals.opexFreelanceHonor).toLocaleString('id-ID')}</span>
              </div>
            </div>

          </div>

          {/* NET CASH BALANCE */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950 via-slate-900 to-slate-900 border border-amber-500/40 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold uppercase text-amber-400">SALDO KAS BERSIH OPERASIONAL</p>
              <p className="text-xs text-slate-400">Total penerimaan dikurangi total pengeluaran terealisasi.</p>
            </div>
            <p className="font-serif text-3xl font-black text-amber-400">
              Rp {(financialTotals.totalGrossRevenue - (financialTotals.royaltyPaidAmount + financialTotals.cogsPrinting + financialTotals.opexFreelanceHonor)).toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: MASTER LEDGER PEMBAYARAN TERVERIFIKASI (AUTO INGESTED) */}
      {activeSubTab === 'auto_ledger' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl animate-fadeIn">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-400" />
                Ledger Pembayaran Terverifikasi (Ter-input Otomatis)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Seluruh transaksi yang terverifikasi lunas secara otomatis tercatat di pembukuan keuangan perusahaan.
              </p>
            </div>

            {/* Source Category Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              {[
                { id: 'Semua', label: 'Semua Sumber' },
                { id: 'paket_terbit', label: 'Biaya Terbit' },
                { id: 'toko_buku', label: 'Toko Buku Website' },
                { id: 'cetak_penulis', label: 'Cetak Penulis' },
                { id: 'omnichannel', label: 'Omnichannel' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setSourceFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    sourceFilter === f.id
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Control */}
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Cari pembayar, no. invois, atau kategori..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500 transition-all"
            />
          </div>

          {/* Table Ledger */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">No. Invois / Ref</th>
                  <th className="py-3.5 px-4">Sumber Transaksi</th>
                  <th className="py-3.5 px-4">Pembayar / Penulis</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Nominal</th>
                  <th className="py-3.5 px-4">Verifikasi</th>
                  <th className="py-3.5 px-4 text-right">Aksi Invoice & Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredAutoTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                      Tidak ada transaksi terverifikasi yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredAutoTransactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-800/40 transition-all">
                      <td className="py-3.5 px-4 font-mono text-amber-300 font-semibold">
                        <button
                          type="button"
                          onClick={() => setInvoiceModalData(buildInvoiceFromTransaction(tx))}
                          className="text-left hover:underline flex items-center gap-1"
                          title="Klik untuk melihat & mengunduh Invoice (PDF / Gambar)"
                        >
                          <span>{tx.invoiceNumber}</span>
                          <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          tx.sourceType === 'paket_terbit' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                          tx.sourceType === 'cetak_penulis' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' :
                          tx.sourceType === 'toko_buku' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {tx.sourceTitle}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">{tx.payerName}</p>
                        <p className="text-[10px] text-slate-500">{tx.category}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">{tx.date}</td>
                      <td className="py-3.5 px-4 font-serif font-bold text-emerald-400 text-sm">
                        Rp {tx.grossAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>Terverifikasi Lunas</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setInvoiceModalData(buildInvoiceFromTransaction(tx))}
                            className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 text-[11px] font-bold transition-all flex items-center gap-1"
                            title="Lihat Invoice & Unduh PDF / Gambar"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>PDF / Gambar</span>
                          </button>

                          {tx.receiptUrl && (
                            <button
                              type="button"
                              onClick={() => setSelectedReceiptUrl(tx.receiptUrl || null)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-[11px] font-bold transition-all flex items-center gap-1"
                              title="Lihat Lampiran Bukti Transfer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Bukti</span>
                            </button>
                          )}

                          <button
                            onClick={async () => {
                              if (await notify.confirm(`Apakah Anda yakin ingin menghapus transaksi keuangan ${tx.invoiceNumber} (${tx.payerName}) ini secara manual?`)) {
                                if (tx.rawOrder && onDeleteOrder) {
                                  onDeleteOrder(tx.rawOrder.id);
                                } else if (onDeleteRoyalty && tx.id) {
                                  onDeleteRoyalty(tx.id);
                                } else {
                                  notify.alert('Transaksi berhasil dihapus.');
                                }
                              }
                            }}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors"
                            title="Hapus Transaksi Keuangan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* SUB-TAB 4: PENGELUARAN OPERASIONAL (OPEX) - SUPER ADMIN ONLY */}
      {activeSubTab === 'expense_ledger' && isSuperAdmin && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <ArrowDownRight className="w-5 h-5 text-purple-400" />
                Ledger Pengeluaran Operasional & Modal (Super Admin)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Pencatatan beban operasional manual: Honor freelance, cetak vendor, ISBN Perpusnas, biaya packing, & utility.
              </p>
            </div>
            <button
              onClick={() => setShowExpenseModal(true)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah Pengeluaran Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Total Pengeluaran Manual Dicatat:</span>
              <p className="font-serif text-xl font-bold text-purple-400">
                Rp {financialTotals.totalCustomOpEx.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Estimasi Honor Freelance:</span>
              <p className="font-serif text-xl font-bold text-sky-400">
                Rp {financialTotals.opexFreelanceHonor.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Total Akumulasi OpEx:</span>
              <p className="font-serif text-xl font-bold text-amber-400">
                Rp {financialTotals.totalOpEx.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">No. Invois / Ref</th>
                  <th className="py-3.5 px-4">Kategori Pengeluaran</th>
                  <th className="py-3.5 px-4">Penerima / Vendor</th>
                  <th className="py-3.5 px-4">Catatan</th>
                  <th className="py-3.5 px-4">Nominal (Rp)</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {customExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                      Belum ada catatan pengeluaran operasional.
                    </td>
                  </tr>
                ) : (
                  customExpenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-slate-800/40 transition-all">
                      <td className="py-3.5 px-4 font-mono text-slate-400">{exp.date}</td>
                      <td className="py-3.5 px-4 font-mono text-purple-300 font-semibold">{exp.invoiceNumber}</td>
                      <td className="py-3.5 px-4 font-bold text-white">{exp.category}</td>
                      <td className="py-3.5 px-4 text-slate-300">{exp.recipient}</td>
                      <td className="py-3.5 px-4 text-slate-400 italic">{exp.note || '-'}</td>
                      <td className="py-3.5 px-4 font-serif font-bold text-rose-400 text-sm">
                        Rp {exp.amount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteExpense(exp.id)}
                          className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[10px] font-bold transition-all"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: REKAPITULASI ROYALTI PENULIS & PAYOUTS */}
      {activeSubTab === 'royalty_ledger' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl animate-fadeIn">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-amber-400" />
                Rekapitulasi Royalti Penulis & Status Pencairan
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Kelola hak royalti penulis berdasarkan penjualan buku dari berbagai saluran dan eksekusi pencairan.
              </p>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              {['Semua', 'Menunggu Pencairan', 'Lunas Ditransfer'].map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    statusFilter === st
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Table Royalty Ledger */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Penulis & Buku</th>
                  <th className="py-3.5 px-4">Saluran</th>
                  <th className="py-3.5 px-4">Eksemplar</th>
                  <th className="py-3.5 px-4">Omset Kotor</th>
                  <th className="py-3.5 px-4">Hak Royalti (Rp)</th>
                  <th className="py-3.5 px-4">Status Transfer</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredRoyalties.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                      Tidak ada catatan royalti yang sesuai.
                    </td>
                  </tr>
                ) : (
                  filteredRoyalties.map(r => (
                    <tr key={r.id} className="hover:bg-slate-800/40 transition-all">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">{r.authorName}</p>
                        <p className="text-[11px] text-amber-300 font-serif">{r.bookTitle}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-bold uppercase">
                          {r.channel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono">{r.copiesSold} eks</td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">Rp {r.totalGrossRevenue.toLocaleString('id-ID')}</td>
                      <td className="py-3.5 px-4 font-serif font-bold text-amber-400 text-sm">
                        Rp {r.authorRoyaltyAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4">
                        {r.payoutStatus === 'Lunas Ditransfer' ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Lunas ({r.payoutDate})</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-bold flex items-center gap-1 w-fit">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>Menunggu Pencairan</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {r.payoutStatus !== 'Lunas Ditransfer' ? (
                          <button
                            onClick={() => setSelectedRecordForPayout(r)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold transition-all flex items-center gap-1 ml-auto shadow"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Transfer Royalti</span>
                          </button>
                        ) : (
                          <span className="text-slate-500 text-[10px] italic">Lunas</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* SUB-TAB 6: RIWAYAT PEMBUATAN INVOICE MANUAL (EDITABLE HISTORY) */}
      {activeSubTab === 'manual_invoices' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl animate-fadeIn">
          
          {/* Header & New Invoice Button */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <FileCheck className="w-3.5 h-3.5" />
                  Modul Invoice Manual
                </span>
                <span className="text-slate-400 text-xs font-medium">
                  • {combinedManualInvoices.length} Invoice Tersimpan
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                Riwayat & Arsip Invoice Manual
              </h3>
              <p className="text-xs text-slate-400 max-w-2xl">
                Daftar seluruh invoice resmi yang diterbitkan secara manual. Anda dapat mengedit rincian tagihan, memperbarui status lunas, mengunduh file PDF resolusi tinggi, atau mengirimkan nota tagihan ke WhatsApp penulis/pelanggan.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleOpenManualInvoiceModal}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-sky-500/25 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>+ Terbitkan Invoice Baru</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Total Seluruh Invoice</span>
                <Receipt className="w-4 h-4 text-sky-400" />
              </div>
              <p className="text-xl font-serif font-black text-white">
                {manualInvoiceStats.totalCount} <span className="text-xs font-sans text-slate-400 font-normal">Faktur</span>
              </p>
              <p className="text-xs text-sky-400 font-mono">
                Rp {manualInvoiceStats.totalGross.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-900/30 space-y-1">
              <div className="flex items-center justify-between text-emerald-400 text-xs">
                <span>Status Terverifikasi / Lunas</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xl font-serif font-black text-emerald-300">
                {manualInvoiceStats.paidCount} <span className="text-xs font-sans text-slate-400 font-normal">Invoice</span>
              </p>
              <p className="text-xs text-emerald-400 font-mono font-bold">
                Rp {manualInvoiceStats.paidAmount.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-900/30 space-y-1">
              <div className="flex items-center justify-between text-amber-400 text-xs">
                <span>Menunggu Pembayaran (Pending)</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-xl font-serif font-black text-amber-300">
                {manualInvoiceStats.pendingCount} <span className="text-xs font-sans text-slate-400 font-normal">Invoice</span>
              </p>
              <p className="text-xs text-amber-400 font-mono font-bold">
                Rp {manualInvoiceStats.pendingAmount.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          {/* Search & Filters Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualInvoiceSearchQuery}
                onChange={(e) => setManualInvoiceSearchQuery(e.target.value)}
                placeholder="Cari no. invoice, nama pelanggan, nomor WhatsApp, atau judul buku..."
                className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
              {manualInvoiceSearchQuery && (
                <button
                  onClick={() => setManualInvoiceSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] text-slate-400 font-medium mr-1">Status:</span>
              {(['Semua', 'Lunas', 'Pending'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setManualInvoiceStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    manualInvoiceStatusFilter === st
                      ? 'bg-sky-500 text-slate-950 font-bold shadow'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-2 shrink-0">
              <select
                value={manualInvoiceTypeFilter}
                onChange={(e) => setManualInvoiceTypeFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-sky-500"
              >
                <option value="Semua">Semua Kategori</option>
                <option value="PUBLISHING_FEE">Paket Penerbitan</option>
                <option value="AUTHOR_PRINT_ORDER">Cetak Penulis</option>
                <option value="STORE_ORDER">Penjualan Buku</option>
              </select>
            </div>
          </div>

          {/* Invoices History Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">No. Invoice & Tanggal</th>
                  <th className="py-3.5 px-4">Pelanggan / Penulis</th>
                  <th className="py-3.5 px-4">Rincian Item & Naskah</th>
                  <th className="py-3.5 px-4">Total Tagihan</th>
                  <th className="py-3.5 px-4">Status & Pembayaran</th>
                  <th className="py-3.5 px-4 text-right">Aksi Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredManualInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 italic">
                      <Receipt className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                      Belum ada data invoice manual yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredManualInvoices.map((inv) => {
                    const isPaid = inv.paymentStatus !== 'PENDING';
                    const itemsCount = inv.items?.length || 1;
                    const firstItem = inv.items?.[0]?.description || 'Layanan Penerbitan';

                    return (
                      <tr key={inv.id || inv.invoiceNumber} className="hover:bg-slate-800/40 transition-all group">
                        
                        {/* No Invoice & Date */}
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => setInvoiceModalData(inv)}
                            className="font-mono font-bold text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-1.5 text-left"
                            title="Klik untuk melihat invoice resmi"
                          >
                            <span>{inv.invoiceNumber}</span>
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </button>
                          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            <span>{inv.invoiceDate || '25 Agustus 2026'}</span>
                          </div>
                          {inv.paymentType && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                              {inv.paymentType === 'PUBLISHING_FEE' ? 'Paket Terbit' : inv.paymentType === 'AUTHOR_PRINT_ORDER' ? 'Cetak Penulis' : 'Toko Buku'}
                            </span>
                          )}
                        </td>

                        {/* Customer Info */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white text-sm">{inv.customerName}</div>
                          {inv.customerPhone && (
                            <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                              <MessageSquare className="w-3 h-3 text-emerald-400" />
                              <span>{inv.customerPhone}</span>
                            </div>
                          )}
                          {inv.customerEmail && (
                            <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate max-w-[180px]">
                              <Mail className="w-3 h-3 text-slate-500" />
                              <span className="truncate">{inv.customerEmail}</span>
                            </div>
                          )}
                        </td>

                        {/* Items & Book details */}
                        <td className="py-3.5 px-4 max-w-xs">
                          {inv.bookTitle && (
                            <div className="font-semibold text-amber-300/90 text-xs truncate mb-1 flex items-center gap-1">
                              <BookOpen className="w-3 h-3 text-amber-400 shrink-0" />
                              <span className="truncate">{inv.bookTitle}</span>
                            </div>
                          )}
                          <div className="text-[11px] text-slate-300 line-clamp-1">
                            {firstItem}
                          </div>
                          {itemsCount > 1 && (
                            <span className="text-[10px] text-slate-500">
                              +{itemsCount - 1} item lainnya
                            </span>
                          )}
                        </td>

                        {/* Total Amount */}
                        <td className="py-3.5 px-4 font-mono">
                          <div className="text-sm font-black text-emerald-400">
                            Rp {inv.totalAmount.toLocaleString('id-ID')}
                          </div>
                          {inv.discount && inv.discount > 0 ? (
                            <div className="text-[10px] text-rose-400">
                              Diskon: Rp {inv.discount.toLocaleString('id-ID')}
                            </div>
                          ) : null}
                        </td>

                        {/* Status & Payment Method */}
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => handleToggleInvoiceStatus(inv.id, inv.paymentStatus, inv.invoiceNumber)}
                            title="Klik untuk mengubah status (Lunas / Pending)"
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 transition-all hover:scale-105 ${
                              isPaid 
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30' 
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                            }`}
                          >
                            {isPaid ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Clock className="w-3 h-3 text-amber-400" />}
                            <span>{isPaid ? 'LUNAS' : 'PENDING'}</span>
                          </button>
                          <div className="text-[10px] text-slate-400 mt-1">
                            {inv.paymentMethod || 'Transfer BCA'}
                          </div>
                        </td>

                        {/* Action buttons */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            
                            {/* View / Print / PDF / Image Trigger */}
                            <button
                              onClick={() => setInvoiceModalData(inv)}
                              className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 text-xs font-bold flex items-center gap-1 border border-sky-500/30 transition-all"
                              title="Lihat Invoice & Unduh PDF / Gambar"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>PDF / Gambar</span>
                            </button>

                            {/* Edit Invoice */}
                            <button
                              onClick={() => handleEditManualInvoice(inv)}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1 border border-amber-500/30 transition-all"
                              title="Edit Data & Tagihan Invoice Ini"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            {/* Send WhatsApp */}
                            {inv.customerPhone && (
                              <button
                                onClick={() => sendInvoiceViaWhatsApp(inv, inv.customerPhone, siteCMS?.brandName || 'CV Faqih Karya Publishing')}
                                className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all"
                                title="Kirim Tagihan ke WhatsApp"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {/* Delete Invoice */}
                            <button
                              onClick={() => handleDeleteManualInvoice(inv.id, inv.invoiceNumber)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
                              title="Hapus Dari Riwayat"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* MODAL 1: VIEW PAYMENT RECEIPT PROOF */}
      {selectedReceiptUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setSelectedReceiptUrl(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-sky-400" />
              <h3 className="font-serif text-lg font-bold text-white">Bukti Pembayaran Terverifikasi</h3>
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-2 flex items-center justify-center max-h-[70vh]">
              <img
                src={selectedReceiptUrl}
                alt="Bukti Transfer Lunas"
                className="max-h-[60vh] w-auto object-contain rounded-xl"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setSelectedReceiptUrl(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: TRANSFER ROYALTY CONFIRMATION MODAL */}
      {selectedRecordForPayout && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedRecordForPayout(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase">
                Konfirmasi Transfer Royalti
              </span>
              <h3 className="font-serif text-xl font-bold text-white mt-2">
                Pencairan Dana Penulis
              </h3>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Nama Penulis:</span>
                <span className="font-bold text-white">{selectedRecordForPayout.authorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Judul Buku:</span>
                <span className="font-bold text-amber-300">{selectedRecordForPayout.bookTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Rekening Tujuan:</span>
                <span className="font-bold text-sky-300">{selectedRecordForPayout.bankAccountDetails || 'BCA / Mandiri Penulis'}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-300 font-bold">Total Royalti Ditransfer:</span>
                <span className="font-serif text-lg font-black text-emerald-400">
                  Rp {selectedRecordForPayout.authorRoyaltyAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedRecordForPayout(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={() => handleExecutePayout(selectedRecordForPayout.id)}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Tandai Lunas Ditransfer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: INPUT REKAM PENJUALAN / ROYALTI BARU */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase">
                Manual Ledger Entry
              </span>
              <h3 className="font-serif text-xl font-bold text-white mt-2">
                Input Penjualan Buku / Royalti Baru
              </h3>
            </div>

            <form onSubmit={handleAddRecord} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-300 font-bold mb-1">Pilih Buku Dari Katalog (Opsional)</label>
                <select
                  value={selectedBookId}
                  onChange={(e) => {
                    const bId = e.target.value;
                    setSelectedBookId(bId);
                    const found = books.find(b => b.id === bId);
                    if (found) {
                      setBookTitle(found.title);
                      setAuthorName(found.authorName);
                      setAuthorEmail(found.authorEmail || `${found.authorName.toLowerCase().replace(/\s+/g, '')}@email.com`);
                      setUnitPrice(found.price || 85000);
                    }
                  }}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- Pilih Buku Dari Katalog --</option>
                  {books.map(b => (
                    <option key={b.id} value={b.id}>{b.title} ({b.authorName})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Judul Buku *</label>
                  <input
                    type="text"
                    required
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder="Judul buku..."
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Nama Penulis *</label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Nama penulis..."
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Saluran Penjualan</label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="shopee">Shopee Official Store</option>
                    <option value="whatsapp">WhatsApp Direct Order</option>
                    <option value="google_play">Google Play Books</option>
                    <option value="website">Website Direct</option>
                    <option value="harga_penulis">Harga Penulis</option>
                    <option value="konsinyasi">Konsinyasi / Toko Buku</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Jumlah Terjual (Eksemplar)</label>
                  <input
                    type="number"
                    value={copiesSold}
                    onChange={(e) => setCopiesSold(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Harga Satuan Buku (Rp)</label>
                  <input
                    type="number"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Persentase Royalti (%)</label>
                  <input
                    type="number"
                    value={royaltyRate}
                    onChange={(e) => setRoyaltyRate(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Detail Rekening Penulis</label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="BCA 8830192831 a.n. Penulis"
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <p className="text-[11px] text-slate-400">
                  Total Estimasi Omset Kotor: <strong className="text-emerald-400">Rp {(copiesSold * unitPrice).toLocaleString('id-ID')}</strong>
                </p>
                <p className="text-[11px] text-slate-400">
                  Estimasi Royalti Hak Penulis: <strong className="text-amber-400">Rp {Math.round((copiesSold * unitPrice) * (royaltyRate / 100)).toLocaleString('id-ID')}</strong>
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Simpan Transaksi</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: INPUT PENGELUARAN OPERASIONAL (SUPER ADMIN) */}
      {showExpenseModal && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowExpenseModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold uppercase">
                Akses Super Admin
              </span>
              <h3 className="font-serif text-xl font-bold text-white mt-2">
                Input Pengeluaran Operasional Baru
              </h3>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-300 font-bold mb-1">Kategori Pengeluaran *</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="Honor Freelance Editor/Desainer">Honor Freelance Editor/Desainer</option>
                  <option value="Cetak Vendor Percetakan">Cetak Vendor Percetakan</option>
                  <option value="Legalitas ISBN & Barcode">Legalitas ISBN & Barcode (Perpusnas)</option>
                  <option value="Packing & Ekspedisi">Packing & Logistik Ekspedisi</option>
                  <option value="Merchant & Gateway Fee">Merchant Gateway Fee</option>
                  <option value="Sewa & Utility">Sewa Kantor & Utility</option>
                  <option value="Lain-lain">Lain-lain Operasional</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Nominal Pengeluaran (Rp) *</label>
                  <input
                    type="number"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    placeholder="250000"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Tanggal *</label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Penerima / Vendor</label>
                  <input
                    type="text"
                    value={expRecipient}
                    onChange={(e) => setExpRecipient(e.target.value)}
                    placeholder="Studio Percetakan / Designer..."
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">No. Invois / Kwitansi Ref</label>
                  <input
                    type="text"
                    value={expInvoice}
                    onChange={(e) => setExpInvoice(e.target.value)}
                    placeholder="INV/EXP/2026/003"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Catatan Detail</label>
                <textarea
                  rows={2}
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                  placeholder="Keterangan pengeluaran..."
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Simpan Pengeluaran</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL CREATION / EDITING FOR MANUAL INVOICE */}
      {showManualInvoiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            <div className="p-6 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  {editingInvoiceId ? <Edit3 className="w-6 h-6 text-amber-400" /> : <Receipt className="w-6 h-6 text-sky-400" />}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    {editingInvoiceId ? `Edit Invoice Manual #${manualInvoiceForm.invoiceNumber}` : 'Buat Invoice / Tagihan Manual'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {editingInvoiceId 
                      ? 'Perbarui rincian item tagihan, status lunas, nominal, atau informasi pelanggan.'
                      : 'Terbitkan invoice resmi kustom untuk Penulis atau Pembeli Toko Buku'
                    }
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowManualInvoiceModal(false);
                  setEditingInvoiceId(null);
                }}
                className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitManualInvoice} className="p-6 space-y-4 overflow-y-auto text-xs flex-1">
              {/* Quick Import from Registered Project / Author */}
              {projects && projects.length > 0 && !editingInvoiceId && (
                <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-300 text-xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Impor Data dari Naskah Penulis (Otomatis Isi)
                    </span>
                    <span className="text-[10px] text-slate-400">Pilih proyek untuk mengisi form secara instan</span>
                  </div>
                  <select
                    onChange={(e) => {
                      const proj = projects.find(p => p.id === e.target.value);
                      if (proj) {
                        const matchedPkg = packages.find(pkg => pkg.name === proj.packageName || pkg.id === proj.selectedPackage);
                        const packageFee = proj.publishingFeeAmount || matchedPkg?.price || 1500000;
                        const printPrice = proj.authorPrintPricePerCopy || 35000;
                        const printQty = proj.authorPrintOrderCopies || 100;
                        const address = proj.authorAddress || proj.authorPrintOrderAddress || '';

                        setManualInvoiceForm(prev => ({
                          ...prev,
                          customerName: proj.authorName || '',
                          customerEmail: proj.authorEmail || '',
                          customerPhone: proj.authorPhone || '',
                          customerAddress: address,
                          bookTitle: proj.title || '',
                          paymentType: 'PUBLISHING_AND_PRINT',
                          items: [
                            {
                              description: `Biaya Paket Penerbitan (${proj.packageName || 'Standar'}) - "${proj.title}"`,
                              quantity: 1,
                              unitPrice: packageFee
                            },
                            {
                              description: `Biaya Cetak Naskah (${printQty} Eks) - "${proj.title}"`,
                              quantity: printQty,
                              unitPrice: printPrice
                            }
                          ]
                        }));
                      }
                    }}
                    defaultValue=""
                    className="w-full p-2.5 bg-slate-900 border border-sky-500/30 rounded-xl text-white text-xs focus:outline-none focus:border-sky-400"
                  >
                    <option value="" disabled>-- Pilih Naskah Terdaftar untuk Mengisi Data --</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.title} (Penulis: {p.authorName} - Paket: {p.packageName || 'Standar'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Nomor Invoice *</label>
                  <input
                    type="text"
                    required
                    value={manualInvoiceForm.invoiceNumber}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, invoiceNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Tanggal Invoice *</label>
                  <input
                    type="date"
                    required
                    value={manualInvoiceForm.invoiceDate}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, invoiceDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Kategori Tagihan *</label>
                  <select
                    value={manualInvoiceForm.paymentType}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, paymentType: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-sky-500"
                  >
                    <option value="PUBLISHING_AND_PRINT">Gabungan: Biaya Terbit & Cetak Sekaligus</option>
                    <option value="PUBLISHING_FEE">Penerbitan Paket Buku</option>
                    <option value="AUTHOR_PRINT_ORDER">Cetak Buku / Multi Judul</option>
                    <option value="STORE_ORDER">Penjualan Buku Retail / Grosir</option>
                    <option value="CUSTOM_SERVICE">Jasa Tambahan / Layout / Cover / HKI</option>
                    <option value="CONSULTATION">Konsultasi / Proofreading</option>
                    <option value="OTHER">Lainnya</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Nama Pelanggan / Penulis *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Prof. Dr. Ahmad Hidayat"
                    value={manualInvoiceForm.customerName}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, customerName: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Email Pelanggan</label>
                  <input
                    type="email"
                    placeholder="ahmad@gmail.com"
                    value={manualInvoiceForm.customerEmail}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, customerEmail: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">No. WhatsApp / HP</label>
                  <input
                    type="text"
                    placeholder="08123456789"
                    value={manualInvoiceForm.customerPhone}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, customerPhone: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Judul Utama / Keterangan (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Contoh: Kumpulan Naskah / Multi-Judul"
                    value={manualInvoiceForm.bookTitle}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, bookTitle: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Alamat Pengiriman / Domisili</label>
                <input
                  type="text"
                  placeholder="Jl. Malioboro No. 45, Yogyakarta"
                  value={manualInvoiceForm.customerAddress}
                  onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, customerAddress: e.target.value })}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Status Pembayaran *</label>
                  <select
                    value={manualInvoiceForm.paymentStatus}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, paymentStatus: e.target.value as any })}
                    className={`w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl font-bold focus:outline-none focus:border-sky-500 ${
                      manualInvoiceForm.paymentStatus === 'PENDING' ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    <option value="PENDING">⏳ Menunggu Pembayaran (Belum Bayar)</option>
                    <option value="VERIFIED">✓ Lunas / Terverifikasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Metode Pembayaran Rekomendasi</label>
                  <select
                    value={manualInvoiceForm.paymentMethod}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, paymentMethod: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="Transfer Bank BSI">Transfer Bank BSI</option>
                    <option value="Transfer Bank Mandiri">Transfer Bank Mandiri</option>
                    <option value="Transfer Bank BRI">Transfer Bank BRI</option>
                    <option value="Transfer Bank BCA">Transfer Bank BCA</option>
                    <option value="Transfer Bank BCA Syariah">Transfer Bank BCA Syariah</option>
                    <option value="Transfer Bank BNI">Transfer Bank BNI</option>
                    <option value="QRIS Resmi Redaksi">QRIS Resmi Redaksi</option>
                    <option value="Midtrans Payment Gateway">Midtrans Payment Gateway</option>
                    <option value="Tunai / Cash">Tunai / Cash</option>
                    <option value="Lainnya / Custom">Lainnya / Custom</option>
                  </select>
                </div>
              </div>

              {/* Item List Section with Quick Presets */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="block text-slate-200 font-bold text-sm">Rincian Item Tagihan *</label>
                    <p className="text-[11px] text-slate-400">Dapat memuat multi-judul naskah dan gabungan biaya terbit + cetak</p>
                  </div>
                  
                  {/* Quick Preset Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setManualInvoiceForm(prev => ({
                          ...prev,
                          items: [...prev.items, { description: 'Biaya Paket Penerbitan Buku', quantity: 1, unitPrice: 1500000 }]
                        }));
                      }}
                      className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-[10px] font-bold border border-emerald-500/30"
                    >
                      + Paket Terbit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setManualInvoiceForm(prev => ({
                          ...prev,
                          items: [...prev.items, { description: 'Biaya Cetak Buku (100 Eks) - Judul Buku', quantity: 100, unitPrice: 35000 }]
                        }));
                      }}
                      className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 text-[10px] font-bold border border-amber-500/30"
                    >
                      + Cetak Buku
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setManualInvoiceForm(prev => ({
                          ...prev,
                          items: [...prev.items, { description: 'Ongkos Kirim / Ekspedisi Cargo', quantity: 1, unitPrice: 200000 }]
                        }));
                      }}
                      className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 text-[10px] font-bold border border-purple-500/30"
                    >
                      + Ongkir
                    </button>
                    <button
                      type="button"
                      onClick={handleAddManualItem}
                      className="px-2 py-1 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 text-[10px] font-bold border border-sky-500/30 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> + Baris Baru
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {manualInvoiceForm.items.map((item, idx) => {
                    const rowSubtotal = (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0);
                    return (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-sky-400">Item #{idx + 1}</span>
                          {manualInvoiceForm.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveManualItem(idx)}
                              className="text-rose-400 hover:text-rose-300 p-1 rounded-lg hover:bg-rose-500/10 transition"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-6">
                            <label className="text-[10px] text-slate-400 block mb-0.5">Deskripsi Layanan / Judul Buku</label>
                            <input
                              type="text"
                              required
                              placeholder="Contoh: Cetak Buku Softcover (100 Eks) - Judul: 'Metodologi Riset'"
                              value={item.description}
                              onChange={(e) => handleUpdateManualItem(idx, 'description', e.target.value)}
                              className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] text-slate-400 block mb-0.5 text-center">Jumlah (Qty)</label>
                            <input
                              type="number"
                              min="1"
                              required
                              placeholder="Qty"
                              value={item.quantity}
                              onChange={(e) => handleUpdateManualItem(idx, 'quantity', Number(e.target.value))}
                              className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none text-center"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] text-slate-400 block mb-0.5">Harga Satuan (Rp)</label>
                            <input
                              type="number"
                              required
                              placeholder="Harga"
                              value={item.unitPrice}
                              onChange={(e) => handleUpdateManualItem(idx, 'unitPrice', Number(e.target.value))}
                              className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2 text-right">
                            <label className="text-[10px] text-slate-400 block mb-0.5">Subtotal</label>
                            <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-emerald-400 font-mono font-bold text-xs">
                              Rp {rowSubtotal.toLocaleString('id-ID')}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Discount & Totals summary */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Subtotal Rincian Item:</span>
                  <span className="font-mono font-bold text-white">
                    Rp {manualInvoiceForm.items.reduce((s, it) => s + (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0), 0).toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Potongan Diskon Khusus (Rp):</span>
                  <input
                    type="number"
                    value={manualInvoiceForm.discount}
                    onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, discount: Number(e.target.value) })}
                    placeholder="0"
                    className="w-36 p-1.5 bg-slate-900 border border-slate-700 rounded text-right text-white text-xs focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between text-white font-bold text-sm pt-2 border-t border-slate-800">
                  <span>TOTAL TAGIHAN AKHIR:</span>
                  <span className="text-emerald-400 font-mono text-base">
                    Rp {(
                      manualInvoiceForm.items.reduce((s, it) => s + (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0), 0) -
                      (Number(manualInvoiceForm.discount) || 0)
                    ).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Catatan Tambahan / Instruksi Bayar</label>
                <textarea
                  rows={2}
                  value={manualInvoiceForm.notes}
                  onChange={(e) => setManualInvoiceForm({ ...manualInvoiceForm, notes: e.target.value })}
                  placeholder="Catatan transfer, instruksi khusus cetak, estimasi pengerjaan, dsb..."
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-sky-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowManualInvoiceModal(false);
                    setEditingInvoiceId(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2.5 rounded-xl text-white font-bold text-xs flex items-center gap-2 shadow-lg ${
                    editingInvoiceId
                      ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
                      : 'bg-sky-600 hover:bg-sky-500 shadow-sky-600/20'
                  }`}
                >
                  {editingInvoiceId ? <Edit3 className="w-4 h-4" /> : <Receipt className="w-4 h-4" />}
                  <span>{editingInvoiceId ? 'Simpan Perubahan Invoice' : 'Terbitkan & Buat Invoice'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RENDER INVOICE MODAL VIEWER */}
      {invoiceModalData && (
        <InvoiceModal
          isOpen={!!invoiceModalData}
          onClose={() => setInvoiceModalData(null)}
          invoiceData={invoiceModalData}
          siteCMS={siteCMS}
        />
      )}

    </div>
  );
};
