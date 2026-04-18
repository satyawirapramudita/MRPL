# DEPLOYMENT DOCUMENT
## DropID v1.0 — Sistem Otomasi Dropshipping SaaS
### Dokumen ID: DEPLOY-DROPID-001 | Versi: 1.0

---

## 1. INFORMASI DEPLOYMENT

| Field | Detail |
|---|---|
| **Nama Sistem** | DropID v1.0 |
| **Versi Deploy** | 1.0.0 |
| **Target Environment** | Production |
| **Stack** | Node.js 20 LTS · PostgreSQL 16 · React 18 |
| **Platform** | VPS / Ubuntu 22.04 LTS |
| **Tanggal Rencana** | [TBD setelah UAT sign-off] |
| **Deployment Window** | 23:00 – 02:00 WIB (Sabtu malam) |
| **Deployment Lead** | Tech Lead |
| **Rollback Lead** | Senior Dev / Ops |

---

## 2. ARSITEKTUR DEPLOYMENT

```
Internet
    │
    ▼
┌─────────────┐
│  Cloudflare │  — CDN, DDoS Protection, WAF
│  (Proxy)    │
└──────┬──────┘
       │ HTTPS:443
       ▼
┌─────────────┐
│   NGINX     │  — Reverse proxy, SSL termination, gzip, rate limit header
│  (Ubuntu)   │
└──────┬──────┘
       │ HTTP:3001
       ▼
┌─────────────┐      ┌───────────────┐
│  Node.js    │ ──── │  PostgreSQL 16│
│  (PM2       │      │  (Local/RDS)  │
│  Cluster)   │      └───────────────┘
└─────────────┘
```

---

## 3. PRE-DEPLOYMENT CHECKLIST

> [!IMPORTANT]
> Semua item checklist WAJIB selesai sebelum deployment dimulai. Jika ada satu item ❌, deployment harus ditunda.

### 3.1 Code & Build

| # | Item | PIC | Status |
|---|---|---|---|
| C-01 | Tag release `v1.0.0` sudah dibuat di Git | Tech Lead | ⬜ |
| C-02 | `npm test` lulus 100% di CI pipeline (Jest coverage ≥ 80%) | QA | ⬜ |
| C-03 | `npm run lint:check` tidak ada error (max-warnings 0) | Dev | ⬜ |
| C-04 | Semua PR dari feature branches sudah di-merge ke `main` | Tech Lead | ⬜ |
| C-05 | Code review dari senior dev selesai untuk merge terakhir | Senior Dev | ⬜ |
| C-06 | Build artifact `dist/` berhasil dikompilasi tanpa error | Dev | ⬜ |
| C-07 | `npm audit --omit=dev` tidak ada vulnerability **High** atau **Critical** | Dev | ⬜ |

### 3.2 Database

| # | Item | PIC | Status |
|---|---|---|---|
| D-01 | Backup penuh database staging sudah dilakukan | Ops | ⬜ |
| D-02 | Semua migration sudah di-test di staging: `knex migrate:latest` sukses | Dev | ⬜ |
| D-03 | Migration rollback sudah di-test: `knex migrate:rollback` sukses | Dev | ⬜ |
| D-04 | Script backup otomatis production terkonfirmasi aktif (interval: 1 jam) | Ops | ⬜ |
| D-05 | WAL archiving aktif di PostgreSQL production (untuk RPO ≤ 15 menit) | Ops | ⬜ |
| D-06 | Connection pool settings: min=5, max=20 sudah dikonfigurasi | Ops | ⬜ |

### 3.3 Security

| # | Item | PIC | Status |
|---|---|---|---|
| S-01 | File `.env.production` tidak ada di repository Git | Tech Lead | ⬜ |
| S-02 | `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET` sudah diganti dengan random 64+ char | Ops | ⬜ |
| S-03 | `ENCRYPTION_KEY` 64-char hex sudah di-set di server (bukan nilai default) | Ops | ⬜ |
| S-04 | SSL/TLS certificate valid (cek expiry > 30 hari) | Ops | ⬜ |
| S-05 | NGINX rate limiting dikonfigurasi (limit_req_zone) | Ops | ⬜ |
| S-06 | Firewall: hanya port 22 (SSH), 80 (HTTP redirect), 443 (HTTPS) yang terbuka | Ops | ⬜ |
| S-07 | GoPay webhook IP allowlist dikonfigurasi di server | Dev | ⬜ |
| S-08 | Penetration test / OWASP ZAP scan sudah dilakukan di staging | QA/Security | ⬜ |

### 3.4 Monitoring & Observability

| # | Item | PIC | Status |
|---|---|---|---|
| M-01 | Health check endpoint `GET /health` merespons 200 di staging | Dev | ⬜ |
| M-02 | Uptime monitoring (UptimeRobot/Better Uptime) sudah dikonfigurasi untuk production URL | Ops | ⬜ |
| M-03 | Alert: email/Telegram aktif jika uptime < 99% dalam 5 menit | Ops | ⬜ |
| M-04 | Metrics dashboard (Grafana/Datadog) terhubung ke production server | Ops | ⬜ |
| M-05 | Log retention: 30 hari di application, 90 hari di audit log | Ops | ⬜ |
| M-06 | PM2 log rotation dikonfigurasi | Ops | ⬜ |

### 3.5 Infrastructure

| # | Item | PIC | Status |
|---|---|---|---|
| I-01 | Server production tersedia dengan spesifikasi minimal (2 vCPU, 4GB RAM, 50GB SSD) | Ops | ⬜ |
| I-02 | Node.js v20 LTS terinstal | Ops | ⬜ |
| I-03 | PM2 terinstal global: `npm install -g pm2` | Ops | ⬜ |
| I-04 | PostgreSQL 16 terinstal dan running | Ops | ⬜ |
| I-05 | NGINX terinstal dan konfigurasi sudah di-review | Ops | ⬜ |
| I-06 | Domain production sudah pointing ke server (DNS propagated) | Ops | ⬜ |

### 3.6 ✅ GO / NO-GO GATE

> Diisi oleh Tech Lead dan Product Owner **30 menit sebelum** deployment window dimulai.

| Kriteria | Status |
|---|---|
| Semua checklist C-01 s/d C-07: 100% ✅ | ⬜ |
| Semua checklist D-01 s/d D-06: 100% ✅ | ⬜ |
| Semua checklist S-01 s/d S-08: 100% ✅ | ⬜ |
| Semua checklist M-01 s/d M-06: 100% ✅ | ⬜ |
| Semua checklist I-01 s/d I-06: 100% ✅ | ⬜ |
| UAT sign-off sudah diterima | ⬜ |
| Tim deployment on-call konfirmasi siap | ⬜ |

**Keputusan GO / NO-GO**: ⬜ **GO** &nbsp;&nbsp; ⬜ **NO-GO — Alasan**: _______________

---

## 4. PROSEDUR DEPLOYMENT

### Timeline Deployment

| Waktu (WIB) | Durasi | Aktivitas | PIC |
|---|---|---|---|
| 23:00 | 5 menit | Buka War Room (Zoom/Meet), konfirmasi semua tim hadir | Tech Lead |
| 23:05 | 5 menit | Final GO/NO-GO meeting | Tech Lead + PO |
| 23:10 | 10 menit | Database migration di production | Dev + Ops |
| 23:20 | 10 menit | Deploy aplikasi backend (Node.js) | Dev |
| 23:30 | 10 menit | Deploy frontend (React build) | Dev |
| 23:40 | 10 menit | Smoke test — verifikasi semua endpoint utama | QA |
| 23:50 | 10 menit | Health check monitoring aktif | Ops |
| 00:00 | — | 🎉 Production live — monitoring fase pertama (24 jam) | All |

### 4.1 Langkah Deployment Backend

```bash
# 1. Update kode dari repository
git pull origin main
git checkout v1.0.0

# 2. Install dependencies (production only)
npm install --omit=dev

# 3. Jalankan database migration
NODE_ENV=production npm run migrate

# 4. Verifikasi migration berhasil
NODE_ENV=production knex migrate:status --knexfile knexfile.js

# 5. Restart aplikasi dengan PM2 (zero-downtime reload jika sudah running)
pm2 reload dropid-api --update-env
# atau jika pertama kali:
pm2 start src/server.js --name dropid-api --instances 2 --exec-mode cluster

# 6. Simpan konfigurasi PM2
pm2 save

# 7. Verifikasi running
pm2 status
pm2 logs dropid-api --lines 50
```

### 4.2 Verifikasi Smoke Test Post-Deploy

```bash
# Cek health endpoint
curl -s https://api.dropid.app/health | jq .

# Output yang diharapkan:
# {
#   "status": "healthy",
#   "checks": { "database": "ok" },
#   "uptime": 120
# }

# Cek login endpoint
curl -X POST https://api.dropid.app/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@dropid.app","password":"[PROD_PASS]"}'

# Diharapkan: 200 dengan accessToken
```

---

## 5. ROLLBACK PROCEDURE

### 5.1 Decision Tree — Kapan Rollback?

```
Deployment selesai
       │
       ▼
  Smoke test OK?
   /         \
 YA           TIDAK
  │             │
Monitor       Rollback
24 jam        SEGERA
  │
  ▼
Ada alert critical
dalam 1 jam pertama?
   /         \
 YA           TIDAK
  │             │
Rollback      Continue
```

### 5.2 Trigger Rollback

Rollback **WAJIB** segera dieksekusi jika:
- ❌ Health check `/health` merespons non-200 selama > 2 menit
- ❌ Error rate > 5% dalam 10 menit pertama
- ❌ P95 response time > 3x batas SLO
- ❌ Login admin tidak bisa dilakukan
- ❌ Order baru gagal dibuat (semua order 500)
- ❌ Database tidak bisa diakses

### 5.3 Prosedur Rollback Aplikasi

```bash
# STEP 1: Rollback ke versi sebelumnya
git log --oneline -5         # Lihat hash commit sebelumnya
git checkout v0.9.0          # Checkout versi lama
# atau keluarkan versi yang diketahui baik:
pm2 stop dropid-api

# STEP 2: Rollback migration database (jika ada migration baru)
NODE_ENV=production npm run migrate:rollback
# Verifikasi:
NODE_ENV=production knex migrate:status --knexfile knexfile.js

# STEP 3: Install dependencies versi lama
npm install --omit=dev

# STEP 4: Restart dengan versi lama
pm2 start src/server.js --name dropid-api --instances 2 --exec-mode cluster

# STEP 5: Verifikasi smoke test
curl -s https://api.dropid.app/health | jq .

# STEP 6: Notifikasi tim dan catat RCA
```

### 5.4 Rollback Database (Jika Migration Bermasalah)

> [!CAUTION]
> Rollback database hanya dilakukan jika aplikasi sudah di-rollback ke versi lama.
> Data yang diinput setelah migration baru bisa hilang.

```bash
# Lihat status migration saat ini
knex migrate:status

# Rollback satu batch terakhir
NODE_ENV=production knex migrate:rollback --knexfile knexfile.js

# Jika perlu restore dari backup:
pg_restore -U postgres -d dropid_prod /backup/dropid_pre_deploy_YYYYMMDD.dump
```

### 5.5 Komunikasi Rollback

Segera setelah rollback diputuskan:
1. 📢 Update status page / komunikasi ke pengguna: "Sedang dalam maintenance"
2. 📢 Notifikasi ke Telegram/Slack tim: "ROLLBACK diperlukan — [alasan], ETA: xx menit"
3. 📝 Catat waktu rollback dimulai dan selesai untuk laporan RCA

---

## 6. RUNBOOK OPERASIONAL

### 6.1 Troubleshooting Guide

---

#### ISSUE-01: Database Connection Error

**Gejala**: Log error "connection refused" atau "database timeout". Health check mengembalikan `"database": "error"`.

**Langkah Diagnosis**:
```bash
# 1. Cek status PostgreSQL
sudo systemctl status postgresql

# 2. Cek log PostgreSQL
sudo tail -100 /var/log/postgresql/postgresql-16-main.log

# 3. Cek koneksi dari aplikasi
psql "postgresql://user:pass@localhost:5432/dropid_prod" -c "SELECT 1"

# 4. Cek pool connections
SELECT count(*) FROM pg_stat_activity WHERE datname = 'dropid_prod';
```

**Resolusi**:
- PostgreSQL down → `sudo systemctl restart postgresql`
- Pool exhausted → Restart PM2: `pm2 reload dropid-api`
- Disk full (PostgreSQL tidak bisa write) → `df -h` → hapus log lama

---

#### ISSUE-02: High CPU / Memory Usage

**Gejala**: Server response melambat, PM2 log menunjukkan process restart terus-menerus.

```bash
# Diagnosis
pm2 monit                           # Monitor real-time
top -b -n 1 | head -30              # CPU & memory snapshot
pm2 logs dropid-api --lines 100     # Cek log error terbaru

# Jika memory leak:
pm2 restart dropid-api              # Restart semua instance
pm2 save                            # Simpan konfigurasi

# Jika CPU spike karena query berat:
SELECT query, calls, total_exec_time, mean_exec_time
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

---

#### ISSUE-03: Error Rate Tinggi (5xx)

**Gejala**: Alert dari monitoring — error rate > 1%.

```bash
# Cek log error terbaru
pm2 logs dropid-api --err --lines 200

# Cek pola error berdasarkan endpoint
grep "statusCode.*5[0-9][0-9]" /var/log/dropid/combined.log | \
  grep "$(date '+%Y-%m-%d')" | \
  awk '{print $NF}' | sort | uniq -c | sort -rn | head -20

# Cek apakah error dari dependency eksternal
grep "UPSTREAM_ERROR\|SHOPEE\|GOPAY\|META" /var/log/dropid/combined.log | tail -50
```

---

#### ISSUE-04: GoPay Webhook Tidak Diterima

**Gejala**: Order yang sudah dibayar tetap di status PENDING lama.

```bash
# 1. Cek log webhook
grep "gopay\|webhook" /var/log/dropid/audit.log | tail -50

# 2. Cek apakah webhook endpoint bisa diakses
curl -X POST https://api.dropid.app/api/v1/webhook/gopay \
  -H 'Content-Type: application/json' \
  -d '{"test": true}'
# Diharapkan: 401 (endpoint bisa dijangkau, butuh valid signature)

# 3. Cek GoPay dashboard untuk status webhook delivery
# Login ke Midtrans/GoPay dashboard → Transactions → cari order → cek webhook log

# 4. Trigger manual webhook retry dari GoPay dashboard jika diperlukan
```

---

#### ISSUE-05: Response Time Lambat (> SLO)

**Gejala**: P95 response time > 1.5 detik untuk product page.

```bash
# 1. Cek query yang lambat
SELECT query, calls, mean_exec_time
FROM pg_stat_statements
WHERE mean_exec_time > 100  -- query > 100ms
ORDER BY mean_exec_time DESC;

# 2. Cek apakah index digunakan
EXPLAIN ANALYZE SELECT * FROM product_pages WHERE slug = 'topi-baseball';

# 3. Cek Shopee API latency (jika terkait catalog sync)
grep "durationMs" /var/log/dropid/combined.log | \
  awk '{print $NF}' | sort -n | tail -20

# 4. Cek NGINX access log untuk response time
awk '{print $NF}' /var/log/nginx/access.log | sort -n | tail -20
```

---

### 6.2 Metrics Dashboard — Konfigurasi

#### 6.2.1 Metrics Utama yang Dimonitor

| Metric | Tool | Alert Threshold | Action |
|---|---|---|---|
| **Uptime** | UptimeRobot | < 99% dalam 5 menit | Page on-call + Telegram |
| **P95 Response Time** | PM2 / Custom | > 1.5s (product page), > 2s (API) | Telegram warning |
| **Error Rate** | Log analysis | > 1% dari total request | Telegram + Slack |
| **CPU Usage** | `pm2 monit` / Netdata | > 80% selama > 5 menit | Telegram warning |
| **Memory Usage** | `pm2 monit` | > 85% dari total RAM | Telegram + restart |
| **DB Connections** | PostgreSQL `pg_stat_activity` | > 80% dari max_connections | DBA action |
| **Disk Usage** | `df -h` | > 80% | Ops action |
| **Login Failed Rate** | `login_attempts` table | > 10 gagal per menit per IP | Auto-block (sudah ada) |

#### 6.2.2 Dashboard Panel yang Disarankan (Grafana/Netdata)

```yaml
Panels:
  - title: "Request Rate (req/s)"
    query: rate(http_requests_total[5m])
    
  - title: "Error Rate (%)"
    query: rate(http_errors_total[5m]) / rate(http_requests_total[5m]) * 100
    threshold: 1
    
  - title: "P95 Response Time (ms)"
    query: histogram_quantile(0.95, rate(request_duration_seconds_bucket[5m])) * 1000
    threshold: 1500
    
  - title: "Database Query Time (ms)"
    query: pg_stat_statements.mean_exec_time
    
  - title: "Active DB Connections"
    query: pg_stat_activity count
    
  - title: "PM2 Process Status"
    type: table
    
  - title: "Revenue (24h rolling)"
    query: custom SQL
    
  - title: "Order Status Breakdown"
    query: custom SQL
```

---

### 6.3 Post-Deployment Monitoring Protocol

#### Jam ke-1: Critical Watch (Full Team Standby)

**Interval cek**: Setiap 5 menit

| Waktu | Cek | Tool | OK Jika |
|---|---|---|---|
| +5 mnt | Health check | `curl /health` | Status: healthy |
| +5 mnt | Login admin | Browser | Berhasil < 2 detik |
| +5 mnt | Buat 1 test order | Browser / staging | Order masuk queue |
| +10 mnt | Error rate | PM2 logs | 0 error 5xx |
| +15 mnt | CPU/Memory | `pm2 monit` | CPU < 30%, RAM < 60% |
| +30 mnt | Response time | DevTools / curl | P95 < 1.5 detik |
| +60 mnt | DB connections | `pg_stat_activity` | < 10 koneksi |

#### Jam ke-2 s/d 24: Monitoring Aktif

**Interval cek**: Setiap 30 menit

- ✅ Uptime alert aktif
- ✅ Minimal 1 orang on-call yang bisa dihubungi
- ✅ Cek Telegram/Slack notifikasi setiap 30 menit
- ✅ Review log error setiap 2 jam

#### Setelah 24 Jam: Laporan Deployment

Buat laporan singkat yang mencakup:
1. Jumlah total request
2. Error rate rata-rata (target: < 0.1%)
3. P95 response time
4. Insiden yang terjadi dan resolusinya
5. Keputusan: ✅ Deployment Sukses / ❌ Perlu Action Lanjutan

---

*Dokumen DEPLOY-DROPID-001 v1.0 | DropID Deployment | 2026*
