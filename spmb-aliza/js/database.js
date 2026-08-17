/* =========================================================
   database.js
   ---------------------------------------------------------
   File database TERPISAH dari sistem login & dashboard.
   Merepresentasikan struktur tabel pada database Access
   (Tabel_Biaya, Tabel_Petugas, Tabel_User, Tabel_Pendaftaran)
   menggunakan localStorage sebagai penyimpanan sisi klien.

   Semua file lain (auth.js, pendaftaran.js, dashboard.js)
   HANYA boleh mengakses data melalui objek `DB` di bawah ini,
   supaya struktur data tetap terpusat di satu tempat.
   ========================================================= */

const DB = (() => {
  const STORAGE_KEY = "spmb_aliza_db_v1";

  /* ---------- Data awal (seed), meniru isi Access ---------- */
  function seedData() {
    return {
      sekolah: {
        nama: "SMK ALIZA",
        aplikasi: "SPMB - Sistem Penerimaan Murid Baru",
        tahunAjaran: "2026/2027",
      },

      // Tabel_Petugas : ID Petugas, Nama Petugas
      petugas: [
        { idPetugas: "PTG-001", namaPetugas: "Dina S", kodePetugas: "P01" },
      ],

      // Tabel_User : ID User, Username, Password, relasi ke Petugas
      users: [
        {
          idUser: "USR-001",
          username: "admin",
          password: "admin123",
          namaPetugas: "Dina S",
          kodePetugas: "P01",
          role: "Administrator",
        },
      ],

      // Tabel_Biaya : Kode Biaya, Nama Biaya, Biaya
      biaya: [
        { kodeBiaya: "B-01", namaBiaya: "Formulir Pendaftaran", biaya: 150000 },
        { kodeBiaya: "B-02", namaBiaya: "Uang Gedung", biaya: 2500000 },
        { kodeBiaya: "B-03", namaBiaya: "Seragam & Perlengkapan", biaya: 850000 },
        { kodeBiaya: "B-04", namaBiaya: "Kegiatan MPLS", biaya: 300000 },
      ],

      // Daftar jurusan yang tersedia (untuk dropdown Jurusan)
      jurusan: [
        "Teknik Komputer dan Jaringan",
        "Akuntansi dan Keuangan Lembaga",
        "Otomatisasi Tata Kelola Perkantoran",
        "Teknik Kendaraan Ringan",
        "Tata Busana",
      ],

      // Tabel_Pendaftaran (gabungan Tabel_Siswa_Baru + Tabel_Pendaftaran pada Access)
      // No Pendaftaran, No Transaksi, NISN, Nama Siswa, Tempat/Tanggal Lahir,
      // Jenis Kelamin, Agama, Alamat, Asal Sekolah, No Telp, data orang tua,
      // Jurusan, Kode Biaya, Kode Petugas, Tanggal Daftar, status
      pendaftaran: [],

      counters: {
        noPendaftaran: 1,
        noTransaksi: 1,
      },
    };
  }

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = seedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      const initial = seedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function init() {
    load(); // memastikan localStorage sudah terisi seed data
  }

  /* ---------- Util ---------- */
  function pad(num, size) {
    let s = String(num);
    while (s.length < size) s = "0" + s;
    return s;
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  /* ---------- Sekolah ---------- */
  function getSekolah() {
    return load().sekolah;
  }

  /* ---------- Tabel_Biaya ---------- */
  function getBiaya() {
    return load().biaya;
  }
  function getBiayaByKode(kode) {
    return load().biaya.find((b) => b.kodeBiaya === kode);
  }
  function addBiaya({ namaBiaya, biaya }) {
    const data = load();
    const nextNum = data.biaya.length + 1;
    const kodeBiaya = "B-" + pad(nextNum, 2);
    data.biaya.push({ kodeBiaya, namaBiaya, biaya: Number(biaya) });
    save(data);
    return kodeBiaya;
  }
  function updateBiaya(kode, { namaBiaya, biaya }) {
    const data = load();
    const item = data.biaya.find((b) => b.kodeBiaya === kode);
    if (!item) return false;
    item.namaBiaya = namaBiaya;
    item.biaya = Number(biaya);
    save(data);
    return true;
  }
  function deleteBiaya(kode) {
    const data = load();
    data.biaya = data.biaya.filter((b) => b.kodeBiaya !== kode);
    save(data);
  }

  /* ---------- Tabel_Petugas ---------- */
  function getPetugas() {
    return load().petugas;
  }
  function addPetugas({ namaPetugas }) {
    const data = load();
    const nextNum = data.petugas.length + 1;
    const idPetugas = "PTG-" + pad(nextNum, 3);
    const kodePetugas = "P" + pad(nextNum, 2);
    data.petugas.push({ idPetugas, namaPetugas, kodePetugas });
    save(data);
    return idPetugas;
  }
  function updatePetugas(idPetugas, { namaPetugas }) {
    const data = load();
    const item = data.petugas.find((p) => p.idPetugas === idPetugas);
    if (!item) return false;
    item.namaPetugas = namaPetugas;
    save(data);
    return true;
  }
  function deletePetugas(idPetugas) {
    const data = load();
    data.petugas = data.petugas.filter((p) => p.idPetugas !== idPetugas);
    save(data);
  }

  /* ---------- Tabel_User (login) ---------- */
  function getUsers() {
    return load().users;
  }
  function findUserByUsername(username) {
    return load().users.find(
      (u) => u.username.toLowerCase() === String(username).toLowerCase()
    );
  }
  function validateLogin(username, password) {
    const user = findUserByUsername(username);
    if (!user) return { ok: false, message: "Username tidak ditemukan." };
    if (user.password !== password)
      return { ok: false, message: "Sandi yang Anda masukkan salah." };
    return { ok: true, user };
  }
  function changePassword(username, oldPassword, newPassword) {
    const data = load();
    const user = data.users.find(
      (u) => u.username.toLowerCase() === String(username).toLowerCase()
    );
    if (!user) return { ok: false, message: "Pengguna tidak ditemukan." };
    if (user.password !== oldPassword)
      return { ok: false, message: "Sandi lama tidak sesuai." };
    user.password = newPassword;
    save(data);
    return { ok: true };
  }

  /* ---------- Jurusan ---------- */
  function getJurusan() {
    return load().jurusan;
  }

  /* ---------- Tabel_Pendaftaran ---------- */
  function getPendaftaran() {
    return load().pendaftaran;
  }
  function getPendaftaranByNo(noPendaftaran) {
    return load().pendaftaran.find((p) => p.noPendaftaran === noPendaftaran);
  }
  function generateNoPendaftaran() {
    const data = load();
    const year = new Date().getFullYear();
    const n = data.counters.noPendaftaran;
    return `PSB-${year}-${pad(n, 4)}`;
  }
  function generateNoTransaksi() {
    const data = load();
    const year = new Date().getFullYear();
    const n = data.counters.noTransaksi;
    return `TRX-${year}-${pad(n, 4)}`;
  }

  /**
   * Menambah pendaftaran siswa baru.
   * siswa = { namaSiswa, nisn, tempatLahir, tanggalLahir, jenisKelamin,
   *           agama, alamat, asalSekolah, noTelp, namaAyah, pekerjaanAyah,
   *           namaIbu, pekerjaanIbu, noTelpOrtu, jurusan, kodeBiaya, kodePetugas }
   */
  function addPendaftaran(siswa) {
    const data = load();
    const noPendaftaran = generateNoPendaftaran();
    const noTransaksi = generateNoTransaksi();

    const record = {
      noPendaftaran,
      noTransaksi,
      tanggalDaftar: todayISO(),
      status: "Menunggu Verifikasi",
      ...siswa,
    };

    data.pendaftaran.push(record);
    data.counters.noPendaftaran += 1;
    data.counters.noTransaksi += 1;
    save(data);
    return record;
  }

  function updatePendaftaranStatus(noPendaftaran, status) {
    const data = load();
    const item = data.pendaftaran.find(
      (p) => p.noPendaftaran === noPendaftaran
    );
    if (!item) return false;
    item.status = status;
    save(data);
    return true;
  }

  function deletePendaftaran(noPendaftaran) {
    const data = load();
    data.pendaftaran = data.pendaftaran.filter(
      (p) => p.noPendaftaran !== noPendaftaran
    );
    save(data);
  }

  /* ---------- Reset (untuk demo) ---------- */
  function resetAll() {
    save(seedData());
  }

  return {
    init,
    getSekolah,
    getBiaya,
    getBiayaByKode,
    addBiaya,
    updateBiaya,
    deleteBiaya,
    getPetugas,
    addPetugas,
    updatePetugas,
    deletePetugas,
    getUsers,
    findUserByUsername,
    validateLogin,
    changePassword,
    getJurusan,
    getPendaftaran,
    getPendaftaranByNo,
    addPendaftaran,
    updatePendaftaranStatus,
    deletePendaftaran,
    resetAll,
  };
})();

DB.init();
