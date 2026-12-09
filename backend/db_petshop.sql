/*
SQLyog Ultimate v11.11 (64 bit)
MySQL - 8.0.30 : Database - db_petshop
*********************************************************************
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
CREATE DATABASE /*!32312 IF NOT EXISTS*/`db_petshop` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `db_petshop`;

/*Table structure for table `barang_masuk` */

DROP TABLE IF EXISTS `barang_masuk`;

CREATE TABLE `barang_masuk` (
  `kode_barang_masuk` varchar(20) COLLATE utf8mb4_general_ci NOT NULL,
  `tanggal` date DEFAULT NULL,
  `supplier` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `petugas_id` int unsigned DEFAULT NULL,
  PRIMARY KEY (`kode_barang_masuk`),
  KEY `barang_masuk_petugas_id_foreign` (`petugas_id`),
  CONSTRAINT `barang_masuk_petugas_id_foreign` FOREIGN KEY (`petugas_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `barang_masuk` */

/*Table structure for table `detail_barang_masuk` */

DROP TABLE IF EXISTS `detail_barang_masuk`;

CREATE TABLE `detail_barang_masuk` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `barang_masuk_id` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `produk_id` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `harga` int DEFAULT NULL,
  `jumlah` int DEFAULT NULL,
  `jumlah_tersisa` int DEFAULT NULL,
  `tanggal_expired` date DEFAULT NULL,
  `status_expired` tinyint(1) NOT NULL DEFAULT '0',
  `total` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `detail_barang_masuk_barang_masuk_id_foreign` (`barang_masuk_id`),
  KEY `detail_barang_masuk_produk_id_foreign` (`produk_id`),
  CONSTRAINT `detail_barang_masuk_barang_masuk_id_foreign` FOREIGN KEY (`barang_masuk_id`) REFERENCES `barang_masuk` (`kode_barang_masuk`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `detail_barang_masuk_produk_id_foreign` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`kode_produk`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `detail_barang_masuk` */

/*Table structure for table `detail_grooming` */

DROP TABLE IF EXISTS `detail_grooming`;

CREATE TABLE `detail_grooming` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `grooming_id` char(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `jenis_layanan` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `harga` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `detail_grooming_grooming_id_foreign` (`grooming_id`),
  CONSTRAINT `detail_grooming_grooming_id_foreign` FOREIGN KEY (`grooming_id`) REFERENCES `grooming` (`kode_grooming`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=78 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `detail_grooming` */

insert  into `detail_grooming`(`id`,`grooming_id`,`jenis_layanan`,`harga`) values (71,'GRM-20261202-001','Penitipan Hewan (per hari)',50000),(72,'GRM-20261209-001','Penitipan Hewan (per hari)',50000),(73,'GRM-20261205-001','Penitipan Hewan (per hari)',50000),(74,'GRM-20261205-002','Penitipan Hewan (per hari)',50000),(75,'GRM-20261205-003','Spa Aromaterapi',100000),(76,'GRM-20261207-001','Penitipan Hewan (per hari)',50000),(77,'GRM-20261212-001','Penitipan Hewan (per hari)',50000);

/*Table structure for table `detail_transaksi` */

DROP TABLE IF EXISTS `detail_transaksi`;

CREATE TABLE `detail_transaksi` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `transaksi_id` char(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `produk_id` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `harga` int DEFAULT NULL,
  `jumlah` int DEFAULT NULL,
  `total` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `detail_transaksi_transaksi_id_foreign` (`transaksi_id`),
  KEY `detail_transaksi_produk_id_foreign` (`produk_id`),
  CONSTRAINT `detail_transaksi_produk_id_foreign` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`kode_produk`),
  CONSTRAINT `detail_transaksi_transaksi_id_foreign` FOREIGN KEY (`transaksi_id`) REFERENCES `transaksi` (`kode_transaksi`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `detail_transaksi` */

insert  into `detail_transaksi`(`id`,`transaksi_id`,`produk_id`,`harga`,`jumlah`,`total`) values (98,'TRX-20261207-001','PRD004',48000,1,48000);

/*Table structure for table `diagnosa` */

DROP TABLE IF EXISTS `diagnosa`;

CREATE TABLE `diagnosa` (
  `id_diagnosa` int unsigned NOT NULL AUTO_INCREMENT,
  `nama_diagnosa` varchar(100) NOT NULL,
  `kelompok` enum('Gejala','Makanan','Lainnya') NOT NULL,
  PRIMARY KEY (`id_diagnosa`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `diagnosa` */

insert  into `diagnosa`(`id_diagnosa`,`nama_diagnosa`,`kelompok`) values (1,'Gatal-gatal','Gejala'),(2,'Kutu / Jamur','Gejala'),(3,'Bulu Rontok','Gejala'),(4,'Cacingan','Gejala'),(5,'Anak Kucing (Kitten)','Makanan'),(6,'Kucing Dewasa','Makanan'),(7,'Perawatan Bulu','Lainnya'),(8,'Kebersihan / Pasir','Lainnya');

/*Table structure for table `diagnosa_produk` */

DROP TABLE IF EXISTS `diagnosa_produk`;

CREATE TABLE `diagnosa_produk` (
  `diagnosa_id` int unsigned NOT NULL,
  `produk_id` varchar(20) COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY (`diagnosa_id`,`produk_id`),
  KEY `produk_id` (`produk_id`),
  CONSTRAINT `diagnosa_produk_ibfk_1` FOREIGN KEY (`diagnosa_id`) REFERENCES `diagnosa` (`id_diagnosa`) ON DELETE CASCADE,
  CONSTRAINT `diagnosa_produk_ibfk_2` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`kode_produk`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `diagnosa_produk` */

/*Table structure for table `grooming` */

DROP TABLE IF EXISTS `grooming`;

CREATE TABLE `grooming` (
  `kode_grooming` char(20) COLLATE utf8mb4_general_ci NOT NULL,
  `pelanggan_id` int unsigned DEFAULT NULL,
  `kasir_id` int unsigned DEFAULT NULL,
  `tanggal` date DEFAULT NULL,
  `total` int DEFAULT NULL,
  `bayar` int DEFAULT NULL,
  `kembalian` int DEFAULT NULL,
  `metode_pembayaran` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `bukti_pembayaran` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `status_pembayaran` enum('menunggu','lunas') COLLATE utf8mb4_general_ci DEFAULT 'menunggu',
  `status` enum('proses','selesai','batal') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'proses',
  `dilihat_admin` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`kode_grooming`),
  KEY `grooming_pelanggan_id_foreign` (`pelanggan_id`),
  KEY `grooming_kasir_id_foreign` (`kasir_id`),
  CONSTRAINT `grooming_kasir_id_foreign` FOREIGN KEY (`kasir_id`) REFERENCES `users` (`id`),
  CONSTRAINT `grooming_pelanggan_id_foreign` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`idpelanggan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `grooming` */

insert  into `grooming`(`kode_grooming`,`pelanggan_id`,`kasir_id`,`tanggal`,`total`,`bayar`,`kembalian`,`metode_pembayaran`,`bukti_pembayaran`,`status_pembayaran`,`status`,`dilihat_admin`) values ('GRM-20261202-001',26,NULL,'2026-12-02',50000,0,0,'Cash',NULL,'lunas','selesai',1),('GRM-20261205-001',30,NULL,'2026-12-05',50000,50000,0,'QRIS',NULL,'lunas','proses',1),('GRM-20261205-002',30,NULL,'2026-12-05',50000,50000,0,'QRIS',NULL,'lunas','proses',1),('GRM-20261205-003',30,NULL,'2026-12-05',100000,100000,0,'Cash',NULL,'lunas','proses',1),('GRM-20261207-001',31,NULL,'2026-12-07',50000,0,0,'Cash',NULL,'lunas','selesai',1),('GRM-20261209-001',29,NULL,'2026-12-09',50000,50000,0,'QRIS','bukti-1796268102491-284570347.jfif','lunas','selesai',1),('GRM-20261212-001',32,NULL,'2026-12-12',50000,0,0,'Cash',NULL,'menunggu','proses',0);

/*Table structure for table `layanan` */

DROP TABLE IF EXISTS `layanan`;

CREATE TABLE `layanan` (
  `id_layanan` int unsigned NOT NULL AUTO_INCREMENT,
  `nama_layanan` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `harga` int DEFAULT NULL,
  PRIMARY KEY (`id_layanan`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `layanan` */

insert  into `layanan`(`id_layanan`,`nama_layanan`,`harga`) values (21,'ofaoi',10000),(22,'Mandi Kucing',50000),(23,'Mandi Anjing Kecil',60000),(24,'Mandi Anjing Besar',90000),(25,'Potong Kuku',20000),(26,'Pembersihan Telinga',25000),(27,'Potong Bulu (Trimming)',80000),(28,'Grooming Lengkap Kucing',120000),(29,'Grooming Lengkap Anjing',150000),(30,'Anti Kutu dan Jamur',70000),(31,'Sikat Gigi dan Perawatan Mulut',30000),(32,'Spa Aromaterapi',100000),(33,'Penitipan Hewan (per hari)',50000);

/*Table structure for table `migrations` */

DROP TABLE IF EXISTS `migrations`;

CREATE TABLE `migrations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `version` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `class` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `group` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `namespace` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `time` int NOT NULL,
  `batch` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `migrations` */

/*Table structure for table `pelanggan` */

DROP TABLE IF EXISTS `pelanggan`;

CREATE TABLE `pelanggan` (
  `idpelanggan` int unsigned NOT NULL AUTO_INCREMENT,
  `namapelanggan` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `no_hp` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `alamat` varchar(60) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `foto` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idpelanggan`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `pelanggan` */

insert  into `pelanggan`(`idpelanggan`,`namapelanggan`,`no_hp`,`alamat`,`foto`,`created_at`) values (25,'odsao','08948374837','padang','pelanggan-1796109584572-868045539.jfif','2026-12-01 14:19:44'),(26,'adit','08983748574','padang',NULL,'2026-12-02 14:28:05'),(27,'pemilik','09874758473','padang',NULL,'2026-12-02 14:52:51'),(28,'testes','089876543524','padang',NULL,'2026-12-03 10:10:47'),(29,'risky','082318018301','padang',NULL,'2026-12-03 10:20:27'),(30,'tyaa','+6283182117492','Parak Karakah',NULL,'2026-12-05 22:22:34'),(31,'doulyra','08984756475','Jalan Piai, Piai Tangah, Padang, Sumatera Barat, 25231',NULL,'2026-12-07 08:14:42'),(32,'Titut','082367743223',NULL,NULL,'2026-12-07 11:58:57'),(33,'rina','089846374637','Padang',NULL,'2026-12-08 09:57:04'),(34,'fajar','08764536453','Padang',NULL,'2026-12-08 09:57:21'),(35,'dewi','089864537261','Padang',NULL,'2026-12-08 09:57:39');

/*Table structure for table `produk` */

DROP TABLE IF EXISTS `produk`;

CREATE TABLE `produk` (
  `kode_produk` varchar(20) COLLATE utf8mb4_general_ci NOT NULL,
  `nama_produk` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `kategori` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `harga` int DEFAULT NULL,
  `stok` int NOT NULL DEFAULT '0',
  `foto` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`kode_produk`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `produk` */

insert  into `produk`(`kode_produk`,`nama_produk`,`kategori`,`harga`,`stok`,`foto`,`created_at`) values ('PRD001','Whiskas Tuna 1kg','Makanan Kucing',75000,30,'produk-1796613864322-737032654.jfif','2026-12-01 10:18:23'),('PRD003','Royal Canin Kitten 400gr','Makanan Kucing',62000,19,'produk-1796613437180-75555746.jfif','2026-12-02 10:26:19'),('PRD004','Me-O Tuna 1.2kg','Makanan Kucing',48000,25,'produk-1796613531951-552568487.jpg','2026-12-02 10:26:19'),('PRD007','Pasir Kucing Gumpal 5L','Pasir Kucing',45000,16,'produk-1796613674274-158714525.jfif','2026-12-02 10:26:19'),('PRD008','Shampoo Kucing Anti Jamur 200ml','Perawatan',38000,21,'produk-1796613705178-171860173.jpg','2026-12-02 10:26:19'),('PRD010','Kalung Lonceng Kucing','Aksesoris',15000,50,'produk-1796613767817-722579566.jfif','2026-12-02 10:26:19'),('PRD012','Mainan Tulang Karet','Aksesoris',20000,35,'produk-1796613796698-317603799.jpg','2026-12-02 10:26:19'),('PRD013','Vitamin Bulu Kucing 60 Tablet','Obat & Vitamin',55000,12,'produk-1796613840350-45202429.jfif','2026-12-02 10:26:19');

/*Table structure for table `registrasi_pending` */

DROP TABLE IF EXISTS `registrasi_pending`;

CREATE TABLE `registrasi_pending` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(100) NOT NULL,
  `nama_lengkap` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `alamat` varchar(60) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `otp` varchar(255) NOT NULL,
  `percobaan` tinyint NOT NULL DEFAULT '0',
  `kadaluarsa` datetime NOT NULL,
  `dikirim_pada` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `registrasi_pending` */

/*Table structure for table `reset_password` */

DROP TABLE IF EXISTS `reset_password`;

CREATE TABLE `reset_password` (
  `email` varchar(100) NOT NULL,
  `otp` varchar(255) NOT NULL,
  `percobaan` tinyint NOT NULL DEFAULT '0',
  `kadaluarsa` datetime NOT NULL,
  `dikirim_pada` datetime NOT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `reset_password` */

/*Table structure for table `stok_expired_log` */

DROP TABLE IF EXISTS `stok_expired_log`;

CREATE TABLE `stok_expired_log` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `detail_barang_masuk_id` int unsigned DEFAULT NULL,
  `produk_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `jumlah_expired` int DEFAULT NULL,
  `tanggal_expired` date DEFAULT NULL,
  `diproses_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `stok_expired_log_dbm_foreign` (`detail_barang_masuk_id`),
  KEY `stok_expired_log_produk_foreign` (`produk_id`),
  CONSTRAINT `stok_expired_log_dbm_foreign` FOREIGN KEY (`detail_barang_masuk_id`) REFERENCES `detail_barang_masuk` (`id`),
  CONSTRAINT `stok_expired_log_produk_foreign` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`kode_produk`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `stok_expired_log` */

/*Table structure for table `testimoni` */

DROP TABLE IF EXISTS `testimoni`;

CREATE TABLE `testimoni` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `pelanggan_id` int unsigned NOT NULL,
  `rating` tinyint NOT NULL DEFAULT '5',
  `isi` text COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_testimoni_pelanggan` (`pelanggan_id`),
  CONSTRAINT `fk_testimoni_pelanggan` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`idpelanggan`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `testimoni` */

insert  into `testimoni`(`id`,`pelanggan_id`,`rating`,`isi`,`created_at`) values (1,32,5,'Pertama kali bawa kucing saya grooming di BigBoss Petshop dan hasilnya memuaskan. Stafnya sabar menangani kucing saya yang agak penakut, tempatnya bersih, dan prosesnya tidak lama. Sekarang jadi langganan untuk grooming dan beli kebutuhan anabul. Sukses terus BigBoss Petshop!','2026-12-08 09:42:56'),(2,33,5,'Kucing saya biasanya susah dimandikan, tapi di BigBoss Petshop groomernya sabar dan telaten. Pulangnya bulu jadi bersih, lembut, dan wangi. Pasti balik lagi untuk grooming berikutnya!','2026-12-08 09:57:59'),(3,34,5,'Beli makanan dan pasir kucing di BigBoss Petshop selalu praktis. Produknya lengkap, harganya terjangkau, dan pesanannya cepat diproses. Jadi langganan tetap untuk kebutuhan kucing di rumah.','2026-12-08 09:58:31');

/*Table structure for table `transaksi` */

DROP TABLE IF EXISTS `transaksi`;

CREATE TABLE `transaksi` (
  `kode_transaksi` char(20) COLLATE utf8mb4_general_ci NOT NULL,
  `pelanggan_id` int unsigned DEFAULT NULL,
  `kasir_id` int unsigned DEFAULT NULL,
  `tanggal` date DEFAULT NULL,
  `total_bayar` int DEFAULT NULL,
  `bayar` int DEFAULT NULL,
  `kembalian` int DEFAULT NULL,
  `metode_pembayaran` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `jenis_transaksi` enum('offline','online') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'offline',
  `bukti_pembayaran` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `status_pembayaran` enum('menunggu','lunas') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'lunas',
  `status_pesanan` enum('Di Siapkan','Di Antar','Di Terima') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'Di Siapkan',
  `waktu_bayar` datetime DEFAULT NULL,
  `dilihat_admin` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`kode_transaksi`),
  KEY `transaksi_pelanggan_id_foreign` (`pelanggan_id`),
  KEY `transaksi_kasir_id_foreign` (`kasir_id`),
  CONSTRAINT `transaksi_kasir_id_foreign` FOREIGN KEY (`kasir_id`) REFERENCES `users` (`id`),
  CONSTRAINT `transaksi_pelanggan_id_foreign` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`idpelanggan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `transaksi` */

insert  into `transaksi`(`kode_transaksi`,`pelanggan_id`,`kasir_id`,`tanggal`,`total_bayar`,`bayar`,`kembalian`,`metode_pembayaran`,`jenis_transaksi`,`bukti_pembayaran`,`status_pembayaran`,`status_pesanan`,`waktu_bayar`,`dilihat_admin`) values ('TRX-20261207-001',31,NULL,'2026-12-07',48000,0,0,'Cash','online',NULL,'menunggu','Di Siapkan',NULL,0);

/*Table structure for table `ulasan_produk` */

DROP TABLE IF EXISTS `ulasan_produk`;

CREATE TABLE `ulasan_produk` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `produk_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `pelanggan_id` int unsigned NOT NULL,
  `rating` tinyint NOT NULL DEFAULT '5',
  `komentar` text COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_ulasan_produk` (`produk_id`),
  KEY `fk_ulasan_pelanggan` (`pelanggan_id`),
  CONSTRAINT `fk_ulasan_pelanggan` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`idpelanggan`) ON DELETE CASCADE,
  CONSTRAINT `fk_ulasan_produk` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`kode_produk`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `ulasan_produk` */

insert  into `ulasan_produk`(`id`,`produk_id`,`pelanggan_id`,`rating`,`komentar`,`created_at`) values (1,'PRD004',32,5,'Tes','2026-12-08 09:41:08');

/*Table structure for table `users` */

DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nama_lengkap` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `username` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `role` enum('karyawan','pimpinan','pelanggan') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'pelanggan',
  `pelanggan_id` int unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `users_pelanggan_id_unique` (`pelanggan_id`),
  CONSTRAINT `users_pelanggan_id_foreign` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`idpelanggan`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `users` */

insert  into `users`(`id`,`nama_lengkap`,`email`,`username`,`password`,`role`,`pelanggan_id`,`created_at`) values (32,'Admin Petshop','admin@petshop.com','admin','$2b$10$ICggT.DxJzzHUI/jpMev2u88A./Nbh12Re44W8ppE1waQ/0HsjGJq','karyawan',NULL,'2026-12-02 08:46:10'),(33,'adit','adit@gmail.com','adit','$2b$10$XqAuriEHug/TNOzE.UupGeq5.jhMi5hVnBwBcoNXNU87MWobln46O','pelanggan',26,'2026-12-02 14:28:05'),(34,'pemilik','pemilik@gmail.com','pemilik','$2b$10$iRYYVh0sQ4IrrzMwKg1x5OHEmCI7.1XfsO7fmJQxsyYkku06frcW6','pimpinan',27,'2026-12-02 14:52:51'),(35,'testes','tes875150@gmail.com','testes','$2b$10$YK5xpp4JeDwJlQVDg4YaD.vAlV8Kf.m5t1kZh7z1kF0HvvuWQzijO','pelanggan',28,'2026-12-03 10:10:47'),(36,'risky','kjkljkjj@gmail.com','risky','$2b$10$6rHbndrRCy8ExKR1xw5DpeupKeAjd360F8ppt0VPQI92iXcLbqyta','pelanggan',29,'2026-12-03 10:20:27'),(37,'tyaa','tyaa81180@gmail.com','tyaa','$2b$10$cPaian5Tlm5nDf/D7W1vre43cY5RTLITCnu4OaQNtplHnY2bfU4Se','pelanggan',30,'2026-12-05 22:22:34'),(38,'doulyra','doulyra@gmail.com','doulyra','$2b$10$cmzqkt4pT2CGGpuTZqAfL.e.6dO/a/n20JdiL68p2AcGR9XYJR9bS','pelanggan',31,'2026-12-07 08:14:42'),(39,'Titut','kikiriskyyy5@gmail.com','Titut','$2b$10$kyRItJJzHWZ0BueVF0p1YO/TCYGn.tunCXNWUdhrYzGXvtCXrd/EW','pelanggan',32,'2026-12-07 11:58:57'),(40,'Rina Marlina','rina@gmail.com','rina','$2b$10$j7MhNeUjjNB5XtkuBPlQDOeC8G7.ES1YSFwJ8VZKvxa7mCEv7LEIC','pelanggan',33,'2026-12-08 09:48:43'),(41,'Fajar Pratama','fajar@gmail.com','fajar','$2b$10$j7MhNeUjjNB5XtkuBPlQDOeC8G7.ES1YSFwJ8VZKvxa7mCEv7LEIC','pelanggan',34,'2026-12-08 09:48:43'),(42,'Dewi Anggraini','dewi@gmail.com','dewi','$2b$10$j7MhNeUjjNB5XtkuBPlQDOeC8G7.ES1YSFwJ8VZKvxa7mCEv7LEIC','pelanggan',35,'2026-12-08 09:48:43');

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
