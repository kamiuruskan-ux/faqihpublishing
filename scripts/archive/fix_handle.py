import os
import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r"      SyncService.push\(\{\n        projects: updated,\n        books,\n        cms: siteCMS\n      \}\);"
replacement = """      SyncService.push({
        projects: updated
      });"""

content = re.sub(pattern, replacement, content)

with open('src/App.tsx', 'w') as f:
    f.write(content)
