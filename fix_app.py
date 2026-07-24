import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("await SyncService.push({ books: newBooks });", "await SyncService.push({ books: newBooks }, { books });")
content = content.replace("await SyncService.push({ projects: newProjects });", "await SyncService.push({ projects: newProjects }, { projects });")
content = content.replace("await SyncService.push({ packages: newPkgs });", "await SyncService.push({ packages: newPkgs }, { packages });")
content = content.replace("await SyncService.push({ royalties: newRoyalties });", "await SyncService.push({ royalties: newRoyalties }, { royalties });")
content = content.replace("await SyncService.push({ cms: newCMS });", "await SyncService.push({ cms: newCMS }, { cms: siteCMS });")

content = content.replace("SyncService.push({\n        projects: updated\n      });", "SyncService.push({ projects: updated }, { projects: prev });")
content = content.replace("SyncService.push({ projects: next });", "SyncService.push({ projects: next }, { projects: prev });")

with open('src/App.tsx', 'w') as f:
    f.write(content)
