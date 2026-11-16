"use strict";

// Data produk Cucur Sundariyah (stok bersifat dummy, sama seperti data lain di situs).
const produkUmkm = [
  {
    nama: "Cucur",
    kategori: "Camilan harian",
    harga: 2000,
    stok: 25,
    unggulan: true,
    deskripsi: "Rasa klasik gula aren lokal.",
  },
  {
    nama: "Klepon",
    kategori: "Camilan harian",
    harga: 3000,
    stok: 4,
    unggulan: true,
    deskripsi: "Sensasi gula meleleh di mulut.",
  },
  {
    nama: "Onde onde",
    kategori: "Camilan harian",
    harga: 2000,
    stok: 0,
    unggulan: false,
    deskripsi: "Bulat sempurna dan padat berisi.",
  },
  {
    nama: "Wajik",
    kategori: "Paket acara",
    harga: 2500,
    stok: 12,
    unggulan: false,
    deskripsi: "Ketan manis gula merah dengan aroma pandan khas.",
  },
];

// Input: angka. Output: teks rupiah. Tidak mengubah DOM maupun data.
function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

// Input: stok (angka). Output: object { label, className }. Tidak ada efek samping.
function statusStok(stok) {
  if (stok <= 0) {
    return { label: "Habis", className: "empty" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

// Input: kategori (teks). Output: teks keterangan kategori.
function labelKategori(kategori) {
  switch (kategori) {
    case "Camilan harian":
      return "Camilan untuk setiap hari";
    case "Paket acara":
      return "Cocok untuk acara/hajatan";
    default:
      return "Produk UMKM";
  }
}

// ---- DOM, event, dan rendering (P11) ----
// Selector dipilih sekali di atas. app.js dimuat dengan defer, jadi DOM sudah siap.
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulanTeks = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

// Input: satu object produk. Output: satu elemen <article>. Belum memasukkannya ke halaman.
function buatElemenProduk(produk) {
  const card = document.createElement("article");
  card.classList.add("js-product-card");

  const title = document.createElement("h3");
  title.textContent = produk.nama;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = labelKategori(produk.kategori);

  const description = document.createElement("p");
  description.textContent = produk.deskripsi;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(produk.harga);

  const stock = document.createElement("span");
  const status = statusStok(produk.stok);
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  card.append(title, category, description, price, stock);

  if (produk.unggulan) {
    const featured = document.createElement("span");
    featured.classList.add("stock-badge", "featured");
    featured.textContent = "Produk unggulan";
    card.append(featured);
  }

  return card;
}

// Input: nama kategori. Output: satu elemen <p> berisi pesan kosong.
function buatEmptyState(kategori) {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = `Belum ada produk pada kategori ${kategori}.`;
  return empty;
}

function renderProduk(kategoriAktif = "Semua") {
  // app.js dimuat di semua halaman: diam saja kalau bukan halaman produk.
  if (!produkGrid) {
    return;
  }

  if (!produkRingkasan || !produkUnggulanTeks) {
    console.warn("Target render produk belum lengkap.");
    return;
  }

  const produkTampil =
    kategoriAktif === "Semua"
      ? produkUmkm
      : produkUmkm.filter((produk) => produk.kategori === kategoriAktif);
  const produkUnggulan = produkUmkm.find((produk) => produk.unggulan === true);

  console.log(
    "Render kategori:",
    kategoriAktif,
    "-",
    produkTampil.length,
    "produk",
  );

  // Kosongkan hasil render lama dulu supaya kartu tidak dobel.
  produkGrid.replaceChildren();

  if (produkTampil.length === 0) {
    produkGrid.append(buatEmptyState(kategoriAktif));
  } else {
    produkTampil.forEach((produk) => {
      produkGrid.append(buatElemenProduk(produk));
    });
  }

  produkRingkasan.textContent =
    kategoriAktif === "Semua"
      ? `Menampilkan semua kategori: ${produkTampil.length} produk dari ${produkUmkm.length} total produk.`
      : `Kategori ${kategoriAktif} menampilkan ${produkTampil.length} produk dari ${produkUmkm.length} total produk.`;

  produkUnggulanTeks.textContent = produkUnggulan
    ? `Produk unggulan: ${produkUnggulan.nama}`
    : "Belum ada produk unggulan.";
}

// Pasang listener ke setiap tombol filter (tidak ada listener inline di HTML).
tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", (event) => {
    const tombolAktif = event.currentTarget;
    const kategori = tombolAktif.dataset.filter;

    tombolFilter.forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-pressed", "false");
    });
    tombolAktif.classList.add("is-active");
    tombolAktif.setAttribute("aria-pressed", "true");

    renderProduk(kategori);
  });
});

renderProduk();

// Menu hamburger untuk navigasi mobile (tindak lanjut feedback P07).
function initMenuHamburger() {
  const nav = document.querySelector(".nav");
  const tombol = document.querySelector(".nav-toggle");

  // Halaman tanpa tombol/menu: tidak melakukan apa-apa.
  if (!nav || !tombol) {
    return;
  }

  // Class ini hanya ada kalau JavaScript jalan, jadi tanpa JS menu tetap tampil.
  nav.classList.add("js-ready");

  function setMenu(terbuka) {
    nav.classList.toggle("is-open", terbuka);
    tombol.setAttribute("aria-expanded", String(terbuka));
  }

  tombol.addEventListener("click", () => {
    setMenu(!nav.classList.contains("is-open"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      tombol.focus();
    }
  });

  // Saat layar melebar ke tampilan desktop, reset status menu.
  window
    .matchMedia("(min-width: 42rem)")
    .addEventListener("change", (event) => {
      if (event.matches) {
        setMenu(false);
      }
    });
}

document.addEventListener("DOMContentLoaded", initMenuHamburger);
