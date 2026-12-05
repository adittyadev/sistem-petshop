import express from "express";
import db from "../config/database.js";

const router = express.Router();

const BATAS_STOK = 5; // stok <= ini dianggap menipis
const BATAS_HARI_EXPIRED = 30; // peringatan expired sekian hari ke depan

const formatTanggal = (d) => d.toLocaleDateString("sv-SE");

router.get("/stats", async (req, res) => {
  const sekarang = new Date();
  const hariIni = formatTanggal(sekarang);
  const mundur = (n) => {
    const d = new Date(sekarang);
    d.setDate(d.getDate() - n);
    return formatTanggal(d);
  };
  const tujuhHari = [6, 5, 4, 3, 2, 1, 0].map(mundur);
  const batasExpired = mundur(-BATAS_HARI_EXPIRED);

  try {
    const [[ringkas]] = await db.query(
      `SELECT
         (SELECT COUNT(*) FROM produk) AS total_produk,
         (SELECT COUNT(*) FROM pelanggan) AS total_pelanggan,
         (SELECT COUNT(*) FROM transaksi
            WHERE tanggal = ? AND status_pembayaran = 'lunas') AS total_penjualan,
         (SELECT COUNT(*) FROM grooming
            WHERE tanggal = ? AND status <> 'batal') AS booking_grooming`,
      [hariIni, hariIni],
    );

    // Pendapatan 7 hari: transaksi lunas + grooming lunas yang tidak batal
    const [pendapatan] = await db.query(
      `SELECT DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal, SUM(total) AS total
       FROM (
         SELECT tanggal, total_bayar AS total FROM transaksi
         WHERE tanggal BETWEEN ? AND ? AND status_pembayaran = 'lunas'
         UNION ALL
         SELECT tanggal, total FROM grooming
         WHERE tanggal BETWEEN ? AND ?
           AND status_pembayaran = 'lunas' AND status <> 'batal'
       ) x
       GROUP BY tanggal`,
      [tujuhHari[0], hariIni, tujuhHari[0], hariIni],
    );

    const [aktivitas] = await db.query(
      `SELECT * FROM (
         (SELECT 'penjualan' AS jenis, t.kode_transaksi AS kode,
                 DATE_FORMAT(t.tanggal, '%Y-%m-%d') AS tanggal,
                 COALESCE(p.namapelanggan, 'Umum') AS nama,
                 t.total_bayar AS total, t.status_pembayaran AS status
          FROM transaksi t
          LEFT JOIN pelanggan p ON p.idpelanggan = t.pelanggan_id
          ORDER BY t.tanggal DESC, t.kode_transaksi DESC LIMIT 6)
         UNION ALL
         (SELECT 'grooming', g.kode_grooming,
                 DATE_FORMAT(g.tanggal, '%Y-%m-%d'),
                 COALESCE(p.namapelanggan, 'Umum'),
                 g.total, g.status
          FROM grooming g
          LEFT JOIN pelanggan p ON p.idpelanggan = g.pelanggan_id
          WHERE g.tanggal <= ?
          ORDER BY g.tanggal DESC, g.kode_grooming DESC LIMIT 6)
         UNION ALL
         (SELECT 'barang_masuk', bm.kode_barang_masuk,
                 DATE_FORMAT(bm.tanggal, '%Y-%m-%d'),
                 COALESCE(bm.supplier, '-'),
                 (SELECT SUM(d.total) FROM detail_barang_masuk d
                    WHERE d.barang_masuk_id = bm.kode_barang_masuk),
                 NULL
          FROM barang_masuk bm
          ORDER BY bm.tanggal DESC, bm.kode_barang_masuk DESC LIMIT 6)
       ) a
       ORDER BY tanggal DESC, kode DESC
       LIMIT 6`,
      [hariIni],
    );

    const [[{ jumlah: jumlahMenipis }]] = await db.query(
      "SELECT COUNT(*) AS jumlah FROM produk WHERE stok <= ?",
      [BATAS_STOK],
    );
    const [stokMenipis] = await db.query(
      `SELECT kode_produk, nama_produk, stok FROM produk
       WHERE stok <= ? ORDER BY stok, nama_produk LIMIT 5`,
      [BATAS_STOK],
    );

    // Termasuk yang sudah lewat tanggal tetapi belum diproses
    const kondisiExpired = `d.tanggal_expired <= ? AND d.status_expired = 0
                            AND d.jumlah_tersisa > 0`;
    const [[{ jumlah: jumlahExpired }]] = await db.query(
      `SELECT COUNT(*) AS jumlah FROM detail_barang_masuk d WHERE ${kondisiExpired}`,
      [batasExpired],
    );
    const [expired] = await db.query(
      `SELECT d.id, pr.nama_produk, d.jumlah_tersisa,
              DATE_FORMAT(d.tanggal_expired, '%Y-%m-%d') AS tanggal_expired
       FROM detail_barang_masuk d
       LEFT JOIN produk pr ON pr.kode_produk = d.produk_id
       WHERE ${kondisiExpired}
       ORDER BY d.tanggal_expired LIMIT 5`,
      [batasExpired],
    );

    const perHari = Object.fromEntries(
      pendapatan.map((r) => [r.tanggal, Number(r.total) || 0]),
    );

    res.json({
      success: true,
      data: {
        total_produk: Number(ringkas.total_produk) || 0,
        total_pelanggan: Number(ringkas.total_pelanggan) || 0,
        total_penjualan: Number(ringkas.total_penjualan) || 0,
        booking_grooming: Number(ringkas.booking_grooming) || 0,
        total_pendapatan: perHari[hariIni] || 0,
        grafik: tujuhHari.map((t) => ({ tanggal: t, total: perHari[t] || 0 })),
        aktivitas: aktivitas.map((r) => ({
          ...r,
          total: Number(r.total) || 0,
        })),
        jumlah_stok_menipis: Number(jumlahMenipis) || 0,
        stok_menipis: stokMenipis,
        jumlah_expired: Number(jumlahExpired) || 0,
        expired,
      },
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Gagal mengambil data dashboard" });
  }
});

export default router;
