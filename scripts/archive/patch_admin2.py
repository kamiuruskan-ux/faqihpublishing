import re
with open('src/components/AdminDashboard.tsx', 'r') as f:
    content = f.read()

replacement = """const handleGoogleSheetsSync = async () => {
    alert("Google Sheets Sync is currently disabled.");
  };"""

pattern = re.compile(r'const handleGoogleSheetsSync = async \(\) => \{.*?\n  \};', re.DOTALL)
content = pattern.sub(replacement, content, count=1)

with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(content)
