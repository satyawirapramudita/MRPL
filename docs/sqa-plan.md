# SOFTWARE QUALITY ASSURANCE PLAN (SQAP)
## DropID — Dropshipping Automation Dashboard
### Standar: IEEE 730-2014

| Field | Detail |
|---|---|
| **Dokumen ID** | SQAP-DROPID-001 |
| **Nama Sistem** | DropID |
| **Versi** | 1.0.0 |
| **Tanggal** | 2026-04-18 |
| **Status** | Draft |
| **Referensi** | SRS v1.0, Master Test Plan v1.0, SLA/SLO Baseline v1.0 |

---

## 1. Tujuan & Ruang Lingkup

### 1.1 Tujuan

Dokumen ini mendefinisikan standar, prosedur, dan aktivitas Quality Assurance yang diterapkan sepanjang siklus hidup pengembangan sistem DropID, memastikan produk akhir memenuhi:
- Seluruh Functional Requirements (FR-01 s/d FR-11) dari SRS v1.0
- Seluruh Security Requirements (SR-01 s/d SR-08) berdasarkan OWASP Top 10
- Target SLA/SLO yang ditetapkan (Uptime 99.4%, P95 response time, Error Rate)
- Standar kualitas kode yang dapat dipertahankan jangka panjang

### 1.2 Ruang Lingkup

SQA Plan ini mencakup:
- Aktivitas QA dari fase Requirements hingga Production (Shift-Left)
- Quality Gates dari Gate 0 hingga Gate 5
- Standar kode (coding standards) untuk React + Node.js + PostgreSQL
- Manajemen defect dengan SLA perbaikan berdasarkan severity
- Review & Audit prosedur
- Metrik & KPI kualitas

### 1.3 Referensi Standar

| Standar | Aplikasi |
|---|---|
| IEEE 730-2014 | Kerangka SQA Plan ini |
| IEEE 829-2008 | Master Test Plan (dokumen terpisah) |
| ISO/IEC 25010 | Model kualitas produk (functionality, security, performance, maintainability) |
| OWASP Top 10 (2021) | Standar minimum keamanan aplikasi |
| ISO/IEC 12207 | Siklus hidup pengembangan perangkat lunak |

---

## 2. Organisasi & Tanggung Jawab SQA

| Peran | Tanggung Jawab |
|---|---|
| **QA Lead** | Ownership SQAP, review quality gates, laporan defect metrics |
| **Developer** | Unit test (AAA), code review, mematuhi coding standards |
| **Backend Dev** | Integration test, keamanan API, prepared statements |
| **Frontend Dev** | Component test, aksesibilitas, CSP compliance |
| **DevOps** | CI/CD pipeline, environment parity, monitoring setup |
| **Admin (User)** | UAT skenario, validasi fungsional dari perspektif bisnis |

---

## 3. Quality Gates & Definition of Done (DoD)

> **Prinsip Shift-Left**: QA dimulai sejak Gate 0 (Requirements), bukan hanya di fase testing.

---

### GATE 0 — Requirements Quality

**Kapan**: Sebelum development dimulai (M0)

#### Entry Criteria
- SRS Draft v1.0 sudah dibuat
- SLA/SLO Baseline sudah ditetapkan
- Project Charter telah disetujui

#### Aktivitas QA di Gate 0
- [ ] Review SRS: setiap FR harus memiliki ID unik, actor, trigger, input, proses, output, error handling
- [ ] Verifikasi: tidak ada FR yang ambigu atau tidak dapat diuji (testability review)
- [ ] Verifikasi: setiap FR memiliki kriteria keberhasilan yang terukur
- [ ] Verifikasi: semua OWASP security requirements tercakup
- [ ] Traceability Matrix awal dibuat (FR → Test Case mapping)

#### Definition of Done — Gate 0
- [x] Semua FR memiliki ID, aktor, dan exit criteria yang jelas
- [x] Tidak ada istilah ambigu (mis. "cepat", "user-friendly") tanpa definisi kuantitatif
- [x] Security requirements (SR-01 s/d SR-08) terdokumentasi
- [x] SLA/SLO Baseline disetujui oleh stakeholder
- [x] Master Test Plan draft selesai

**Output**: SRS terverifikasi, Test Plan, Traceability Matrix v0

---

### GATE 1 — Design Quality

**Kapan**: Setelah desain selesai, sebelum coding dimulai (M1)

#### Entry Criteria
- Gate 0 lulus
- ERD, Architecture Diagram, API Spec, UI Wireframe selesai

#### Aktivitas QA di Gate 1
- [ ] Design Review: ERD memiliki constraint FK, unique, not null yang sesuai SRS
- [ ] API Spec Review: setiap endpoint memiliki input validation, error response, auth requirement
- [ ] Security Design Review: enkripsi API key, JWT flow, webhook signature validation terdefinisi
- [ ] Database Security Review: tidak ada kolom password/secret dalam plain text
- [ ] Review Traceability Matrix: semua FR ter-peta ke endpoint API / komponen React

#### Definition of Done — Gate 1
- [x] ERD divalidasi — semua entitas dari FR terwakili
- [x] API Spec lengkap: request body, response schema, HTTP status codes, auth method
- [x] Desain enkripsi AES-256-GCM untuk API key terdokumentasi
- [x] Tidak ada single point of failure dalam arsitektur untuk komponen kritis (payment, order)
- [x] Traceability Matrix v1: FR → API Endpoint → Test Case

**Output**: Approved Design Documents, Traceability Matrix v1, Test Case draft

---

### GATE 2 — Code Quality (Pull Request / Merge Gate)

**Kapan**: Setiap kali developer akan merge kode ke branch `develop` / `staging`

#### Entry Criteria
- Feature branch selesai dikerjakan
- Developer sudah self-review kode

#### Aktivitas QA di Gate 2

**Automated Checks (CI Pipeline — wajib hijau sebelum merge):**
- [ ] ESLint: 0 error, 0 warning (konfigurasi strict)
- [ ] Prettier: formatting konsisten
- [ ] Unit Test: coverage >= 80% line, >= 75% branch
- [ ] 0 failing test
- [ ] Security scan: `npm audit` — 0 vulnerability Critical/High
- [ ] Secret detection: tidak ada hardcoded API key / password (git-secrets / gitleaks)

**Manual Code Review (oleh Senior Dev atau QA Lead):**
- [ ] Setiap fungsi memiliki JSDoc comment (parameter, return, throws)
- [ ] Tidak ada `console.log` di production code (gunakan logger Winston)
- [ ] Tidak ada `any` type pada TypeScript (jika digunakan)
- [ ] Semua input endpoint sudah divalidasi server-side (express-validator/Joi/Zod)
- [ ] Semua query database menggunakan ORM/prepared statement — tidak ada raw interpolation
- [ ] Error handling eksplisit — tidak ada silent catch `catch(e) { }`
- [ ] Sensitive data tidak di-log (password, API key, QRIS data)

#### Definition of Done — Gate 2 (per PR)
- [x] CI pipeline hijau: lint + test + coverage + security scan
- [x] Minimal 1 reviewer approval dari Senior Dev / QA Lead
- [x] Tidak ada comment review yang belum di-resolve
- [x] Branch up-to-date dengan target branch
- [x] CHANGELOG.md diperbarui jika ada perubahan API

**Output**: Kode ter-merge dengan kualitas terjamin

---

### GATE 3 — Integration Quality

**Kapan**: Setelah modul diintegrasi di environment staging (M3–M5)

#### Entry Criteria
- Gate 2 lulus untuk semua modul yang ter-integrasi
- Environment staging berjalan normal

#### Aktivitas QA di Gate 3
- [ ] Integration test suite dijalankan (Supertest)
- [ ] API contract test dengan mock Shopee, Meta, GoPay
- [ ] Database seeding dan teardown berjalan bersih
- [ ] End-to-end alur utama diuji manual:
  1. Login admin → query Shopee → simpan katalog → buat product page
  2. Customer akses product page → payment QRIS → order masuk
  3. Admin lihat & konfirmasi order → trigger otomasi Shopee
- [ ] Error handling alur eksternal diuji (Shopee timeout, GoPay webhook invalid)
- [ ] Structured log diperiksa — semua event penting tercatat dengan benar

#### Definition of Done — Gate 3
- [x] Semua integration test pass (0 failing)
- [x] 3 alur utama lulus manual E2E test
- [x] Payment idempotency diverifikasi (duplikat webhook tidak membuat order ganda)
- [x] Rate limiting terverifikasi bekerja di semua endpoint sensitif
- [x] Log audit trail lengkap untuk event auth, pembayaran, dan order

**Output**: Integration Test Report, E2E Test Evidence

---

### GATE 4 — Performance & Security Quality

**Kapan**: Sebelum UAT dan sebelum production release (M6)

#### Entry Criteria
- Gate 3 lulus
- Lingkungan staging stabil dan identik dengan production spec

#### Aktivitas QA di Gate 4

**Performance Test (k6):**
- [ ] Load Test (100 concurrent): PASS semua P95 target SLO
- [ ] Stress Test: Breaking point >= 150 concurrent users
- [ ] Soak Test (30 menit): memory stabil, tidak ada connection leak
- [ ] Spike Test: recovery <= 30 detik

**Security Test:**
- [ ] OWASP ZAP automated scan: 0 Critical, 0 High
- [ ] Manual checklist 10 item (lihat Master Test Plan section 6.2)
- [ ] Semua security headers terverifikasi di setiap response
- [ ] Shopee API key tidak pernah muncul di response, log, atau error message
- [ ] JWT tampering attack gagal (alg:none, expired token)
- [ ] Webhook signature validation berfungsi

#### Definition of Done — Gate 4
- [x] Performance Test Report: semua 4 skenario dijalankan dan hasilnya terdokumentasi
- [x] P95 response time memenuhi target SLO untuk semua endpoint
- [x] Error rate < 0.5% pada Load Test
- [x] OWASP ZAP report: 0 Critical, 0 High (Medium boleh ada dengan catatan justifikasi)
- [x] Seluruh manual security checklist LULUS

**Output**: Performance Test Report, Security Audit Report

---

### GATE 5 — Production Ready

**Kapan**: Sebelum Go-Live (M7)

#### Entry Criteria
- Gate 4 lulus
- UAT dijalankan dan disetujui admin
- Semua defect Severity Critical dan High sudah resolved

#### Aktivitas QA di Gate 5
- [ ] UAT sign-off dari Admin (user)
- [ ] Regression test suite dijalankan penuh
- [ ] Rollback plan teruji (deployment rollback dalam < 5 menit)
- [ ] Backup & restore diverifikasi:
  - Full backup restore dalam < 30 menit
  - WAL point-in-time recovery terverifikasi (RPO 15 menit)
- [ ] Monitoring & alerting aktif dan teruji (alert trigger diverifikasi)
- [ ] Runbook operasional tersedia (incident response, escalation)
- [ ] Dokumentasi final tersedia (API doc, user guide admin)

#### Definition of Done — Gate 5 (Production Ready)
- [x] UAT report ditandatangani admin
- [x] 0 open defect Severity Critical / High
- [x] Regression test: 0 failing
- [x] Backup restore drill berhasil (WAL recovery ke titik 15 menit sebelumnya)
- [x] Uptime monitoring aktif dan alert tertest
- [x] CHANGELOG v1.0.0 final
- [x] Go/No-Go decision: semua checklist centang

**Output**: Go-Live Sign-off, Test Summary Report, Release Notes

---

## 4. Standar Kode (Coding Standards)

### 4.1 Konfigurasi ESLint (Node.js Backend)

```json
{
  "extends": ["eslint:recommended", "plugin:node/recommended"],
  "rules": {
    "no-console": "error",
    "no-unused-vars": "error",
    "no-eval": "error",
    "no-implied-eval": "error",
    "no-new-func": "error",
    "prefer-const": "error",
    "no-var": "error",
    "eqeqeq": ["error", "always"],
    "curly": "error",
    "no-shadow": "error",
    "no-param-reassign": "warn"
  }
}
```

### 4.2 Konvensi Penamaan

| Konteks | Konvensi | Contoh |
|---|---|---|
| Variabel & fungsi | camelCase | `getUserById`, `orderTotal` |
| Konstanta | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT`, `JWT_EXPIRY` |
| Class & React Component | PascalCase | `OrderService`, `ProductCard` |
| File Backend | kebab-case | `order-service.js`, `auth-controller.js` |
| File React Component | PascalCase | `ProductCard.jsx`, `OrderQueue.jsx` |
| Database Tabel | snake_case | `catalog_products`, `order_automations` |
| Kolom Database | snake_case | `created_at`, `display_stock` |
| API Endpoint Path | kebab-case | `/api/product-pages`, `/api/order-automations` |
| Environment Variable | UPPER_SNAKE_CASE | `DATABASE_URL`, `SHOPEE_API_KEY` |

### 4.3 Standar Komentar & Dokumentasi Fungsi

Setiap fungsi backend **wajib** memiliki JSDoc:

```javascript
/**
 * Melakukan login admin dan mengembalikan JWT access + refresh token.
 * Menerapkan rate limiting internal (maks 5 percobaan/15 menit per IP).
 *
 * @param {Object} credentials - Data login
 * @param {string} credentials.email - Email admin
 * @param {string} credentials.password - Password plain text (akan di-verify bcrypt)
 * @param {string} ipAddress - IP address client untuk rate limiting
 * @returns {Promise<{accessToken: string, refreshToken: string}>} Token pair
 * @throws {UnauthorizedException} Jika email tidak ditemukan atau password salah
 * @throws {TooManyRequestsException} Jika percobaan login melebihi batas
 */
async function login(credentials, ipAddress) {
  // implementasi
}
```

### 4.4 Pola Error Handling Wajib

```javascript
// BENAR — eksplisit, terstruktur
async function processOrder(orderId) {
  try {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError(`Order ${orderId} tidak ditemukan`);
    }
    const result = await shopeeService.placeOrder(order);
    logger.info('Order automation success', { orderId, shopeeOrderId: result.id });
    return result;
  } catch (error) {
    logger.error('Order automation failed', {
      orderId,
      errorMessage: error.message,
      errorStack: error.stack,
    });
    throw error; // re-throw agar handler upstream tahu
  }
}

// DILARANG — silent fail
async function processOrder(orderId) {
  try {
    const result = await shopeeService.placeOrder(orderId);
    return result;
  } catch (e) {
    // ❌ DILARANG: menelan error, tidak ada log, tidak ada re-throw
  }
}
```

### 4.5 Pola Yang Dilarang (Forbidden Patterns)

| Pattern | Alasan Dilarang | Alternatif |
|---|---|---|
| `process.env.SECRET` langsung di kode logic | Coupling; sulit test | Inject via config module |
| `console.log()` di kode produksi | Tidak terstruktur, tidak bisa di-filter | `logger.info()` / `logger.error()` (Winston) |
| Raw SQL string interpolation | SQL Injection risk | ORM / prepared statement |
| `catch(e) { }` kosong | Silent failure | Minimal `logger.error()` + re-throw |
| Hardcoded credentials apapun | Security | Environment variable |
| `parseInt` atau `parseFloat` tanpa radix/validation | Bug rentan | Zod/Joi validation di entrada |
| `eval()` atau `new Function()` | Code injection | Tidak ada penggunaan eval |
| Simpan plain-text password atau secret ke DB | CRITICAL security | bcrypt hash / AES-256-GCM |
| JWT secret di source code | CRITICAL | Hanya dari `process.env.JWT_SECRET` |
| `SELECT *` di query produksi | Over-fetching, performa | Select kolom eksplisit |

---

## 5. Manajemen Defect

### 5.1 Klasifikasi Severity

| Severity | Definisi | Contoh |
|---|---|---|
| **S1 — Critical** | Sistem tidak bisa digunakan; data loss; kerentanan keamanan kritis | Payment gagal total, data transaksi hilang, SQL injection vulnerability |
| **S2 — High** | Fitur utama tidak berfungsi; workaround tidak tersedia | Login gagal, order automation tidak trigger, QRIS tidak tergenerasi |
| **S3 — Medium** | Fitur tidak berfungsi optimal; workaround tersedia | Stock sync delay, analytics data tidak akurat, UI error pada browser tertentu |
| **S4 — Low** | Masalah kosmetik atau minor; tidak mengganggu fungsionalitas | Typo teks, alignment sedikit off, warna tidak sesuai design |

### 5.2 SLA Perbaikan Defect

| Severity | Waktu Respons Awal | Target Perbaikan | Target Verifikasi |
|---|---|---|---|
| **S1 — Critical** | ≤ 1 jam | ≤ 4 jam | ≤ 2 jam setelah fix |
| **S2 — High** | ≤ 4 jam | ≤ 24 jam (1 hari kerja) | ≤ 4 jam setelah fix |
| **S3 — Medium** | ≤ 1 hari kerja | ≤ 72 jam (3 hari kerja) | ≤ 1 hari setelah fix |
| **S4 — Low** | ≤ 3 hari kerja | ≤ 168 jam (7 hari kerja) | Sprint berikutnya |

### 5.3 Lifecycle Defect

```
[OPEN] → [IN PROGRESS] → [RESOLVED] → [VERIFIED] → [CLOSED]
                 ↓
           [REOPENED] ← jika fix gagal verifikasi
                 ↓
           [WONT FIX] ← jika diterima sebagai known limitation
```

### 5.4 Field Wajib dalam Bug Report

Setiap defect yang dilaporkan **wajib** memuat:

```markdown
## Bug Report

**ID**: BUG-DROPID-{nomor urut}
**Tanggal**: YYYY-MM-DD
**Reporter**: [nama]
**Severity**: [S1/S2/S3/S4]
**Priority**: [P1/P2/P3]
**Komponen**: [Auth / Payment / Order / Catalog / Product Page / Analytics / Sync]
**Environment**: [Local / Staging / Production]
**Status**: [OPEN]

### Deskripsi
[Jelaskan masalah secara singkat]

### Langkah Reproduksi
1. ...
2. ...
3. ...

### Expected Result
[Apa yang seharusnya terjadi]

### Actual Result
[Apa yang sebenarnya terjadi]

### Screenshot / Log
[Lampirkan jika ada]

### Catatan Developer (saat fix)
[Apa yang diperbaiki, root cause]
```

### 5.5 Aturan Eskalasi Defect

| Kondisi | Eskalasi |
|---|---|
| S1 tidak resolved dalam 4 jam | Eskalasi ke QA Lead + notifikasi Admin |
| S2 tidak resolved dalam 24 jam | Eskalasi ke QA Lead |
| > 5 defect S2 open bersamaan | Review sprint; kemungkinan hold new feature |
| Defect sama muncul 2x (regression) | Wajib tambah automated regression test |

---

## 6. Review & Audit Prosedur

### 6.1 Code Review Checklist (Per Pull Request)

```
Security:
□ Tidak ada hardcoded credential
□ Semua input ter-validasi server-side
□ Query database menggunakan ORM/prepared statement
□ Sensitive data tidak di-log

Quality:
□ Semua fungsi baru memiliki JSDoc
□ Unit test AAA tersedia untuk fungsi baru
□ Error handling eksplisit (tidak silent catch)
□ Coverage tidak turun

Standards:
□ ESLint 0 error
□ Naming convention sesuai
□ Tidak ada console.log
□ Logger digunakan dengan level yang tepat
```

### 6.2 Jadwal Audit Internal

| Jenis Audit | Frekuensi | Peserta |
|---|---|---|
| Code Review per PR | Setiap PR | Developer + Senior/QA Lead |
| Dependency Audit (`npm audit`) | Setiap minggu (CI otomatis) | DevOps |
| SQA Metrics Review | Setiap 2 minggu | QA Lead + Tim |
| Security Review | Setiap milestone (M2, M4, M6) | QA Lead + Developer |
| Post-Mortem (jika ada insiden S1) | Dalam 24 jam setelah insiden | Seluruh tim |

---

## 7. Metrik & KPI Kualitas

| Metrik | Target | Frekuensi Pengukuran |
|---|---|---|
| **Unit Test Coverage** | >= 80% lines, >= 75% branches | Setiap build CI |
| **Defect Density** | < 2 defect / 1000 LOC (saat release) | Per milestone |
| **Defect Leakage Rate** | < 5% defect ditemukan setelah UAT | Per release |
| **S1 Fix SLA Adherence** | 100% resolved dalam 4 jam | Per insiden |
| **S2 Fix SLA Adherence** | >= 95% resolved dalam 24 jam | Per sprint |
| **PR Review Time** | P95 < 24 jam | Per sprint |
| **Build Success Rate** | >= 95% CI builds hijau | Per minggu |
| **Regression Rate** | < 3% — defect yang sama muncul ulang | Per sprint |
| **OWASP Vulnerability Count** | 0 Critical, 0 High saat release | Per milestone ketiga |
| **Performance SLO Adherence** | 100% endpoint memenuhi P95 target | Setelah Performance Test |

---

## 8. Tools SQA Stack

| Kategori | Tool | Konfigurasi |
|---|---|---|
| Unit Test | Jest | `--coverage`, threshold 80/75 |
| Component Test | React Testing Library | Dalam Jest |
| Integration Test | Supertest | Database di Testcontainers |
| E2E Test | Playwright | Headless + screenshot on fail |
| Performance Test | k6 | 4 skenario sesuai PT-3 |
| Security Scan | OWASP ZAP | Automated baseline scan |
| Static Analysis | ESLint + Prettier | Strict config, no-override |
| Dependency Vulnerability | npm audit + Snyk | Fail on Critical/High |
| Secret Detection | gitleaks | Pre-commit hook + CI |
| Coverage Report | Istanbul (c8) | HTML + LCOV format |
| CI/CD | GitHub Actions | Trigger: PR + merge to main |
| Bug Tracker | GitHub Issues | Label: severity, component |
| Monitoring | Sentry + UptimeRobot | Production telemetry |

---

## 9. Manajemen Perubahan SQA Plan

Dokumen ini diperbarui jika:
- Ada perubahan signifikan pada SRS (FR atau SR berubah)
- Hasil testing menunjukkan target SLO tidak realistis
- Tim menemukan pola defect yang memerlukan kontrol baru
- Setelah setiap post-mortem insiden S1

Setiap perubahan wajib mencantumkan: tanggal, versi baru, deskripsi perubahan, dan approver.

---

*Dokumen ini adalah bagian dari Fase 3E — SQA Plan DropID v1.0*  
*Dibuat: 2026-04-18 | Standar: IEEE 730-2014 | Status: Draft — Menunggu Review*
