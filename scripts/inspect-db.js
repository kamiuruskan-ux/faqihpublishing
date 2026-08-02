import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf-8'));

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const DEFAULT_SUPABASE_URL = 'https://uzoafluofzhonajrdmjw.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV6b2FmbHVvZnpob25hanJkbWp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MTczMDcsImV4cCI6MjEwMDM5MzMwN30.Lpe-Wazix4aD5O000N0aRnIEh5xJiR4DWveqjGNhfWY';

const supabase = createClient(DEFAULT_SUPABASE_URL, DEFAULT_SUPABASE_ANON_KEY);

async function inspect() {
  console.log('--- FIRESTORE DATA ---');
  const collections = ['books', 'book_projects', 'publishing_packages', 'royalty_records', 'site_cms_config', 'articles', 'book_orders', 'users', 'authors'];
  const fsData = {};
  for (const colName of collections) {
    try {
      const snap = await getDocs(collection(db, colName));
      fsData[colName] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      console.log(`Firestore [${colName}]: ${fsData[colName].length} items`);
    } catch (e) {
      console.error(`Firestore [${colName}] error:`, e.message);
    }
  }

  console.log('\n--- SUPABASE DATA ---');
  const tables = ['books', 'book_projects', 'publishing_packages', 'royalty_records', 'site_cms_config', 'articles', 'book_orders'];
  const sbData = {};
  for (const tblName of tables) {
    try {
      const { data, error } = await supabase.from(tblName).select('*');
      if (error) {
        console.error(`Supabase [${tblName}] error:`, error.message);
      } else {
        sbData[tblName] = data || [];
        console.log(`Supabase [${tblName}]: ${sbData[tblName].length} items`);
      }
    } catch (e) {
      console.error(`Supabase [${tblName}] error:`, e.message);
    }
  }

  console.log('\n--- FIRESTORE PROJECTS SUMMARY ---');
  if (fsData.book_projects) {
    fsData.book_projects.forEach(p => {
      console.log(`- Project ID: ${p.id}, Title: "${p.title}", Author: "${p.authorName}", Manuscript: ${p.manuscriptFileUrl ? 'YES' : 'NO'}, Cover: ${p.coverDraftUrl ? 'YES' : 'NO'}, Layout: ${p.layoutDraftUrl ? 'YES' : 'NO'}, Receipt: ${p.publishingFeeReceiptUrl ? 'YES' : 'NO'}`);
    });
  }

  console.log('\n--- SUPABASE PROJECTS SUMMARY ---');
  if (sbData.book_projects) {
    sbData.book_projects.forEach(p => {
      console.log(`- Project ID: ${p.id}, Title: "${p.title}", Author: "${p.authorName}", Manuscript: ${p.manuscriptFileUrl ? 'YES' : 'NO'}, Cover: ${p.coverDraftUrl ? 'YES' : 'NO'}, Layout: ${p.layoutDraftUrl ? 'YES' : 'NO'}, Receipt: ${p.publishingFeeReceiptUrl ? 'YES' : 'NO'}`);
    });
  }

  process.exit(0);
}

inspect();
