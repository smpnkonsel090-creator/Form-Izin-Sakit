// main.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getFirestore, collection, getDocs, doc, setDoc, Timestamp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Elemen form
const nisSelect = document.getElementById("nis");
const namaInput = document.getElementById("nama");
const kelasInput = document.getElementById("kelas");
const tanggalInput = document.getElementById("tanggal");
const jenisSelect = document.getElementById("jenis");
const keteranganInput = document.getElementById("keterangan");
const form = document.getElementById("izinForm");
const status = document.getElementById("status");

// Load data siswa dari collection "siswa"
async function loadSiswa() {
  try {
    const snapshot = await getDocs(collection(db, "siswa"));
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const option = document.createElement("option");
      option.value = data.nis;
      option.textContent = data.nama;
      option.dataset.nama = data.nama;
      option.dataset.kelas = data.kelas;
      nisSelect.appendChild(option);
    });
  } catch (err) {
    status.style.color = "red";
    status.textContent = "Gagal memuat siswa: " + err.message;
  }
}

// Auto-fill nama & kelas saat pilih NIS
nisSelect.addEventListener("change", (e) => {
  const selected = e.target.selectedOptions[0];
  namaInput.value = selected.dataset.nama || "";
  kelasInput.value = selected.dataset.kelas || "";
});

// Submit form
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nis = nisSelect.value;
  const nama = namaInput.value;
  const kelas = kelasInput.value;
  const tanggal = tanggalInput.value;
  const jenis = jenisSelect.value;
  const keterangan = keteranganInput.value.trim();

  if (!nis || !nama || !kelas || !tanggal || !jenis || !keterangan) {
    status.style.color = "red";
    status.textContent = "Semua kolom wajib diisi!";
    return;
  }

  const dataSiswa = {
    nama,
    nis,
    kelas,
    jenis,
    keterangan,
    tanggal,
    timestamp: Timestamp.now()
  };

  try {
    const docRef = doc(db, "Izin_Sakit", tanggal); // dokumen per tanggal
    await setDoc(docRef, { [nis]: dataSiswa }, { merge: true }); // merge agar tidak menimpa siswa lain

    status.style.color = "green";
    status.textContent = "Data berhasil dikirim!";
    form.reset();
    namaInput.value = "";
    kelasInput.value = "";
  } catch (err) {
    console.error(err);
    status.style.color = "red";
    status.textContent = "Gagal mengirim data: " + err.message;
  }
});

// Jalankan load siswa saat halaman dibuka
loadSiswa();

