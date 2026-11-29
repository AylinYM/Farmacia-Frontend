import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBIuQnkMJV82KDRGxQ-8ULALuRf4aktKn0",
  authDomain: "aylinyapfarmacia.firebaseapp.com",
  projectId: "aylinyapfarmacia",
  storageBucket: "aylinyapfarmacia.firebasestorage.app",
  messagingSenderId: "376861155576",
  appId: "1:376861155576:web:3ddb1e59d2bc794f40db0d"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
