import os

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('GoogleSpreadsheetDataService.pushCentralData', 'SyncService.push')

with open('src/App.tsx', 'w') as f:
    f.write(content)
