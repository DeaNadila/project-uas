/* Produk & Stok: tambah, ubah, hapus, cari, restock, validasi */
$(function () {
  let produk = ambilProduk();
  let kodeEdit = null; // null = mode tambah
  const form = document.getElementById("formProduk");

  function tampil() {
    const cari = $("#cari").val().toLowerCase();
    const kategori = $("#filterKategori").val();
    const hasil = produk.filter(p =>
      (p.nama + " " + p.kode).toLowerCase().includes(cari) &&
      (kategori === "" || p.kategori === kategori));

    let baris = "";
    for (const p of hasil) {
      baris += `
        <tr>
          <td><div class="name-cell">${gambarProduk(p.kode)}
            <div>${aman(p.nama)}<div class="muted">${aman(p.kode)}</div></div></div></td>
          <td>${aman(p.kategori)}</td>
          <td>${rupiah(p.harga)}</td>
          <td>${p.stok}</td>
          <td>${statusStok(p.stok)}</td>
          <td><div class="actions">
            <button class="btn small ghost" data-aksi="stok" data-kode="${aman(p.kode)}" title="Tambah stok"><i class="bi bi-plus-lg"></i> Stok</button>
            <button class="btn small ghost" data-aksi="ubah" data-kode="${aman(p.kode)}" title="Ubah"><i class="bi bi-pencil"></i></button>
            <button class="btn small ghost" data-aksi="hapus" data-kode="${aman(p.kode)}" title="Hapus"><i class="bi bi-trash"></i></button>
          </div></td>
        </tr>`;
    }
    $("#tabelProduk").html(baris || '<tr><td colspan="6" class="muted">Produk tidak ditemukan.</td></tr>');
  }

  function bersihkanError() {
    $(".error").text("");
    $("#formProduk input, #formProduk select").removeClass("invalid");
  }

  function bukaModal(p) {
    form.reset();
    bersihkanError();
    kodeEdit = p ? p.kode : null;
    $("#judulModal").text(p ? "Ubah Produk" : "Tambah Produk");
    $("#kode").prop("readonly", !!p);
    if (p) {
      ["kode", "nama", "kategori", "harga", "stok"].forEach(k => $("#" + k).val(p[k]));
    }
    $("#modalProduk").addClass("show");
  }

  function setError(id, pesan) {
    $("#" + id).addClass("invalid").next(".error").text(pesan);
    return false;
  }

  function validasi(data) {
    bersihkanError();
    let valid = true;
    if (!/^[A-Z0-9]{3,10}$/.test(data.kode)) valid = setError("kode", "3-10 huruf/angka tanpa spasi");
    else if (!kodeEdit && produk.some(p => p.kode === data.kode)) valid = setError("kode", "Kode sudah dipakai");
    if (data.nama.length < 3) valid = setError("nama", "Nama minimal 3 karakter");
    if (data.kategori === "") valid = setError("kategori", "Pilih kategori");
    if (!Number.isInteger(data.harga) || data.harga <= 0) valid = setError("harga", "Harga harus bilangan bulat di atas 0");
    if ($("#stok").val() === "" || !Number.isInteger(data.stok) || data.stok < 0) valid = setError("stok", "Stok harus bilangan bulat, minimal 0");
    return valid;
  }

  $("#btnTambah").on("click", () => bukaModal(null));
  $("#btnBatal").on("click", () => $("#modalProduk").removeClass("show"));
  $("#cari").on("input", tampil);
  $("#filterKategori").on("change", tampil);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = {
      kode: $("#kode").val().trim().toUpperCase(),
      nama: $("#nama").val().trim(),
      kategori: $("#kategori").val(),
      harga: Number($("#harga").val()),
      stok: Number($("#stok").val())
    };
    if (!validasi(data)) return;

    if (kodeEdit) {
      produk = produk.map(p => p.kode === kodeEdit ? data : p);
      toast("Produk berhasil diubah");
    } else {
      produk.push(data);
      toast("Produk berhasil ditambahkan");
    }
    simpanProduk(produk);
    $("#modalProduk").removeClass("show");
    tampil();
  });

  $("#tabelProduk").on("click", "button", function () {
    const aksi = $(this).data("aksi");
    const p = produk.find(x => x.kode === String($(this).attr("data-kode")));

    if (aksi === "ubah") {
      bukaModal(p);
      return;
    }
    if (aksi === "stok") {
      const input = prompt("Tambah berapa unit untuk " + p.nama + "?");
      if (input === null) return;
      const jumlah = Number(input);
      if (!Number.isInteger(jumlah) || jumlah <= 0) {
        toast("Jumlah harus bilangan bulat di atas 0");
        return;
      }
      p.stok += jumlah;
      toast("Stok bertambah " + jumlah + " unit");
    } else if (confirm("Hapus produk " + p.nama + "?")) {
      produk = produk.filter(x => x.kode !== p.kode);
      toast("Produk dihapus");
    }
    simpanProduk(produk);
    tampil();
  });

  tampil();
});
