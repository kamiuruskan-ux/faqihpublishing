import re

files_to_update = ['src/components/AdminBookCatalogManager.tsx', 'src/components/KirimNaskahPage.tsx']

for file_path in files_to_update:
    with open(file_path, 'r') as f:
        content = f.read()

    # Replace import
    content = content.replace("import { uploadToDrive } from '../lib/driveService';", "import { uploadToStorage } from '../lib/storageService';")

    if 'AdminBookCatalogManager' in file_path:
        old_call = "const url = await uploadToDrive(file);"
        new_call = 'const url = await uploadToStorage(file, `covers/${Date.now()}_${file.name}`);'
        content = content.replace(old_call, new_call)
        
        content = content.replace('alert("Meminta akses Google Drive untuk upload...");', 'alert("Mengunggah gambar...");')
        content = content.replace('alert("Gagal mengupload ke Google Drive. Pastikan Anda memberikan izin akses.");', 'alert("Gagal mengunggah gambar.");')

    if 'KirimNaskahPage' in file_path:
        old_call1 = "const url = await uploadToDrive(file);"
        new_call1 = 'const url = await uploadToStorage(file, `naskah/${Date.now()}_${file.name}`);'
        
        content = content.replace('alert("Meminta akses Google Drive untuk upload naskah...");', 'alert("Mengunggah naskah...");')
        content = content.replace('alert("Gagal mengupload ke Google Drive. Pastikan Anda memberikan izin akses.");', 'alert("Gagal mengunggah file.");')
        
        # We need to replace the call twice since it's used twice in KirimNaskahPage (for naskah and surat)
        # It's better to use regex or just replace one by one.
        
        parts = content.split('const url = await uploadToDrive(file);')
        if len(parts) == 3:
            content = parts[0] + 'const url = await uploadToStorage(file, `naskah/${Date.now()}_${file.name}`);' + parts[1] + 'const url = await uploadToStorage(file, `surat/${Date.now()}_${file.name}`);' + parts[2]
            
        content = content.replace('alert("Meminta akses Google Drive untuk upload surat pernyataan...");', 'alert("Mengunggah surat pernyataan...");')

    with open(file_path, 'w') as f:
        f.write(content)

print("Updated files successfully")
