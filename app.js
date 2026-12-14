/* =========================================================
   app.js - dipakai oleh semua halaman
   Konsep: object, function, looping, selection, localStorage
   ========================================================= */

// Data awal (dipakai kalau LocalStorage masih kosong)
const produkAwal = [
  { kode: "EL001", nama: "Laptop 14 inci", kategori: "Komputer", harga: 7500000, stok: 8 },
  { kode: "EL002", nama: "Smartphone 5G", kategori: "Gadget", harga: 3200000, stok: 15 },
  { kode: "EL003", nama: "Smart TV 43 inci", kategori: "Elektronik Rumah", harga: 3900000, stok: 4 },
  { kode: "EL004", nama: "Headphone Bluetooth", kategori: "Audio", harga: 450000, stok: 25 },
  { kode: "EL005", nama: "Keyboard Mechanical", kategori: "Aksesoris", harga: 550000, stok: 3 },
  { kode: "EL006", nama: "Speaker Portable", kategori: "Audio", harga: 320000, stok: 0 },
  { kode: "EL007", nama: "Mouse Wireless", kategori: "Aksesoris", harga: 150000, stok: 30 },
  { kode: "EL008", nama: "Tablet 11 inci", kategori: "Gadget", harga: 4200000, stok: 9 },
  { kode: "EL009", nama: "Smartwatch", kategori: "Gadget", harga: 850000, stok: 12 },
  { kode: "EL010", nama: "Earbuds TWS", kategori: "Audio", harga: 375000, stok: 20 },
  { kode: "EL011", nama: "Kamera Mirrorless", kategori: "Elektronik Rumah", harga: 8900000, stok: 5 },
  { kode: "EL012", nama: "Power Bank 10000mAh", kategori: "Aksesoris", harga: 225000, stok: 40 },
  { kode: "EL013", nama: "Monitor 24 inci", kategori: "Komputer", harga: 1750000, stok: 7 },
  { kode: "EL014", nama: "Gamepad Wireless", kategori: "Aksesoris", harga: 320000, stok: 14 },
  { kode: "EL015", nama: "Mikrofon USB", kategori: "Audio", harga: 490000, stok: 2 }
];

const BATAS_STOK = 5; // stok <= 5 dianggap menipis

function ambilData(kunci, cadangan) {
  try {
    const data = localStorage.getItem(kunci);
    return data ? JSON.parse(data) : cadangan;
  } catch (e) {
    return cadangan;
  }
}

function simpanData(kunci, data) {
  localStorage.setItem(kunci, JSON.stringify(data));
}

// Ambil produk. Produk awal yang belum ada di LocalStorage ditambahkan sekali
function ambilProduk() {
  const data = ambilData("dt_produk", []);
  if (localStorage.getItem("dt_versi") !== "2") {
    produkAwal.forEach(awal => {
      if (!data.some(p => p.kode === awal.kode)) data.push({ ...awal });
    });
    simpanData("dt_produk", data);
    localStorage.setItem("dt_versi", "2");
  }
  return data;
}
const simpanProduk = data => simpanData("dt_produk", data);
const ambilTransaksi = () => ambilData("dt_transaksi", []);
const simpanTransaksi = data => simpanData("dt_transaksi", data);

function rupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

// Mencegah teks ketikan user dibaca sebagai kode HTML
function aman(teks) {
  return $("<div>").text(teks).html().replace(/"/g, "&quot;");
}

// Gambar produk: img/produk/KODE.jpg (png, jpeg, webp juga bisa)
function gambarProduk(kode) {
  return `<span class="thumb"><i class="bi bi-cpu"></i>
    <img src="img/produk/${aman(kode)}.jpg" alt="" onerror="gantiFormat(this)"></span>`;
}

// Kalau .jpg tidak ada, coba format lain. Kalau semua gagal, tampil ikon
function gantiFormat(img) {
  const format = ["jpg", "jpeg", "png", "webp", "JPG", "PNG"];
  const nomor = Number(img.dataset.nomor || 0) + 1;
  if (nomor >= format.length) {
    img.remove();
    return;
  }
  img.dataset.nomor = nomor;
  img.src = img.src.replace(/\.[a-z]+$/i, "." + format[nomor]);
}

function statusStok(stok) {
  if (stok === 0) return '<span class="badge habis">Habis</span>';
  if (stok <= BATAS_STOK) return '<span class="badge tipis">Menipis</span>';
  return '<span class="badge aman">Aman</span>';
}

function toast(pesan) {
  $("#toast").stop(true, true).text(pesan).fadeIn(200).delay(2200).fadeOut(300);
}

// Sidebar dibuat sekali di sini supaya sama di semua halaman
function buatSidebar() {
  const halaman = document.body.dataset.page;
  const menu = [
    { file: "index.html", id: "dashboard", ikon: "bi-grid-1x2-fill", nama: "Dashboard" },
    { file: "produk.html", id: "produk", ikon: "bi-box-seam-fill", nama: "Produk & Stok" },
    { file: "kasir.html", id: "kasir", ikon: "bi-bag-check-fill", nama: "Kasir" },
    { file: "riwayat.html", id: "riwayat", ikon: "bi-clock-history", nama: "Riwayat" }
  ];
  let link = "";
  menu.forEach(m => {
    const aktif = m.id === halaman ? "active" : "";
    link += `<a href="${m.file}" class="${aktif}"><i class="bi ${m.ikon}"></i><span>${m.nama}</span></a>`;
  });
  $("#sidebar").html(`
    <a href="index.html" class="brand">
      <span class="brand-logo"><i class="bi bi-lightning-charge-fill"></i>
        <img src="img/logo.png" alt="Logo" onerror="this.remove()"></span>
      DeaTronik
    </a>
    <nav class="menu">${link}</nav>
    <div class="owner"><strong>Dea Nadila</strong>NIM 241091700091<br>Absen 9</div>
  `);
}

$(buatSidebar);
