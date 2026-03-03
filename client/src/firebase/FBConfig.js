// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyCq9vgLJ9TyPNt55WRqTF-7Vmg2wcYO700",
  authDomain: "ai-trip-planner-849a6.firebaseapp.com",
  projectId: "ai-trip-planner-849a6",
  storageBucket: "ai-trip-planner-849a6.firebasestorage.app",
  messagingSenderId: "57923004939",
  appId: "1:57923004939:web:088d562f8a09c8c83b350e",
  measurementId: "G-3EV2JWXJ4M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const database = getFirestore(app)
export const auth = getAuth(app)
