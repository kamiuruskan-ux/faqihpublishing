import os

with open('seed.ts', 'r') as f:
    content = f.read()

content = content.replace('import { INITIAL_ROYALTIES } from "./src/lib/googleSpreadsheetDataService.js";', 'const INITIAL_ROYALTIES: any[] = [];')

with open('seed.ts', 'w') as f:
    f.write(content)
