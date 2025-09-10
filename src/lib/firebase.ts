
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC-gyudQ549kbfeoFq6P9TK1YQcDYyiQz0",
  authDomain: "shrivibha-flow.firebaseapp.com",
  projectId: "shrivibha-flow",
  storageBucket: "shrivibha-flow.appspot.com",
  messagingSenderId: "876367629987",
  appId: "1:876367629987:web:5005d0f9cf3dc1f6357916"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

const actionCodeSettings = {
  url: typeof window !== 'undefined' ? `${window.location.origin}/login/confirm` : 'http://localhost:3000/login/confirm',
  handleCodeInApp: true,
};

export { app, auth, db, actionCodeSettings };
