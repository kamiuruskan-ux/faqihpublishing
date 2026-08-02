/**
 * Document Generator Utility for Faqih Publishing
 * Handles generation and instant client-side download of official documents
 * including Surat Pernyataan Keaslian Karya (.doc format).
 */

export interface SuratKeaslianParams {
  authorName?: string;
  bookTitle?: string;
  authorAddress?: string;
  authorPhone?: string;
  dateStr?: string;
}

export function downloadSuratKeaslianDoc(params: SuratKeaslianParams = {}) {
  const authorName = params.authorName || '[Nama Lengkap Penulis]';
  const bookTitle = params.bookTitle || '[Judul Naskah / Buku]';
  const authorAddress = params.authorAddress || '[Alamat Lengkap Penulis]';
  const authorPhone = params.authorPhone || '[Nomor HP / WhatsApp Penulis]';
  const dateStr = params.dateStr || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  const content = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset="utf-8">
<title>Surat Pernyataan Keaslian Karya - ${bookTitle}</title>
<!--[if gte mso 9]>
<xml>
 <w:WordDocument>
  <w:View>Print</w:View>
  <w:Zoom>100</w:Zoom>
  <w:DoNotOptimizeForBrowser/>
 </w:WordDocument>
</xml>
<![endif]-->
<style>
  @page {
    size: A4 portrait;
    margin: 2.5cm 2.5cm 2.5cm 2.5cm;
  }
  body {
    font-family: 'Times New Roman', Times, serif;
    font-size: 12pt;
    line-height: 1.5;
    color: #000000;
  }
  .header {
    text-align: center;
    font-weight: bold;
    font-size: 14pt;
    text-transform: uppercase;
    margin-bottom: 24pt;
    text-decoration: underline;
  }
  .table-info {
    width: 100%;
    border-collapse: collapse;
    margin-top: 12pt;
    margin-bottom: 18pt;
  }
  .table-info td {
    padding: 3pt 6pt;
    vertical-align: top;
  }
  .clause {
    text-align: justify;
    text-indent: 36pt;
    margin-bottom: 12pt;
  }
</style>
</head>
<body>

<div class="header">SURAT PERNYATAAN KEASLIAN KARYA</div>

<p>Yang bertanda tangan di bawah ini:</p>

<table class="table-info">
  <tr>
    <td style="width: 160pt; font-weight: bold;">Nama Lengkap</td>
    <td style="width: 15pt;">:</td>
    <td>${authorName}</td>
  </tr>
  <tr>
    <td style="font-weight: bold;">Alamat Lengkap</td>
    <td>:</td>
    <td>${authorAddress}</td>
  </tr>
  <tr>
    <td style="font-weight: bold;">No. HP / WhatsApp</td>
    <td>:</td>
    <td>${authorPhone}</td>
  </tr>
  <tr>
    <td style="font-weight: bold;">Judul Naskah / Buku</td>
    <td>:</td>
    <td><strong>"${bookTitle}"</strong></td>
  </tr>
</table>

<p class="clause">
Dengan ini menyatakan secara sadar, sungguh-sungguh, dan penuh tanggung jawab bahwa naskah/buku yang berjudul <strong>"${bookTitle}"</strong> adalah asli merupakan karya cipta saya sendiri dan bukan merupakan jiplakan (plagiarisme), saduran tanpa izin, maupun terjemahan dari karya orang lain, serta belum pernah diterbitkan di penerbit manapun sebelumnya.
</p>

<p class="clause">
Apabila di kemudian hari terbukti atau dapat dibuktikan bahwa naskah tersebut merupakan hasil plagiarisme atau melanggar Hak Kekayaan Intelektual (HKI) pihak lain, maka saya bersedia bertanggung jawab penuh secara hukum (baik perdata maupun pidana) tanpa melibatkan pihak penerbit <strong>CV FAQIH KARYA PUBLISHING</strong>, serta bersedia menerima konsekuensi pencabutan nomor ISBN oleh Perpusnas RI.
</p>

<p class="clause">
Demikian surat pernyataan ini saya buat dengan sebenarnya dalam keadaan sehat jasmani dan rohani, tanpa ada paksaan dari pihak manapun, untuk dipergunakan sebagai kelengkapan berkas pendaftaran nomor ISBN resmi di Perpustakaan Nasional Republik Indonesia (Perpusnas RI).
</p>

<table style="width: 100%; margin-top: 40pt;">
  <tr>
    <td style="width: 50%;"></td>
    <td style="width: 50%; text-align: center;">
      <p style="margin-bottom: 4pt;">Yogyakarta, ${dateStr}</p>
      <p style="font-weight: bold; margin-bottom: 12pt;">Yang Membuat Pernyataan,</p>
      
      <div style="border: 1px dashed #666; width: 140px; height: 75px; margin: 10px auto; text-align: center; vertical-align: middle; padding-top: 15px; font-size: 8pt; color: #444;">
        Materai Rp 10.000<br/>& Tanda Tangan
      </div>

      <p style="font-weight: bold; text-decoration: underline; margin-top: 18pt;">( ${authorName} )</p>
    </td>
  </tr>
</table>

</body>
</html>`;

  const blob = new Blob(['\ufeff', content], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const cleanTitle = (bookTitle || 'Naskah').replace(/[^a-zA-Z0-9]/g, '_');
  link.download = `Surat_Pernyataan_Keaslian_Karya_${cleanTitle}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
