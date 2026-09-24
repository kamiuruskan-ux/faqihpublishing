import re
with open('src/components/Hero.tsx', 'r') as f:
    content = f.read()

content = content.replace('src="/logo.png"', 'src="https://via.placeholder.com/150?text=Logo"')
content = content.replace('if ((e.target as HTMLImageElement).src.includes("Logo Faqih")) return;', 'return;')
content = content.replace('(e.target as HTMLImageElement).src = "/logo.png";', '')

with open('src/components/Hero.tsx', 'w') as f:
    f.write(content)
