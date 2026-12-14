/* Riwayat: daftar, cari, filter tanggal, detail, ekspor CSV */
$(function () {
  const semua = ambilTransaksi().reverse(); // terbaru di atas
  let hasil = semua;

  // Tanggal lokal format YYYY-MM-DD
  const tanggalLokal = iso => new Date(iso).toLocaleDateString("sv-SE");

  function tampil() {
    const cari = $("#cari").val().toLowerCase();
    const tanggal = $("#tanggal").val();
    hasil = semua.filter(t =>
      (t.id + " " + t.pelanggan).toLowerCase().includes(cari) &&
      (!tanggal || tanggalLokal(t.waktu) === tanggal));

    let total = 0, baris = "";
    hasil.forEach(t => {
      total += t.total;
      baris += `
        <tr>
          <td>${t.id}</td>
          <td>${new Date(t.waktu).toLocaleString("id-ID")}</td>
          <td>${aman(t.pelanggan)}</td>
          <td>${t.item.map(i => aman(i.nama) + " x" + i.qty).join("<br>")}</td>
          <td><b>${rupiah(t.total)}</b></td>
        </tr>`;
    });
    $("#tabelRiwayat").html(baris || '<tr><td colspan="5" class="muted">Belum ada transaksi.</td></tr>');
    $("#ringkasan").text(hasil.length + " transaksi, total " + rupiah(total));
  }

  function eksporCSV() {
    if (hasil.length === 0) { toast("Tidak ada data untuk diekspor"); return; }
    // Teks yang diawali = + - @ diberi tanda ' agar tidak dianggap rumus Excel
    const sel = v => {
      let s = String(v);
      if (/^[=+\-@]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const baris = [["ID", "Waktu", "Pelanggan", "Barang", "Total"]];
    hasil.forEach(t => baris.push([t.id, new Date(t.waktu).toLocaleString("id-ID"),
      t.pelanggan, t.item.map(i => i.nama + " x" + i.qty).join("; "), t.total]));
    const csv = "﻿" + baris.map(b => b.map(sel).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "laporan-penjualan.csv";
    link.click();
  }

  $("#cari").on("input", tampil);
  $("#tanggal").on("change", tampil);
  $("#btnCSV").on("click", eksporCSV);
  tampil();
});
