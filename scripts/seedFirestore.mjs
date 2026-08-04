// Seeds a real Firestore project with the 10 demo organizations.
// Usage:
//   1. Fill in your Firebase config in .env (see .env.example)
//   2. npm run seed
//
// This only writes documents — it never reads or deletes anything, so it's
// safe to re-run (it overwrites the same 10 doc IDs each time).
import "dotenv/config";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { organizations } from "../src/data/organizations.ts";

const config = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

if (!config.apiKey || !config.projectId) {
  console.error(
    "Missing Firebase config. Fill in VITE_FIREBASE_* values in your .env file first."
  );
  process.exit(1);
}

const app = initializeApp(config);
const db = getFirestore(app);

const run = async () => {
  for (const org of organizations) {
    await setDoc(doc(db, "organizations", org.id), org);
    console.log(`Seeded: ${org.name}`);
  }
  console.log(`\nDone — ${organizations.length} organizations written to Firestore.`);
  process.exit(0);
};

run().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
