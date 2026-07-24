import os
import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r"  // Sync state to Central Cloud SQL Data Service and Poll for Real-time.*?\}, \[books, projects, packages, royalties, siteCMS\]\);"

replacement = """  // Sync state to Central Cloud SQL Data Service and Poll for Real-time
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const central = await SyncService.pull();
        if (central && isMounted) {
          if (central.books) {
            setBooks(prev => JSON.stringify(prev) !== JSON.stringify(central.books) ? central.books : prev);
          }
          if (central.projects) {
            setProjects(prev => JSON.stringify(prev) !== JSON.stringify(central.projects) ? central.projects : prev);
          }
          if (central.packages) {
            setPackages(prev => JSON.stringify(prev) !== JSON.stringify(central.packages) ? central.packages : prev);
          }
          if (central.royalties) {
            setRoyalties(prev => JSON.stringify(prev) !== JSON.stringify(central.royalties) ? central.royalties : prev);
          }
          if (central.cms) {
            setSiteCMS(prev => JSON.stringify(prev) !== JSON.stringify(central.cms) ? central.cms : prev);
          }
        }
      } catch (err) {
        console.error('Central data sync error:', err);
      }
    }
    
    // Initial Load
    loadData();

    // Real-time Polling
    const interval = setInterval(loadData, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);"""

content = re.sub(pattern, replacement, content, flags=re.DOTALL)

with open('src/App.tsx', 'w') as f:
    f.write(content)
