import os
import re

with open('src/components/WorkflowSection.tsx', 'r') as f:
    content = f.read()

# Add SiteCMSConfig prop
content = content.replace("export const WorkflowSection: React.FC = () => {", "import { SiteCMSConfig } from '../types';\n\ninterface WorkflowSectionProps {\n  siteCMS: SiteCMSConfig;\n}\n\nexport const WorkflowSection: React.FC<WorkflowSectionProps> = ({ siteCMS }) => {\n")

# Use steps from siteCMS
steps_logic = """
  const defaultSteps = [
    { number: '01', title: 'Konsultasi Naskah & Pilihan Paket', icon: <MessageSquare className="w-5 h-5" />, role: 'Penulis & Tim Redaksi CV Faqih Karya Publishing', desc: 'Penulis berkonsultasi langsung mengenai ide naskah, genre, estimasi tebal halaman, dan pemilihan paket terbit (Hemat, Reguler, atau Premium) via WhatsApp atau Portal Resmi.' },
    { number: '02', title: 'Pengiriman Naskah & Berkas Pendukung', icon: <Send className="w-5 h-5" />, role: 'Penulis', desc: 'Penulis mengunggah draf naskah lengkap (.docx / .pdf), sinopsis, biodata penulis, serta Surat Pernyataan Keaslian Karya bermaterai via Formulir Pengiriman Naskah.' },
    { number: '03', title: 'Penyuntingan & Editing Redaksi', icon: <Edit3 className="w-5 h-5" />, role: 'Tim Editor Senior CV Faqih Karya Publishing', desc: 'Pemeriksaan ejaan (EBI), koreksi tata bahasa, penyelarasan diksi, serta penyempurnaan keterbacaan naskah tanpa menggeser gagasan asli penulis.' },
    { number: '04', title: 'Perancangan Desain Sampul / Cover Kreatif', icon: <Palette className="w-5 h-5" />, role: 'Tim Desainer Grafis Profesional', desc: 'Pembuatan konsep visual cover depan, punggung buku, dan cover belakang yang estetis, menarik perhatian pasar, dan relevan dengan target pembaca.' },
    { number: '05', title: 'Tata Letak & Layouting Isi Presisi', icon: <FileCode className="w-5 h-5" />, role: 'Tim Layout Artist CV Faqih Karya Publishing', desc: 'Pengaturan jenis huruf (typography), margin proporsional, running header/footer, ornamen bab, dan penomoran halaman standar penerbitan nasional.' },
    { number: '06', title: 'Peninjauan & Persetujuan Penulis (Approval)', icon: <CheckCircle className="w-5 h-5" />, role: 'Penulis & Redaksi', desc: 'Penulis memeriksa draf dummy digital (file PDF layout & cover) untuk memberikan koreksi akhir dan persetujuan (acc cetak) sebelum masuk tahap pengajuan legalitas.' },
    { number: '07', title: 'Pengurusan Legalitas ISBN / QRCBN Perpusnas', icon: <BookMarked className="w-5 h-5" />, role: 'Tim Admin Legalitas CV Faqih Karya Publishing', desc: 'Pengajuan nomor ISBN resmi & barcode terdaftar di Perpustakaan Nasional RI atas nama penerbit CV Faqih Karya Publishing (atau opsi QRCBN terbit instan).' },
    { number: '08', title: 'Registrasi Marketplace & Katalog Digital', icon: <ShoppingBag className="w-5 h-5" />, role: 'Tim Marketing & Ecommerce Manager', desc: 'Pendaftaran etalase produk di Shopee, Tokopedia, Google Play Books, serta Katalog Online resmi CV Faqih Karya Publishing.' },
    { number: '09', title: 'Percetakan Cetak Presisi Tinggi (Offset & POD)', icon: <Printer className="w-5 h-5" />, role: 'Vendor Percetakan Mitra Terpercaya', desc: 'Pengiriman master file ke percetakan mitra offset/POD untuk dicetak menggunakan kertas Bookpaper/HVS premium dengan finishing cover Doff/Glossy Spot UV.' },
    { number: '10', title: 'Pengemasan & Pengiriman Produk (Ekspedisi)', icon: <Truck className="w-5 h-5" />, role: 'Tim Logistik & Kurir Ekspedisi', desc: 'Buku hasil cetak melewati kontrol kualitas (QC), dikemas aman menggunakan bubble wrap tebal, dan dikirimkan langsung ke alamat rumah/kantor penulis.' },
    { number: '11', title: 'Pemasaran, Laporan Penjualan & Transparansi Royalti', icon: <TrendingUp className="w-5 h-5" />, role: 'Penulis & Tim Keuangan CV Faqih Karya Publishing', desc: 'Promosi buku berjalan di kanal digital, penjualan buku dicatat otomatis di sistem database, dan penulis menerima laporan royalti berkala beserta pencairan langsung.' }
  ];

  const icons = [<MessageSquare className="w-5 h-5" key="1" />, <Send className="w-5 h-5" key="2" />, <Edit3 className="w-5 h-5" key="3" />, <Palette className="w-5 h-5" key="4" />, <FileCode className="w-5 h-5" key="5" />, <CheckCircle className="w-5 h-5" key="6" />, <BookMarked className="w-5 h-5" key="7" />, <ShoppingBag className="w-5 h-5" key="8" />, <Printer className="w-5 h-5" key="9" />, <Truck className="w-5 h-5" key="10" />, <TrendingUp className="w-5 h-5" key="11" />];

  const steps = siteCMS.workflowSteps ? siteCMS.workflowSteps.map((step, idx) => ({
    ...step,
    icon: icons[idx % icons.length]
  })) : defaultSteps;
"""

# Regex substitute the old steps declaration
content = re.sub(r'const steps = \[\s*\{[\s\S]*?\}\s*\];', steps_logic, content)

# Update titles
content = content.replace("11 Tahap Mudah Menerbitkan Buku", "{siteCMS.workflowTitle || '11 Tahap Mudah Menerbitkan Buku'}")
content = content.replace("Proses penerbitan kami dirancang sangat sistematis dan transparan. Anda dapat memantau posisi proyek buku Anda kapan pun melalui Portal Penulis Faqih Publishing.", "{siteCMS.workflowDescription || 'Proses penerbitan kami dirancang sangat sistematis dan transparan. Anda dapat memantau posisi proyek buku Anda kapan pun melalui Portal Penulis Faqih Publishing.'}")

with open('src/components/WorkflowSection.tsx', 'w') as f:
    f.write(content)
