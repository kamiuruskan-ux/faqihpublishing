import re

with open('src/lib/syncService.ts', 'r') as f:
    content = f.read()

content = content.replace("books: booksSnap.docs.map(d => ({ id: d.id, ...d.data() })),", "books: booksSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,")
content = content.replace("projects: projectsSnap.docs.map(d => ({ id: d.id, ...d.data() })),", "projects: projectsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,")
content = content.replace("packages: packagesSnap.docs.map(d => ({ id: d.id, ...d.data() })),", "packages: packagesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,")
content = content.replace("royalties: royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() })),", "royalties: royaltiesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any,")
content = content.replace("cms: cmsSnap.docs.length > 0 ? { id: cmsSnap.docs[0].id, ...cmsSnap.docs[0].data() } : null", "cms: (cmsSnap.docs.length > 0 ? { id: cmsSnap.docs[0].id, ...cmsSnap.docs[0].data() } : null) as any")

with open('src/lib/syncService.ts', 'w') as f:
    f.write(content)
