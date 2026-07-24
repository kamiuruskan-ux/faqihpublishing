import os

with open('src/components/AdminDashboard.tsx', 'r') as f:
    admin_content = f.read()

admin_content = admin_content.replace('import { Image, BookProject', 'import { BookProject')
if 'Image,' not in admin_content.split("} from 'lucide-react'")[0]:
    admin_content = admin_content.replace("import { \n  LayoutDashboard", "import { \n  Image,\n  LayoutDashboard")
with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(admin_content)

with open('src/components/Hero.tsx', 'r') as f:
    hero_content = f.read()

hero_content = hero_content.replace('interface HeroProps {\n  onNavigate: (view: ViewMode) => void;\n}', 'import { SiteCMSConfig } from "../types";\ninterface HeroProps {\n  onNavigate: (view: ViewMode) => void;\n  siteCMS?: SiteCMSConfig;\n}')

with open('src/components/Hero.tsx', 'w') as f:
    f.write(hero_content)

with open('src/components/AboutPage.tsx', 'r') as f:
    about_content = f.read()

about_content = about_content.replace('interface AboutPageProps {\n  onNavigate: (view: ViewMode) => void;\n}', 'import { SiteCMSConfig } from "../types";\ninterface AboutPageProps {\n  onNavigate: (view: ViewMode) => void;\n  siteCMS?: SiteCMSConfig;\n}')

with open('src/components/AboutPage.tsx', 'w') as f:
    f.write(about_content)

