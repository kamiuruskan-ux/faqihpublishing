import os
import re

# Update App.tsx
with open('src/App.tsx', 'r') as f:
    app_content = f.read()

# Add royalties state
app_content = app_content.replace(
    'const [packages, setPackages] = useState<PublishingPackage[]>(INITIAL_PACKAGES);',
    'const [packages, setPackages] = useState<PublishingPackage[]>(INITIAL_PACKAGES);\n  const [royalties, setRoyalties] = useState<any[]>([]);'
)

# Update sync pull logic
app_content = app_content.replace(
    'if (central.packages && JSON.stringify(central.packages) !== JSON.stringify(packages)) setPackages(central.packages);',
    'if (central.packages && JSON.stringify(central.packages) !== JSON.stringify(packages)) setPackages(central.packages);\n          if (central.royalties && JSON.stringify(central.royalties) !== JSON.stringify(royalties)) setRoyalties(central.royalties);'
)
app_content = app_content.replace(
    '}, [books, projects, packages, siteCMS]);',
    '}, [books, projects, packages, royalties, siteCMS]);'
)

# Add push logic
push_handler = """  const handleUpdateRoyalties = async (newRoyalties: any[]) => {
    setRoyalties(newRoyalties);
    await SyncService.push({ royalties: newRoyalties });
  };"""
app_content = app_content.replace(
    'const handleUpdateSiteCMS = async (newCMS: SiteCMSConfig) => {',
    push_handler + '\n  const handleUpdateSiteCMS = async (newCMS: SiteCMSConfig) => {'
)

# Pass royalties to AuthorDashboard and AdminDashboard
app_content = app_content.replace(
    '<AuthorDashboard\n            session={userSession}',
    '<AuthorDashboard\n            royalties={royalties}\n            session={userSession}'
)

app_content = app_content.replace(
    '<AdminDashboard\n            books={books}',
    '<AdminDashboard\n            royalties={royalties}\n            books={books}'
)
app_content = app_content.replace(
    'onUpdatePackages={handleUpdatePackages}',
    'onUpdatePackages={handleUpdatePackages}\n            onUpdateRoyalties={handleUpdateRoyalties}'
)

with open('src/App.tsx', 'w') as f:
    f.write(app_content)
