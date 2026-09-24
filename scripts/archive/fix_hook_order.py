import os
import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("  // Deep linking for specific books via URL parameter ?book=id or ?book=slug\n  const [deepLinkProcessed, setDeepLinkProcessed] = useState(false);", "  // Deep linking for specific books via URL parameter ?book=id or ?book=slug")

content = content.replace("  const [currentView, setCurrentView] = useState<ViewMode>('hero');", "  const [currentView, setCurrentView] = useState<ViewMode>('hero');\n  const [deepLinkProcessed, setDeepLinkProcessed] = useState(false);")

with open('src/App.tsx', 'w') as f:
    f.write(content)
