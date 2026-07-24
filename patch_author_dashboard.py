import os
import re

with open('src/components/AuthorDashboard.tsx', 'r') as f:
    author_content = f.read()

# Add royalties to props
author_content = author_content.replace(
    '  projects: BookProject[];\n  onLogout: () => void;\n  onNavigate: (view: any) => void;\n}',
    '  projects: BookProject[];\n  royalties?: any[];\n  onLogout: () => void;\n  onNavigate: (view: any) => void;\n}'
)

author_content = author_content.replace(
    '  projects,\n  onLogout,\n  onNavigate\n}) => {',
    '  projects,\n  royalties,\n  onLogout,\n  onNavigate\n}) => {'
)

# Calculate real royalties
replacement = """  // Calculate real royalties
  const myRoyalties = (royalties || []).filter(r => 
    authorProjects.some(p => p.id === r.bookId) || 
    r.authorName.toLowerCase().includes(session.name?.toLowerCase() || '')
  );
  const totalSales = myRoyalties.reduce((sum, r) => sum + r.copiesSold, 0);
  const totalEarnings = myRoyalties.reduce((sum, r) => sum + r.totalAmount, 0);
  const pendingEarnings = myRoyalties.filter(r => r.status === 'Pending').reduce((sum, r) => sum + r.totalAmount, 0);
"""

# inject right before return (
author_content = author_content.replace(
    '  return (\n    <div className="min-h-screen',
    replacement + '  return (\n    <div className="min-h-screen'
)

# update UI values
author_content = author_content.replace(
    '<span className="font-serif text-3xl font-extrabold text-white">450</span>',
    '<span className="font-serif text-3xl font-extrabold text-white">{totalSales > 0 ? totalSales : 0}</span>'
)
author_content = author_content.replace(
    '<span className="font-serif text-3xl font-extrabold text-emerald-400">Rp 4.5M</span>',
    '<span className="font-serif text-3xl font-extrabold text-emerald-400">Rp {(totalEarnings / 1000000).toFixed(1)}M</span>'
)
author_content = author_content.replace(
    '<span className="font-bold text-amber-400">Rp 1.2M</span>',
    '<span className="font-bold text-amber-400">Rp {(pendingEarnings / 1000000).toFixed(1)}M</span>'
)


with open('src/components/AuthorDashboard.tsx', 'w') as f:
    f.write(author_content)

