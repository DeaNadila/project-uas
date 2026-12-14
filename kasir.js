/* Kasir: keranjang, hitung total, bayar, stok berkurang, struk */
$(function () {
  const produk = ambilProduk();
  let keranjang = []; // isi: { kode, nama, harga, qty }

  const cariProduk = kode => produk.find(p => p.kode === kode);
  const hitungTotal = () => keranjang.reduce((jml, i) => jml + i.harga * i.qty, 0);

  function tampilProduk() {
    const cari = $("#cari").val().toLowerCase();
    let isi = "";
    produk.filter(p => p.nama.toLowerCase().includes(cari)).forEach(p => {
      isi += `
        <article class="card product">
          ${gambarProduk(p.kode)}
          <h3>${aman(p.nama)}</h3>
          <div class="price">${rupiah(p.harga)}</div>
          <p class="muted">Stok: ${p.stok}</p>
          <button class="btn small full" data-kode="${aman(p.kode)}" ${p.stok === 0 ? "disabled" : ""}>
            <i class="bi bi-cart-plus"></i> ${p.stok === 0 ? "Habis" : "Tambah"}</button>
        </article>`;
    });
    $("#daftarProduk").html(isi || '<p class="muted">Produk tidak ditemukan.</p>');
  }

  function tampilKeranjang() {
    let isi = "";
    keranjang.forEach(i => {
      isi += `
        <div class="cart-item">
          <div>${aman(i.nama)}<div class="muted">${rupiah(i.harga)}</div></div>
          <div class="qty">
            <button class="btn small ghost" data-kode="${aman(i.kode)}" data-ubah="-1">-</button>
            <b>${i.qty}</b>
            <button class="btn small ghost" data-kode="${aman(i.kode)}" data-ubah="1">+</button>
          </div>
        </div>`;
    });
    $("#keranjang").html(isi || '<p class="muted">Keranjang masih kosong.</p>');
    $("#total").text(rupiah(hitungTotal()));
    hitungKembali();
  }

  function hitungKembali() {
    const selisih = Number($("#bayar").val()) - hitungTotal();
    $("#kembali").text(rupiah(selisih > 0 ? selisih : 0));
  }

  function ubahQty(kode, ubah) {
    const p = cariProduk(kode);
    let item = keranjang.find(i => i.kode === kode);
    if (!item) {
      item = { kode: p.kode, nama: p.nama, harga: p.harga, qty: 0 };
      keranjang.push(item);
    }
    if (item.qty + ubah > p.stok) {
      toast("Stok tidak cukup");
      return;
    }
    item.qty += ubah;
    keranjang = keranjang.filter(i => i.qty > 0);
    tampilKeranjang();
  }

  function tampilStruk(t) {
    $("#isiStruk").html(`
      <h2>Struk DeaTronik</h2>
      <p class="muted">${t.id}<br>${new Date(t.waktu).toLocaleString("id-ID")}<br>Pelanggan: ${aman(t.pelanggan)}</p>
      ${t.item.map(i => `<div class="cart-item"><span>${aman(i.nama)} x${i.qty}</span><span>${rupiah(i.harga * i.qty)}</span></div>`).join("")}
      <div class="total"><span>Total</span><span>${rupiah(t.total)}</span></div>
      <p>Bayar: ${rupiah(t.bayar)}<br>Kembali: ${rupiah(t.bayar - t.total)}</p>`);
    $("#modalStruk").addClass("show");
  }

  $("#daftarProduk").on("click", "button", function () {
    ubahQty($(this).attr("data-kode"), 1);
  });
  $("#keranjang").on("click", "button", function () {
    ubahQty($(this).attr("data-kode"), Number($(this).attr("data-ubah")));
  });
  $("#cari").on("input", tampilProduk);
  $("#bayar").on("input", hitungKembali);

  document.getElementById("formBayar").addEventListener("submit", function (e) {
    e.preventDefault();
    $(".error").text("");
    const pelanggan = $("#pelanggan").val().trim();
    const bayar = Number($("#bayar").val());
    const total = hitungTotal();

    // Validasi form
    let valid = true;
    if (keranjang.length === 0) { toast("Keranjang masih kosong"); valid = false; }
    if (pelanggan.length < 3) { $("#errPelanggan").text("Nama minimal 3 karakter"); valid = false; }
    if (!bayar || bayar < total) { $("#errBayar").text("Uang bayar kurang"); valid = false; }
    if (!valid) return;

    const transaksi = {
      id: "TRX-" + Date.now(),
      waktu: new Date().toISOString(),
      pelanggan: pelanggan,
      item: keranjang,
      total: total,
      bayar: bayar
    };

    // Kurangi stok lalu simpan
    keranjang.forEach(i => cariProduk(i.kode).stok -= i.qty);
    simpanProduk(produk);
    const semua = ambilTransaksi();
    semua.push(transaksi);
    simpanTransaksi(semua);

    tampilStruk(transaksi);
    keranjang = [];
    this.reset();
    tampilProduk();
    tampilKeranjang();
  });

  $("#btnTutup").on("click", () => $("#modalStruk").removeClass("show"));
  $("#btnCetak").on("click", () => window.print());

  tampilProduk();
  tampilKeranjang();
});
