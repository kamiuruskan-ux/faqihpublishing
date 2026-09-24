import os
import re

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'r') as f:
    manager_content = f.read()

# Add to Props
manager_content = manager_content.replace(
    'interface AdminFinancialRoyaltyManagerProps {\n  books: Book[];\n}',
    'interface AdminFinancialRoyaltyManagerProps {\n  books: Book[];\n  royalties: RoyaltyRecord[];\n  onUpdateRoyalties?: (royalties: RoyaltyRecord[]) => void;\n}'
)

# Fix component signature
manager_content = manager_content.replace(
    'export const AdminFinancialRoyaltyManager: React.FC<AdminFinancialRoyaltyManagerProps> = ({ books }) => {',
    'export const AdminFinancialRoyaltyManager: React.FC<AdminFinancialRoyaltyManagerProps> = ({ books, royalties, onUpdateRoyalties }) => {'
)

# Remove local state
manager_content = manager_content.replace(
    'const [royaltyRecords, setRoyaltyRecords] = useState<RoyaltyRecord[]>(INITIAL_ROYALTY_RECORDS);',
    'const royaltyRecords = royalties || [];'
)

# Fix where it updates the state
manager_content = manager_content.replace(
    'setRoyaltyRecords([newRecord, ...royaltyRecords]);',
    'onUpdateRoyalties?.([newRecord, ...royaltyRecords]);'
)

manager_content = manager_content.replace(
    'setRoyaltyRecords(royaltyRecords.map(r => ',
    'onUpdateRoyalties?.(royaltyRecords.map(r => '
)

manager_content = manager_content.replace(
    "setRoyaltyRecords(royaltyRecords.filter(r => r.id !== id));",
    "onUpdateRoyalties?.(royaltyRecords.filter(r => r.id !== id));"
)

with open('src/components/AdminFinancialRoyaltyManager.tsx', 'w') as f:
    f.write(manager_content)

