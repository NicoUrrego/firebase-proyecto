import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
apiKey: "AIzaSyD0XcTU1sRNStk7_OCvyAzt0msSH8Uq4-k",
  authDomain: "proyecto-firebase-b6c94.firebaseapp.com",
  projectId: "proyecto-firebase-b6c94",
  storageBucket: "proyecto-firebase-b6c94.firebasestorage.app",
  messagingSenderId: "103610634124",
  appId: "1:103610634124:web:9c3777acb58b51641190a9"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const db = getFirestore(app); // ✅ ¡Esto es necesario!
export { auth, db };