import re

for filename in ['src/components/AdminBookCatalogManager.tsx', 'src/components/KirimNaskahPage.tsx']:
    with open(filename, 'r') as f:
        content = f.read()
    
    if "import { uploadToDrive }" not in content:
        content = "import { uploadToDrive } from '../lib/driveService';\n" + content
        
    with open(filename, 'w') as f:
        f.write(content)

with open('src/components/KirimNaskahPage.tsx', 'r') as f:
    content = f.read()

content = content.replace('setLinkGoogleDriveGDocs(url);', '// setLinkGoogleDriveGDocs(url);')

with open('src/components/KirimNaskahPage.tsx', 'w') as f:
    f.write(content)
