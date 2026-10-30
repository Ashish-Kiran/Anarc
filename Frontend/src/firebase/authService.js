import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updatePassword as fbUpdatePassword,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./config";

/**
 * Log in with email and password
 */
export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const user = cred.user;

  // Retrieve user profile and role from Firestore
  const userDocRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userDocRef);

  let profile = {
    id: user.uid,
    uid: user.uid,
    email: user.email,
    name: user.displayName || email.split("@")[0],
    siteRole: "MEMBER",
  };

  if (userSnap.exists()) {
    profile = { ...profile, ...userSnap.data() };
  } else {
    // If first-time login without a Firestore doc, create default doc
    await setDoc(userDocRef, {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  return { user, profile };
}

/**
 * Sign out current user
 */
export async function logoutUser() {
  await signOut(auth);
  localStorage.removeItem("anarc_user");
}

/**
 * Send password reset email directly via Firebase
 */
export async function sendPasswordReset(email) {
  return await sendPasswordResetEmail(auth, email);
}

/**
 * Update current user password
 */
export async function updateUserPassword(newPassword) {
  if (!auth.currentUser) throw new Error("No user is currently signed in");
  return await fbUpdatePassword(auth.currentUser, newPassword);
}

/**
 * Listen for authentication state changes
 */
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userDocRef);
        const profileData = userSnap.exists() ? userSnap.data() : {};

        const fullUser = {
          id: firebaseUser.uid,
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: profileData.name || firebaseUser.displayName || firebaseUser.email.split("@")[0],
          siteRole: profileData.siteRole || "MEMBER",
          photo: profileData.photo || null,
          batch: profileData.batch || "",
          instagram: profileData.instagram || "",
          linkedin: profileData.linkedin || "",
          github: profileData.github || "",
          orgRole: profileData.orgRole || "",
          ...profileData,
        };

        localStorage.setItem("anarc_user", JSON.stringify(fullUser));
        callback(fullUser);
      } catch (err) {
        console.error("Error fetching user profile:", err);
        const basicUser = {
          id: firebaseUser.uid,
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          siteRole: "MEMBER",
        };
        localStorage.setItem("anarc_user", JSON.stringify(basicUser));
        callback(basicUser);
      }
    } else {
      localStorage.removeItem("anarc_user");
      callback(null);
    }
  });
}

/**
 * Get cached user from localStorage
 */
export function getCachedUser() {
  try {
    const raw = localStorage.getItem("anarc_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Register / Create a Member account in Firebase Auth + Firestore
 */
export async function createMemberAccount({
  email,
  password,
  name,
  batch = "",
  instagram = "",
  linkedin = "",
  github = "",
  siteRole = "MEMBER",
  orgRole = "",
  photo = "",
}) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const user = cred.user;

  const profile = {
    id: user.uid,
    uid: user.uid,
    name,
    email,
    batch,
    instagram,
    linkedin,
    github,
    siteRole,
    orgRole,
    photo,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, "users", user.uid), profile);
  return { user, profile };
}

/**
 * Fetch a user profile by UID
 */
export async function getUserProfile(uid) {
  const userSnap = await getDoc(doc(db, "users", uid));
  if (userSnap.exists()) {
    return { id: userSnap.id, ...userSnap.data() };
  }
  return null;
}

/**
 * Update a user profile
 */
export async function updateUserProfile(uid, data) {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

