import re

with open('src/components/AdminBookCatalogManager.tsx', 'r') as f:
    content = f.read()

# Add import for driveService
if "import { uploadToDrive }" not in content:
    content = content.replace("import { Plus, Search, Edit2, Trash2, X, Upload } from 'lucide-react';", "import { Plus, Search, Edit2, Trash2, X, Upload } from 'lucide-react';\nimport { uploadToDrive } from '../lib/driveService';")

# Replace file upload handler
old_handler = """                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setCoverImage(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}"""

new_handler = """                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                alert("Meminta akses Google Drive untuk upload...");
                                const url = await uploadToDrive(file);
                                setCoverImage(url);
                                alert("Upload berhasil!");
                              } catch (err) {
                                console.error(err);
                                alert("Gagal mengupload ke Google Drive. Pastikan Anda memberikan izin akses.");
                              }
                            }
                          }}"""

content = content.replace(old_handler, new_handler)

with open('src/components/AdminBookCatalogManager.tsx', 'w') as f:
    f.write(content)
