// Firebase web config is public client configuration; protect data with Firebase Security Rules.
export const firebaseConfig = {
  apiKey: "AIzaSyDo31J_yRWbBD9EB8gKSpNC2u7FA2R4spk",
  authDomain: "spacesv-ai.firebaseapp.com",
  databaseURL: "https://spacesv-ai-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "spacesv-ai",
  storageBucket: "spacesv-ai.firebasestorage.app",
  messagingSenderId: "809285579043",
  appId: "1:809285579043:web:5e33675204f8bbbc5d9c96",
  measurementId: "G-JL1MDY10Q7"
};

export const ADMIN_UID = "SsN3AoFSc0gOBNHraeSLWzOCcif2";
export const firebaseConfigured = !Object.values(firebaseConfig).some(v => String(v).startsWith("PASTE_") || String(v).startsWith("YOUR_")) && !ADMIN_UID.includes("PASTE_");
