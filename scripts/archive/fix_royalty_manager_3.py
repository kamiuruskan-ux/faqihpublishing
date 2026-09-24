import os
import re

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'r') as f:
    content = f.read()

content = content.replace("onUpdateRoyalties?.(prev => prev.map(", "onUpdateRoyalties?.(royaltyRecords.map(")
content = content.replace("onUpdateRoyalties?.(prev => prev.filter(", "onUpdateRoyalties?.(royaltyRecords.filter(")
content = content.replace("onUpdateRoyalties?.?.(", "onUpdateRoyalties?.(")

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'w') as f:
    f.write(content)
