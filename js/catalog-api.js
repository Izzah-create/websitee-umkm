// P13 - Katalog produk dimuat dari data/products.json memakai Fetch API.
// File ini dimuat sebagai ES Module: <script type="module" src="js/catalog-api.js"></script>
// Module otomatis defer dan strict mode, jadi DOM sudah siap saat file ini berjalan.

const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulanTeks = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

// products diisi dari hasil fetch (bukan array inline lagi).
let products = [];
let activeCategory = "Semua";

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

// Input: state ("loading" | "success" | "empty" | "error") dan pesan.
// Output: teks status di halaman + class CSS sesuai state.
function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

// Input: satu object produk dari JSON. Output: satu elemen <article>.
function buatElemenProduk(produk) {
  const card = document.createElement("article");
  card.classList.add("js-product-card");

  if (produk.gambar) {
    const image = document.createElement("img");
    image.src = produk.gambar;
    image.alt = produk.nama;
    image.loading = "lazy";
    card.append(image);
  }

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
  empty.textContent =
    kategori === "Semua"
      ? "Data produk belum tersedia."
      : `Belum ada produk pada kategori ${kategori}.`;
  return empty;
}

// Input: array produk yang akan ditampilkan + kategori aktif.
// Output: kartu di grid, ringkasan, dan state success/empty.
function renderProducts(items, kategori = "Semua") {
  // Kosongkan hasil render lama dulu supaya kartu tidak dobel.
  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(buatEmptyState(kategori));
    produkRingkasan.textContent = "0 produk ditemukan.";
    setStatus("empty", "Request berhasil, tetapi tidak ada produk untuk ditampilkan.");
    return;
  }

  items.forEach((produk) => {
    produkGrid.append(buatElemenProduk(produk));
  });

  produkRingkasan.textContent =
    kategori === "Semua"
      ? `Menampilkan semua kategori: ${items.length} produk dari ${products.length} total produk.`
      : `Kategori ${kategori} menampilkan ${items.length} produk dari ${products.length} total produk.`;
  setStatus("success", `${items.length} produk berhasil ditampilkan.`);
}

// Produk unggulan dihitung dari semua data, bukan dari hasil filter.
function renderUnggulan() {
  const nama = products
    .filter((produk) => produk.unggulan === true)
    .map((produk) => produk.nama);

  produkUnggulanTeks.textContent =
    nama.length > 0
      ? `Produk unggulan: ${nama.join(", ")}`
      : "Belum ada produk unggulan.";
}

// Input: hasil response.json(). Output: lempar Error kalau bentuk data tidak sesuai.
function validasiData(data) {
  if (!Array.isArray(data)) {
    throw new Error("Format JSON harus berupa Array of Objects");
  }

  data.forEach((produk, index) => {
    const lengkap =
      produk !== null &&
      typeof produk === "object" &&
      typeof produk.nama === "string" &&
      typeof produk.kategori === "string" &&
      typeof produk.harga === "number" &&
      typeof produk.stok === "number";

    if (!lengkap) {
      throw new Error(`Data produk ke-${index + 1} tidak lengkap`);
    }
  });
}

async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");

    const response = await fetch(DATA_URL);

    // fetch tidak error untuk 404/500, jadi status HTTP harus dicek sendiri.
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    validasiData(data);

    products = data;
    console.log("Produk dimuat:", products.length);
    renderUnggulan();
    applyFilter(activeCategory);
  } catch (error) {
    console.error("loadProducts gagal:", error);

    products = [];
    produkGrid.replaceChildren();
    produkRingkasan.textContent = "Data produk tidak dapat ditampilkan.";
    produkUnggulanTeks.textContent = "";
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

// Input: nama kategori. Output: render ulang dari products hasil fetch.
function applyFilter(category) {
  activeCategory = category;
  const filtered =
    category === "Semua"
      ? products
      : products.filter((produk) => produk.kategori === category);

  renderProducts(filtered, category);
}

tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", (event) => {
    const tombolAktif = event.currentTarget;
    const kategori = tombolAktif.dataset.filter ?? "Semua";

    tombolFilter.forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-pressed", "false");
    });
    tombolAktif.classList.add("is-active");
    tombolAktif.setAttribute("aria-pressed", "true");

    // Kalau data belum ada (masih loading atau error), cukup ingat kategorinya.
    if (products.length > 0) {
      applyFilter(kategori);
    } else {
      activeCategory = kategori;
    }
  });
});

loadProducts();
