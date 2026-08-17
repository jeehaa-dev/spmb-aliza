/* =========================================================
   main.js — logika untuk index.html (halaman utama)
   Mengambil data jurusan & biaya dari database.js (DB)
   ========================================================= */

function formatRupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

document.addEventListener("DOMContentLoaded", () => {
  // ---- Render daftar jurusan ----
  const jurusanList = document.getElementById("jurusan-list");
  const deskripsiJurusan = {
    "Teknik Komputer dan Jaringan": "Merakit, mengelola, dan mengamankan jaringan komputer serta infrastruktur IT.",
    "Akuntansi dan Keuangan Lembaga": "Mengelola pembukuan, laporan keuangan, dan administrasi keuangan lembaga.",
    "Otomatisasi Tata Kelola Perkantoran": "Manajemen administrasi, kearsipan, dan tata kelola perkantoran modern.",
    "Teknik Kendaraan Ringan": "Perawatan dan perbaikan mesin kendaraan ringan sesuai standar industri.",
    "Tata Busana": "Merancang, memotong, dan menjahit busana dari konsep hingga produk jadi.",
  };

  if (jurusanList) {
    const jurusan = DB.getJurusan();
    jurusanList.innerHTML = jurusan
      .map((j, i) => `
        <div class="card jurusan-card">
          <span class="num">JUR-0${i + 1}</span>
          <h3>${j}</h3>
          <p>${deskripsiJurusan[j] || "Program keahlian dengan praktik langsung dan tenaga pengajar berpengalaman."}</p>
        </div>
      `)
      .join("");
  }

  // ---- Render tabel biaya ----
  const biayaList = document.getElementById("biaya-list");
  if (biayaList) {
    const biaya = DB.getBiaya();
    biayaList.innerHTML = biaya
      .map(
        (b) => `
        <tr>
          <td>${b.kodeBiaya}</td>
          <td>${b.namaBiaya}</td>
          <td class="amount">${formatRupiah(b.biaya)}</td>
        </tr>
      `
      )
      .join("");
  }
});
