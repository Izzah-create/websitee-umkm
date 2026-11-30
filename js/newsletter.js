"use strict";

// Dibungkus function supaya nama variabelnya tidak bentrok dengan form.js dan app.js.
(function () {
  const NEWSLETTER_KEY = "cucur-sundariyah-newsletter";
  const FREKUENSI_VALID = ["mingguan", "bulanan"];

  const formNewsletter = document.querySelector("#form-newsletter");
  if (!formNewsletter) {
    return;
  }

  const inputEmail = document.querySelector("#newsletter-email");
  const pilihFrekuensi = document.querySelector("#newsletter-frekuensi");
  const errorEmail = document.querySelector("#newsletter-error");
  const statusNewsletter = document.querySelector("#newsletter-status");
  const tombolBatal = document.querySelector("#newsletter-batal");

  function setStatus(pesan, sukses) {
    statusNewsletter.textContent = pesan;
    statusNewsletter.classList.toggle("success", Boolean(sukses));
  }

  function validasiEmail() {
    inputEmail.setCustomValidity("");
    let pesan = "";

    if (inputEmail.value.trim() === "") {
      pesan = "Email wajib diisi.";
    } else if (inputEmail.validity.typeMismatch) {
      pesan = "Format email belum sesuai, contoh: nama@email.com.";
    }

    inputEmail.setCustomValidity(pesan);
    inputEmail.setAttribute("aria-invalid", pesan ? "true" : "false");
    errorEmail.textContent = pesan;
    return pesan === "";
  }

  function simpanLangganan() {
    // Hanya preferensi non-sensitif yang disimpan. Email sengaja tidak disimpan.
    const langganan = {
      langganan: true,
      frekuensi: pilihFrekuensi.value,
      updatedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(langganan));
      console.log("Langganan disimpan:", langganan);
      tombolBatal.hidden = false;
      setStatus(
        `Langganan simulasi aktif (${langganan.frekuensi}). Email tidak disimpan.`,
        true,
      );
    } catch (error) {
      console.warn("Langganan tidak dapat disimpan.", error);
      setStatus("Langganan tidak dapat disimpan di browser ini.", false);
    }
  }

  function muatLangganan() {
    let tersimpan = null;

    try {
      tersimpan = localStorage.getItem(NEWSLETTER_KEY);
    } catch (error) {
      console.warn("localStorage tidak dapat diakses.", error);
      return;
    }

    if (!tersimpan) {
      return;
    }

    try {
      const langganan = JSON.parse(tersimpan);
      if (
        langganan === null ||
        langganan.langganan !== true ||
        !FREKUENSI_VALID.includes(langganan.frekuensi)
      ) {
        throw new Error("Format langganan tidak valid.");
      }
      pilihFrekuensi.value = langganan.frekuensi;
      tombolBatal.hidden = false;
      setStatus(`Langganan simulasi aktif (${langganan.frekuensi}).`, true);
    } catch (error) {
      console.warn("Data langganan tidak valid.", error);
      localStorage.removeItem(NEWSLETTER_KEY);
      setStatus("Data langganan rusak dan sudah dihapus.", false);
    }
  }

  function batalkanLangganan() {
    try {
      localStorage.removeItem(NEWSLETTER_KEY);
    } catch (error) {
      console.warn("Langganan tidak dapat dihapus.", error);
    }
    tombolBatal.hidden = true;
    setStatus("Langganan dibatalkan.", false);
  }

  formNewsletter.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validasiEmail()) {
      setStatus("Periksa kembali email Anda.", false);
      inputEmail.focus();
      return;
    }

    simpanLangganan();
    inputEmail.value = "";
  });

  inputEmail.addEventListener("input", () => {
    if (inputEmail.getAttribute("aria-invalid") === "true") {
      validasiEmail();
    }
  });
  tombolBatal.addEventListener("click", batalkanLangganan);

  muatLangganan();
})();
