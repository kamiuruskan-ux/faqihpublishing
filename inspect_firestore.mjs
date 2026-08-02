import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf-8'));
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function inspect() {
  const collections = ['books', 'book_projects', 'publishing_packages', 'royalty_records', 'site_cms_config', 'articles', 'book_orders', 'users', 'authors'];
  for (const col of collections) {
    try {
      const snap = await getDocs(collection(db, col));
      console.log(`=== Collection: ${col} (${snap.size} docs) ===`);
      snap.docs.forEach(d => {
        console.log(`ID: ${d.id}`);
        console.log(JSON.stringify(d.data(), null, 2));
      });
    } catch (e) {
      console.error(`Error fetching ${col}:`, e.message);
    }
  }
}

inspect().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
