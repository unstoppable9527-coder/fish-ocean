import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, GoogleAuthProvider } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyAGYhksjCHK_MTOWtDhXz7kzDl-LS362TQ",
  authDomain: "fish-ocean-b732e.firebaseapp.com",
  projectId: "fish-ocean-b732e",
  storageBucket: "fish-ocean-b732e.firebasestorage.app",
  messagingSenderId: "799535994797",
  appId: "1:799535994797:web:41830f9ee925a415d8b324",
  measurementId: "G-KS8LQDF8KB"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
