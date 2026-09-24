import os
import re

def fix_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # Find the various logo patterns
    
    # 1. Navbar, PRDViewer, AdminDashboard, Footer, AboutPage
    content = re.sub(
        r'src="https://via\.placeholder\.com/150\?text=Logo"',
        r'src="/assets/Logo%20Faqih%20Publishing.png"',
        content
    )
    
    content = re.sub(
        r'src="/logo\.png"',
        r'src="/assets/Logo%20Faqih%20Publishing.png"',
        content
    )
    
    # Remove the generic onError completely from these image tags if we can, or just let them be.
    # Actually, it's safer to just remove the onError block that hides the image, since the image path is now correct.
    content = re.sub(
        r'onError=\{\(e\) => \{\s*\(e\.target as HTMLImageElement\)\.src = "https://via\.placeholder\.com/150\?text=Logo";\s*\}\}',
        r'',
        content
    )
    content = re.sub(
        r'onError=\{\(e\) => \{\s*return;\s*\}\}',
        r'',
        content
    )
    
    with open(filepath, 'w') as f:
        f.write(content)
    print(f"Fixed {filepath}")

for root, _, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            fix_file(os.path.join(root, file))
