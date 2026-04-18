# PROJECT CHARTER
## DropID — Dropshipping Automation Dashboard

| Field | Detail |
|---|---|
| **Nama Proyek** | DropID |
| **Versi Dokumen** | 1.0.0 |
| **Tanggal** | 2026-04-18 |
| **Status** | Draft |
| **Teknologi** | React · Node.js · PostgreSQL |
| **Tipe** | SaaS Single-Tenant Dashboard |

---

## 1. Latar Belakang & Tujuan Proyek

DropID adalah platform SaaS berbasis dashboard untuk membantu operasional **single seller dropshipping** secara end-to-end. Sistem menjembatani ekosistem **Shopee** (sumber produk), **Facebook Ads** (saluran pemasaran), dan **GoPay/QRIS** (pembayaran), dengan tujuan mengotomasi alur dropshipping sehingga seller dapat beroperasi dengan tenaga minimal namun hasil maksimal.

### Permasalahan yang Diselesaikan

| Masalah | Solusi DropID |
|---|---|
| Pencarian produk Shopee manual & tidak efisien | Query otomatis berdasarkan harga terendah |
| Product page harus dibuat manual | Generator product page otomatis dari data Shopee |
| Stok tidak sinkron antara Shopee dan product page | Polling berkala otomatis (threshold 70% stok) |
| Pemesanan ke supplier dilakukan manual | Otomasi pesanan ke Shopee berdasarkan data customer |
| Tidak ada visibilitas revenue & performa iklan | Dashboard analisis revenue + Facebook Ads metadata |

---

## 2. Ruang Lingkup (Scope)

### In-Scope

- Modul **Product Discovery**: Query & penyimpanan katalog produk dari Shopee API
- Modul **Product Page Builder**: Pembuatan halaman produk kustom dari data Shopee
- Modul **Stock Sync**: Pembaruan stok otomatis via polling berkala (threshold 70%)
- Modul **Dropship Manager**: Manajemen & tampilan product page untuk Facebook Ads
- Modul **Order Automation**: Otomasi pemesanan ke supplier Shopee dari data pesanan customer
- Modul **Payment**: Transaksi via GoPay/QRIS
- Modul **Analytics**: Dashboard revenue & metadata Facebook Ads
- Modul **Auth & Admin**: Autentikasi admin, manajemen Shopee API key & konfigurasi sistem

### Out-of-Scope

- Multi-tenant (sistem digunakan satu seller saja)
- Integrasi marketplace lain (Tokopedia, Lazada, dll.) — versi 1.0
- Mobile app (hanya web dashboard)
- Pengelolaan logistik/ekspedisi secara mandiri
- Customer registration / portal customer (customer hanya akses product page)
- Compliance regulasi (UU PDP, GDPR) — tidak dipersyaratkan pada versi ini

---

## 3. Stakeholder

| Stakeholder | Peran | Kepentingan |
|---|---|---|
| **Admin (Seller)** | Pengguna utama sistem | Mengelola seluruh operasional dropshipping |
| **Customer** | Pengguna product page | Melakukan pembelian via product page |
| **Supplier (Shopee)** | Pihak eksternal | Sumber produk & pemenuhan pesanan |
| **Facebook** | Pihak eksternal | Platform iklan product page |
| **GoPay / Midtrans** | Pihak eksternal | Payment gateway QRIS |

---

## 4. Milestone & Timeline (Estimasi 18 Minggu)

| Milestone | Deliverable | Target |
|---|---|---|
| **M0** — Project Kickoff | Project Charter, SRS, SLA | W0 |
| **M1** — Design Phase | ERD, Architecture Diagram, API Spec, UI Wireframe | W2 |
| **M2** — Foundation | Backend skeleton, DB schema, Auth sistem, CI/CD pipeline | W5 |
| **M3** — Core Shopee Integration | Product discovery, catalog, product page builder, stock sync | W8 |
| **M4** — Marketing & Automation | Facebook Ads integration, order automation engine | W11 |
| **M5** — Payment & Analytics | GoPay/QRIS integration, revenue dashboard, ads metadata | W14 |
| **M6** — Testing & QA | Unit test, integration test, load test (100 concurrent), security audit | W16 |
| **M7** — Go-Live | Production deployment, monitoring setup, dokumentasi final | W18 |

---

## 5. Register Risiko

| ID | Risiko | Probabilitas | Dampak | Strategi Mitigasi |
|---|---|---|---|---|
| R-01 | Shopee API rate limiting / perubahan kontrak API | Tinggi | Tinggi | Implementasi polling cerdas dengan backoff, versioning API handler |
| R-02 | Facebook Ads API deprecation / perubahan kebijakan | Sedang | Sedang | Abstraksi layer integrasi, monitor changelog Meta for Developers |
| R-03 | GoPay/QRIS webhook gagal sehingga transaksi hilang | Rendah | Sangat Tinggi | Idempotent payment handler, queue-based retry, ACID transaction |
| R-04 | Kehilangan data transaksi saat downtime | Rendah | Sangat Tinggi | RPO 15 menit (backup otomatis), RTO 1 jam |
| R-05 | Shopee API Key bocor atau tidak aman | Rendah | Sangat Tinggi | Enkripsi AES-256-GCM at-rest, akses key hanya via env variable |
| R-06 | Performa menurun saat 100 concurrent users | Sedang | Tinggi | Load testing di M6, caching, connection pooling PostgreSQL |
| R-07 | Order automation gagal sehingga customer tidak terlayani | Sedang | Tinggi | Dead letter queue, alert notifikasi admin, manual override |
| R-08 | Stok tidak sinkron menyebabkan overselling | Sedang | Tinggi | Threshold 70% stok sebagai buffer, alert jika stok kritis |

---

## 6. Asumsi & Ketergantungan

- Shopee Public/Partner API tersedia dan dapat diakses dengan API key global admin
- Facebook Ads API (Meta Marketing API) dapat digunakan untuk baca metadata iklan
- GoPay menyediakan QRIS API / gateway (via Midtrans atau langsung)
- Sistem di-deploy di cloud server dengan kemampuan PostgreSQL
- Internet stabil untuk polling Shopee secara berkala

---

## 7. Kriteria Keberhasilan

- Semua FR Tier-1 dari SRS berhasil diimplementasikan dan lulus testing
- Uptime >= 99.4% dalam 1 bulan pertama setelah go-live
- P95 Response Time product page <= 1.5 detik pada 100 concurrent users
- Zero data loss pada transaksi (RTO <= 1 jam, RPO <= 15 menit)
- Tidak ada kerentanan OWASP Top 10 pada security audit

---

*Dokumen ini adalah bagian dari Fase 2B — Project Initiation DropID v1.0*  
*Dibuat: 2026-04-18 | Status: Menunggu Approval Fase Desain*
