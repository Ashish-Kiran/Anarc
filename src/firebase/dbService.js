import { initializeApp, getApps } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  limit,
  onSnapshot,
} from "firebase/firestore";
import { db } from "./config";

// ─────────────────────────────────────────────────────────────
// APPLICATIONS & RECRUITMENT
// ─────────────────────────────────────────────────────────────

export async function createApplication(data) {
  // Check if applicant with same email or roll number already exists
  const appsRef = collection(db, "applications");
  
  const emailQuery = query(appsRef, where("email", "==", data.email.trim().toLowerCase()));
  const emailSnap = await getDocs(emailQuery);
  if (!emailSnap.empty) {
    throw new Error("An application with this email already exists.");
  }

  const rollQuery = query(appsRef, where("rollNumber", "==", data.rollNumber.trim().toUpperCase()));
  const rollSnap = await getDocs(rollQuery);
  if (!rollSnap.empty) {
    throw new Error("An application with this roll number already exists.");
  }

  const newApp = {
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password || "",
    rollNumber: data.rollNumber.trim().toUpperCase(),
    branch: data.branch,
    year: data.year,
    batch: data.batch || "",
    reason: data.reason || "",
    status: "PENDING", // PENDING, EXAM_PASSED, EXAM_FAILED, INTERVIEW_SCHEDULED, INTERVIEW_PASSED, INTERVIEW_FAILED, CONVERTED, REJECTED
    admitCard: null, // { examDate, venue, examScore, maxScore, isPassed, issuedAt }
    interviewInvite: null, // { date, venue, interviewScore, maxScore, isPassed, feedback, issuedAt }
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(appsRef, newApp);
  return { id: docRef.id, ...newApp };
}

export async function getApplicantStatus(email, passwordOrRoll) {
  const appsRef = collection(db, "applications");
  const q = query(appsRef, where("email", "==", email.trim().toLowerCase()));
  const snap = await getDocs(q);

  if (snap.empty) {
    throw new Error("No application found with this email address.");
  }

  const appDoc = snap.docs[0];
  const appData = { id: appDoc.id, ...appDoc.data() };

  // Verify credentials (password or rollNumber match)
  const entered = (passwordOrRoll || "").trim().toLowerCase();
  const dbPass = (appData.password || "").trim().toLowerCase();
  const dbRoll = (appData.rollNumber || "").trim().toLowerCase();

  if (entered !== dbPass && entered !== dbRoll) {
    throw new Error("Invalid password or roll number for this application.");
  }

  return appData;
}

export async function getAllApplications() {
  const appsRef = collection(db, "applications");
  const q = query(appsRef, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateApplication(id, updates) {
  const appRef = doc(db, "applications", id);
  await updateDoc(appRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function handleApplicationAction(appId, actionType, payload = {}) {
  const appRef = doc(db, "applications", appId);
  const snap = await getDoc(appRef);
  if (!snap.exists()) throw new Error("Application not found");
  const current = snap.data();

  if (actionType === "accept") {
    await updateDoc(appRef, { status: "ACCEPTED", updatedAt: serverTimestamp() });
  } else if (actionType === "reject") {
    await updateDoc(appRef, { status: "REJECTED", updatedAt: serverTimestamp() });
  } else if (actionType === "admit-card") {
    await updateDoc(appRef, {
      admitCard: {
        ...(current.admitCard || {}),
        examDate: payload.examDate,
        venue: payload.venue || "To be announced",
        examScore: null,
        maxScore: null,
        isPassed: null,
        issuedAt: new Date().toISOString(),
      },
      status: "ACCEPTED",
      updatedAt: serverTimestamp(),
    });
  } else if (actionType === "exam-score" || actionType === "exam-result") {
    const score = Number(payload.examScore);
    const max = Number(payload.maxScore || 100);
    const passScore = Number(payload.passingScore || max * 0.4);
    const isPassed =
      payload.isPassed !== undefined
        ? Boolean(payload.isPassed)
        : score >= passScore;

    const existingCard = current.admitCard || {};
    await updateDoc(appRef, {
      admitCard: {
        ...existingCard,
        examScore: score,
        maxScore: max,
        isPassed: isPassed,
      },
      status: isPassed ? "EXAM_PASSED" : "EXAM_FAILED",
      updatedAt: serverTimestamp(),
    });
  } else if (actionType === "interview-invite") {
    await updateDoc(appRef, {
      interviewInvite: {
        ...(current.interviewInvite || {}),
        date: payload.date,
        venue: payload.venue || "To be announced",
        issuedAt: new Date().toISOString(),
      },
      status: "INTERVIEW_SCHEDULED",
      updatedAt: serverTimestamp(),
    });
  } else if (actionType === "interview-score" || actionType === "interview-result") {
    const isPassed = Boolean(payload.isPassed);
    const existingInvite = current.interviewInvite || {};
    await updateDoc(appRef, {
      interviewInvite: {
        ...existingInvite,
        interviewScore: Number(payload.interviewScore || 0),
        maxScore: Number(payload.maxScore || 100),
        isPassed: isPassed,
        feedback: payload.feedback || "",
      },
      status: isPassed ? "INTERVIEW_PASSED" : "INTERVIEW_FAILED",
      updatedAt: serverTimestamp(),
    });
  } else if (actionType === "convert") {
    await convertApplicantToMember({ id: appId, ...current });
  }
}

export async function convertApplicantToMember(application) {
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  // Use a secondary Firebase app instance so the currently logged-in Admin is NOT signed out
  let secondaryApp = getApps().find((a) => a.name === "SecondaryAuthApp");
  if (!secondaryApp) {
    secondaryApp = initializeApp(firebaseConfig, "SecondaryAuthApp");
  }
  const secondaryAuth = getAuth(secondaryApp);

  let userUid = null;
  const email = (application.email || "").trim().toLowerCase();
  let password = (application.password || "").trim();
  if (password.length < 6) {
    password = password ? password.padEnd(6, "0") : "AnarcMember2026!";
  }

  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    userUid = cred.user.uid;
  } catch (err) {
    if (err.code === "auth/email-already-in-use") {
      console.warn("User already exists in Firebase Auth, linking existing account");
      const q = query(collection(db, "users"), where("email", "==", email));
      const snap = await getDocs(q);
      if (!snap.empty) {
        userUid = snap.docs[0].id;
      }
    } else {
      console.error("Error creating Auth user during conversion:", err);
      throw err;
    }
  } finally {
    try {
      await signOut(secondaryAuth);
    } catch {}
  }

  if (!userUid) {
    userUid = application.userId || `member_${application.id}`;
  }

  // Create or promote user in Firestore /users/{uid}
  const userDocRef = doc(db, "users", userUid);
  await setDoc(
    userDocRef,
    {
      id: userUid,
      uid: userUid,
      name: application.name,
      email: email,
      siteRole: "MEMBER",
      orgRole: "Club Member",
      batch: application.batch || `${application.year || "FIRST"} Year`,
      branch: application.branch || "",
      rollNumber: application.rollNumber || "",
      photo: application.photo || null,
      applicationId: application.id,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  // Update application record
  const appRef = doc(db, "applications", application.id);
  await updateDoc(appRef, {
    status: "CONVERTED",
    userId: userUid,
    updatedAt: serverTimestamp(),
  });

  return { uid: userUid };
}

export function subscribeToApplication(appId, callback) {
  const appRef = doc(db, "applications", appId);
  return onSnapshot(appRef, (snap) => {
    if (snap.exists()) {
      callback({ id: snap.id, ...snap.data() });
    }
  });
}

export async function deleteApplication(id) {
  await deleteDoc(doc(db, "applications", id));
}

// ─────────────────────────────────────────────────────────────
// ANNOUNCEMENTS
// ─────────────────────────────────────────────────────────────

export async function getActiveAnnouncements() {
  const annRef = collection(db, "announcements");
  try {
    const q = query(annRef, where("isActive", "==", true), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    // Fallback if composite index not yet ready
    const snap = await getDocs(annRef);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((a) => a.isActive !== false);
  }
}

export async function getAllAnnouncements() {
  const annRef = collection(db, "announcements");
  const snap = await getDocs(annRef);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

export async function createAnnouncement(data) {
  const annRef = collection(db, "announcements");
  const docRef = await addDoc(annRef, {
    title: data.title,
    content: data.content,
    imageUrl: data.imageUrl || null,
    isActive: data.isActive !== undefined ? data.isActive : true,
    authorId: data.authorId || null,
    authorName: data.authorName || "ANARC Admin",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateAnnouncement(id, updates) {
  await updateDoc(doc(db, "announcements", id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleAnnouncement(id, currentActive) {
  await updateDoc(doc(db, "announcements", id), {
    isActive: !currentActive,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteAnnouncement(id) {
  await deleteDoc(doc(db, "announcements", id));
}

// ─────────────────────────────────────────────────────────────
// PROJECTS
// ─────────────────────────────────────────────────────────────

export async function getActiveProjects() {
  const projRef = collection(db, "projects");
  try {
    const q = query(projRef, where("isActive", "==", true), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    const snap = await getDocs(projRef);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((p) => p.isActive !== false);
  }
}

export async function getAllProjects() {
  const projRef = collection(db, "projects");
  const snap = await getDocs(projRef);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

export async function createProject(data) {
  const projRef = collection(db, "projects");
  const docRef = await addDoc(projRef, {
    title: data.title,
    description: data.description,
    imageUrl: data.imageUrl || "",
    githubUrl: data.githubUrl || "",
    isActive: data.isActive !== undefined ? data.isActive : true,
    authorId: data.authorId || null,
    authorName: data.authorName || "ANARC Team",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateProject(id, updates) {
  await updateDoc(doc(db, "projects", id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleProject(id, currentActive) {
  await updateDoc(doc(db, "projects", id), {
    isActive: !currentActive,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProject(id) {
  await deleteDoc(doc(db, "projects", id));
}

// ─────────────────────────────────────────────────────────────
// EVENTS
// ─────────────────────────────────────────────────────────────

export async function getActiveEvents() {
  const evRef = collection(db, "events");
  try {
    const q = query(evRef, where("isActive", "==", true), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    const snap = await getDocs(evRef);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((e) => e.isActive !== false);
  }
}

export async function getAllEvents() {
  const evRef = collection(db, "events");
  const snap = await getDocs(evRef);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

export async function createEvent(data) {
  const evRef = collection(db, "events");
  const docRef = await addDoc(evRef, {
    title: data.title || data.name || "",
    name: data.name || data.title || "",
    description: data.description || "",
    date: data.date || null,
    venue: data.venue || "",
    isActive: data.isActive !== undefined ? data.isActive : true,
    items: data.items || [], // array of { title, photo, explanation }
    authorId: data.authorId || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateEvent(id, updates) {
  await updateDoc(doc(db, "events", id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleEvent(id, currentActive) {
  await updateDoc(doc(db, "events", id), {
    isActive: !currentActive,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteEvent(id) {
  await deleteDoc(doc(db, "events", id));
}

// ─────────────────────────────────────────────────────────────
// MEMBERS & USERS
// ─────────────────────────────────────────────────────────────

export async function getAllMembers() {
  const usersRef = collection(db, "users");
  const snap = await getDocs(usersRef);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─────────────────────────────────────────────────────────────
// CONTACT & NOTIFICATIONS
// ─────────────────────────────────────────────────────────────

export async function sendContactMessage(data) {
  const messagesRef = collection(db, "contactMessages");
  const docRef = await addDoc(messagesRef, {
    name: data.name,
    email: data.email,
    message: data.message,
    isRead: false,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUnreadNotificationCount() {
  try {
    const messagesRef = collection(db, "contactMessages");
    const q = query(messagesRef, where("isRead", "==", false));
    const snap = await getDocs(q);
    return snap.size;
  } catch {
    return 0;
  }
}

// ─────────────────────────────────────────────────────────────
// INVITES
// ─────────────────────────────────────────────────────────────

export async function createInviteToken({ name, email, role = "MEMBER" }) {
  const token =
    Math.random().toString(36).substring(2) + Date.now().toString(36);
  const inviteRef = doc(db, "invites", token);
  
  await setDoc(inviteRef, {
    token,
    name,
    email: email.trim().toLowerCase(),
    role,
    used: false,
    expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours
    createdAt: serverTimestamp(),
  });

  return token;
}

export async function verifyInviteToken(token) {
  const inviteRef = doc(db, "invites", token);
  const snap = await getDoc(inviteRef);

  if (!snap.exists()) {
    throw new Error("Invalid or expired invite token.");
  }

  const data = snap.data();
  if (data.used) {
    throw new Error("This invite token has already been used.");
  }

  const expires = data.expiresAt?.toDate?.() || new Date(data.expiresAt);
  if (new Date() > expires) {
    throw new Error("This invite token has expired.");
  }

  return data;
}

export async function markInviteTokenUsed(token) {
  const inviteRef = doc(db, "invites", token);
  await updateDoc(inviteRef, {
    used: true,
    usedAt: serverTimestamp(),
  });
}

// ─────────────────────────────────────────────────────────────
// LEGACY MILESTONES (YEARBOOK TIMELINE)
// ─────────────────────────────────────────────────────────────

export async function getAllLegacyMilestones() {
  const colRef = collection(db, "legacy");
  const snap = await getDocs(colRef);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

export async function createLegacyMilestone(data) {
  const colRef = collection(db, "legacy");
  const docRef = await addDoc(colRef, {
    yearRange: data.yearRange || "",
    tag: data.tag || "ARCHIVED BATCH",
    title: data.title || "",
    tagline: data.tagline || "",
    description: data.description || "",
    achievements: Array.isArray(data.achievements) ? data.achievements : [],
    membersCount: data.membersCount || "",
    photo: data.photo || "",
    photoCaption: data.photoCaption || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateLegacyMilestone(id, updates) {
  await updateDoc(doc(db, "legacy", id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteLegacyMilestone(id) {
  await deleteDoc(doc(db, "legacy", id));
}

// ─────────────────────────────────────────────────────────────
// TEAM ROSTER (ACTIVE LEADERSHIP & MEMBERS FOR /members PAGE)
// ─────────────────────────────────────────────────────────────

export async function getAllTeamMembers() {
  const colRef = collection(db, "team");
  const snap = await getDocs(colRef);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export async function createTeamMember(data) {
  const colRef = collection(db, "team");
  const docRef = await addDoc(colRef, {
    name: data.name?.trim() || "",
    role: data.role?.trim() || "",
    image: data.image || data.photo || "/team/default.jpg",
    featured: Boolean(data.featured),
    order: data.order !== undefined ? Number(data.order) : 999,
    socials: {
      linkedin: data.socials?.linkedin || data.linkedin || "",
      github: data.socials?.github || data.github || "",
      instagram: data.socials?.instagram || data.instagram || "",
    },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateTeamMember(id, updates) {
  const payload = {
    ...updates,
    updatedAt: serverTimestamp(),
  };
  if (updates.socials) {
    payload.socials = updates.socials;
  }
  await updateDoc(doc(db, "team", id), payload);
}

export async function deleteTeamMember(id) {
  await deleteDoc(doc(db, "team", id));
}

export async function performTorchHandover({ legacyData, newTeamMembers }) {
  // 1. Archive legacy milestone
  const legacyId = await createLegacyMilestone(legacyData);

  // 2. Clear existing team collection members and replace with new incoming team
  const teamCol = collection(db, "team");
  const currentTeamSnap = await getDocs(teamCol);
  for (const docSnap of currentTeamSnap.docs) {
    await deleteDoc(doc(db, "team", docSnap.id));
  }

  // 3. Add each new team member
  const createdTeamIds = [];
  for (let i = 0; i < newTeamMembers.length; i++) {
    const member = newTeamMembers[i];
    const newId = await createTeamMember({
      name: member.name,
      role: member.role,
      image: member.image || member.photo || "/team/default.jpg",
      featured: i === 0, // First member (e.g. President) is featured by default
      order: i,
      socials: {
        linkedin: member.linkedin || member.socials?.linkedin || "",
        github: member.github || member.socials?.github || "",
        instagram: member.instagram || member.socials?.instagram || "",
      },
    });
    createdTeamIds.push(newId);
  }

  return { legacyId, createdTeamIds };
}

// ─────────────────────────────────────────────────────────────
// SITE SETTINGS (DYNAMIC BACKGROUND & APPEARANCE)
// ─────────────────────────────────────────────────────────────

export async function getSiteSettings() {
  const settingsRef = doc(db, "settings", "site");
  const snap = await getDoc(settingsRef);
  if (snap.exists()) {
    return snap.data();
  }
  return { activeBackground: "cursor-grid" };
}

export async function updateSiteSettings(updates) {
  const settingsRef = doc(db, "settings", "site");
  await setDoc(
    settingsRef,
    {
      ...updates,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function subscribeToSiteSettings(callback) {
  const settingsRef = doc(db, "settings", "site");
  return onSnapshot(settingsRef, (snap) => {
    if (snap.exists()) {
      callback(snap.data());
    } else {
      callback({ activeBackground: "cursor-grid" });
    }
  });
}
