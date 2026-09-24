import os

with open('src/components/Hero.tsx', 'r') as f:
    content = f.read()

content = content.replace("<span>CV Faqih Karya Publishing</span>", "<span>{siteCMS?.companyLegalName || 'CV Faqih Karya Publishing'}</span>")

with open('src/components/Hero.tsx', 'w') as f:
    f.write(content)
