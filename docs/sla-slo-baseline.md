# SLA / SLO BASELINE
## DropID — Dropshipping Automation Dashboard

| Field | Detail |
|---|---|
| **Nama Sistem** | DropID |
| **Versi Dokumen** | 1.0.0 |
| **Tanggal** | 2026-04-18 |
| **Status** | Draft |
| **Referensi** | Project Charter v1.0, SRS v1.0 |

---

## 1. Dasar Penghitungan

User menyatakan toleransi downtime maksimal **1 jam per minggu**.

| Parameter | Kalkulasi | Hasil |
|---|---|---|
| Downtime maks/minggu | 1 jam | 60 menit |
| Downtime maks/bulan | 1 jam × 4.33 minggu | ~4.33 jam/bulan |
| Total jam/bulan | 730 jam | — |
| **Uptime Bulanan** | (730 - 4.33) / 730 × 100% | **≥ 99.41%** |
| Downtime maks/tahun | 1 jam × 52 minggu | 52 jam/tahun |
| Total jam/tahun | 8,760 jam | — |
| **Uptime Tahunan** | (8760 - 52) / 8760 × 100% | **≥ 99.41%** |

> Nilai **SLA Uptime ditetapkan: 99.4%** (dibulatkan konservatif ke bawah sebagai komitmen minimum)

---

## 2. Service Level Objectives (SLO)

### 2.1 Availability (Uptime)

| Indikator | Target | Periode Pengukuran |
|---|---|---|
| **System Uptime** | ≥ 99.4% | Per bulan kalender |
| **Dashboard Uptime** (Admin) | ≥ 99.4% | Per bulan kalender |
| **Product Page Uptime** (Public) | ≥ 99.7% | Per bulan kalender |
| **Payment Endpoint Uptime** | ≥ 99.9% | Per bulan kalender |

> Product Page dan Payment Endpoint mendapat target lebih tinggi karena berdampak langsung pada revenue.

### 2.2 P95 Response Time (Latensi)

> Diukur dari server (tidak termasuk latensi jaringan klien).

| Endpoint / Fitur | P50 Target | P95 Target | P99 Target |
|---|---|---|---|
| **Product Page Load** (`GET /p/{slug}`) | ≤ 500ms | ≤ 1,500ms | ≤ 3,000ms |
| **QRIS Generate** (`POST /api/payment`) | ≤ 1,000ms | ≤ 3,000ms | ≤ 5,000ms |
| **Admin Dashboard Load** | ≤ 800ms | ≤ 2,000ms | ≤ 4,000ms |
| **Product Query Shopee** (`GET /api/products/search`) | ≤ 2,000ms | ≤ 5,000ms | ≤ 10,000ms |
| **Order Submission** (`POST /api/orders`) | ≤ 1,000ms | ≤ 3,000ms | ≤ 5,000ms |
| **Revenue Analytics** (`GET /api/analytics`) | ≤ 1,500ms | ≤ 4,000ms | ≤ 8,000ms |
| **Stock Sync Polling** (background job) | — | ≤ 60,000ms | ≤ 120,000ms |

> Catatan: Endpoint yang bergantung pada Shopee API eksternal memiliki toleransi latensi lebih besar karena bukan dalam kendali sistem.

### 2.3 Error Rate Budget

| Kategori Error | Target Maks | Definisi |
|---|---|---|
| **Global Error Rate (5xx)** | < 0.5% | Dari total request dalam 1 bulan |
| **Payment Error Rate** | < 0.2% | Dari total transaksi payment sukses |
| **Order Automation Failure** | < 1.0% | Dari total auto-order yang dipicu |
| **Stock Sync Failure** | < 2.0% | Dari total siklus polling |

### 2.4 Throughput Baseline

Berdasarkan 100 concurrent users dengan distribusi:
- **100% akses Product Page** → 100 concurrent read requests
- **40% input pesanan & transaksi** → 40 concurrent write requests

| Skenario | Estimasi TPS | Keterangan |
|---|---|---|
| Peak — Product Page reads | 100 req/s | Asumsi 1 req/detik per user |
| Peak — Order submission | 40 req/s | Asumsi 1 order/detik per 40 user |
| Peak — Payment QRIS generate | 40 req/s | Bersamaan dengan order |
| Average — Stock sync API calls | ~10 req/30 menit | Latar belakang, tidak mengganggu user |

---

## 3. Recovery Objectives

### 3.1 RTO (Recovery Time Objective)

> RTO adalah waktu maksimal sistem harus pulih sejak insiden terdeteksi.

| Komponen | RTO Target | Justifikasi |
|---|---|---|
| **Aplikasi (Node.js API)** | ≤ 15 menit | Auto-restart via process manager (PM2/Docker) |
| **Database (PostgreSQL)** | ≤ 30 menit | Failover ke replica atau restore dari backup |
| **Sistem Keseluruhan** | **≤ 1 jam** | Sesuai toleransi downtime user (1 jam/minggu) |
| **Payment Endpoint** | ≤ 15 menit | Prioritas tertinggi — berdampak langsung revenue |

### 3.2 RPO (Recovery Point Objective)

> RPO adalah seberapa baru data yang harus dipulihkan — seberapa banyak data yang boleh hilang.

| Tipe Data | RPO Target | Strategi Backup |
|---|---|---|
| **Data Transaksi & Pembayaran** | **≤ 15 menit** | Backup otomatis incremental setiap 15 menit |
| **Order & Order Status** | ≤ 15 menit | Sama dengan transaksi |
| **Katalog Produk** | ≤ 1 jam | Backup penuh setiap jam (dapat rekonstruksi dari Shopee) |
| **Product Pages** | ≤ 1 jam | Backup penuh setiap jam |
| **Konfigurasi & API Keys** | ≤ 24 jam | Backup harian (terenkripsi) |
| **Log & Audit Trail** | ≤ 1 jam | Log shipping ke storage terpisah |

> **Catatan Kritis**: User menyatakan kehilangan data transaksi sangatlah kritis. Oleh karena itu RPO untuk data transaksi dan order ditetapkan **15 menit** — implementasi wajib menggunakan **PostgreSQL streaming replication** atau **WAL archiving** ke storage terpisah.

---

## 4. Strategi Backup & Recovery

### 4.1 Backup Database

| Jenis | Frekuensi | Retensi | Metode |
|---|---|---|---|
| **WAL Archiving** (incremental) | Kontinu / setiap 15 menit | 7 hari | pg_archivecleanup + WAL-G |
| **Full Backup** | Setiap hari (02:00 WIB) | 30 hari | pg_dump + kompresi + enkripsi |
| **Weekly Snapshot** | Setiap Senin 03:00 WIB | 3 bulan | pg_basebackup |

### 4.2 Strategi Restore

1. **Insiden ringan** (aplikasi crash): PM2/Docker auto-restart, seharusnya < 2 menit
2. **Insiden sedang** (database corrupt): Restore dari WAL point-in-time ke state 15 menit sebelum insiden
3. **Insiden berat** (server hilang): Deploy ulang dari Docker image, restore DB dari backup harian + WAL replay

### 4.3 Disaster Recovery Test

- Test restore database dilakukan **1x per kuartal** (simulasi)
- Dokumentasi runbook untuk setiap skenario insiden

---

## 5. Monitoring & Alerting

### 5.1 Tools yang Direkomendasikan

| Lapisan | Tool | Metrik |
|---|---|---|
| **Infrastruktur** | Uptime monitoring (UptimeRobot / Better Uptime) | HTTP status, response time |
| **Aplikasi** | PM2 Monitoring / Datadog | CPU, memory, error rate, request count |
| **Database** | pg_stat_statements + Grafana | Query latency, connection pool, lock wait |
| **Error Tracking** | Sentry | Exception tracking, error grouping |
| **Log** | Winston (structured) + Log shipping | Audit trail, security events |

### 5.2 Threshold Alert

| Kondisi | Severity | Aksi Otomatis |
|---|---|---|
| Uptime turun (health check gagal 3x berurutan) | CRITICAL | Alert admin via email + Telegram |
| P95 response time > 3x target selama 5 menit | HIGH | Alert admin via Telegram |
| Error rate > 1% selama 5 menit | HIGH | Alert admin via Telegram |
| Stok produk < threshold kritis | MEDIUM | Alert admin via dashboard notifikasi |
| Order automation gagal | HIGH | Alert admin via email + dashboard |
| Payment webhook signature invalid (> 3x) | CRITICAL | Alert admin + log security event |
| Disk usage > 80% | MEDIUM | Alert admin via email |

---

## 6. Prosedur Breach Escalation

Jika SLO dilanggar:

| Durasi Breach | Tindakan |
|---|---|
| 0–15 menit | Sistem auto-restart; Engineer on-call investigasi |
| 15–30 menit | Escalate ke lead engineer; mulai RCA |
| 30–60 menit | Aktivasi disaster recovery plan; notifikasi pengguna (Admin) |
| > 60 menit (melebihi RTO) | Post-mortem wajib dalam 24 jam; review SLA |

---

## 7. Ringkasan SLO (Executive Summary)

| Metrik | Target |
|---|---|
| **Uptime** | ≥ 99.4% / bulan |
| **P95 Response Time — Product Page** | ≤ 1,500ms |
| **P95 Response Time — QRIS Payment** | ≤ 3,000ms |
| **Error Rate (5xx Global)** | < 0.5% |
| **Error Rate (Payment)** | < 0.2% |
| **RTO** | ≤ 1 jam |
| **RPO (Transaksi)** | ≤ 15 menit |
| **Backup Frekuensi** | Setiap 15 menit (WAL) + Harian (Full) |
| **Max Downtime/Minggu** | 1 jam |

---

*Dokumen ini adalah bagian dari Fase 2B — SLA/SLO Baseline DropID v1.0*  
*Dibuat: 2026-04-18 | Status: Draft — Menunggu Review*
