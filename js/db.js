// Firebase 연결과 데이터 읽기/쓰기
// Firebase에 연결하지 못하면 이 기기 안(localStorage)에만 저장하는 '오프라인 모드'로 동작합니다.
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

export const firebaseConfig = {
  apiKey: 'AIzaSyCuJPMq6fR8FztE0W5WylmSSqULFHlpMb4',
  authDomain: 'sustainable-a50d7.firebaseapp.com',
  projectId: 'sustainable-a50d7',
  storageBucket: 'sustainable-a50d7.firebasestorage.app',
  messagingSenderId: '467871811222',
  appId: '1:467871811222:web:5cf2d1ed20c8e6c695a4b7',
};

let fb = null; // { auth, db, fs: firestore 함수들, authFns }
let user = null;
export let offline = false;

const offlineFlag = new URLSearchParams(location.search).has('offline');

export async function init({ teacher = false } = {}) {
  if (offlineFlag) { offline = true; user = { uid: localUid(), isAnonymous: true }; return user; }
  try {
    const [{ initializeApp }, authFns, fs] = await Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js'),
      import(SDK + 'firebase-firestore.js'),
    ]);
    const app = initializeApp(firebaseConfig);
    const auth = authFns.getAuth(app);
    const db = fs.getFirestore(app);
    fb = { auth, db, fs, authFns };
    user = await new Promise((resolve) => {
      const off = authFns.onAuthStateChanged(auth, (u) => { off(); resolve(u); });
    });
    if (!user && !teacher) {
      const cred = await authFns.signInAnonymously(auth);
      user = cred.user;
    }
    return user;
  } catch (err) {
    console.warn('Firebase 연결 실패, 오프라인 모드로 전환', err);
    offline = true;
    user = { uid: localUid(), isAnonymous: true };
    return user;
  }
}

export function currentUser() { return user; }

export async function teacherSignIn() {
  if (!fb) throw new Error('Firebase에 연결되지 않았어요.');
  const { GoogleAuthProvider, signInWithPopup } = fb.authFns;
  const cred = await signInWithPopup(fb.auth, new GoogleAuthProvider());
  user = cred.user;
  return user;
}

export async function signOutUser() {
  if (fb) await fb.authFns.signOut(fb.auth);
  user = null;
}

function localUid() {
  let id = localStorage.getItem('localUid');
  if (!id) { id = 'local-' + Math.random().toString(36).slice(2, 10); localStorage.setItem('localUid', id); }
  return id;
}

// ---------- 오프라인 저장소 ----------
function lsGet(path) { try { return JSON.parse(localStorage.getItem('db:' + path)); } catch { return null; } }
function lsSet(path, v) { localStorage.setItem('db:' + path, JSON.stringify(v)); }
function lsList(col) {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('db:' + col + '/')) out.push({ id: k.slice(col.length + 4), ...JSON.parse(localStorage.getItem(k)) });
  }
  return out;
}

// ---------- 공통 함수 ----------
export async function getDoc(col, id) {
  if (offline) return lsGet(col + '/' + id);
  const { doc, getDoc: gd } = fb.fs;
  const snap = await gd(doc(fb.db, col, id));
  return snap.exists() ? snap.data() : null;
}

export async function setDoc(col, id, data, merge = true) {
  const stamped = { ...data, updatedAt: Date.now() };
  if (offline) { lsSet(col + '/' + id, merge ? { ...(lsGet(col + '/' + id) || {}), ...stamped } : stamped); return; }
  const { doc, setDoc: sd } = fb.fs;
  await sd(doc(fb.db, col, id), stamped, { merge });
}

export async function addDoc(col, data) {
  const stamped = { ...data, createdAt: Date.now() };
  if (offline) { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); lsSet(col + '/' + id, stamped); return id; }
  const { collection, addDoc: ad } = fb.fs;
  const ref = await ad(collection(fb.db, col), stamped);
  return ref.id;
}

export async function deleteDoc(col, id) {
  if (offline) { localStorage.removeItem('db:' + col + '/' + id); return; }
  const { doc, deleteDoc: dd } = fb.fs;
  await dd(doc(fb.db, col, id));
}

export async function listDocs(col) {
  if (offline) return lsList(col);
  const { collection, getDocs } = fb.fs;
  const snap = await getDocs(collection(fb.db, col));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// 실시간 구독 (오프라인이면 3초마다 다시 읽기)
export function watch(col, cb) {
  if (offline) {
    const tick = () => cb(lsList(col));
    tick();
    const t = setInterval(tick, 3000);
    return () => clearInterval(t);
  }
  const { collection, onSnapshot } = fb.fs;
  return onSnapshot(collection(fb.db, col), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => { console.warn(col, err); cb([], err); });
}

export function watchDoc(col, id, cb) {
  if (offline) {
    const tick = () => cb(lsGet(col + '/' + id));
    tick();
    const t = setInterval(tick, 3000);
    return () => clearInterval(t);
  }
  const { doc, onSnapshot } = fb.fs;
  return onSnapshot(doc(fb.db, col, id), (s) => cb(s.exists() ? s.data() : null), (err) => { console.warn(err); cb(null); });
}

// 이름 첫 글자 + 마지막 글자로 만드는 열쇠 (예: 홍*동, 홍길동 → 홍동)
export function nameKey(name) {
  const s = String(name || '').replace(/[\s*]/g, '');
  if (s.length < 2) return '';
  return s[0] + s[s.length - 1];
}
