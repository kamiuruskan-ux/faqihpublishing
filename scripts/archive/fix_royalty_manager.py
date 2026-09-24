import os
import re

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'r') as f:
    content = f.read()

content = content.replace("interface AdminFinancialRoyaltyManagerProps {\n  books?: Book[];\n}", "interface AdminFinancialRoyaltyManagerProps {\n  books?: Book[];\n  royalties?: RoyaltyRecord[];\n  onUpdateRoyalties?: (royalties: RoyaltyRecord[]) => void;\n}")

content = content.replace("export const AdminFinancialRoyaltyManager: React.FC<AdminFinancialRoyaltyManagerProps> = ({ books = [] }) => {", "export const AdminFinancialRoyaltyManager: React.FC<AdminFinancialRoyaltyManagerProps> = ({ books = [], royalties = [], onUpdateRoyalties }) => {")

# fix setRoyaltyRecords references that I missed
content = content.replace("setRoyaltyRecords([newRecord, ...royaltyRecords]);", "onUpdateRoyalties?.([newRecord, ...royaltyRecords]);")
content = content.replace("setRoyaltyRecords(royaltyRecords.map(r =>", "onUpdateRoyalties?.(royaltyRecords.map(r =>")
content = content.replace("setRoyaltyRecords(royaltyRecords.filter(r => r.id !== id));", "onUpdateRoyalties?.(royaltyRecords.filter(r => r.id !== id));")

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'w') as f:
    f.write(content)

