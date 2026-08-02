import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf-8'));
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function dump() {
  const result = {};
  const collections = ['books', 'book_projects', 'publishing_packages', 'royalty_records', 'site_cms_config', 'articles', 'book_orders', 'users', 'authors'];
  for (const col of collections) {
    try {
      const snap = await getDocs(collection(db, col));
      result[col] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) {
      console.error(`Error fetching ${col}:`, e.message);
    }
  }
  fs.writeFileSync('./firestore_dump.json', JSON.stringify(result, null, 2));
  console.log('Successfully wrote firestore_dump.json');
}

dump().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
