import express from "express";
import db from "../config/database.js";

const router = express.Router();

const FORMAT_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const hariIni = () => new Date().toLocaleDateString("sv-SE");
const awalBulan = () => hariIni().slice(0, 8) + "01";

/*
  Laporan stok per produk pada periode ?dari=YYYY-MM-DD&sampai=YYYY-MM-DD

  Stok sekarang (produk.stok) dijadikan acuan, lalu dihitung mundur:
    stok akhir  = stok sekarang - masuk setelah periode
                  + keluar setelah periode + expired setelah periode
    stok awal   = stok akhir - masuk periode
                  + keluar periode + expired periode
*/
router.get("/stok", async (req, res) => {
  const dari = req.query.dari || awalBulan();
  const sampai = req.query.sampai || hariIni();

  if (!FORMAT_TANGGAL.test(dari) || !FORMAT_TANGGAL.test(sampai)) {
    return res
      .status(400)
      .json({ success: false, message: "Format tanggal harus YYYY-MM-DD" });
  }
  if (dari > sampai) {
    return res.status(400).json({
      success: false,
      message: "Tanggal awal tidak boleh lebih besar dari tanggal akhir",
    });
  }

  try {
    const [produk] = await db.query(
      `SELECT kode_produk, nama_produk, kategori, stok
       FROM produk ORDER BY nama_produk`,
    );

    const [masuk] = await db.query(
      `SELECT d.produk_id,
              SUM(CASE WHEN bm.tanggal <= ? THEN d.jumlah ELSE 0 END) AS periode,
              SUM(CASE WHEN bm.tanggal > ? THEN d.jumlah ELSE 0 END) AS setelah
       FROM detail_barang_masuk d
       JOIN barang_masuk bm ON bm.kode_barang_masuk = d.barang_masuk_id
       WHERE bm.tanggal >= ?
       GROUP BY d.produk_id`,
      [sampai, sampai, dari],
    );

    const [keluar] = await db.query(
      `SELECT d.produk_id,
              SUM(CASE WHEN t.tanggal <= ? THEN d.jumlah ELSE 0 END) AS periode,
              SUM(CASE WHEN t.tanggal > ? THEN d.jumlah ELSE 0 END) AS setelah
       FROM detail_transaksi d
       JOIN transaksi t ON t.kode_transaksi = d.transaksi_id
       WHERE t.tanggal >= ?
       GROUP BY d.produk_id`,
      [sampai, sampai, dari],
    );

    const [expired] = await db.query(
      `SELECT produk_id,
              SUM(CASE WHEN DATE(diproses_at) <= ? THEN jumlah_expired ELSE 0 END) AS periode,
              SUM(CASE WHEN DATE(diproses_at) > ? THEN jumlah_expired ELSE 0 END) AS setelah
       FROM stok_expired_log
       WHERE DATE(diproses_at) >= ?
       GROUP BY produk_id`,
      [sampai, sampai, dari],
    );

    const petakan = (rows) =>
      Object.fromEntries(
        rows.map((r) => [
          r.produk_id,
          { periode: Number(r.periode) || 0, setelah: Number(r.setelah) || 0 },
        ]),
      );

    const mMasuk = petakan(masuk);
    const mKeluar = petakan(keluar);
    const mExpired = petakan(expired);
    const nol = { periode: 0, setelah: 0 };

    const rows = produk.map((p) => {
      const m = mMasuk[p.kode_produk] || nol;
      const k = mKeluar[p.kode_produk] || nol;
      const e = mExpired[p.kode_produk] || nol;

      const stokAkhir = p.stok - m.setelah + k.setelah + e.setelah;
      const stokAwal = stokAkhir - m.periode + k.periode + e.periode;

      return {
        kode_produk: p.kode_produk,
        nama_produk: p.nama_produk,
        kategori: p.kategori,
        stok_awal: stokAwal,
        masuk: m.periode,
        keluar: k.periode,
        expired: e.periode,
        stok_akhir: stokAkhir,
        stok_sekarang: p.stok,
      };
    });

    res.json({ success: true, data: { dari, sampai, rows } });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil laporan stok" });
  }
});

/*
  Laporan penjualan
  ?dari=YYYY-MM-DD&sampai=YYYY-MM-DD
  &metode=semua|Cash|QRIS
  &jenis=semua|offline|online
  &status=lunas|menunggu|semua   (default: lunas, hanya yang sudah dibayar)
*/
router.get("/penjualan", async (req, res) => {
  const dari = req.query.dari || awalBulan();
  const sampai = req.query.sampai || hariIni();
  const metode = req.query.metode || "semua";
  const jenis = req.query.jenis || "semua";
  const status = req.query.status || "lunas";

  if (!FORMAT_TANGGAL.test(dari) || !FORMAT_TANGGAL.test(sampai)) {
    return res
      .status(400)
      .json({ success: false, message: "Format tanggal harus YYYY-MM-DD" });
  }
  if (dari > sampai) {
    return res.status(400).json({
      success: false,
      message: "Tanggal awal tidak boleh lebih besar dari tanggal akhir",
    });
  }
  if (
    !["semua", "Cash", "QRIS"].includes(metode) ||
    !["semua", "offline", "online"].includes(jenis) ||
    !["lunas", "menunggu", "semua"].includes(status)
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Filter tidak valid" });
  }

  const kondisi = ["t.tanggal BETWEEN ? AND ?"];
  const params = [dari, sampai];
  if (metode !== "semua") {
    kondisi.push("t.metode_pembayaran = ?");
    params.push(metode);
  }
  if (jenis !== "semua") {
    kondisi.push("t.jenis_transaksi = ?");
    params.push(jenis);
  }
  if (status !== "semua") {
    kondisi.push("t.status_pembayaran = ?");
    params.push(status);
  }
  const where = kondisi.join(" AND ");

  try {
    const [transaksi] = await db.query(
      `SELECT
         t.kode_transaksi,
         DATE_FORMAT(t.tanggal, '%Y-%m-%d') AS tanggal,
         p.namapelanggan,
         t.total_bayar,
         t.metode_pembayaran,
         t.jenis_transaksi,
         t.status_pembayaran,
         (SELECT COALESCE(SUM(d.jumlah), 0)
            FROM detail_transaksi d
            WHERE d.transaksi_id = t.kode_transaksi) AS jumlah_item,
         (SELECT GROUP_CONCAT(CONCAT(pr.nama_produk, ' x', d.jumlah)
                              ORDER BY d.id SEPARATOR ', ')
            FROM detail_transaksi d
            LEFT JOIN produk pr ON pr.kode_produk = d.produk_id
            WHERE d.transaksi_id = t.kode_transaksi) AS produk
       FROM transaksi t
       LEFT JOIN pelanggan p ON p.idpelanggan = t.pelanggan_id
       WHERE ${where}
       ORDER BY t.tanggal DESC, t.kode_transaksi DESC`,
      params,
    );

    const [terlaris] = await db.query(
      `SELECT d.produk_id, pr.nama_produk,
              SUM(d.jumlah) AS jumlah, SUM(d.total) AS total
       FROM detail_transaksi d
       JOIN transaksi t ON t.kode_transaksi = d.transaksi_id
       LEFT JOIN produk pr ON pr.kode_produk = d.produk_id
       WHERE ${where}
       GROUP BY d.produk_id, pr.nama_produk
       ORDER BY jumlah DESC, total DESC
       LIMIT 5`,
      params,
    );

    res.json({
      success: true,
      data: {
        dari,
        sampai,
        transaksi,
        terlaris: terlaris.map((r) => ({
          produk_id: r.produk_id,
          nama_produk: r.nama_produk,
          jumlah: Number(r.jumlah) || 0,
          total: Number(r.total) || 0,
        })),
      },
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil laporan penjualan" });
  }
});

/*
  Laporan grooming
  ?dari=YYYY-MM-DD&sampai=YYYY-MM-DD
  &metode=semua|Cash|QRIS
  &pembayaran=lunas|menunggu|semua        (default: lunas)
  &status=tidak_batal|proses|selesai|batal|semua   (default: tidak_batal)
*/
router.get("/grooming", async (req, res) => {
  const dari = req.query.dari || awalBulan();
  const sampai = req.query.sampai || hariIni();
  const metode = req.query.metode || "semua";
  const pembayaran = req.query.pembayaran || "lunas";
  const status = req.query.status || "tidak_batal";

  if (!FORMAT_TANGGAL.test(dari) || !FORMAT_TANGGAL.test(sampai)) {
    return res
      .status(400)
      .json({ success: false, message: "Format tanggal harus YYYY-MM-DD" });
  }
  if (dari > sampai) {
    return res.status(400).json({
      success: false,
      message: "Tanggal awal tidak boleh lebih besar dari tanggal akhir",
    });
  }
  if (
    !["semua", "Cash", "QRIS"].includes(metode) ||
    !["lunas", "menunggu", "semua"].includes(pembayaran) ||
    !["tidak_batal", "proses", "selesai", "batal", "semua"].includes(status)
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Filter tidak valid" });
  }

  const kondisi = ["g.tanggal BETWEEN ? AND ?"];
  const params = [dari, sampai];
  if (metode !== "semua") {
    kondisi.push("g.metode_pembayaran = ?");
    params.push(metode);
  }
  if (pembayaran !== "semua") {
    kondisi.push("g.status_pembayaran = ?");
    params.push(pembayaran);
  }
  if (status === "tidak_batal") {
    kondisi.push("g.status <> 'batal'");
  } else if (status !== "semua") {
    kondisi.push("g.status = ?");
    params.push(status);
  }
  const where = kondisi.join(" AND ");

  try {
    const [grooming] = await db.query(
      `SELECT
         g.kode_grooming,
         DATE_FORMAT(g.tanggal, '%Y-%m-%d') AS tanggal,
         p.namapelanggan,
         g.total,
         g.metode_pembayaran,
         g.status_pembayaran,
         g.status,
         (SELECT COUNT(*) FROM detail_grooming d
            WHERE d.grooming_id = g.kode_grooming) AS jumlah_layanan,
         (SELECT GROUP_CONCAT(d.jenis_layanan ORDER BY d.id SEPARATOR ', ')
            FROM detail_grooming d
            WHERE d.grooming_id = g.kode_grooming) AS layanan
       FROM grooming g
       LEFT JOIN pelanggan p ON p.idpelanggan = g.pelanggan_id
       WHERE ${where}
       ORDER BY g.tanggal DESC, g.kode_grooming DESC`,
      params,
    );

    const [terlaris] = await db.query(
      `SELECT d.jenis_layanan,
              COUNT(*) AS jumlah, SUM(d.harga) AS total
       FROM detail_grooming d
       JOIN grooming g ON g.kode_grooming = d.grooming_id
       WHERE ${where}
       GROUP BY d.jenis_layanan
       ORDER BY jumlah DESC, total DESC
       LIMIT 5`,
      params,
    );

    res.json({
      success: true,
      data: {
        dari,
        sampai,
        grooming: grooming.map((r) => ({
          ...r,
          jumlah_layanan: Number(r.jumlah_layanan) || 0,
        })),
        terlaris: terlaris.map((r) => ({
          jenis_layanan: r.jenis_layanan,
          jumlah: Number(r.jumlah) || 0,
          total: Number(r.total) || 0,
        })),
      },
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil laporan grooming" });
  }
});

/*
  Laporan pelanggan: aktivitas tiap pelanggan pada periode
  ?dari=YYYY-MM-DD&sampai=YYYY-MM-DD
  &tampil=semua|aktif   (aktif = hanya yang punya transaksi/grooming di periode)

  Yang dihitung hanya transaksi lunas dan grooming lunas yang tidak batal.
  Transaksi "Umum" (tanpa pelanggan) tidak ikut karena tidak punya pelanggan_id.
*/
router.get("/pelanggan", async (req, res) => {
  const dari = req.query.dari || awalBulan();
  const sampai = req.query.sampai || hariIni();
  const tampil = req.query.tampil || "semua";

  if (!FORMAT_TANGGAL.test(dari) || !FORMAT_TANGGAL.test(sampai)) {
    return res
      .status(400)
      .json({ success: false, message: "Format tanggal harus YYYY-MM-DD" });
  }
  if (dari > sampai) {
    return res.status(400).json({
      success: false,
      message: "Tanggal awal tidak boleh lebih besar dari tanggal akhir",
    });
  }
  if (!["semua", "aktif"].includes(tampil)) {
    return res
      .status(400)
      .json({ success: false, message: "Filter tidak valid" });
  }

  try {
    const [rows] = await db.query(
      `SELECT
         p.idpelanggan,
         p.namapelanggan,
         p.no_hp,
         p.alamat,
         DATE_FORMAT(p.created_at, '%Y-%m-%d') AS terdaftar,
         COALESCE(t.jumlah, 0) AS jumlah_transaksi,
         COALESCE(t.total, 0) AS total_transaksi,
         DATE_FORMAT(t.terakhir, '%Y-%m-%d') AS terakhir_transaksi,
         COALESCE(g.jumlah, 0) AS jumlah_grooming,
         COALESCE(g.total, 0) AS total_grooming,
         DATE_FORMAT(g.terakhir, '%Y-%m-%d') AS terakhir_grooming
       FROM pelanggan p
       LEFT JOIN (
         SELECT pelanggan_id, COUNT(*) AS jumlah,
                SUM(total_bayar) AS total, MAX(tanggal) AS terakhir
         FROM transaksi
         WHERE tanggal BETWEEN ? AND ? AND status_pembayaran = 'lunas'
         GROUP BY pelanggan_id
       ) t ON t.pelanggan_id = p.idpelanggan
       LEFT JOIN (
         SELECT pelanggan_id, COUNT(*) AS jumlah,
                SUM(total) AS total, MAX(tanggal) AS terakhir
         FROM grooming
         WHERE tanggal BETWEEN ? AND ?
           AND status_pembayaran = 'lunas' AND status <> 'batal'
         GROUP BY pelanggan_id
       ) g ON g.pelanggan_id = p.idpelanggan
       ORDER BY (COALESCE(t.total, 0) + COALESCE(g.total, 0)) DESC,
                p.namapelanggan`,
      [dari, sampai, dari, sampai],
    );

    let data = rows.map((r) => {
      const totalTransaksi = Number(r.total_transaksi) || 0;
      const totalGrooming = Number(r.total_grooming) || 0;
      const terakhir = [r.terakhir_transaksi, r.terakhir_grooming]
        .filter(Boolean)
        .sort()
        .pop();

      return {
        idpelanggan: r.idpelanggan,
        namapelanggan: r.namapelanggan,
        no_hp: r.no_hp,
        alamat: r.alamat,
        terdaftar: r.terdaftar,
        jumlah_transaksi: Number(r.jumlah_transaksi) || 0,
        total_transaksi: totalTransaksi,
        jumlah_grooming: Number(r.jumlah_grooming) || 0,
        total_grooming: totalGrooming,
        total: totalTransaksi + totalGrooming,
        terakhir: terakhir || null,
      };
    });

    if (tampil === "aktif") {
      data = data.filter((r) => r.jumlah_transaksi + r.jumlah_grooming > 0);
    }

    res.json({ success: true, data: { dari, sampai, rows: data } });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil laporan pelanggan" });
  }
});

/*
  Laporan barang masuk
  ?dari=YYYY-MM-DD&sampai=YYYY-MM-DD
  &supplier=nama supplier (kosong = semua)

  rows    : satu baris per nota barang masuk
  rincian : satu baris per produk di dalam nota
*/
router.get("/barang-masuk", async (req, res) => {
  const dari = req.query.dari || awalBulan();
  const sampai = req.query.sampai || hariIni();
  const supplier = String(req.query.supplier || "");

  if (!FORMAT_TANGGAL.test(dari) || !FORMAT_TANGGAL.test(sampai)) {
    return res
      .status(400)
      .json({ success: false, message: "Format tanggal harus YYYY-MM-DD" });
  }
  if (dari > sampai) {
    return res.status(400).json({
      success: false,
      message: "Tanggal awal tidak boleh lebih besar dari tanggal akhir",
    });
  }

  const kondisi = ["bm.tanggal BETWEEN ? AND ?"];
  const params = [dari, sampai];
  if (supplier) {
    kondisi.push("bm.supplier = ?");
    params.push(supplier);
  }

  try {
    const [baris] = await db.query(
      `SELECT
         bm.kode_barang_masuk,
         DATE_FORMAT(bm.tanggal, '%Y-%m-%d') AS tanggal,
         bm.supplier,
         bm.petugas_id,
         d.id AS detail_id,
         d.produk_id,
         pr.nama_produk,
         d.harga,
         d.jumlah,
         d.jumlah_tersisa,
         DATE_FORMAT(d.tanggal_expired, '%Y-%m-%d') AS tanggal_expired,
         d.status_expired,
         COALESCE(d.total, d.harga * d.jumlah, 0) AS total
       FROM barang_masuk bm
       LEFT JOIN detail_barang_masuk d ON d.barang_masuk_id = bm.kode_barang_masuk
       LEFT JOIN produk pr ON pr.kode_produk = d.produk_id
       WHERE ${kondisi.join(" AND ")}
       ORDER BY bm.tanggal DESC, bm.kode_barang_masuk DESC, d.id`,
      params,
    );

    // Nama petugas: hanya kolom nama yang dikirim ke frontend
    const idPetugas = [
      ...new Set(baris.map((r) => r.petugas_id).filter(Boolean)),
    ];
    const petugas = {};
    if (idPetugas.length > 0) {
      const [users] = await db.query("SELECT * FROM users WHERE id IN (?)", [
        idPetugas,
      ]);
      users.forEach((u) => {
        petugas[u.id] =
          u.nama || u.nama_lengkap || u.name || u.username || null;
      });
    }

    const [daftarSupplier] = await db.query(
      `SELECT DISTINCT supplier FROM barang_masuk
       WHERE supplier IS NOT NULL AND supplier <> ''
       ORDER BY supplier`,
    );

    const nota = new Map();
    const rincian = [];

    for (const r of baris) {
      const kode = r.kode_barang_masuk;
      if (!nota.has(kode)) {
        nota.set(kode, {
          kode_barang_masuk: kode,
          tanggal: r.tanggal,
          supplier: r.supplier,
          petugas: petugas[r.petugas_id] || null,
          jumlah_jenis: 0,
          jumlah_item: 0,
          total: 0,
          produk: [],
        });
      }
      if (r.detail_id === null) continue; // nota tanpa detail

      const jumlah = Number(r.jumlah) || 0;
      const total = Number(r.total) || 0;
      const namaProduk = r.nama_produk || r.produk_id || "-";

      const n = nota.get(kode);
      n.jumlah_jenis += 1;
      n.jumlah_item += jumlah;
      n.total += total;
      n.produk.push(`${namaProduk} x${jumlah}`);

      rincian.push({
        detail_id: r.detail_id,
        kode_barang_masuk: kode,
        tanggal: r.tanggal,
        supplier: r.supplier,
        petugas: n.petugas,
        produk_id: r.produk_id,
        nama_produk: namaProduk,
        harga: Number(r.harga) || 0,
        jumlah,
        jumlah_tersisa: Number(r.jumlah_tersisa) || 0,
        tanggal_expired: r.tanggal_expired,
        status_expired: Number(r.status_expired) || 0,
        total,
      });
    }

    res.json({
      success: true,
      data: {
        dari,
        sampai,
        supplier,
        daftar_supplier: daftarSupplier.map((s) => s.supplier),
        rows: [...nota.values()].map((n) => ({
          ...n,
          produk: n.produk.join(", "),
        })),
        rincian,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Gagal mengambil laporan barang masuk",
    });
  }
});

export default router;
