import os
import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("  const [currentView, setCurrentView] = useState<ViewMode>('home');", "  const [currentView, setCurrentView] = useState<ViewMode>('home');\n  const [deepLinkProcessed, setDeepLinkProcessed] = useState(false);")

with open('src/App.tsx', 'w') as f:
    f.write(content)
