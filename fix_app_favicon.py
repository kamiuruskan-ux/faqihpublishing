import os

with open('src/App.tsx', 'r') as f:
    content = f.read()

favicon_effect = """
  // Dynamically update favicon
  useEffect(() => {
    if (siteCMS?.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = siteCMS.faviconUrl;
    }
  }, [siteCMS?.faviconUrl]);
"""

if 'Dynamically update favicon' not in content:
    content = content.replace('  // Scroll to top on view transition', favicon_effect + '\n  // Scroll to top on view transition')
    with open('src/App.tsx', 'w') as f:
        f.write(content)
