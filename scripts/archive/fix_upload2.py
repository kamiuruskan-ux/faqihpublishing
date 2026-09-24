import re

with open('src/components/KirimNaskahPage.tsx', 'r') as f:
    content = f.read()

if "import { uploadToDrive }" not in content:
    content = content.replace("import { Plus, Check, ChevronRight, BookOpen, ShieldCheck, Download, Upload } from 'lucide-react';", "import { Plus, Check, ChevronRight, BookOpen, ShieldCheck, Download, Upload } from 'lucide-react';\nimport { uploadToDrive } from '../lib/driveService';")

old_handler1 = """                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFileName(e.target.files[0].name);
                      }
                    }}"""
new_handler1 = """                    onChange={async (e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        try {
                          alert("Meminta akses Google Drive untuk upload naskah...");
                          const url = await uploadToDrive(file);
                          setFileName(file.name);
                          // Kita pakai setLinkGoogleDriveGDocs untuk menyimpan URL hasil upload
                          setLinkGoogleDriveGDocs(url);
                          alert("Upload naskah berhasil!");
                        } catch (err) {
                          console.error(err);
                          alert("Gagal mengupload ke Google Drive. Pastikan Anda memberikan izin akses.");
                        }
                      }
                    }}"""
content = content.replace(old_handler1, new_handler1)

old_handler2 = """                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setSuratKeaslianLink(`File Terlampir: ${e.target.files[0].name}`);
                          }
                        }}"""
new_handler2 = """                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            try {
                              alert("Meminta akses Google Drive untuk upload surat pernyataan...");
                              const url = await uploadToDrive(file);
                              setSuratKeaslianLink(url);
                              alert("Upload surat pernyataan berhasil!");
                            } catch (err) {
                              console.error(err);
                              alert("Gagal mengupload ke Google Drive. Pastikan Anda memberikan izin akses.");
                            }
                          }
                        }}"""
content = content.replace(old_handler2, new_handler2)

with open('src/components/KirimNaskahPage.tsx', 'w') as f:
    f.write(content)
