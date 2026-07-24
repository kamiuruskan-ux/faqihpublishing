import os

with open('src/components/Navbar.tsx', 'r') as f:
    content = f.read()

content = content.replace("CV Faqih Karya Publishing", "{siteCMS.companyLegalName || 'CV Faqih Karya Publishing'}")

with open('src/components/Navbar.tsx', 'w') as f:
    f.write(content)
