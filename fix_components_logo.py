import os

# 1. Update Hero.tsx
with open('src/components/Hero.tsx', 'r') as f:
    hero_content = f.read()

hero_content = hero_content.replace('export const Hero: React.FC<HeroProps> = ({ onNavigate }) => {', 'export const Hero: React.FC<HeroProps> = ({ onNavigate, siteCMS }) => {')
hero_content = hero_content.replace('interface HeroProps {\n  onNavigate: (view: string) => void;\n}', 'import { SiteCMSConfig } from "../types";\ninterface HeroProps {\n  onNavigate: (view: string) => void;\n  siteCMS?: SiteCMSConfig;\n}')
hero_content = hero_content.replace('src="/logo.png"', 'src={siteCMS?.logoUrl || "/logo.png"}')

with open('src/components/Hero.tsx', 'w') as f:
    f.write(hero_content)

# 2. Update AboutPage.tsx
with open('src/components/AboutPage.tsx', 'r') as f:
    about_content = f.read()

about_content = about_content.replace('export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {', 'export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, siteCMS }) => {')
about_content = about_content.replace('interface AboutPageProps {\n  onNavigate: (view: string) => void;\n}', 'import { SiteCMSConfig } from "../types";\ninterface AboutPageProps {\n  onNavigate: (view: string) => void;\n  siteCMS?: SiteCMSConfig;\n}')
about_content = about_content.replace('src="/logo.png"', 'src={siteCMS?.logoUrl || "/logo.png"}')

with open('src/components/AboutPage.tsx', 'w') as f:
    f.write(about_content)

# 3. Update PRDViewer.tsx
with open('src/components/PRDViewer.tsx', 'r') as f:
    prd_content = f.read()

prd_content = prd_content.replace('export const PRDViewer: React.FC = () => {', 'import { SiteCMSConfig } from "../types";\nexport const PRDViewer: React.FC<{siteCMS?: SiteCMSConfig}> = ({ siteCMS }) => {')
prd_content = prd_content.replace('src="/logo.png"', 'src={siteCMS?.logoUrl || "/logo.png"}')

with open('src/components/PRDViewer.tsx', 'w') as f:
    f.write(prd_content)

# 4. Update Navbar.tsx, Footer.tsx, AdminDashboard.tsx (already have siteCMS)
for file in ['src/components/Navbar.tsx', 'src/components/Footer.tsx', 'src/components/AdminDashboard.tsx']:
    with open(file, 'r') as f:
        content = f.read()
    
    # Only AdminDashboard has siteCMS || DEFAULT_SITE_CMS so siteCMS is always defined or we can use safeCMS
    if 'AdminDashboard' in file:
        content = content.replace('src="/logo.png"', 'src={safeCMS.logoUrl || "/logo.png"}')
    else:
        content = content.replace('src="/logo.png"', 'src={siteCMS?.logoUrl || "/logo.png"}')
        
    with open(file, 'w') as f:
        f.write(content)

