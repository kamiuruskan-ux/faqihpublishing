import os
import re

# 1. Update src/types.ts
with open('src/types.ts', 'r') as f:
    types_content = f.read()

if 'logoUrl?: string;' not in types_content:
    types_content = types_content.replace('featuresList: CMSFeatureItem[];', 'featuresList: CMSFeatureItem[];\n  logoUrl?: string;\n  faviconUrl?: string;')
    with open('src/types.ts', 'w') as f:
        f.write(types_content)

# 2. Update DEFAULT_SITE_CMS in src/data/mockData.ts
with open('src/data/mockData.ts', 'r') as f:
    mock_content = f.read()

if 'logoUrl:' not in mock_content:
    mock_content = mock_content.replace("adminPassword: 'admin',", "adminPassword: 'admin',\n  logoUrl: '/logo.png',\n  faviconUrl: '/favicon.ico',")
    with open('src/data/mockData.ts', 'w') as f:
        f.write(mock_content)

# 3. Add Logo and Favicon inputs to AdminDashboard.tsx
with open('src/components/AdminDashboard.tsx', 'r') as f:
    admin_content = f.read()

logo_inputs = """
                    <div className="space-y-1.5">
                      <label className="font-bold text-amber-300 block text-xs flex items-center gap-1.5">
                        <Image className="w-4 h-4 text-amber-400" /> URL Logo Website
                      </label>
                      <input
                        type="url"
                        value={cmsForm.logoUrl || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, logoUrl: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-200 text-xs font-mono focus:outline-none"
                        placeholder="Contoh: /logo.png atau https://..."
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-amber-300 block text-xs flex items-center gap-1.5">
                        <Image className="w-4 h-4 text-amber-400" /> URL Favicon
                      </label>
                      <input
                        type="url"
                        value={cmsForm.faviconUrl || ''}
                        onChange={(e) => setCmsForm({ ...cmsForm, faviconUrl: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-200 text-xs font-mono focus:outline-none"
                        placeholder="Contoh: /favicon.ico atau https://..."
                      />
                    </div>
"""

if 'URL Logo Website' not in admin_content:
    # Find the place to insert in AdminDashboard.tsx
    # We can put it next to `Link Template Naskah Buku`
    target_str = '<div className="space-y-1.5">\n                      <label className="font-bold text-amber-300 block text-xs flex items-center gap-1.5">\n                        <FileCode className="w-4 h-4 text-amber-400" /> Link Template Naskah Buku (.docx)'
    if target_str in admin_content:
        admin_content = admin_content.replace(target_str, logo_inputs + target_str)
        # Also need to make sure Image icon is imported
        if 'Image' not in admin_content.split('import {')[1].split('} from \'lucide-react\'')[0]:
            admin_content = admin_content.replace('import {', 'import { Image,', 1)
        with open('src/components/AdminDashboard.tsx', 'w') as f:
            f.write(admin_content)

