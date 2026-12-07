import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getFirebaseApp(): FirebaseApp {
  if (!firebaseConfig.apiKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_FIREBASE_API_KEY. Set it in .env.local or Vercel Environment Variables."
    );
  }

  if (getApps().length > 0) return getApp();
  return initializeApp(firebaseConfig);
}

function createLazyProxy<T extends object>(getter: () => T): T {
  return new Proxy({} as T, {
    get(_target, prop) {
      const instance = getter() as Record<PropertyKey, unknown>;
      const value = instance[prop];
      return typeof value === "function" ? value.bind(instance) : value;
    },
  });
}

let _auth: Auth | null = null;
let _db: Firestore | null = null;
let _storage: FirebaseStorage | null = null;

export const auth: Auth = createLazyProxy(() => {
  if (!_auth) _auth = getAuth(getFirebaseApp());
  return _auth;
});

export const db: Firestore = createLazyProxy(() => {
  if (!_db) _db = getFirestore(getFirebaseApp());
  return _db;
});

export const storage: FirebaseStorage = createLazyProxy(() => {
  if (!_storage) _storage = getStorage(getFirebaseApp());
  return _storage;
});

const app: FirebaseApp = createLazyProxy(getFirebaseApp);
export default app;