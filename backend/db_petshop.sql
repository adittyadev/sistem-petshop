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

insert  into `barang_masuk`(`kode_barang_masuk`,`tanggal`,`supplier`,`petugas_id`) values ('BM-20261201-001','2026-12-01','mmm',NULL);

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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `detail_barang_masuk` */

insert  into `detail_barang_masuk`(`id`,`barang_masuk_id`,`produk_id`,`harga`,`jumlah`,`jumlah_tersisa`,`tanggal_expired`,`status_expired`,`total`) values (9,'BM-20261201-001','PRD001',10000,10,10,'2026-12-31',0,100000);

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
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `detail_grooming` */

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
) ENGINE=InnoDB AUTO_INCREMENT=78 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `detail_transaksi` */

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

/*Table structure for table `layanan` */

DROP TABLE IF EXISTS `layanan`;

CREATE TABLE `layanan` (
  `id_layanan` int unsigned NOT NULL AUTO_INCREMENT,
  `nama_layanan` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `harga` int DEFAULT NULL,
  PRIMARY KEY (`id_layanan`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `layanan` */

insert  into `layanan`(`id_layanan`,`nama_layanan`,`harga`) values (21,'ofaoi',10000);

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
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `pelanggan` */

insert  into `pelanggan`(`idpelanggan`,`namapelanggan`,`no_hp`,`alamat`,`foto`,`created_at`) values (25,'odsao','08948374837','padang','pelanggan-1796109584572-868045539.jfif','2026-12-01 14:19:44');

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

insert  into `produk`(`kode_produk`,`nama_produk`,`kategori`,`harga`,`stok`,`foto`,`created_at`) values ('PRD001','Whiskas Tuna 1kg','Makanan Kucing',75000,30,'produk-1796098602150-550719806.jfif','2026-12-01 10:18:23');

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
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

/*Data for the table `users` */

insert  into `users`(`id`,`nama_lengkap`,`email`,`username`,`password`,`role`,`pelanggan_id`,`created_at`) values (32,'Admin Petshop','admin@petshop.com','admin','$2b$10$ICggT.DxJzzHUI/jpMev2u88A./Nbh12Re44W8ppE1waQ/0HsjGJq','karyawan',NULL,'2026-12-02 08:46:10');

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
