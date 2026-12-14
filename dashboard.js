/* Dashboard: ringkasan bisnis */
$(function () {
  const produk = ambilProduk();
  const transaksi = ambilTransaksi();
  const hariIni = new Date().toDateString();

  let totalStok = 0;
  produk.forEach(p => totalStok += p.stok);

  let omzet = 0, jumlahHariIni = 0;
  const terjual = {}; // object: { namaProduk: jumlahTerjual }

  transaksi.forEach(t => {
    if (new Date(t.waktu).toDateString() === hariIni) {
      omzet += t.total;
      jumlahHariIni++;
    }
    t.item.forEach(i => terjual[i.nama] = (terjual[i.nama] || 0) + i.qty);
  });

  $("#statProduk").text(produk.length);
  $("#statStok").text(totalStok);
  $("#statTransaksi").text(jumlahHariIni);
  $("#statOmzet").text(rupiah(omzet));

  // Daftar stok yang perlu diisi ulang
  const tipis = produk.filter(p => p.stok <= BATAS_STOK);
  $("#tabelTipis").html(tipis.map(p => `
    <tr>
      <td><div class="name-cell">${gambarProduk(p.kode)}${aman(p.nama)}</div></td>
      <td>${p.stok}</td>
      <td>${statusStok(p.stok)}</td>
    </tr>`).join("") || '<tr><td colspan="3" class="muted">Semua stok aman.</td></tr>');

  // 5 produk terlaris
  const urut = Object.entries(terjual).sort((a, b) => b[1] - a[1]).slice(0, 5);
  $("#terlaris").html(urut.map(([nama, jml]) => `
    <div class="bar-row">
      <div><span>${aman(nama)}</span><span>${jml} unit</span></div>
      <div class="bar"><span style="width:${jml / urut[0][1] * 100}%"></span></div>
    </div>`).join("") || '<p class="muted">Belum ada penjualan.</p>');
});
