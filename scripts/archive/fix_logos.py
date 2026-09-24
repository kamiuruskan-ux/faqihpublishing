import os
import re

def fix_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # The pattern matches:
    # onError={(e) => {
    #    if ((e.target as HTMLImageElement).src.includes("Logo Faqih")) return;
    #    (e.target as HTMLImageElement).src = "/logo.png";
    # }}
    pattern = r'onError=\{\(e\) => \{\s*if \(\(e\.target as HTMLImageElement\)\.src\.includes\("Logo Faqih"\)\) return;\s*\(e\.target as HTMLImageElement\)\.src = "/logo\.png";\s*\}\}'
    
    new_content = re.sub(pattern, 'onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/150?text=Logo"; }}', content)
    
    if new_content != content:
        with open(filepath, 'w') as f:
            f.write(new_content)
        print(f"Fixed {filepath}")

for root, _, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            fix_file(os.path.join(root, file))
