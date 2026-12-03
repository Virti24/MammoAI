import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";


const firebaseConfig = {
  apiKey: "AIzaSyCo-t3ltGRrko5rupRko5g6Hdb7nlKr6ls",
  authDomain: "mammoai-6f7ad.firebaseapp.com",
  projectId: "mammoai-6f7ad",
  storageBucket: "mammoai-6f7ad.firebasestorage.app",
  messagingSenderId: "259241237321",
  appId: "1:259241237321:web:4aa2a204af8514056e9898",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});