import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration provided by the user
const firebaseConfig = {
  apiKey: "AIzaSyBccZqh_CE1Fvp1pU--dldHQeWHHNE1sCc",
  authDomain: "nexora-f49e8.firebaseapp.com",
  projectId: "nexora-f49e8",
  storageBucket: "nexora-f49e8.firebasestorage.app",
  messagingSenderId: "554221429413",
  appId: "1:554221429413:web:f09ffd01eaad5b4669e34c",
  measurementId: "G-38W76TT49R"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

