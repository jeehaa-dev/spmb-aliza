/* =========================================================
   pendaftaran.js — logika untuk pendaftaran.html
   ========================================================= */

function showToast(message, type = "success") {
  const wrap = document.getElementById("toast-wrap");
  if (!wrap) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  wrap.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function formatRupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

document.addEventListener("DOMContentLoaded", () => {
  const jurusanSelect = document.getElementById("jurusan");
  const biayaSelect = document.getElementById("kodeBiaya");
  const form = document.getElementById("pendaftaran-form");
  const alertBox = document.getElementById("form-alert");

  // Isi dropdown jurusan
  DB.getJurusan().forEach((j) => {
    const opt = document.createElement("option");
    opt.value = j;
    opt.textContent = j;
    jurusanSelect.appendChild(opt);
  });

  // Isi dropdown biaya
  DB.getBiaya().forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.kodeBiaya;
    opt.textContent = `${b.namaBiaya} — ${formatRupiah(b.biaya)}`;
    biayaSelect.appendChild(opt);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alertBox.classList.remove("show");

    const nisn = document.getElementById("nisn").value.trim();
    if (nisn && !/^\d{4,10}$/.test(nisn)) {
      alertBox.textContent = "NISN harus berupa angka (maksimal 10 digit).";
      alertBox.classList.add("show");
      return;
    }

    if (!form.checkValidity()) {
      alertBox.textContent = "Mohon lengkapi seluruh kolom yang wajib diisi.";
      alertBox.classList.add("show");
      form.reportValidity();
      return;
    }

    const siswa = {
      nisn,
      namaSiswa: document.getElementById("namaSiswa").value.trim(),
      tempatLahir: document.getElementById("tempatLahir").value.trim(),
      tanggalLahir: document.getElementById("tanggalLahir").value,
      jenisKelamin: document.getElementById("jenisKelamin").value,
      agama: document.getElementById("agama").value,
      alamat: document.getElementById("alamat").value.trim(),
      asalSekolah: document.getElementById("asalSekolah").value.trim(),
      noTelp: document.getElementById("noTelp").value.trim(),
      namaAyah: document.getElementById("namaAyah").value.trim(),
      pekerjaanAyah: document.getElementById("pekerjaanAyah").value.trim(),
      namaIbu: document.getElementById("namaIbu").value.trim(),
      pekerjaanIbu: document.getElementById("pekerjaanIbu").value.trim(),
      noTelpOrtu: document.getElementById("noTelpOrtu").value.trim(),
      jurusan: jurusanSelect.value,
      kodeBiaya: biayaSelect.value,
      kodePetugas: null, // belum diverifikasi petugas manapun
    };

    const record = DB.addPendaftaran(siswa);

    // Tampilkan halaman sukses
    document.getElementById("form-view").style.display = "none";
    const successView = document.getElementById("success-view");
    successView.style.display = "block";
    document.getElementById("out-no-pendaftaran").textContent = record.noPendaftaran;
    document.getElementById("out-nama").textContent = record.namaSiswa;
    document.getElementById("out-jurusan").textContent = record.jurusan;
    document.getElementById("out-transaksi").textContent = record.noTransaksi;
    document.getElementById("out-tanggal").textContent = record.tanggalDaftar;

    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Pendaftaran berhasil disimpan.");
  });
});
