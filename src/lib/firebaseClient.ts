import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "sigma-tempest-kg02f",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:750546071283:web:d3115450272d408374d186",
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyADB5pMHl3BWnHgCvRa71sVQ0elgeegBFM",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "sigma-tempest-kg02f.firebaseapp.com",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "sigma-tempest-kg02f.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "750546071283"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-faqihpublishingp-eeb33e45-fd95-43ee-8091-ea6819ee80a8");
export const storage = getStorage(app);
