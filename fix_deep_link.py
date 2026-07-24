import os
import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r"  // Deep linking for specific books via URL parameter \?book=id or \?book=slug\n  useEffect\(\(\) => \{\n    try \{\n      const params = new URLSearchParams\(window.location.search\);\n      const bookParam = params.get\('book'\);\n      const viewParam = params.get\('view'\);\n\n      if \(bookParam\) \{\n        const found = books.find\(b => b.id === bookParam \|\| b.slug === bookParam \|\| b.isbn === bookParam\);\n        if \(found\) \{\n          setSelectedBook\(found\);\n          setCurrentView\('book-detail'\);\n          return;\n        \}\n      \}\n\n      if \(viewParam\) \{\n        setCurrentView\(viewParam as ViewMode\);\n      \}\n    \} catch \(e\) \{\n      console.error\(e\);\n    \}\n  \}, \[\]\);"

replacement = """  // Deep linking for specific books via URL parameter ?book=id or ?book=slug
  const [deepLinkProcessed, setDeepLinkProcessed] = useState(false);
  useEffect(() => {
    if (deepLinkProcessed) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const bookParam = params.get('book');
      const viewParam = params.get('view');

      let handled = false;
      if (bookParam && books.length > 0) {
        const found = books.find(b => b.id === bookParam || b.slug === bookParam || b.isbn === bookParam);
        if (found) {
          setSelectedBook(found);
          setCurrentView('book-detail');
          handled = true;
        }
      } else if (bookParam && books.length === 0) {
        // Wait for books to load
        return;
      }

      if (viewParam && !handled) {
        setCurrentView(viewParam as ViewMode);
      }
      setDeepLinkProcessed(true);
    } catch (e) {
      console.error(e);
      setDeepLinkProcessed(true);
    }
  }, [books, deepLinkProcessed]);"""

content = re.sub(pattern, replacement, content)

with open('src/App.tsx', 'w') as f:
    f.write(content)
