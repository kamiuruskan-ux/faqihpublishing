import os

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace import
content = content.replace("import { GoogleSpreadsheetDataService } from './lib/googleSpreadsheetDataService';", "import { SyncService } from './lib/syncService';")

# Replace loadData and pushCentralData useEffects
import re
pattern = r"  useEffect\(\(\) => \{\n    async function loadData\(\) \{[\s\S]*?\}, \[books, projects, siteCMS\]\);"
replacement = """
  // Sync state to Central Cloud SQL Data Service and Poll for Real-time
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const central = await SyncService.pull();
        if (central && isMounted) {
          if (central.books && JSON.stringify(central.books) !== JSON.stringify(books)) setBooks(central.books);
          if (central.projects && JSON.stringify(central.projects) !== JSON.stringify(projects)) setProjects(central.projects);
          if (central.packages && JSON.stringify(central.packages) !== JSON.stringify(packages)) setPackages(central.packages);
          if (central.cms && JSON.stringify(central.cms) !== JSON.stringify(siteCMS)) setSiteCMS(central.cms);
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
  }, [books, projects, packages, siteCMS]);

  // Handle local changes and push to server
  const handleUpdateBooks = async (newBooks: Book[]) => {
    setBooks(newBooks);
    await SyncService.push({ books: newBooks });
  };
  const handleUpdateProjects = async (newProjects: BookProject[]) => {
    setProjects(newProjects);
    await SyncService.push({ projects: newProjects });
  };
  const handleUpdatePackages = async (newPkgs: PublishingPackage[]) => {
    setPackages(newPkgs);
    await SyncService.push({ packages: newPkgs });
  };
  const handleUpdateSiteCMS = async (newCMS: SiteCMSConfig) => {
    setSiteCMS(newCMS);
    await SyncService.push({ cms: newCMS });
  };
"""
content = re.sub(pattern, replacement, content)

# Now replace the prop passings to AdminDashboard
content = content.replace("onUpdateSiteCMS={(newCMS) => setSiteCMS(newCMS)}", "onUpdateSiteCMS={handleUpdateSiteCMS}")
content = content.replace("onUpdateBooks={(newBooks) => setBooks(newBooks)}", "onUpdateBooks={handleUpdateBooks}")
content = content.replace("onUpdatePackages={(newPkgs) => setPackages(newPkgs)}", "onUpdatePackages={handleUpdatePackages}")
# AdminDashboard also has onUpdateProjects which needs to be replaced? No, App doesn't pass it currently, let's check.
# Wait, App passes onUpdateProjects to AuthorDashboard? Let's verify.
content = content.replace("onUpdateProjects={(newProjects) => setProjects(newProjects)}", "onUpdateProjects={handleUpdateProjects}")


with open('src/App.tsx', 'w') as f:
    f.write(content)

