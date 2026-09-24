import os
import re

with open('src/components/AdminDashboard.tsx', 'r') as f:
    content = f.read()

sync_effect = """
  // Sync cmsForm when siteCMS prop changes (e.g. data loaded from central store)
  useEffect(() => {
    if (siteCMS) {
      setCmsForm(siteCMS);
    }
  }, [siteCMS]);
"""

if 'useEffect(() => {\n    if (siteCMS) {' not in content:
    # Need to make sure useEffect is imported
    if 'useEffect' not in content.split('from \'react\'')[0]:
        content = content.replace('import React, { useState }', 'import React, { useState, useEffect }')
    
    # Insert after useState for cmsForm
    target_str = 'const [cmsForm, setCmsForm] = useState<SiteCMSConfig>(() => {\n    return siteCMS || DEFAULT_SITE_CMS;\n  });\n'
    if target_str in content:
        content = content.replace(target_str, target_str + sync_effect)
    else:
        # Fallback if the code looks slightly different
        target_str2 = '  const [cmsForm, setCmsForm] = useState<SiteCMSConfig>(() => siteCMS || DEFAULT_SITE_CMS);\n'
        if target_str2 in content:
            content = content.replace(target_str2, target_str2 + sync_effect)
        else:
            # Let's just find the cmsForm state and inject
            content = re.sub(
                r'(const \[cmsForm, setCmsForm\] = useState<SiteCMSConfig>[^;]+;)',
                r'\1\n' + sync_effect,
                content
            )

    with open('src/components/AdminDashboard.tsx', 'w') as f:
        f.write(content)
