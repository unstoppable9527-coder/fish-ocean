import { auth, db, googleProvider } from './firebase-init.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import {
  doc, getDoc, setDoc, updateDoc, addDoc, collection,
  query, where, getDocs, serverTimestamp, arrayUnion,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

export { onAuthStateChanged, signOut, doc, getDoc, setDoc, updateDoc, addDoc, collection, query, where, getDocs, serverTimestamp, arrayUnion };

export async function signUpEmail(email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
}
export async function signInEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}
export async function signInGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function getUserDoc(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

function makeInviteCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function createFamily(uid, displayName, familyOceanName) {
  const inviteCode = makeInviteCode();
  const familyRef = await addDoc(collection(db, 'families'), {
    name: familyOceanName,
    invite_code: inviteCode,
    created_by: uid,
    created_at: serverTimestamp(),
    members: [uid],
  });
  await setDoc(doc(db, 'users', uid), {
    email: auth.currentUser.email,
    display_name: displayName,
    role: 'parent',
    family_id: familyRef.id,
    created_at: serverTimestamp(),
  });
  // Create the family ocean
  await addDoc(collection(db, 'oceans'), {
    family_id: familyRef.id,
    owner: 'family',
    name: familyOceanName,
    feed_count_total: 0,
    status: 'calm',
    hide_until: null,
    created_at: serverTimestamp(),
  });
  return { familyId: familyRef.id, inviteCode };
}

export async function joinFamilyByCode(uid, displayName, role, inviteCode) {
  const q = query(collection(db, 'families'), where('invite_code', '==', inviteCode.toUpperCase()));
  const snap = await getDocs(q);
  if (snap.empty) throw new Error('找不到這個家庭碼，請再確認一次');
  const familyDoc = snap.docs[0];
  const familyId = familyDoc.id;
  await updateDoc(doc(db, 'families', familyId), { members: arrayUnion(uid) });
  await setDoc(doc(db, 'users', uid), {
    email: auth.currentUser.email,
    display_name: displayName,
    role,
    family_id: familyId,
    created_at: serverTimestamp(),
  });
  if (role === 'kid') {
    // Create this kid's personal ocean
    await addDoc(collection(db, 'oceans'), {
      family_id: familyId,
      owner: uid,
      name: `${displayName}的海洋`,
      feed_count_total: 0,
      status: 'calm',
      hide_until: null,
      created_at: serverTimestamp(),
    });
  }
  return { familyId };
}

export async function getFamily(familyId) {
  const snap = await getDoc(doc(db, 'families', familyId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}
