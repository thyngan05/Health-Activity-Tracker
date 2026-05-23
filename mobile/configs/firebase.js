import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCRRAhJIDgJPXi85A7VtktpD25yU_JELCo",
  authDomain: "health-activity-tracker-56f1e.firebaseapp.com",
  projectId: "health-activity-tracker-56f1e",
  storageBucket: "health-activity-tracker-56f1e.firebasestorage.app",
  messagingSenderId: "567250729307",
  appId: "1:567250729307:web:ba7db400ce767c7644c27e",
  measurementId: "G-1KF4L25CCJ"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
