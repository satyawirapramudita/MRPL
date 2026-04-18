# USER ACCEPTANCE TESTING (UAT) SCRIPT
## DropID — Sistem Otomasi Dropshipping SaaS
### Dokumen ID: UAT-DROPID-001 | Versi: 1.0 | Standar: IEEE 829

---

## 1. INFORMASI UMUM

| Field | Detail |
|---|---|
| **Nama Sistem** | DropID v1.0 |
| **Jenis Pengujian** | User Acceptance Testing (UAT) |
| **Metodologi** | Black-box testing dari perspektif pengguna akhir |
| **Lingkungan** | Staging (`https://staging.dropid.app`) |
| **Periode UAT** | [Tanggal mulai] — [Tanggal selesai] |
| **Dokumen Referensi** | SRS-DROPID-001 (FR-01 s/d FR-11), SLA-DROPID-001 |

---

## 2. PESERTA & PERAN

| Peran | Nama | Email | Tanda Tangan |
|---|---|---|---|
| **UAT Coordinator** | | | |
| **Admin Tester** | | | |
| **Customer Tester** | | | |
| **Observer (Developer)** | | | |
| **PIC QA** | | | |

---

## 3. SETUP LINGKUNGAN PENGUJIAN

### 3.1 Akun & Data Uji

| Akun | Email | Password | Role |
|---|---|---|---|
| Admin | `uat-admin@dropid.test` | `UATAdmin@2026!` | admin |
| Customer Tester A | — | — | public (tidak login) |
| Customer Tester B | — | — | public (tidak login) |

### 3.2 Data Produk Staging Shopee
- **Query Test**: "topi baseball", "sandal karet", "kaos polos"
- Supplier Shopee staging sudah di-configure oleh tim Dev.

### 3.3 QRIS Payment
- Gunakan **GoPay Test Mode** (transaksi tidak ditagih)
- Test card/QR sudah tersedia di Wiki Internal.

### 3.4 Prasyarat Teknis
- [ ] Browser: Chrome v124+ atau Firefox v125+
- [ ] Koneksi internet stabil (min 5 Mbps)
- [ ] Akses ke staging environment dikonfirmasi
- [ ] Data seeding staging sudah dijalankan tim Dev

---

## 4. KRITERIA KELULUSAN GLOBAL

> [!IMPORTANT]
> **Sistem dinyatakan LULUS UAT** jika:
> - ✅ **100% Skenario Kritis (P1)** lulus
> - ✅ **≥ 90% Skenario Medium (P2)** lulus
> - ✅ Tidak ada defect **Severity 1 (Critical)** yang belum diperbaiki
> - ✅ **P95 Response Time** pada setiap aksi user ≤ batas SLO yang ditetapkan
> - ✅ Sign-off dari Admin Tester DAN Customer Tester

---

## 5. SKENARIO PENGUJIAN

---

### **MODUL 1: AUTENTIKASI (FR-01)**

#### UAT-001: Login Berhasil

| Field | Detail |
|---|---|
| **ID** | UAT-001 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Admin |
| **Requirement** | FR-01 |
| **SLO** | Response ≤ 2 detik |

**Prasyarat**: Admin belum login. Browser dalam keadaan bersih (hapus cookie).

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Buka `https://staging.dropid.app/login` | — | Halaman login muncul, ada field Email dan Password | ⬜ |
| 2 | Masukkan email | `uat-admin@dropid.test` | Field email terisi | ⬜ |
| 3 | Masukkan password | `UATAdmin@2026!` | Field password terisi (termasuki karakter tersembunyi) | ⬜ |
| 4 | Klik tombol "Masuk ke Dashboard" | — | Loading indicator muncul | ⬜ |
| 5 | Amati hasilnya | — | ✅ Redirect ke `/dashboard`, nama admin muncul di sidebar | ⬜ |
| 6 | Periksa response time | Stopwatch/DevTools | ✅ Proses login selesai ≤ 2 detik | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-002: Login Gagal — Proteksi Brute Force

| Field | Detail |
|---|---|
| **ID** | UAT-002 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Admin |
| **Requirement** | FR-01, SR-03 |

**Prasyarat**: Akun admin aktif tersedia.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Buka halaman login | — | Halaman login muncul | ⬜ |
| 2 | Masukkan password salah | `WrongPass123` | — | ⬜ |
| 3 | Klik "Masuk ke Dashboard" | — | ✅ Pesan error muncul: "Email atau password salah. Sisa percobaan: 4" | ⬜ |
| 4 | Ulangi langkah 2-3 sebanyak 4x lagi | `WrongPass123` | ✅ Counter sisa percobaan berkurang setiap kali | ⬜ |
| 5 | Pada percobaan ke-5, amati hasilnya | — | ✅ Pesan lockout muncul: "Akun terkunci sementara. Coba lagi dalam 15 menit." | ⬜ |
| 6 | Coba login dengan password benar | `UATAdmin@2026!` | ✅ Tombol login disabled / tetap menampilkan pesan lockout | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-003: Logout

| Field | Detail |
|---|---|
| **ID** | UAT-003 |
| **Prioritas** | 🟡 P2 |
| **Aktor** | Admin |
| **Requirement** | FR-01 |

**Prasyarat**: Admin sudah login.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Klik tombol "Keluar" di sidebar | — | Dialog konfirmasi muncul (jika ada) | ⬜ |
| 2 | Konfirmasi logout | — | ✅ Redirect ke halaman login | ⬜ |
| 3 | Tekan tombol "Back" di browser | — | ✅ Tetap di halaman login, tidak bisa akses dashboard | ⬜ |
| 4 | Coba akses `/dashboard` langsung via URL bar | — | ✅ Redirect ke halaman login | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

### **MODUL 2: KATALOG & PENCARIAN PRODUK SHOPEE (FR-02, FR-03)**

#### UAT-004: Query Produk dari Shopee

| Field | Detail |
|---|---|
| **ID** | UAT-004 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Admin |
| **Requirement** | FR-02 |
| **SLO** | Response ≤ 3 detik |

**Prasyarat**: Admin sudah login. Koneksi Shopee API aktif.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Navigasi ke menu "Katalog Produk" | — | Halaman Katalog terbuka | ⬜ |
| 2 | Klik "Cari Produk Baru dari Shopee" | — | Search bar muncul | ⬜ |
| 3 | Ketik kata kunci | `topi baseball` | — | ⬜ |
| 4 | Klik tombol Cari / tekan Enter | — | ✅ Hasil produk muncul, diurutkan dari harga termurah: tampil nama, gambar, harga, rating, stok | ⬜ |
| 5 | Verifikasi urutan harga | Bandingkan produk #1 dan #5 | ✅ Harga produk #1 ≤ harga produk #5 | ⬜ |
| 6 | Cek response time | Stopwatch | ✅ Hasil muncul ≤ 3 detik | ⬜ |
| 7 | Coba query kosong | ` ` (spasi) | ✅ Pesan validasi: "Kata kunci minimal 3 karakter" | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-005: Simpan Produk ke Katalog

| Field | Detail |
|---|---|
| **ID** | UAT-005 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Admin |
| **Requirement** | FR-03 |

**Prasyarat**: Hasil pencarian UAT-004 sudah tampil.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Pilih salah satu produk dari hasil pencarian | Produk "Topi Baseball Polos" | — | ⬜ |
| 2 | Klik tombol "Simpan ke Katalog" | — | ✅ Notifikasi sukses: "Produk berhasil disimpan ke katalog" | ⬜ |
| 3 | Klik tombol yang sama lagi (upsert test) | — | ✅ Notifikasi: "Data produk diperbarui" (tidak duplikat) | ⬜ |
| 4 | Navigasi ke daftar katalog internal | — | ✅ Produk yang baru disimpan muncul di daftar dengan tanggal sync terbaru | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-006: Sinkronisasi Stok

| Field | Detail |
|---|---|
| **ID** | UAT-006 |
| **Prioritas** | 🟡 P2 |
| **Aktor** | Admin |
| **Requirement** | FR-07 |

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Di Dashboard, klik tombol "Sync Sekarang" | — | Loading indicator sync muncul | ⬜ |
| 2 | Tunggu selesai | — | ✅ Notifikasi: "Sinkronisasi stok selesai" + timestamp diperbarui | ⬜ |
| 3 | Periksa produk yang stok Shopee = 100 | Data staging | ✅ Stok di Product Page tampil **70** (70% dari 100) | ⬜ |
| 4 | Periksa status sync di panel | — | ✅ Semua produk tampil dot hijau (stok normal) atau kuning (kritis) atau merah (habis) | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

### **MODUL 3: PRODUCT PAGE BUILDER (FR-04, FR-05)**

#### UAT-007: Membuat Product Page Baru

| Field | Detail |
|---|---|
| **ID** | UAT-007 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Admin |
| **Requirement** | FR-04 |
| **SLO** | Response ≤ 1.5 detik |

**Prasyarat**: Produk "Topi Baseball Polos" sudah ada di katalog.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Navigasi ke "Product Pages" → "Buat Baru" | — | Form builder Product Page terbuka | ⬜ |
| 2 | Pilih produk dari katalog | "Topi Baseball Polos" | Data produk otomatis terisi (nama, gambar, harga) | ⬜ |
| 3 | Ubah judul | `Topi Baseball Polos — Premium Quality` | Field judul terupdate | ⬜ |
| 4 | Set harga jual | `89000` | Field harga jual terisi | ⬜ |
| 5 | Tambahkan deskripsi kustom | `Topi berkualitas tinggi, cocok untuk semua aktivitas.` | Deskripsi terupdate | ⬜ |
| 6 | Klik "Simpan & Publikasikan" | — | ✅ Sukses: "Product Page berhasil dibuat" + URL publik ditampilkan | ⬜ |
| 7 | Klik URL publik yang ditampilkan | — | ✅ Product page terbuka di tab baru, tampil info produk lengkap, response ≤ 1.5 detik | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-008: Validasi Product Page — Stok Habis

| Field | Detail |
|---|---|
| **ID** | UAT-008 |
| **Prioritas** | 🟡 P2 |
| **Aktor** | Customer |
| **Requirement** | FR-05, FR-07 |

**Prasyarat**: Ada product page dengan produk yang stok Shopee = 0 (diset oleh tim Dev di staging).

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Buka URL product page stok habis | `staging.dropid.app/p/kaos-putih-oos` | ✅ Halaman terbuka, badge "Stok Habis" muncul | ⬜ |
| 2 | Amati tombol pesan | — | ✅ Tombol order **disabled** / tidak bisa diklik | ⬜ |
| 3 | Form pengiriman | — | ✅ Form pengiriman tidak tampil atau disabled | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

### **MODUL 4: ORDER & PEMBAYARAN QRIS (FR-06, FR-09)**

#### UAT-009: Pengisian Form Order — Happy Path

| Field | Detail |
|---|---|
| **ID** | UAT-009 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Customer |
| **Requirement** | FR-06 |

**Prasyarat**: Product page "Topi Baseball Polos" aktif dengan stok tersedia.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Buka product page | `staging.dropid.app/p/topi-baseball-premium` | Halaman produk terbuka dengan stok tersedia | ⬜ |
| 2 | Isi nama penerima | `Budi Santoso` | Field terisi | ⬜ |
| 3 | Isi nomor HP | `08123456789` | Field terisi | ⬜ |
| 4 | Isi alamat lengkap | `Jl. Merdeka No. 12, Jakarta Selatan, 12345` | Field terisi | ⬜ |
| 5 | Klik "Lanjut ke Pembayaran QRIS" | — | ✅ Loading → Halaman QRIS terbuka dengan QR Code, nominal Rp 89.000, countdown 15 menit | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-010: Validasi Form Order — Error State

| Field | Detail |
|---|---|
| **ID** | UAT-010 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Customer |
| **Requirement** | FR-06, SR-01 |

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Buka product page | — | Halaman terbuka | ⬜ |
| 2 | Biarkan semua field kosong, klik "Lanjut" | — | ✅ Error banner: "Data Belum Lengkap" + error per field | ⬜ |
| 3 | Isi nama dengan 1 karakter | `B` | ✅ Error: "Nama terlalu pendek, minimal 3 karakter" | ⬜ |
| 4 | Isi HP dengan format salah | `0812-abc` | ✅ Error: "Format No. HP tidak valid" | ⬜ |
| 5 | Perbaiki semua field → klik Lanjut | Data valid | ✅ Berhasil lanjut ke QRIS | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-011: Pembayaran QRIS Berhasil

| Field | Detail |
|---|---|
| **ID** | UAT-011 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Customer |
| **Requirement** | FR-09 |
| **SLO** | Konfirmasi pembayaran ≤ 10 detik setelah scan |

**Prasyarat**: Halaman QRIS dari UAT-009 sudah tampil.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Scan QR Code menggunakan GoPay test | GoPay Test Mode | Aplikasi GoPay menampilkan nominal Rp 89.000 | ⬜ |
| 2 | Konfirmasi pembayaran di GoPay | — | GoPay menampilkan "Pembayaran Berhasil" | ⬜ |
| 3 | Kembali ke halaman DropID | — | ✅ Halaman otomatis update: tampil konfirmasi "Pembayaran Diterima!" + nomor order ORD-xxx | ⬜ |
| 4 | Cek response time | — | ✅ Konfirmasi muncul ≤ 10 detik setelah scan | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-012: QRIS Kadaluarsa

| Field | Detail |
|---|---|
| **ID** | UAT-012 |
| **Prioritas** | 🟡 P2 |
| **Aktor** | Customer |
| **Requirement** | FR-09 |

**Prasyarat**: QR Code yang digenerate sudah melewati 15 menit (tim Dev bisa set TTL ke 1 menit untuk test ini).

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Tunggu QRIS kadaluarsa | (tunggu countdown = 00:00) | ✅ QR Code blur/disabled, pesan "QR Code Kadaluarsa" muncul | ⬜ |
| 2 | Klik "Buat QR Code Baru" | — | ✅ QR Code baru digenerate dengan countdown 15 menit baru | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

### **MODUL 5: ORDER AUTOMATION (FR-08)**

#### UAT-013: Admin Review & Approve Order

| Field | Detail |
|---|---|
| **ID** | UAT-013 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Admin |
| **Requirement** | FR-08 |

**Prasyarat**: Ada order yang sudah PAID dari UAT-011. Mode otomasi: Manual Review.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Login sebagai Admin | — | — | ⬜ |
| 2 | Navigasi ke "Order Queue" | — | Order dari UAT-011 muncul dengan status "Menunggu Review" | ⬜ |
| 3 | Klik order untuk melihat detail | — | Detail order tampil: nama customer, alamat, produk | ⬜ |
| 4 | Klik tombol "Approve" | — | ✅ Status berubah: "Memproses ke Shopee..." | ⬜ |
| 5 | Tunggu pemrosesan | — | ✅ Status berubah: "Selesai — Shopee Order ID: xxx" | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-014: Order Gagal — Stok Habis di Supplier

| Field | Detail |
|---|---|
| **ID** | UAT-014 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Admin |
| **Requirement** | FR-08 |

**Prasyarat**: Tim Dev mensimulasikan Shopee mengembalikan error "Out of Stock" untuk order ini.

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Approve order yang akan gagal di Shopee | — | — | ⬜ |
| 2 | Amati hasil | — | ✅ Order status: "Gagal — Stok supplier habis" + tombol "Retry" tersedia | ⬜ |
| 3 | Alert banner di Dashboard | — | ✅ Notifikasi error muncul: "1 Order gagal diproses ke Shopee" | ⬜ |
| 4 | Klik "Retry" | — | ✅ Sistem mencoba kembali mengirim order ke Shopee | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-015: RBAC — Customer Tidak Bisa Akses Dashboard Admin

| Field | Detail |
|---|---|
| **ID** | UAT-015 |
| **Prioritas** | 🔴 P1 (Kritis) |
| **Aktor** | Customer (tanpa login) |
| **Requirement** | SR-02, FR-10 |

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Tanpa login, coba akses `/dashboard` | — | ✅ Redirect ke halaman login | ⬜ |
| 2 | Coba akses `/api/v1/catalog` tanpa token | `curl -X GET /api/v1/catalog` | ✅ Response: 401 Unauthorized | ⬜ |
| 3 | Coba akses dengan token yang sudah expired | Token lama (>15 mnt) | ✅ Response: 401 "Token sudah kadaluarsa" | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

### **MODUL 6: ANALYTICS DASHBOARD (FR-11)**

#### UAT-016: Melihat Laporan Revenue

| Field | Detail |
|---|---|
| **ID** | UAT-016 |
| **Prioritas** | 🟡 P2 |
| **Aktor** | Admin |
| **Requirement** | FR-11 |

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Navigasi ke "Analytics" | — | Halaman analytics terbuka | ⬜ |
| 2 | Set periode: bulan ini | Filter: April 2026 | ✅ Grafik revenue per hari tampil | ⬜ |
| 3 | Verifikasi total revenue | Bandingkan dengan jumlah order yang dibuat selama UAT | ✅ Total revenue sesuai dengan qty × harga dari order yang berhasil | ⬜ |
| 4 | Cek breakdown per product page | — | ✅ Top produk tampil dengan revenue dan jumlah order | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

#### UAT-017: Facebook Ads Metadata

| Field | Detail |
|---|---|
| **ID** | UAT-017 |
| **Prioritas** | 🟢 P3 |
| **Aktor** | Admin |
| **Requirement** | FR-05 |

| # | Langkah | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Navigasi ke "Facebook Ads" | — | Daftar iklan aktif tampil | ⬜ |
| 2 | Verifikasi data CTR, tayangan, klik | — | ✅ Data sesuai dengan API Facebook yang diintegrasi | ⬜ |
| 3 | Iklan dengan product page stok habis | — | ✅ Badge peringatan "Stok Habis" muncul di samping iklan | ⬜ |

**Hasil**: ⬜ LULUS &nbsp;&nbsp;&nbsp; ⬜ GAGAL &nbsp;&nbsp;&nbsp; **Catatan**: _______________

---

## 6. REKAP HASIL UAT

| ID | Skenario | Prioritas | Status | Defect ID |
|---|---|---|---|---|
| UAT-001 | Login berhasil | 🔴 P1 | ⬜ | — |
| UAT-002 | Brute force protection | 🔴 P1 | ⬜ | — |
| UAT-003 | Logout | 🟡 P2 | ⬜ | — |
| UAT-004 | Query produk Shopee | 🔴 P1 | ⬜ | — |
| UAT-005 | Simpan ke katalog | 🔴 P1 | ⬜ | — |
| UAT-006 | Sinkronisasi stok | 🟡 P2 | ⬜ | — |
| UAT-007 | Buat product page | 🔴 P1 | ⬜ | — |
| UAT-008 | Stok habis di product page | 🟡 P2 | ⬜ | — |
| UAT-009 | Form order happy path | 🔴 P1 | ⬜ | — |
| UAT-010 | Validasi form error | 🔴 P1 | ⬜ | — |
| UAT-011 | Pembayaran QRIS berhasil | 🔴 P1 | ⬜ | — |
| UAT-012 | QRIS kadaluarsa | 🟡 P2 | ⬜ | — |
| UAT-013 | Admin approve order | 🔴 P1 | ⬜ | — |
| UAT-014 | Order gagal — stok habis | 🔴 P1 | ⬜ | — |
| UAT-015 | RBAC customer access | 🔴 P1 | ⬜ | — |
| UAT-016 | Analytics revenue | 🟡 P2 | ⬜ | — |
| UAT-017 | Facebook Ads metadata | 🟢 P3 | ⬜ | — |

**Total Skenario**: 17 &nbsp;|&nbsp; **P1 Kritis**: 10 &nbsp;|&nbsp; **P2 Medium**: 6 &nbsp;|&nbsp; **P3 Low**: 1

---

## 7. LEMBAR SIGN-OFF

> Dengan menandatangani dokumen ini, penandatangan menyatakan bahwa sistem DropID v1.0 telah memenuhi kriteria penerimaan yang ditetapkan dan **disetujui untuk go-live ke environment production**.

| Peran | Nama | Tanda Tangan | Tanggal |
|---|---|---|---|
| **Admin Tester** | | | |
| **Customer Tester** | | | |
| **Product Owner** | | | |
| **QA Lead** | | | |
| **Tech Lead / Dev** | | | |

**Keputusan UAT**: ⬜ APPROVED FOR PRODUCTION &nbsp;&nbsp; ⬜ CONDITIONAL APPROVAL &nbsp;&nbsp; ⬜ RE-TEST REQUIRED

**Catatan Kondisi** (jika Conditional):
_______________________________________________________________________________
_______________________________________________________________________________

---

*Dokumen UAT-DROPID-001 v1.0 | DropID Dropshipping Automation | 2026*
