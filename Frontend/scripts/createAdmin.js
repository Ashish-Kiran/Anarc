import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, "utf8");
  content.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const idx = trimmed.indexOf("=");
      if (idx !== -1) {
        const k = trimmed.substring(0, idx).trim();
        const v = trimmed.substring(idx + 1).trim();
        process.env[k] = v;
      }
    }
  });
}

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ADMIN_EMAIL = process.argv[2] || "admin@anarc.club";
const ADMIN_PASSWORD = process.argv[3] || "AdminSecurePassword123!";
const ADMIN_NAME = "Ashish Kiran";

async function main() {
  console.log(`Setting up Admin: ${ADMIN_EMAIL}...`);
  let user;

  try {
    const cred = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
    user = cred.user;
    console.log("Created new Firebase Auth user:", user.uid);
  } catch (err) {
    if (err.code === "auth/email-already-in-use") {
      console.log("User already exists in Auth, signing in to update role...");
      const cred = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
      user = cred.user;
    } else {
      console.error("Auth error:", err.message);
      process.exit(1);
    }
  }

  await setDoc(
    doc(db, "users", user.uid),
    {
      id: user.uid,
      uid: user.uid,
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      siteRole: "ADMIN",
      orgRole: "Club Lead",
      photo: "https://res.cloudinary.com/gd5c2yad/image/upload/v1788554737/WhatsApp_Image_2026-09-05_at_02.12.53.jpg",
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  console.log("Admin account provisioned successfully with siteRole: ADMIN!");
  process.exit(0);
}

main().catch(console.error);
