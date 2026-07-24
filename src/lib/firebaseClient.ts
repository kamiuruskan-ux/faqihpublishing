import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: "sigma-tempest-kg02f",
  appId: "1:750546071283:web:d3115450272d408374d186",
  apiKey: "AIzaSyADB5pMHl3BWnHgCvRa71sVQ0elgeegBFM",
  authDomain: "sigma-tempest-kg02f.firebaseapp.com",
  storageBucket: "sigma-tempest-kg02f.firebasestorage.app",
  messagingSenderId: "750546071283"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-faqihpublishingp-eeb33e45-fd95-43ee-8091-ea6819ee80a8");
export const storage = getStorage(app);
