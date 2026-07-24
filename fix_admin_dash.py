import os
import re

with open('src/components/AdminDashboard.tsx', 'r') as f:
    content = f.read()

content = content.replace("onUpdatePackagePrice?: (packageId: string, newPrice: number) => void;\n  onUpdatePackages?: (updatedPackages: PublishingPackage[]) => void;\n  onLogout?: () => void;\n}", "onUpdatePackagePrice?: (packageId: string, newPrice: number) => void;\n  onUpdatePackages?: (updatedPackages: PublishingPackage[]) => void;\n  royalties?: any[];\n  onUpdateRoyalties?: (royalties: any[]) => void;\n  onLogout?: () => void;\n}")

with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(content)
