# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## DropID — Dropshipping Automation Dashboard
### Standar: IEEE 830

| Field | Detail |
|---|---|
| **Nama Sistem** | DropID |
| **Versi Dokumen** | 1.0.0 |
| **Tanggal** | 2026-04-18 |
| **Status** | Draft — Menunggu Review |
| **Standar** | IEEE 830-1998 |
| **Teknologi** | React · Node.js · PostgreSQL |

---

## 1. Pendahuluan

### 1.1 Tujuan Dokumen

Dokumen ini mendeskripsikan kebutuhan fungsional, kebutuhan keamanan, dan antarmuka eksternal sistem DropID versi 1.0. Dokumen ini menjadi acuan bagi tim pengembang, QA, dan pemangku kepentingan dalam proses pembangunan sistem.

### 1.2 Ruang Lingkup Sistem

DropID adalah platform SaaS single-tenant berbasis web dashboard yang mengotomasi alur dropshipping dari Shopee melalui Facebook Ads dengan pembayaran via GoPay/QRIS. Sistem mengintegrasikan tiga layanan eksternal: Shopee API, Facebook Ads API (Meta Marketing API), dan GoPay QRIS Gateway.

### 1.3 Definisi & Singkatan

| Istilah | Definisi |
|---|---|
| **Admin** | Pengguna tunggal berperan seller yang mengelola seluruh sistem |
| **Customer** | Pengunjung yang mengakses product page via Facebook Ads atau direct link |
| **Supplier** | Penjual produk di platform Shopee (entitas eksternal, bukan pengguna sistem) |
| **Product Page** | Halaman produk kustom yang dibuat dari data Shopee dan diiklankan di Facebook Ads |
| **Stock Sync** | Proses sinkronisasi stok antara Shopee dan product page secara berkala |
| **Order Automation** | Proses pemesanan otomatis ke Shopee menggunakan data customer dari product page |
| **FR** | Functional Requirement |
| **SR** | Security Requirement |
| **NFR** | Non-Functional Requirement |
| **QRIS** | Quick Response Code Indonesian Standard |
| **OWASP** | Open Web Application Security Project |

### 1.4 Gambaran Dokumen

Dokumen ini terstruktur sebagai berikut: Bagian 2 mendeskripsikan gambaran umum sistem, Bagian 3 merinci kebutuhan fungsional, Bagian 4 merinci kebutuhan keamanan, dan Bagian 5 mendeskripsikan antarmuka eksternal.

---

## 2. Gambaran Umum Sistem

### 2.1 Perspektif Produk

DropID beroperasi sebagai sistem mandiri (standalone) dengan koneksi ke tiga layanan eksternal. Sistem tidak memiliki dependensi terhadap sistem internal lain.

```
┌─────────────────────────────────────────┐
│              DropID System              │
│  ┌──────────┐  ┌──────────┐  ┌──────┐  │
│  │ Dashboard │  │   API    │  │  DB  │  │
│  │  (React) │  │(Node.js) │  │ (PG) │  │
│  └──────────┘  └──────────┘  └──────┘  │
└───────┬─────────────┬──────────────┬───┘
        │             │              │
   Shopee API   Facebook Ads   GoPay QRIS
```

### 2.2 Fungsi Utama Sistem

1. Query & penyimpanan katalog produk dari Shopee
2. Pembuatan product page kustom
3. Sinkronisasi stok otomatis (polling)
4. Pengelolaan dan penayangan iklan di Facebook Ads
5. Otomasi pemesanan ke Shopee dari data customer
6. Pemrosesan pembayaran via GoPay/QRIS
7. Analisis revenue dan metadata iklan

### 2.3 Kelas Pengguna

| Kelas | Deskripsi | Akses |
|---|---|---|
| **Admin** | Seller tunggal, pengelola penuh sistem | Semua fitur dashboard, konfigurasi, analytics |
| **Customer** | Pembeli produk dari product page | Hanya product page (public, tanpa login) |
| **Supplier** | Entitas Shopee (tidak ada akun di sistem) | Tidak ada — hanya lewat API |

### 2.4 Lingkungan Operasi

- **Frontend**: Browser modern (Chrome, Firefox, Edge) — Responsive Web
- **Backend**: Node.js runtime di server Linux
- **Database**: PostgreSQL 15+
- **Deployment**: Cloud VPS / Container (Docker)
- **Integrasi**: Shopee API, Meta Marketing API, GoPay QRIS Gateway

### 2.5 Batasan Desain & Implementasi

- Sistem hanya mendukung satu admin (single-tenant)
- Shopee API key disimpan satu secara global dan dikelola oleh admin
- Polling Shopee dilakukan secara berkala (bukan real-time webhook)
- Customer tidak perlu registrasi atau login untuk mengakses product page
- Sistem wajib menggunakan HTTPS pada seluruh endpoint

### 2.6 Asumsi & Dependensi

- Shopee menyediakan API dengan izin query produk dan penempatan pesanan
- Meta Marketing API mengizinkan pembacaan metadata iklan
- GoPay/Midtrans menyediakan QRIS payment endpoint yang dapat diintegrasikan
- Server memiliki koneksi internet stabil untuk mendukung polling

---

## 3. Kebutuhan Fungsional

> **Prioritas**: [P1] Wajib MVP | [P2] Penting | [P3] Nice-to-have

---

### FR-01 — Query Produk Shopee [P1]

**Deskripsi**: Sistem harus dapat melakukan query produk ke Shopee API berdasarkan kata kunci pencarian dan menampilkan hasilnya diurutkan dari harga terendah ke tertinggi.

**Aktor**: Admin  
**Trigger**: Admin mengisi form pencarian dan menekan tombol "Cari"  
**Input**: Kata kunci pencarian, filter kategori (opsional), filter harga maks (opsional)  
**Proses**:
1. Sistem memvalidasi input pencarian (tidak kosong, panjang 3–100 karakter)
2. Sistem memanggil Shopee API dengan parameter pencarian
3. Sistem menerima respons, memfilter produk aktif saja
4. Sistem mengurutkan hasil berdasarkan harga naik (ascending)
5. Sistem menampilkan hasil dalam format card dengan gambar, nama, harga, dan rating supplier

**Output**: Daftar produk Shopee terurut harga, maks 50 item per halaman  
**Error Handling**: Jika Shopee API tidak merespons dalam 10 detik, tampilkan pesan error dan opsi retry  
**Prekondisi**: Admin telah login; Shopee API key valid tersimpan di sistem  

---

### FR-02 — Penyimpanan Katalog Produk [P1]

**Deskripsi**: Admin dapat menyimpan produk dari hasil query Shopee ke dalam katalog internal sistem.

**Aktor**: Admin  
**Trigger**: Admin menekan tombol "Simpan ke Katalog" pada card produk  
**Input**: Data produk Shopee (ID produk, nama, harga, gambar, deskripsi, stok, URL Shopee)  
**Proses**:
1. Sistem memeriksa duplikasi — jika produk sudah ada di katalog, tampilkan konfirmasi update
2. Sistem menyimpan data produk ke tabel `catalog_products` di database
3. Sistem mencatat timestamp penyimpanan dan sumber (Shopee product ID)
4. Sistem menampilkan notifikasi sukses/gagal

**Output**: Produk tersimpan di katalog; tampil pada halaman Katalog Produk  
**Error Handling**: Jika penyimpanan gagal (constraint DB), log error dan tampilkan pesan ke admin  
**Prekondisi**: Admin telah login; produk valid dari hasil FR-01  

---

### FR-03 — Pembuatan Custom Product Page [P1]

**Deskripsi**: Admin dapat membuat halaman produk kustom yang dapat diakses publik, menggunakan data produk dari katalog Shopee sebagai dasar konten.

**Aktor**: Admin  
**Trigger**: Admin memilih produk dari katalog dan menekan "Buat Product Page"  
**Input**: Data produk dari katalog, kustomisasi (judul custom, deskripsi custom, harga jual, gambar tambahan)  
**Proses**:
1. Sistem pra-isi form dengan data katalog (nama, deskripsi, gambar dari Shopee)
2. Admin dapat memodifikasi seluruh field
3. Sistem memvalidasi input (harga jual > 0, judul tidak kosong, minimal 1 gambar)
4. Sistem membuat entri di tabel `product_pages` dengan slug URL unik
5. Sistem menghasilkan URL publik dalam format `/p/{slug}`

**Output**: Product page aktif dengan URL publik yang dapat dibagikan ke Facebook Ads  
**Error Handling**: Validasi client-side dan server-side; rollback jika slug collision  
**Prekondisi**: Produk ada di katalog; Admin telah login  

---

### FR-04 — Sinkronisasi Stok Otomatis [P1]

**Deskripsi**: Sistem secara otomatis memperbarui stok pada product page berdasarkan data stok terkini dari Shopee, dengan stok ditampilkan sebesar 70% dari stok aktual Shopee.

**Aktor**: Sistem (proses otomatis / cron job)  
**Trigger**: Jadwal polling berkala (interval dikonfigurasi admin, default setiap 30 menit)  
**Input**: Product ID Shopee dari seluruh katalog aktif  
**Proses**:
1. Sistem membaca semua produk katalog yang terhubung ke product page aktif
2. Sistem memanggil Shopee API untuk mengambil stok terkini per produk
3. Sistem menghitung stok tampilan: `stok_tampil = floor(stok_shopee * 0.70)`
4. Sistem memperbarui field `display_stock` di tabel `product_pages`
5. Sistem mencatat timestamp sinkronisasi di log
6. Jika stok Shopee = 0, sistem menandai product page sebagai "Stok Habis"
7. Jika stok < threshold kritis (konfigurasi admin), sistem mengirim alert

**Output**: Stok product page diperbarui; log sinkronisasi tercatat  
**Error Handling**: Jika Shopee API gagal, gunakan stok terakhir yang tersimpan; log error; retry pada interval berikutnya  
**Prekondisi**: Shopee API key valid; ada produk aktif di katalog  

---

### FR-05 — Manajemen Dropship & Facebook Ads [P1]

**Deskripsi**: Admin dapat mengelola koneksi antara product page dengan kampanye Facebook Ads dan melihat metadata performa iklan.

**Aktor**: Admin (koneksi ads), Sistem (pembacaan metadata)  
**Fitur**:
- **FR-05a**: Admin mengasosiasikan URL product page dengan Ad ID Facebook Ads
- **FR-05b**: Sistem membaca metadata iklan (tayangan/impressions, klik, CTR, biaya) dari Meta Marketing API
- **FR-05c**: Dashboard menampilkan performa per iklan yang berasosiasi dengan product page

**Input**: Ad ID Facebook, Access Token Meta API (konfigurasi admin)  
**Output**: Tabel performa iklan — tayangan, klik, CTR, pengeluaran iklan  
**Error Handling**: Jika Meta API tidak tersedia, tampilkan data cache terakhir dengan timestamp  

---

### FR-06 — Otomasi Pemesanan ke Shopee [P1]

**Deskripsi**: Sistem secara otomatis atau semi-otomatis menempatkan pesanan ke supplier Shopee menggunakan informasi pengiriman customer yang diperoleh dari transaksi product page.

**Aktor**: Sistem (trigger dari pembayaran sukses), Admin (review & konfirmasi)  
**Trigger**: Notifikasi pembayaran sukses dari GoPay/QRIS  
**Proses**:
1. Sistem menerima event pembayaran sukses
2. Sistem mengekstrak data pesanan: produk, jumlah, informasi pengiriman customer
3. Sistem menampilkan ringkasan pesanan di antrian order automation (Admin Review Queue)
4. Admin mereview dan mengkonfirmasi (atau sistem auto-confirm jika admin mengaktifkan mode full-auto)
5. Sistem menempatkan pesanan ke Shopee API atas nama admin dengan info pengiriman customer
6. Sistem mencatat order ID Shopee dan menautkannya ke order internal

**Output**: Pesanan terkirim ke Shopee; status order diperbarui di dashboard  
**Error Handling**: Jika pesanan Shopee gagal, tandai sebagai "Perlu Perhatian Manual"; kirim alert ke admin  
**Kondisi Kritis**: Kegagalan langkah ini harus di-log lengkap dan tidak boleh silent fail  
**Prekondisi**: Pembayaran customer sudah terkonfirmasi; stok Shopee tersedia  

---

### FR-07 — Pemrosesan Pembayaran GoPay/QRIS [P1]

**Deskripsi**: Customer dapat melakukan pembayaran melalui QRIS yang di-generate oleh sistem, diproses via GoPay Gateway.

**Aktor**: Customer  
**Trigger**: Customer menekan tombol "Bayar Sekarang" di product page  
**Proses**:
1. Customer mengisi data pengiriman (nama, alamat, nomor HP)
2. Sistem memvalidasi data pengiriman (tidak kosong, format valid)
3. Sistem membuat order draft di database dengan status `PENDING`
4. Sistem memanggil GoPay API untuk membuat transaksi dan mendapatkan QRIS code
5. Sistem menampilkan QRIS kepada customer dengan countdown timer (contoh: 15 menit)
6. GoPay mengirim webhook konfirmasi ke sistem saat pembayaran berhasil
7. Sistem memperbarui status order ke `PAID` dan memicu FR-06

**Output**: QRIS code yang dapat di-scan customer; konfirmasi pembayaran  
**Error Handling**: Idempotent payment — jika webhook diterima duplikat, abaikan; jika QRIS expired, customer dapat membuat ulang; log semua event pembayaran  
**Security**: Validasi HMAC signature dari setiap webhook GoPay  
**Prekondisi**: Stok product page > 0  

---

### FR-08 — Dashboard Analisis Revenue [P2]

**Deskripsi**: Admin dapat melihat dashboard analisis pendapatan dan performa bisnis.

**Aktor**: Admin  
**Konten Dashboard**:
- Total revenue harian/mingguan/bulanan
- Jumlah pesanan (PAID, PROCESSING, COMPLETED, FAILED)
- Product page dengan performa terbaik (revenue & order count)
- Perbandingan HPP (harga Shopee) vs Harga Jual vs Margin
- Grafik tren revenue (line chart)
- Ringkasan biaya Facebook Ads vs revenue (ROAS)

**Output**: Visualisasi data revenue dengan filter rentang tanggal  
**Error Handling**: Jika data parsial (sebagian order gagal dicatat), tampilkan warning dan jumlah data yang berhasil dihitung  

---

### FR-09 — Manajemen Konfigurasi Admin [P1]

**Deskripsi**: Admin dapat mengelola konfigurasi sistem termasuk API keys dan pengaturan operasional.

**Aktor**: Admin  
**Konfigurasi yang Dapat Diatur**:
- Shopee API Key & Shop ID (tersimpan terenkripsi)
- Meta (Facebook) Access Token
- GoPay / Midtrans Server Key (tersimpan terenkripsi)
- Interval polling stok Shopee (default: 30 menit)
- Mode Order Automation (Manual Review / Full-Auto)
- Threshold alert stok kritis

**Proses**: Setiap credential disimpan dengan enkripsi AES-256-GCM sebelum masuk ke database  
**Output**: Konfigurasi tersimpan; sistem menggunakan konfigurasi baru pada operasi berikutnya  

---

### FR-10 — Autentikasi Admin [P1]

**Deskripsi**: Sistem menyediakan mekanisme login aman untuk admin satu-satunya.

**Aktor**: Admin  
**Proses**:
1. Admin mengisi email dan password
2. Sistem memverifikasi email terdaftar
3. Sistem memverifikasi password dengan bcrypt (cost factor >= 12)
4. Jika valid, sistem menghasilkan JWT (access token 15 menit + refresh token 7 hari)
5. Sistem mencatat login event (IP, timestamp, user-agent)

**Keamanan**:
- Rate limiting: maks 5 percobaan login gagal per 15 menit per IP
- Setelah 5 kali gagal: lockout 15 menit
- Password reset via email OTP

**Output**: Access token & refresh token; sesi admin aktif  

---

### FR-11 — Public Product Page [P1]

**Deskripsi**: Halaman produk kustom dapat diakses publik tanpa autentikasi, dioptimasi untuk konversi dari Facebook Ads.

**Aktor**: Customer (tanpa login)  
**Konten**: Gambar produk, nama, harga jual, deskripsi, ulasan (jika ada), stok tampilan, tombol QRIS  
**Akses**: Via URL `/p/{slug}` — tidak memerlukan login  
**Keamanan**: Rate limiting per IP untuk mencegah spam order; CAPTCHA opsional  

---

## 4. Kebutuhan Keamanan

### SR-01 — Enkripsi Credential API [KRITIS]

- Semua API key dan secret (Shopee, Meta, GoPay) wajib dienkripsi dengan **AES-256-GCM** sebelum disimpan ke database
- Kunci enkripsi hanya dari environment variable, tidak pernah di-hardcode
- Dekripsi hanya dilakukan di memory runtime, tidak pernah dikembalikan ke client dalam bentuk plain text

### SR-02 — Autentikasi & Otorisasi Endpoint

- Semua endpoint yang bukan public product page (`/p/{slug}`) **wajib** memerlukan JWT yang valid
- JWT menggunakan algoritma **RS256** (asymmetric) atau **HS256** dengan secret ≥ 256 bit
- Refresh token disimpan di database dengan hash, dapat direvoke
- Setiap request ke endpoint sensitif diverifikasi role Admin

### SR-03 — Validasi & Sanitasi Input (OWASP A03)

- Semua input user divalidasi di server-side (client-side hanya UI helper)
- Sanitasi input untuk mencegah XSS: escape HTML entities, gunakan Content Security Policy header
- Validasi tipe data, panjang, dan format pada setiap endpoint
- Whitelist validasi untuk field enum (status, kategori, dll.)

### SR-04 — Pencegahan SQL Injection (OWASP A03)

- Seluruh query database menggunakan **ORM (Sequelize/Knex)** dengan prepared statements
- Tidak ada raw query string yang digabung dengan input user
- Review query di code review untuk memastikan tidak ada raw interpolation

### SR-05 — Keamanan Webhook GoPay

- Validasi **HMAC-SHA256 signature** pada setiap webhook yang diterima dari GoPay
- Jika signature tidak valid, tolak request dan log sebagai security event
- Endpoint webhook tidak boleh diautentikasi dengan user credential — gunakan signature validation saja

### SR-06 — Rate Limiting & DDoS Protection (OWASP A04)

- Rate limiting global: 100 request/menit per IP pada semua endpoint
- Rate limiting ketat pada endpoint sensitif:
  - `/api/auth/login`: maks 5 request/15 menit per IP
  - `/api/orders` (POST): maks 10 request/menit per IP
  - `/api/payment` (POST): maks 5 request/menit per IP

### SR-07 — Security Headers (OWASP A05)

Setiap HTTP response wajib mengandung header:
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `Content-Security-Policy: default-src 'self'; img-src 'self' https:; ...`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`

### SR-08 — Logging & Audit Trail (OWASP A09)

- Structured logging (JSON format) pada setiap:
  - Event autentikasi (login, logout, login gagal)
  - Perubahan konfigurasi (API key update, mode automation)
  - Setiap transaksi pembayaran (created, paid, failed, expired)
  - Setiap order automation event
  - Error 4xx dan 5xx pada API
- Log tidak boleh mengandung plaintext credential atau API key
- Log retention minimal 30 hari

---

## 5. Kebutuhan Antarmuka Eksternal

### 5.1 Shopee API

| Aspek | Detail |
|---|---|
| **Tipe** | REST API (Shopee Open Platform) |
| **Autentikasi** | API Key + HMAC Signature |
| **Endpoint Utama** | Get Item List, Get Item Detail, Get Item Stock, Add Order |
| **Rate Limit** | Ikuti rate limit resmi Shopee; implementasi exponential backoff |
| **Polling Interval** | Konfigurasi admin (default 30 menit, minimum 10 menit) |
| **Timeout** | 10 detik per request |

### 5.2 Meta Marketing API (Facebook Ads)

| Aspek | Detail |
|---|---|
| **Tipe** | GraphQL / REST (Meta Graph API) |
| **Autentikasi** | Long-lived Access Token (Admin konfigurasi) |
| **Endpoint Utama** | GET /act_{ad_account_id}/ads — baca impressions, clicks, spend |
| **Frekuensi Baca** | Setiap 1 jam (cukup untuk analytics, bukan real-time) |
| **Timeout** | 15 detik per request |

### 5.3 GoPay / QRIS Gateway

| Aspek | Detail |
|---|---|
| **Tipe** | REST API (Midtrans / GoPay Direct) |
| **Autentikasi** | Server Key via Authorization Header (Basic Auth, base64) |
| **Alur** | Create Transaction → Get QRIS Code → Webhook Callback |
| **Webhook** | POST ke endpoint DropID; validasi HMAC-SHA256 |
| **Idempotency** | Sistem menolak duplikat order ID |
| **Timeout Pembayaran** | 15 menit per transaksi (konfigurasi) |

---

*Dokumen ini adalah bagian dari Fase 2B — SRS Draft DropID v1.0*  
*Dibuat: 2026-04-18 | Status: Draft — Menunggu Review*
