// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from 'firebase/database';
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCcDolaQvPUcvlPu-8kUXBDER215LSq3Fg",
  authDomain: "medicapp-4e33e.firebaseapp.com",
  projectId: "medicapp-4e33e",
  storageBucket: "medicapp-4e33e.firebasestorage.app",
  messagingSenderId: "26863955723",
  appId: "1:26863955723:web:0c93725ff0f5cf49e03c0e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const realtimeDB = getDatabase(app);