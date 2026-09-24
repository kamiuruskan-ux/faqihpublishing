import os
import re

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'r') as f:
    content = f.read()

content = content.replace("setRoyaltyRecords", "onUpdateRoyalties?.")

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'w') as f:
    f.write(content)
