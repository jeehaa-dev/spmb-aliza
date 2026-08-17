/* =========================================================
   dashboard.js — logika untuk dashboard.html
   Terpisah dari database.js (sumber data) dan auth.js (sesi).
   ========================================================= */

AUTH.guardDashboard(); // redirect ke login.html jika belum masuk

function formatRupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

function showToast(message, type = "success") {
  const wrap = document.getElementById("toast-wrap");
  if (!wrap) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  wrap.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function openModal(id) {
  document.getElementById(id).classList.add("show");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("show");
}

/* ---------- Navigasi sidebar ---------- */
function initNav() {
  const buttons = document.querySelectorAll(".nav-btn");
  const panels = document.querySelectorAll(".dash-panel");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      panels.forEach((p) => (p.style.display = "none"));
      document.getElementById(btn.dataset.target).style.display = "block";
    });
  });
}

/* ---------- Info pengguna & logout ---------- */
function initUserBar() {
  const session = AUTH.getSession();
  if (session) {
    document.getElementById("who-name").textContent = session.namaPetugas;
    document.getElementById("who-role").textContent = session.role;
  }
  document.getElementById("btn-logout").addEventListener("click", () => {
    AUTH.logout();
    window.location.href = "login.html";
  });
}

/* ---------- Ringkasan ---------- */
function renderRingkasan() {
  const data = DB.getPendaftaran();
  const total = data.length;
  const pending = data.filter((d) => d.status === "Menunggu Verifikasi").length;
  const verified = data.filter((d) => d.status === "Terverifikasi").length;
  const income = data.reduce((sum, d) => {
    const biaya = DB.getBiayaByKode(d.kodeBiaya);
    return sum + (biaya ? biaya.biaya : 0);
  }, 0);

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-verified").textContent = verified;
  document.getElementById("stat-income").textContent = formatRupiah(income);

  const recentList = document.getElementById("recent-list");
  const recentEmpty = document.getElementById("recent-empty");
  const recent = [...data].reverse().slice(0, 5);

  if (recent.length === 0) {
    recentList.innerHTML = "";
    recentEmpty.style.display = "block";
  } else {
    recentEmpty.style.display = "none";
    recentList.innerHTML = recent
      .map(
        (d) => `
        <tr>
          <td>${d.noPendaftaran}</td>
          <td>${d.namaSiswa}</td>
          <td>${d.jurusan}</td>
          <td>${d.tanggalDaftar}</td>
          <td>${statusPill(d.status)}</td>
        </tr>
      `
      )
      .join("");
  }
}

function statusPill(status) {
  if (status === "Terverifikasi") return `<span class="pill pill-green">Terverifikasi</span>`;
  return `<span class="pill pill-gold">Menunggu Verifikasi</span>`;
}

/* ---------- Pendaftaran ---------- */
let currentDetailNo = null;

function renderPendaftaran(filter = "") {
  const list = document.getElementById("pendaftaran-list");
  const empty = document.getElementById("pendaftaran-empty");
  let data = DB.getPendaftaran();

  if (filter.trim()) {
    const q = filter.trim().toLowerCase();
    data = data.filter(
      (d) =>
        d.namaSiswa.toLowerCase().includes(q) ||
        d.noPendaftaran.toLowerCase().includes(q)
    );
  }

  if (data.length === 0) {
    list.innerHTML = "";
    empty.style.display = "block";
    return;
  }
  empty.style.display = "none";

  list.innerHTML = [...data]
    .reverse()
    .map(
      (d) => `
      <tr>
        <td>${d.noPendaftaran}</td>
        <td>${d.namaSiswa}</td>
        <td>${d.jurusan}</td>
        <td>${d.noTelp}</td>
        <td>${statusPill(d.status)}</td>
        <td>
          <div class="row-actions">
            <button data-detail="${d.noPendaftaran}">Detail</button>
            <button class="del" data-delete="${d.noPendaftaran}">Hapus</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  list.querySelectorAll("[data-detail]").forEach((btn) => {
    btn.addEventListener("click", () => openDetail(btn.dataset.detail));
  });
  list.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (confirm("Hapus data pendaftaran ini? Tindakan tidak dapat dibatalkan.")) {
        DB.deletePendaftaran(btn.dataset.delete);
        renderPendaftaran(document.getElementById("search-pendaftaran").value);
        renderRingkasan();
        showToast("Data pendaftaran dihapus.");
      }
    });
  });
}

function openDetail(noPendaftaran) {
  const d = DB.getPendaftaranByNo(noPendaftaran);
  if (!d) return;
  currentDetailNo = noPendaftaran;

  document.getElementById("detail-no-pendaftaran").textContent =
    `No. Pendaftaran ${d.noPendaftaran} · No. Transaksi ${d.noTransaksi}`;

  const biaya = DB.getBiayaByKode(d.kodeBiaya);

  const fields = [
    ["NISN", d.nisn || "-"],
    ["Nama Siswa", d.namaSiswa],
    ["Tempat, Tanggal Lahir", `${d.tempatLahir}, ${d.tanggalLahir}`],
    ["Jenis Kelamin", d.jenisKelamin],
    ["Agama", d.agama],
    ["Asal Sekolah", d.asalSekolah],
    ["No. Telp Siswa", d.noTelp],
    ["Jurusan Pilihan", d.jurusan],
    ["Nama Ayah", d.namaAyah],
    ["Pekerjaan Ayah", d.pekerjaanAyah],
    ["Nama Ibu", d.namaIbu],
    ["Pekerjaan Ibu", d.pekerjaanIbu],
    ["No. Telp Orang Tua", d.noTelpOrtu],
    ["Komponen Biaya", biaya ? `${biaya.namaBiaya} (${formatRupiah(biaya.biaya)})` : "-"],
    ["Tanggal Daftar", d.tanggalDaftar],
    ["Status", d.status],
  ];

  const alamatField = ["Alamat", d.alamat];

  document.getElementById("detail-content").innerHTML =
    fields
      .map(
        ([k, v]) => `
        <div class="detail-item"><div class="k">${k}</div><div class="v">${v}</div></div>
      `
      )
      .join("") +
    `<div class="detail-item full"><div class="k">${alamatField[0]}</div><div class="v">${alamatField[1]}</div></div>`;

  openModal("modal-detail");
}

/* ---------- Biaya (CRUD) ---------- */
function renderBiaya() {
  const list = document.getElementById("biaya-list");
  const data = DB.getBiaya();

  list.innerHTML = data
    .map(
      (b) => `
      <tr>
        <td>${b.kodeBiaya}</td>
        <td>${b.namaBiaya}</td>
        <td>${formatRupiah(b.biaya)}</td>
        <td>
          <div class="row-actions">
            <button data-edit="${b.kodeBiaya}">Ubah</button>
            <button class="del" data-delete="${b.kodeBiaya}">Hapus</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  list.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const b = DB.getBiayaByKode(btn.dataset.edit);
      document.getElementById("biaya-modal-title").textContent = "Ubah Biaya";
      document.getElementById("biaya-kode-edit").value = b.kodeBiaya;
      document.getElementById("biaya-nama").value = b.namaBiaya;
      document.getElementById("biaya-nominal").value = b.biaya;
      openModal("modal-biaya");
    });
  });
  list.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (confirm("Hapus komponen biaya ini?")) {
        DB.deleteBiaya(btn.dataset.delete);
        renderBiaya();
        showToast("Data biaya dihapus.");
      }
    });
  });
}

/* ---------- Petugas (CRUD) ---------- */
function renderPetugas() {
  const list = document.getElementById("petugas-list");
  const data = DB.getPetugas();

  list.innerHTML = data
    .map(
      (p) => `
      <tr>
        <td>${p.idPetugas}</td>
        <td>${p.kodePetugas}</td>
        <td>${p.namaPetugas}</td>
        <td>
          <div class="row-actions">
            <button data-edit="${p.idPetugas}">Ubah</button>
            <button class="del" data-delete="${p.idPetugas}">Hapus</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  list.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = DB.getPetugas().find((x) => x.idPetugas === btn.dataset.edit);
      document.getElementById("petugas-modal-title").textContent = "Ubah Petugas";
      document.getElementById("petugas-id-edit").value = p.idPetugas;
      document.getElementById("petugas-nama").value = p.namaPetugas;
      openModal("modal-petugas");
    });
  });
  list.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (confirm("Hapus petugas ini?")) {
        DB.deletePetugas(btn.dataset.delete);
        renderPetugas();
        showToast("Data petugas dihapus.");
      }
    });
  });
}

/* ---------- Event wiring ---------- */
function initEvents() {
  // tutup modal
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("show");
    });
  });

  // pencarian pendaftaran
  document.getElementById("search-pendaftaran").addEventListener("input", (e) => {
    renderPendaftaran(e.target.value);
  });

  // verifikasi
  document.getElementById("btn-verify-accept").addEventListener("click", () => {
    if (!currentDetailNo) return;
    DB.updatePendaftaranStatus(currentDetailNo, "Terverifikasi");
    closeModal("modal-detail");
    renderPendaftaran(document.getElementById("search-pendaftaran").value);
    renderRingkasan();
    showToast("Pendaftaran diverifikasi.");
  });
  document.getElementById("btn-verify-reject").addEventListener("click", () => {
    if (!currentDetailNo) return;
    DB.updatePendaftaranStatus(currentDetailNo, "Menunggu Verifikasi");
    closeModal("modal-detail");
    renderPendaftaran(document.getElementById("search-pendaftaran").value);
    renderRingkasan();
    showToast("Status dikembalikan ke menunggu verifikasi.");
  });

  // tambah biaya
  document.getElementById("btn-add-biaya").addEventListener("click", () => {
    document.getElementById("biaya-modal-title").textContent = "Tambah Biaya";
    document.getElementById("biaya-kode-edit").value = "";
    document.getElementById("form-biaya").reset();
    openModal("modal-biaya");
  });
  document.getElementById("form-biaya").addEventListener("submit", (e) => {
    e.preventDefault();
    const kode = document.getElementById("biaya-kode-edit").value;
    const namaBiaya = document.getElementById("biaya-nama").value.trim();
    const biaya = document.getElementById("biaya-nominal").value;

    if (kode) {
      DB.updateBiaya(kode, { namaBiaya, biaya });
      showToast("Data biaya diperbarui.");
    } else {
      DB.addBiaya({ namaBiaya, biaya });
      showToast("Biaya baru ditambahkan.");
    }
    closeModal("modal-biaya");
    renderBiaya();
    renderRingkasan();
  });

  // tambah petugas
  document.getElementById("btn-add-petugas").addEventListener("click", () => {
    document.getElementById("petugas-modal-title").textContent = "Tambah Petugas";
    document.getElementById("petugas-id-edit").value = "";
    document.getElementById("form-petugas").reset();
    openModal("modal-petugas");
  });
  document.getElementById("form-petugas").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("petugas-id-edit").value;
    const namaPetugas = document.getElementById("petugas-nama").value.trim();

    if (id) {
      DB.updatePetugas(id, { namaPetugas });
      showToast("Data petugas diperbarui.");
    } else {
      DB.addPetugas({ namaPetugas });
      showToast("Petugas baru ditambahkan.");
    }
    closeModal("modal-petugas");
    renderPetugas();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initUserBar();
  initEvents();
  renderRingkasan();
  renderPendaftaran();
  renderBiaya();
  renderPetugas();
});
