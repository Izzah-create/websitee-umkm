"use strict";

// ---- Selector DOM ----
const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"]
  .map((id) => document.querySelector(`#${id}`))
  .filter(Boolean);
const topikGroup = document.querySelector("#topik-group");
const topikInputs = document.querySelectorAll('input[name="topik"]');
const waktuInputs = document.querySelectorAll('input[name="waktu"]');
const paketSelect = document.querySelector("#paket");
const channelInputs = document.querySelectorAll("[data-channel]");
const preferensiStatus = document.querySelector("#preferensi-status");

const STORAGE_KEY = "cucur-sundariyah-preferensi-kontak";
const PREVIEW_AWAL = "Data form akan muncul setelah form valid.";

const pesanWajib = {
  nama: "Nama lengkap wajib diisi.",
  email: "Email wajib diisi.",
  paket: "Pilih salah satu paket.",
  pesan: "Pesan wajib diisi.",
  setuju: "Centang persetujuan untuk melihat preview.",
};

// ---- Validasi ----
// Input: satu field. Output: teks pesan error ("" kalau valid). Tidak mengubah DOM.
function getFieldError(field) {
  const nilai = field.value.trim();
  const kosong = field.type === "checkbox" ? !field.checked : nilai === "";

  if (field.required && kosong) {
    return pesanWajib[field.id] || "Bagian ini wajib diisi.";
  }
  if (field.validity.typeMismatch) {
    return "Format email belum sesuai, contoh: nama@email.com.";
  }
  if (field.minLength > 0 && nilai.length > 0 && nilai.length < field.minLength) {
    return `Isi minimal ${field.minLength} karakter (sekarang ${nilai.length}).`;
  }
  if (field.validity.patternMismatch) {
    return "Format nomor belum sesuai, contoh: 081234567890.";
  }

  return "";
}

function tampilkanError(field, pesan) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");

  if (error) {
    error.textContent = pesan;
  }
}

function validasiField(field) {
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

// Radio group tidak punya satu field, jadi pesannya dipasang di radio pertama.
function validasiTopik() {
  const adaDipilih = Array.from(topikInputs).some((input) => input.checked);
  const pesan = adaDipilih ? "" : "Pilih salah satu topik pertanyaan.";
  const error = document.querySelector("#topik-error");

  topikInputs.forEach((input) => input.setCustomValidity(""));
  if (topikInputs[0]) {
    topikInputs[0].setCustomValidity(pesan);
  }
  if (topikGroup) {
    topikGroup.setAttribute("aria-invalid", pesan ? "true" : "false");
  }
  if (error) {
    error.textContent = pesan;
  }
  return pesan === "";
}

// Fokus ke field invalid pertama menurut urutan di halaman.
function fokusKeFieldInvalidPertama() {
  const pertama = Array.from(form.elements).find(
    (el) =>
      ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName) && !el.validity.valid,
  );
  if (pertama) {
    pertama.focus();
  }
}

function tampilkanPreview() {
  const data = new FormData(form);
  preview.textContent = [
    `Nama: ${data.get("nama").trim()}`,
    `Email: ${data.get("email").trim()}`,
    `Telepon: ${data.get("telepon") || "-"}`,
    `Paket: ${data.get("paket")}`,
    `Topik: ${data.get("topik")}`,
    `Waktu kontak: ${data.get("waktu") || "-"}`,
    `Pesan: ${data.get("pesan").trim()}`,
  ].join("\n");

  formFeedback.textContent = "Form valid. Preview berhasil dibuat.";
  formFeedback.classList.add("success");
}

// ---- localStorage ----
function setStatusPreferensi(pesan, sukses = false) {
  if (preferensiStatus) {
    preferensiStatus.textContent = pesan;
    preferensiStatus.classList.toggle("success", sukses);
  }
}

function ambilNilaiRadio(inputs) {
  const dipilih = Array.from(inputs).find((input) => input.checked);
  return dipilih ? dipilih.value : "";
}

function simpanPreferensi() {
  const preferensi = {
    paket: paketSelect.value,
    topik: ambilNilaiRadio(topikInputs),
    waktu: ambilNilaiRadio(waktuInputs),
    channel: Array.from(channelInputs)
      .filter((input) => input.checked)
      .map((input) => input.value),
    updatedAt: new Date().toISOString(),
  };

  const adaPilihan =
    preferensi.paket || preferensi.topik || preferensi.waktu || preferensi.channel.length > 0;
  if (!adaPilihan) {
    setStatusPreferensi("Belum ada pilihan untuk disimpan.");
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
    console.log("Preferensi disimpan:", preferensi);
    setStatusPreferensi("Preferensi berhasil disimpan di browser ini.", true);
  } catch (error) {
    console.warn("Preferensi tidak dapat disimpan.", error);
    setStatusPreferensi("Preferensi tidak dapat disimpan di browser ini.");
  }
}

function terapkanPreferensi(preferensi) {
  const paketAda = Array.from(paketSelect.options).some(
    (option) => option.value === preferensi.paket,
  );
  const channel = Array.isArray(preferensi.channel) ? preferensi.channel : [];

  paketSelect.value = paketAda ? preferensi.paket : "";
  topikInputs.forEach((input) => {
    input.checked = input.value === preferensi.topik;
  });
  waktuInputs.forEach((input) => {
    input.checked = input.value === preferensi.waktu;
  });
  channelInputs.forEach((input) => {
    input.checked = channel.includes(input.value);
  });
}

function muatPreferensi() {
  let tersimpan = null;

  try {
    tersimpan = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn("localStorage tidak dapat diakses.", error);
    return;
  }

  if (!tersimpan) {
    return;
  }

  try {
    const preferensi = JSON.parse(tersimpan);
    if (preferensi === null || typeof preferensi !== "object") {
      throw new Error("Format preferensi tidak valid.");
    }
    terapkanPreferensi(preferensi);
    setStatusPreferensi("Preferensi dimuat dari penyimpanan browser.", true);
  } catch (error) {
    console.warn("Preferensi tidak valid.", error);
    localStorage.removeItem(STORAGE_KEY);
    setStatusPreferensi("Data preferensi rusak dan sudah dihapus.");
  }
}

function hapusPreferensi() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Preferensi tidak dapat dihapus.", error);
  }
  terapkanPreferensi({});
  setStatusPreferensi("Preferensi dihapus.", true);
}

// ---- Event listener ----
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // map (bukan every) supaya semua field diperiksa dan semua error tampil sekaligus.
    const hasilField = fields.map((field) => validasiField(field));
    const topikValid = validasiTopik();
    const semuaValid = hasilField.every(Boolean) && topikValid;

    if (!semuaValid || !form.checkValidity()) {
      preview.textContent = PREVIEW_AWAL;
      formFeedback.textContent = "Periksa kembali bagian yang ditandai.";
      formFeedback.classList.remove("success");
      form.reportValidity();
      fokusKeFieldInvalidPertama();
      return;
    }

    tampilkanPreview();
  });

  // Validasi ulang saat pengguna memperbaiki isi field.
  fields.forEach((field) => {
    const jenisEvent =
      field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "input";

    field.addEventListener(jenisEvent, () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validasiField(field);
      }
    });
    field.addEventListener("blur", () => {
      if (field.value.trim() !== "" && field.type !== "checkbox") {
        validasiField(field);
      }
    });
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (topikGroup && topikGroup.getAttribute("aria-invalid") === "true") {
        validasiTopik();
      }
    });
  });

  const tombolSimpan = document.querySelector("#simpan-preferensi");
  const tombolHapus = document.querySelector("#hapus-preferensi");
  if (tombolSimpan) {
    tombolSimpan.addEventListener("click", simpanPreferensi);
  }
  if (tombolHapus) {
    tombolHapus.addEventListener("click", hapusPreferensi);
  }

  muatPreferensi();
}