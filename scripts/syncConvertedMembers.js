import { initializeApp, getApps } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, collection, getDocs, doc, setDoc, updateDoc, serverTimestamp, query, where } from "firebase/firestore";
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
        process.env[trimmed.substring(0, idx).trim()] = trimmed.substring(idx + 1).trim();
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

async function sync() {
  console.log("Checking for CONVERTED applications...");
  const appsRef = collection(db, "applications");
  const q = query(appsRef, where("status", "==", "CONVERTED"));
  const snap = await getDocs(q);

  console.log(`Found ${snap.size} converted application(s).`);

  for (const docSnap of snap.docs) {
    const appData = docSnap.data();
    const email = (appData.email || "").trim().toLowerCase();
    let password = (appData.password || "").trim();
    if (password.length < 6) {
      password = password ? password.padEnd(6, "0") : "AnarcMember2026!";
    }

    console.log(`Processing: ${appData.name} (${email})...`);

    let uid = null;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      uid = cred.user.uid;
      console.log(`Created Auth user: ${uid}`);
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        console.log(`User already exists in Auth: ${email}`);
        // Check Firestore users collection
        const uq = query(collection(db, "users"), where("email", "==", email));
        const usnap = await getDocs(uq);
        if (!usnap.empty) uid = usnap.docs[0].id;
      } else {
        console.error("Error creating user:", err.message);
      }
    }

    if (!uid) {
      uid = `member_${docSnap.id}`;
    }

    await setDoc(
      doc(db, "users", uid),
      {
        id: uid,
        uid: uid,
        name: appData.name,
        email: email,
        siteRole: "MEMBER",
        orgRole: "Club Member",
        batch: appData.batch || `${appData.year || "FIRST"} Year`,
        branch: appData.branch || "",
        rollNumber: appData.rollNumber || "",
        applicationId: docSnap.id,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    await updateDoc(doc(db, "applications", docSnap.id), {
      userId: uid,
      updatedAt: serverTimestamp(),
    });

    console.log(`Successfully provisioned member: ${email} with password!`);
  }

  process.exit(0);
}

sync().catch(console.error);
