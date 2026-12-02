import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Firebase web config is designed to be public. Protect data with Firestore Rules.
// Replace every placeholder with values from Firebase Console > Project settings > Your apps.
 const firebaseConfig = {
    apiKey: "AIzaSyA4ZFkvTAL_nKh3zYo4DUMyHUZm3EG7XSQ",
    authDomain: "air-force-gaming.firebaseapp.com",
    projectId: "air-force-gaming",
    storageBucket: "air-force-gaming.firebasestorage.app",
    messagingSenderId: "422898324002",
    appId: "1:422898324002:web:ce651b4056f2e0daf4307b",
    measurementId: "G-K1V1L7D3QR"
};

if (Object.values(firebaseConfig).some(v => v.startsWith("REPLACE_"))) {
  console.warn("Add your Firebase web app configuration in public/js/firebase.js");
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
