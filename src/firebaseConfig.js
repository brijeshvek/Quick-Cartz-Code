
// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, TwitterAuthProvider, RecaptchaVerifier, signInWithPhoneNumber, // ✅ 
  signInWithPopup, } from "firebase/auth";
import { getStorage } from "firebase/storage"; // ✅ ADD THIS LINE

const firebaseConfig = {
  apiKey: "AIzaSyA8K4bEJZraXPvsdhoBgJMJs4KvU9e4o7A",
  authDomain: "quick-5ad61.firebaseapp.com",
  projectId: "quick-5ad61",
  storageBucket: "quick-5ad61.firebasestorage.app",
  messagingSenderId: "13608897394",
  appId: "1:13608897394:web:239d1cdd12b112a3f7abeb",
  measurementId: "G-3GENE2CF96"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();
const twitterProvider = new TwitterAuthProvider();

export { db, auth, storage,googleProvider, facebookProvider, twitterProvider, RecaptchaVerifier,signInWithPhoneNumber, // ✅ 
  signInWithPopup, }; // ✅ EXPORT STORAGE TOO
