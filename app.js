
// ==========================================
// CLASSVERSE KELAS 8
// OPEN REGISTRATION SYSTEM
// ==========================================

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCD1mOcdEoCg71RVdfmRJRX6bKSrjF4cbY",
  authDomain: "classverse-kelas-8.firebaseapp.com",
  projectId: "classverse-kelas-8",
  storageBucket: "classverse-kelas-8.firebasestorage.app",
  messagingSenderId: "1092874448428",
  appId: "1:1092874448428:web:fecb4f54c146365fb06b89",
  measurementId: "G-C9B56EQXD4"
};

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCD1mOcdEoCg71RVdfmRJRX6bKSrjF4cbY",
  authDomain: "classverse-kelas-8.firebaseapp.com",
  projectId: "classverse-kelas-8",
  storageBucket: "classverse-kelas-8.firebasestorage.app",
  messagingSenderId: "1092874448428",
  appId: "1:1092874448428:web:fecb4f54c146365fb06b89",
  measurementId: "G-C9B56EQXD4"
};

const auth = firebase.auth();
const db = firebase.firestore();

const $ = id => document.getElementById(id);

let currentUser = null;
let currentName = "";
let isAdmin = false;
let stopChat = null;
let stopMembers = null;
let registering = false;

// 2. USERNAME KE EMAIL INTERNAL
function makeEmail(name) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]/g, "") +
    "@classverse.local";
}

// 3. DAFTAR AKUN OTOMATIS
async function register() {
  const name = $("username").value.trim();
  const pass = $("password").value;

  if (!name || !pass) {
    alert("Isi nama pengguna dan kata sandi!");
    return;
  }

  if (name.length < 3 || pass.length < 6) {
    alert("Nama minimal 3 karakter dan kata sandi minimal 6 karakter.");
    return;
  }

  try {
    registering = true;

    const credential = await auth.createUserWithEmailAndPassword(
      makeEmail(name), pass
    );

    await db.collection("users").doc(credential.user.uid).set({
      displayName: name,
      status: "approved",
      role: "student",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    await auth.signOut();

    alert("Pendaftaran berhasil! Silakan login.");

  } catch (error) {
    alert("Pendaftaran gagal: " + error.message);
  } finally {
    registering = false;
  }
}

// 4. LOGIN
async function login() {
  const name = $("username").value.trim();
  const pass = $("password").value;

  if (!name || !pass) {
    alert("Isi nama pengguna dan kata sandi!");
    return;
  }

  try {
    await auth.signInWithEmailAndPassword(makeEmail(name), pass);
  } catch (error) {
    alert("Login gagal. Periksa nama pengguna dan kata sandi.");
  }
}

// 5. CEK AKUN
auth.onAuthStateChanged(async user => {
  if (registering) return;

  if (!user) {
    currentUser = null;
    currentName = "";
    isAdmin = false;

    if (stopChat) stopChat();
    if (stopMembers) stopMembers();

    $("app").hidden = true;
    $("loginScreen").hidden = false;
    return;
  }

  try {
    const adminDoc = await db.collection("admins").doc(user.uid).get();
    const userDoc = await db.collection("users").doc(user.uid).get();

    isAdmin = adminDoc.exists;

    if (!isAdmin && !userDoc.exists) {
      alert("Data akun tidak ditemukan.");
      await auth.signOut();
      return;
    }

    const data = userDoc.exists ? userDoc.data() : {};

    currentUser = user;
    currentName = isAdmin ? "Admin" : data.displayName;

    $("welcomeName").textContent = currentName;
    $("loginScreen").hidden = true;
    $("app").hidden = false;
    $("adminPanel").hidden = !isAdmin;

    showPage("home");
    loadMembers();

  } catch (error) {
    alert("Tidak bisa memeriksa akun: " + error.message);
    await auth.signOut();
  }
});

// 6. LOGOUT
async function logout() {
  if (stopChat) stopChat();
  if (stopMembers) stopMembers();

  await auth.signOut();
}

// 7. NAVIGASI
function showPage(page) {
  document.querySelectorAll(".page").forEach(el => {
    el.hidden = true;
  });

  $(page).hidden = false;

  const titles = {
    home: "Beranda",
    chat: "Chat Kelas",
    games: "Game Center",
    attendance: "Absensi",
    members: "Anggota Kelas",
    schedule: "Jadwal & Tugas",
    voice: "Ruang Suara"
  };

  $("pageTitle").textContent = titles[page] || "CLASSVERSE";

  if (page === "chat") loadChat();
}

// 8. CHAT REALTIME
function loadChat() {
  if (stopChat) stopChat();

  stopChat = db.collection("chats")
    .orderBy("createdAt")
    .limit(100)
    .onSnapshot(snapshot => {
      const area = $("messages");
      area.innerHTML = "";

      snapshot.forEach(doc => {
        const data = doc.data();

        const item = document.createElement("div");
        item.className = "message";

        const name = document.createElement("b");
        name.textContent = data.senderName + ": ";

        item.append(name, document.createTextNode(data.text));
        area.append(item);
      });

      area.scrollTop = area.scrollHeight;

    }, error => {
      console.error(error);
      alert("Chat gagal dimuat. Periksa Firestore Rules.");
    });
}

// 9. KIRIM PESAN
async function sendMessage() {
  const input = $("messageInput");
  const value = input.value.trim();

  if (!value || !currentUser) return;

  if (value.length > 500) {
    alert("Pesan maksimal 500 karakter.");
    return;
  }

  try {
    await db.collection("chats").add({
      senderUid: currentUser.uid,
      senderName: currentName,
      text: value,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    input.value = "";

  } catch (error) {
    alert("Pesan gagal dikirim: " + error.message);
  }
}

// 10. ANGGOTA KELAS
function loadMembers() {
  if (stopMembers) stopMembers();

  stopMembers = db.collection("users")
    .where("status", "==", "approved")
    .onSnapshot(snapshot => {
      const area = $("memberList");
      area.innerHTML = "";

      snapshot.forEach(doc => {
        const item = document.createElement("p");
        item.textContent = "👤 " + doc.data().displayName;
        area.append(item);
      });

    }, error => {
      console.error(error);
      alert("Daftar anggota gagal dimuat.");
    });
}

// 11. GAME TIC TAC TOE
let board = Array(9).fill("");
let turn = "X";
let playing = false;

function startGame() {
  board = Array(9).fill("");
  turn = "X";
  playing = true;

  const area = $("gameArea");
  area.innerHTML = "";

  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.textContent = "";
    cell.onclick = () => playCell(i, cell);
    area.append(cell);
  }

  const status = document.createElement("p");
  status.id = "gameStatus";
  status.textContent = "Giliran: X";
  area.append(status);
}

function playCell(i, cell) {
  if (!playing || board[i]) return;

  board[i] = turn;
  cell.textContent = turn;

  const wins = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];

  if (wins.some(line => line.every(n => board[n] === turn))) {
    $("gameStatus").textContent = turn + " menang!";
    playing = false;

  } else if (board.every(Boolean)) {
    $("gameStatus").textContent = "Seri!";
    playing = false;

  } else {
    turn = turn === "X" ? "O" : "X";
    $("gameStatus").textContent = "Giliran: " + turn;
  }
}
