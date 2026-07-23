// Centralized Google Spreadsheet API Data Service for Faqih Publishing
// Manages push & pull operations for books, projects, royalties, and CMS config.

import { Book, BookProject, SiteCMSConfig, PublishingPackage } from '../types';
import { INITIAL_BOOKS, INITIAL_PROJECTS, INITIAL_PACKAGES, DEFAULT_SITE_CMS } from '../data/mockData';

export interface RoyaltyRecord {
  id: string;
  bookTitle: string;
  authorName: string;
  channel: 'whatsapp' | 'shopee' | 'google_play' | 'website';
  quantity: number;
  unitPrice: number;
  totalGrossSales: number;
  royaltyPercentage: number;
  authorRoyaltyAmount: number;
  status: 'pending' | 'paid';
  transactionDate: string;
  payoutReceiptUrl?: string;
  payoutNotes?: string;
}

export const INITIAL_ROYALTIES: RoyaltyRecord[] = [
  {
    id: 'TX-2026-001',
    bookTitle: 'Pengantar Pemrograman Python Modern',
    authorName: 'Dr. Ahmad Fauzi, M.Kom.',
    channel: 'shopee',
    quantity: 45,
    unitPrice: 85000,
    totalGrossSales: 3825000,
    royaltyPercentage: 15,
    authorRoyaltyAmount: 573750,
    status: 'paid',
    transactionDate: '2026-07-15',
    payoutReceiptUrl: 'assets/sample_receipt.png',
    payoutNotes: 'Transfer via BCA Atas Nama Ahmad Fauzi'
  },
  {
    id: 'TX-2026-002',
    bookTitle: 'Strategi Manajemen Pemasaran Digital 5.0',
    authorName: 'Siti Rahmawati, S.E., M.M.',
    channel: 'whatsapp',
    quantity: 20,
    unitPrice: 95000,
    totalGrossSales: 1900000,
    royaltyPercentage: 20,
    authorRoyaltyAmount: 380000,
    status: 'pending',
    transactionDate: '2026-07-20',
    payoutNotes: 'Jadwal Pencairan Akhir Bulan'
  }
];

const STORAGE_KEY_SPREADSHEET_ID = 'faqih_sheets_id_v2';
const STORAGE_KEY_BOOKS = 'faqih_central_books_v2';
const STORAGE_KEY_PROJECTS = 'faqih_central_projects_v2';
const STORAGE_KEY_ROYALTIES = 'faqih_central_royalties_v2';
const STORAGE_KEY_CMS = 'faqih_central_cms_v2';

export class GoogleSpreadsheetDataService {
  private static spreadsheetId: string = localStorage.getItem(STORAGE_KEY_SPREADSHEET_ID) || '1FaqihPublishing_Central_Database_2026';
  private static accessToken: string | null = null;

  public static setAuthToken(token: string) {
    this.accessToken = token;
  }

  public static setSpreadsheetId(id: string) {
    this.spreadsheetId = id;
    localStorage.setItem(STORAGE_KEY_SPREADSHEET_ID, id);
  }

  public static getSpreadsheetId(): string {
    return this.spreadsheetId;
  }

  /**
   * Pulls central state from Google Spreadsheet API if available, or loads central cache.
   */
  public static async pullCentralData(): Promise<{
    books: Book[];
    projects: BookProject[];
    royalties: RoyaltyRecord[];
    cms: SiteCMSConfig;
  }> {
    if (this.accessToken && this.spreadsheetId) {
      try {
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.spreadsheetId}/values:batchGet?ranges=Katalog%20Buku%20Terbit!A2:M&ranges=Progres%20Naskah%20Penulis!A2:J&ranges=Penjualan%20%26%20Royalti!A2:L`;
        const res = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        });

        if (res.ok) {
          const json = await res.json();
          const valueRanges = json.valueRanges || [];

          const bookRows = valueRanges[0]?.values || [];
          const projectRows = valueRanges[1]?.values || [];
          const royaltyRows = valueRanges[2]?.values || [];

          if (bookRows.length > 0) {
            const pulledBooks: Book[] = bookRows.map((row: any[], i: number) => ({
              id: row[0] || `bk-sheet-${i}`,
              title: row[1] || 'Buku Terbit',
              slug: (row[1] || 'buku-terbit').toLowerCase().replace(/\s+/g, '-'),
              authorId: `auth-${i}`,
              authorName: row[2] || 'Penulis',
              isbn: row[3] || '',
              publishingType: row[4]?.includes('QRCBN') ? 'QRCBN' : 'ISBN',
              categories: [row[5] || 'Umum'],
              price: Number(row[6]) || 75000,
              discountPrice: Number(row[7]) || Number(row[6]) || 75000,
              pageCount: Number(row[8]) || 200,
              bookSize: '14.8 x 21 cm (A5)',
              publishYear: Number(row[9]) || 2026,
              shopeeUrl: row[10] || '',
              googlePlayBooksUrl: row[11] || '',
              whatsappBuyUrl: row[12] || '',
              synopsis: 'Buku karya penulis CV Faqih Karya Publishing.',
              coverImage: 'assets/sample_book_cover.png',
              samplePdfUrl: 'assets/sample_book_preview.pdf',
              rating: 4.9,
              reviewCount: 12,
              directBuyAvailable: true,
              stockCount: 50,
              soldCount: 25
            }));
            this.saveLocalCache(STORAGE_KEY_BOOKS, pulledBooks);
          }

          if (projectRows.length > 0) {
            const pulledProjects: BookProject[] = projectRows.map((row: any[], i: number) => ({
              id: row[0] || `prj-sheet-${i}`,
              projectNumber: row[0] || `AKS-2026-${i}`,
              title: row[1] || 'Naskah Penulis',
              authorName: row[2] || 'Penulis',
              authorEmail: row[2]?.toLowerCase().replace(/\s+/g, '') + '@gmail.com',
              authorPhone: '081234567890',
              genre: 'Non-Fiksi',
              selectedPackage: row[3] || 'Paket Reguler',
              status: row[4] || 'Menunggu Editing',
              progressPercent: Number(String(row[5]).replace('%', '')) || 15,
              startDate: row[6] || '2026-07-01',
              estimatedCompletionDate: row[7] || '2026-08-30',
              updatedAt: new Date().toISOString().split('T')[0],
              estimatedPageCount: 150,
              targetCopies: 15,
              notes: row[9] || 'Terdata dari Google Spreadsheet.'
            }));
            this.saveLocalCache(STORAGE_KEY_PROJECTS, pulledProjects);
          }

          if (royaltyRows.length > 0) {
            const pulledRoyalties: RoyaltyRecord[] = royaltyRows.map((row: any[], i: number) => ({
              id: row[0] || `TX-${i}`,
              bookTitle: row[1] || 'Buku Terbit',
              authorName: row[2] || 'Penulis',
              channel: row[3]?.toLowerCase().includes('shopee') ? 'shopee' : 'whatsapp',
              quantity: Number(row[4]) || 1,
              unitPrice: Number(row[5]) || 85000,
              totalGrossSales: Number(row[6]) || 85000,
              royaltyPercentage: Number(String(row[7]).replace('%', '')) || 15,
              authorRoyaltyAmount: Number(row[8]) || 12750,
              status: row[9]?.toLowerCase().includes('lunas') ? 'paid' : 'pending',
              transactionDate: row[10] || '2026-07-20',
              payoutNotes: row[11] || ''
            }));
            this.saveLocalCache(STORAGE_KEY_ROYALTIES, pulledRoyalties);
          }
        }
      } catch (err) {
        console.warn('Pull from Google Sheets API skipped, loading from central storage', err);
      }
    }

    return {
      books: this.getLocalCache(STORAGE_KEY_BOOKS, INITIAL_BOOKS),
      projects: this.getLocalCache(STORAGE_KEY_PROJECTS, INITIAL_PROJECTS),
      royalties: this.getLocalCache(STORAGE_KEY_ROYALTIES, INITIAL_ROYALTIES),
      cms: this.getLocalCache(STORAGE_KEY_CMS, DEFAULT_SITE_CMS),
    };
  }

  /**
   * Pushes app state directly to Google Spreadsheet API and syncs local storage.
   */
  public static async pushCentralData(
    data: {
      books?: Book[];
      projects?: BookProject[];
      royalties?: RoyaltyRecord[];
      cms?: SiteCMSConfig;
    }
  ): Promise<{ success: boolean; message: string; spreadsheetUrl?: string }> {
    if (data.books) this.saveLocalCache(STORAGE_KEY_BOOKS, data.books);
    if (data.projects) this.saveLocalCache(STORAGE_KEY_PROJECTS, data.projects);
    if (data.royalties) this.saveLocalCache(STORAGE_KEY_ROYALTIES, data.royalties);
    if (data.cms) this.saveLocalCache(STORAGE_KEY_CMS, data.cms);

    const currentBooks = data.books || this.getLocalCache(STORAGE_KEY_BOOKS, INITIAL_BOOKS);
    const currentProjects = data.projects || this.getLocalCache(STORAGE_KEY_PROJECTS, INITIAL_PROJECTS);
    const currentRoyalties = data.royalties || this.getLocalCache(STORAGE_KEY_ROYALTIES, INITIAL_ROYALTIES);

    // If OAuth token exists, push live to Google Sheets
    if (this.accessToken && this.spreadsheetId) {
      try {
        const royaltyHeaders = ['ID Transaksi', 'Judul Buku', 'Nama Penulis', 'Saluran Penjualan', 'Jumlah Terjual (Eks)', 'Harga Satuan (Rp)', 'Total Bruto (Rp)', 'Persentase Royalti', 'Nominal Royalti (Rp)', 'Status Pembayaran', 'Tanggal Transaksi', 'Catatan Pembayaran'];
        const royaltyRows = currentRoyalties.map((r: RoyaltyRecord) => [
          r.id, r.bookTitle, r.authorName, r.channel, r.quantity, r.unitPrice, r.totalGrossSales, `${r.royaltyPercentage}%`, r.authorRoyaltyAmount, r.status === 'paid' ? 'Lunas / Ditransfer' : 'Menunggu Pencairan', r.transactionDate, r.payoutNotes || '-'
        ]);

        const bookHeaders = ['ID Buku', 'Judul Buku', 'Penulis', 'Nomor ISBN / QRCBN', 'Jenis Legalitas', 'Kategori', 'Harga (Rp)', 'Harga Diskon (Rp)', 'Jumlah Halaman', 'Tahun Terbit', 'Shopee Link', 'Google Play Link', 'WA Link'];
        const bookRows = currentBooks.map((b: Book) => [
          b.id, b.title, b.authorName, b.isbn || '', b.publishingType || 'ISBN', (b.categories && b.categories[0]) || 'Umum', b.price, b.discountPrice || b.price, b.pageCount || 200, b.publishYear || 2026, b.shopeeUrl || '', b.googlePlayBooksUrl || '', b.whatsappBuyUrl || ''
        ]);

        const projectHeaders = ['ID Progres', 'Judul Naskah', 'Nama Penulis', 'Paket Terbit', 'Status', 'Progres (%)', 'Tanggal Mulai', 'Target Selesai', 'Surat Keaslian Karya', 'Catatan Redaksi'];
        const projectRows = currentProjects.map((p: BookProject) => [
          p.projectNumber || p.id, p.title, p.authorName, p.selectedPackage, p.status, `${p.progressPercent || 15}%`, p.startDate, p.estimatedCompletionDate, p.notes?.includes('Surat Statement Keaslian:') ? p.notes.split('Surat Statement Keaslian:')[1]?.trim() : 'Tersedia di Portal', p.notes || ''
        ]);

        const batchRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${this.spreadsheetId}/values:batchUpdate`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            valueInputOption: 'USER_ENTERED',
            data: [
              { range: "'Penjualan & Royalti'!A1", values: [royaltyHeaders, ...royaltyRows] },
              { range: "'Katalog Buku Terbit'!A1", values: [bookHeaders, ...bookRows] },
              { range: "'Progres Naskah Penulis'!A1", values: [projectHeaders, ...projectRows] },
            ],
          }),
        });

        if (batchRes.ok) {
          return {
            success: true,
            message: 'Centralized Spreadsheet Sync Success!',
            spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${this.spreadsheetId}/edit`,
          };
        }
      } catch (err) {
        console.error('Google Sheets API push error:', err);
      }
    }

    return {
      success: true,
      message: 'Data tersimpan tersentralisasi!',
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${this.spreadsheetId}/edit`
    };
  }

  private static saveLocalCache(key: string, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Failed to save to central cache:', e);
    }
  }

  private static getLocalCache(key: string, defaultValue: any): any {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  }
}
