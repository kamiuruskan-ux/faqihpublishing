import os
import re

with open('src/components/AdminDashboard.tsx', 'r') as f:
    admin_content = f.read()

# Add to Props
admin_content = admin_content.replace(
    'onUpdatePackagePrice?: (packageId: string, newPrice: number) => void;\n}',
    'onUpdatePackagePrice?: (packageId: string, newPrice: number) => void;\n  royalties?: any[];\n  onUpdateRoyalties?: (royalties: any[]) => void;\n}'
)

# Add to function signature
admin_content = admin_content.replace(
    'onUpdatePackagePrice,',
    'onUpdatePackagePrice,\n  royalties,\n  onUpdateRoyalties,'
)

# Pass to Manager
admin_content = admin_content.replace(
    '<AdminFinancialRoyaltyManager books={books} />',
    '<AdminFinancialRoyaltyManager books={books || []} royalties={royalties || []} onUpdateRoyalties={onUpdateRoyalties} />'
)

with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(admin_content)

