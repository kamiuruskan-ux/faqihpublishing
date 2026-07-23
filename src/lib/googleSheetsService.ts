// Google Sheets API Integration Service for Faqih Publishing

export interface GoogleSheetsSyncResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
  success: boolean;
  message: string;
}

/**
 * Creates or updates a Google Sheets database spreadsheet with all publishing records.
 */
export async function syncToGoogleSheets(
  accessToken: string,
  data: {
    royaltyRecords: any[];
    books: any[];
    projects: any[];
  }
): Promise<GoogleSheetsSyncResult> {
  try {
    // 1. Create a new Spreadsheet in user's Google Drive
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: `Database Faqih Publishing - ${new Date().toLocaleDateString('id-ID')}`,
        },
        sheets: [
          { properties: { title: 'Penjualan & Royalti' } },
          { properties: { title: 'Katalog Buku Terbit' } },
          { properties: { title: 'Progres Naskah Penulis' } },
        ],
      }),
    });

    if (!createRes.ok) {
      const err = await createRes.json();
      throw new Error(err.error?.message || 'Gagal membuat spreadsheet Google Sheets');
    }

    const spreadsheet = await createRes.json();
    const spreadsheetId = spreadsheet.spreadsheetId;
    const spreadsheetUrl = spreadsheet.spreadsheetUrl;

    // 2. Format values for 'Penjualan & Royalti' tab
    const royaltyHeaders = [
      'ID Transaksi',
      'Judul Buku',
      'Nama Penulis',
      'Saluran Penjualan',
      'Jumlah Terjual (Eks)',
      'Harga Satuan (Rp)',
      'Total Bruto (Rp)',
      'Persentase Royalti',
      'Nominal Royalti (Rp)',
      'Status Pembayaran',
      'Tanggal Transaksi',
      'No. Rekening / Catatan',
    ];

    const royaltyRows = data.royaltyRecords.map((r) => [
      r.id || '',
      r.bookTitle || '',
      r.authorName || '',
      r.channel === 'shopee' ? 'Shopee Official' : r.channel === 'whatsapp' ? 'WhatsApp Direct' : r.channel === 'google_play' ? 'Google Play Books' : 'Website Resmi',
      r.quantity || 0,
      r.unitPrice || 0,
      r.totalGrossSales || 0,
      `${r.royaltyPercentage || 0}%`,
      r.authorRoyaltyAmount || 0,
      r.status === 'paid' ? 'Lunas / Ditransfer' : 'Menunggu Pencairan',
      r.transactionDate || '',
      r.payoutReceiptUrl ? `Bukti: ${r.payoutReceiptUrl}` : r.payoutNotes || '-',
    ]);

    // 3. Format values for 'Katalog Buku Terbit' tab
    const bookHeaders = [
      'ID Buku',
      'Judul Buku',
      'Penulis',
      'Nomor ISBN / QRCBN',
      'Jenis Legalitas',
      'Kategori / Genre',
      'Harga (Rp)',
      'Harga Diskon (Rp)',
      'Jumlah Halaman',
      'Tahun Terbit',
      'Shopee Link',
      'Google Play Link',
      'WA Link',
    ];

    const bookRows = data.books.map((b) => [
      b.id || '',
      b.title || '',
      b.authorName || '',
      b.isbn || '',
      b.publishingType === 'QRCBN' ? 'QRCBN Digital' : 'ISBN Perpusnas',
      b.category || '',
      b.price || 0,
      b.discountPrice || b.price || 0,
      b.pages || 0,
      b.publicationYear || 2026,
      b.shopeeUrl || '',
      b.googlePlayBooksUrl || '',
      b.whatsappBuyUrl || '',
    ]);

    // 4. Format values for 'Progres Naskah Penulis' tab
    const projectHeaders = [
      'ID Progres',
      'Judul Naskah',
      'Nama Penulis',
      'Paket Terbit',
      'Status Saat Ini',
      'Progres (%)',
      'Tanggal Mulai',
      'Target Selesai',
      'Surat Keaslian Karya',
      'Catatan Redaksi',
    ];

    const projectRows = data.projects.map((p) => [
      p.id || '',
      p.title || '',
      p.authorName || '',
      p.packageName || '',
      p.status || '',
      `${p.progressPercentage || 0}%`,
      p.startDate || '',
      p.estimatedCompletionDate || '',
      p.notes?.includes('Surat Statement Keaslian:') ? p.notes.split('Surat Statement Keaslian:')[1]?.trim() : 'Tersedia di Portal',
      p.notes || '',
    ]);

    // 5. Populate Data in Batch
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: "'Penjualan & Royalti'!A1",
            values: [royaltyHeaders, ...royaltyRows],
          },
          {
            range: "'Katalog Buku Terbit'!A1",
            values: [bookHeaders, ...bookRows],
          },
          {
            range: "'Progres Naskah Penulis'!A1",
            values: [projectHeaders, ...projectRows],
          },
        ],
      }),
    });

    return {
      spreadsheetId,
      spreadsheetUrl,
      success: true,
      message: 'Database berhasil disinkronkan ke Google Sheets!',
    };
  } catch (error: any) {
    console.error('Error syncing to Google Sheets:', error);
    return {
      spreadsheetId: '',
      spreadsheetUrl: '',
      success: false,
      message: error.message || 'Gagal menyambung ke Google Sheets',
    };
  }
}
