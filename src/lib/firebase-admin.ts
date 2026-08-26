import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

let app;
try {
  app = getApps().length === 0 ? initializeApp({ projectId: 'project-0b803d82-27bc-4462-adc' }) : getApp();
} catch (error) {
  console.error("🔥 Firebase Init Error:", error);
}

// MAGIC FIX: Explicitly connect to your named database "ghosted"
export const db = getFirestore(app, "ghosted");
