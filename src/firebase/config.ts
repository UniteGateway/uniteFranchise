import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, setLogLevel } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Helper to resolve env vars in Vite or Node context
const getEnvVar = (key: string, fallback: string = "") => {
  const metaEnv = (import.meta as any)?.env;
  if (metaEnv && metaEnv[key]) {
    return metaEnv[key];
  }
  if (typeof process !== "undefined" && process.env && process.env[key]) {
    return process.env[key];
  }
  return fallback;
};

export const firebaseConfig = {
  apiKey: getEnvVar("VITE_FIREBASE_API_KEY", "AIzaSyDwgOh4zN_5WQ_CHsPA70eb1bg5ECVLn6U"),
  authDomain: getEnvVar("VITE_FIREBASE_AUTH_DOMAIN", "gen-lang-client-0939384399.firebaseapp.com"),
  projectId: getEnvVar("VITE_FIREBASE_PROJECT_ID", "gen-lang-client-0939384399"),
  storageBucket: getEnvVar("VITE_FIREBASE_STORAGE_BUCKET", "gen-lang-client-0939384399.firebasestorage.app"),
  messagingSenderId: getEnvVar("VITE_FIREBASE_MESSAGING_SENDER_ID", "1094342583717"),
  appId: getEnvVar("VITE_FIREBASE_APP_ID", "1:1094342583717:web:17dd8851b8a6c2d1d1744c")
};

export const firestoreDatabaseId = getEnvVar("VITE_FIREBASE_FIRESTORE_DATABASE_ID", "ai-studio-unitesolarfranch-424304a2-bb50-4177-bc5c-16cb69f67145");

// Initialize Firebase App
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Set Firestore log level to error to avoid noisy internal idle connection warnings
try {
  setLogLevel("error");
} catch (e) {
  // ignore
}

// Export Auth, Firestore, and Storage instances
export const auth = getAuth(app);
export const firestore = getFirestore(app, firestoreDatabaseId);
export const db = firestore;
export const storage = getStorage(app);

