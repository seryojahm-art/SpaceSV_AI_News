// Replace the values below with the config from your SEPARATE Firebase project.
// Firebase web config is intended for client apps; database rules protect the data.
export const firebaseConfig = {
  apiKey: "PASTE_FIREBASE_WEB_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// After creating your author account in Firebase Authentication, paste its UID here.
// The same UID must be used in firestore.rules and storage.rules.
export const ADMIN_UID = "PASTE_ADMIN_USER_UID_HERE";
export const firebaseConfigured = !Object.values(firebaseConfig).some(v => String(v).startsWith("PASTE_") || String(v).startsWith("YOUR_")) && !ADMIN_UID.includes("PASTE_");
