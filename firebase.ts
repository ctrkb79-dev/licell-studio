
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCPM6nramtY4liHF3uWS9EwxTCqFEnWzss",
  authDomain: "licell-studio-8d32a.firebaseapp.com",
  projectId: "licell-studio-8d32a",
  storageBucket: "licell-studio-8d32a.firebasestorage.app",
  messagingSenderId: "799216156978",
  appId: "1:799216156978:web:b0b4f85903490f2f01572b",
  measurementId: "G-YGKYESNV5M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { app, analytics, db };
