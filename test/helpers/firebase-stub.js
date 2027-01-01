// Test stand-in for public/firebase-client.js: no network, records writes.
export const calls = { setDoc: [], addDoc: [], deleteDoc: [] };
export const fakeUser = { uid: 'test-uid-123', displayName: 'Test Parent', email: null };
export let fakeProfile = null;
export function setFakeProfile(p) {
  fakeProfile = p;
}

const auth = { currentUser: fakeUser };
export const OperationType = { CREATE: 'create', UPDATE: 'update', DELETE: 'delete', LIST: 'list', GET: 'get', WRITE: 'write' };
export async function initFirebase() {
  return { app: {}, auth, db: {} };
}
export function handleFirestoreError(error) {
  throw error;
}
export function isEmbeddedPreview() {
  return false;
}
export function getStandaloneUrl() {
  return 'http://localhost/';
}
export async function signInWithGoogle() {
  return fakeUser;
}
export async function signOutUser() {}
export function onAuthStateChanged(_auth, cb) {
  cb(fakeUser);
  return () => {};
}
export const doc = (_db, ...path) => ({ path: path.join('/') });
export const collection = (_db, name) => ({ path: name });
export const query = (ref) => ref;
export const where = () => ({});
export const limit = () => ({});
export const orderBy = () => ({});
export function onSnapshot(ref, next) {
  if (ref.path === `members/${fakeUser.uid}`) {
    next({ exists: () => Boolean(fakeProfile), data: () => fakeProfile });
  } else if (ref.path?.includes('/')) {
    next({ exists: () => false, data: () => null });
  } else {
    next({ docs: [] });
  }
  return () => {};
}
export async function setDoc(ref, data) {
  calls.setDoc.push({ path: ref.path, data });
}
export async function addDoc(ref, data) {
  calls.addDoc.push({ path: ref.path, data });
  return { id: `id-${calls.addDoc.length}` };
}
export async function deleteDoc(ref) {
  calls.deleteDoc.push({ path: ref.path });
}
