# MASTER TEST PLAN
## DropID — Dropshipping Automation Dashboard
### Standar: IEEE 829-2008

| Field | Detail |
|---|---|
| **Dokumen ID** | MTP-DROPID-001 |
| **Nama Sistem** | DropID |
| **Versi** | 1.0.0 |
| **Tanggal** | 2026-04-18 |
| **Status** | Draft |
| **Referensi** | SRS v1.0, SLA/SLO Baseline v1.0, Project Charter v1.0 |

---

## 1. Identifikasi Test Plan

**Test Plan ID**: MTP-DROPID-001  
**Scope**: End-to-end testing seluruh sistem DropID mulai dari unit test hingga production readiness  
**Pendekatan**: **Shift-Left Testing** — pengujian dimulai sejak fase requirements, bukan hanya akhir development

---

## 2. Referensi Dokumen

| Dokumen | Versi | Keterangan |
|---|---|---|
| System Requirements Specification (SRS) | 1.0.0 | Sumber test case FR & SR |
| SLA/SLO Baseline | 1.0.0 | Acuan target performa & uptime |
| Project Charter | 1.0.0 | Timeline & milestone |
| OWASP Testing Guide | v4.2 | Panduan security testing |
| OWASP Top 10 | 2021 | Checklist kerentanan keamanan |

---

## 3. Item Yang Diuji (Test Items)

### 3.1 Komponen Backend (Node.js)

| ID | Komponen | FR/SR Referensi |
|---|---|---|
| TI-BE-01 | Auth Module (Login, JWT, Rate Limiting) | FR-10, SR-02, SR-06 |
| TI-BE-02 | Shopee API Integration Service | FR-01, FR-02, FR-04 |
| TI-BE-03 | Product Page Service & CRUD | FR-03, FR-11 |
| TI-BE-04 | Stock Sync Scheduler (Polling Engine) | FR-04 |
| TI-BE-05 | Order Automation Service | FR-06 |
| TI-BE-06 | Payment Service (GoPay/QRIS + Webhook) | FR-07, SR-05 |
| TI-BE-07 | Facebook Ads Integration Service | FR-05 |
| TI-BE-08 | Analytics & Revenue Engine | FR-08 |
| TI-BE-09 | Admin Configuration Service | FR-09, SR-01 |

### 3.2 Komponen Frontend (React)

| ID | Komponen | Keterangan |
|---|---|---|
| TI-FE-01 | Login Page | Form validasi, error state |
| TI-FE-02 | Dashboard Admin | Rendering, data fetch, grafik |
| TI-FE-03 | Product Catalog Page | Query, filter, simpan ke katalog |
| TI-FE-04 | Product Page Builder | Form kompleks multi-field |
| TI-FE-05 | Order Queue & Automation Panel | Status order, konfirmasi |
| TI-FE-06 | Public Product Page | Tampilan customer, QRIS, form pengiriman |
| TI-FE-07 | Analytics Dashboard | Grafik revenue, filter tanggal |

### 3.3 Integrasi Eksternal

| ID | Integrasi | Jenis Test |
|---|---|---|
| TI-EXT-01 | Shopee API | Contract test, mock, error handling |
| TI-EXT-02 | Meta Marketing API | Contract test, mock, cache fallback |
| TI-EXT-03 | GoPay QRIS Gateway | Integration test, webhook signature validation |

---

## 4. Fitur Yang DIUJI

Semua FR (FR-01 s/d FR-11) dan SR (SR-01 s/d SR-08) dari SRS v1.0 **wajib** diuji.

| Fitur | Tipe Test | Prioritas |
|---|---|---|
| Auth login & JWT | Unit, Integration, Security | P1 |
| Query produk Shopee | Unit, Integration (mock) | P1 |
| Simpan katalog produk | Unit, Integration | P1 |
| Buat product page | Unit, Integration, E2E | P1 |
| Stock sync polling | Unit, Integration | P1 |
| Order automation | Integration, E2E | P1 |
| Payment QRIS + webhook | Integration, Security | P1 |
| Facebook Ads metadata | Integration (mock) | P2 |
| Revenue analytics | Unit, Integration | P2 |
| Admin config & API key enkripsi | Unit, Security | P1 |
| Public product page (unauthenticated) | E2E, Performance | P1 |
| Rate limiting semua endpoint | Security, Load | P1 |

---

## 5. Fitur Yang TIDAK Diuji (dalam scope v1.0)

- Multi-tenant isolation (tidak relevan — single-tenant)
- Mobile browser (tidak dalam scope)
- Integrasi marketplace lain selain Shopee
- Compliance regulasi UU PDP / GDPR (tidak dipersyaratkan)

---

## 6. Pendekatan Pengujian (Test Approach)

### 6.1 Piramida Test

```
        ┌─────────────────────┐
        │    E2E / UAT        │  ← 10%  (Playwright / Cypress)
        ├─────────────────────┤
        │  Integration Tests  │  ← 20%  (Supertest + Jest)
        ├─────────────────────┤
        │    Security Tests   │  ← 10%  (OWASP ZAP + Manual)
        ├─────────────────────┤
        │   Performance Tests │  ← 10%  (k6)
        ├─────────────────────┤
        │     Unit Tests      │  ← 50%  (Jest + React Testing Library)
        └─────────────────────┘
```

### 6.2 Level Pengujian

#### Level 1 — Unit Testing
- **Tool**: Jest (Backend), React Testing Library + Jest (Frontend)
- **Pola Wajib**: AAA (Arrange-Act-Assert)
- **Coverage Minimum**: 80% line coverage, 75% branch coverage
- **Skenario wajib per fungsi**:
  1. Happy path (input valid, hasil sesuai ekspektasi)
  2. Invalid input (validasi gagal)
  3. Error handling (exception/throw)
  4. Boundary value (nilai batas minimum/maksimum)
  5. Edge case (null, undefined, string kosong, nilai ekstrem)
  6. Authorization (akses tanpa token, token kadaluarsa, role salah)

```javascript
// Contoh pola AAA — Unit Test Auth Service
describe('AuthService.login()', () => {
  it('[HAPPY] should return JWT when credentials are valid', async () => {
    // Arrange
    const credentials = { email: 'admin@test.com', password: 'Valid@123' };
    mockUserRepo.findByEmail.mockResolvedValue(mockAdminUser);
    mockBcrypt.compare.mockResolvedValue(true);

    // Act
    const result = await authService.login(credentials);

    // Assert
    expect(result).toHaveProperty('accessToken');
    expect(result).toHaveProperty('refreshToken');
    expect(result.accessToken).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/); // JWT format
  });

  it('[INVALID] should throw UnauthorizedException on wrong password', async () => {
    // Arrange
    mockBcrypt.compare.mockResolvedValue(false);

    // Act & Assert
    await expect(authService.login(credentials)).rejects.toThrow('Invalid credentials');
  });
});
```

#### Level 2 — Integration Testing
- **Tool**: Supertest + Jest (API), Testcontainers (PostgreSQL in Docker)
- **Cakupan**: API endpoint + database interaction + external API mock
- **Mock Strategy**: Shopee API, Meta API, GoPay API di-mock menggunakan `nock` atau `msw`
- **Database**: Test database terpisah, di-seed sebelum test suite, di-teardown sesudah

#### Level 3 — End-to-End (E2E) Testing
- **Tool**: Playwright
- **Skenario Wajib**:
  1. Admin login → query produk Shopee → simpan ke katalog → buat product page
  2. Customer akses product page → isi form pengiriman → generate QRIS → simulasi payment success
  3. Admin lihat order masuk → konfirmasi → otomasi ke Shopee
  4. Admin lihat analytics dashboard → filter per bulan

#### Level 4 — User Acceptance Testing (UAT)
- **Pelaksana**: Admin (user) langsung
- **Lingkungan**: Staging environment identik dengan production
- **Skenario**: Sama dengan E2E namun dilakukan manual oleh user nyata
- **Durasi**: 1 minggu (W15–W16 pada timeline)

#### Level 5 — Security Testing
- **Tool**: OWASP ZAP (automated scan), Burp Suite (manual), custom test script
- **Checklist OWASP Mandatory**:

| No | Kategori | Tes Spesifik |
|---|---|---|
| 1 | SQL Injection (A03) | Inject `' OR 1=1--` pada semua input form & query param |
| 2 | XSS (A03) | Inject `<script>alert(1)</script>` pada nama produk, deskripsi, slug |
| 3 | Broken Access Control (A01) | Akses endpoint admin tanpa JWT; akses resource user lain |
| 4 | JWT Tampering (A02) | Modifikasi payload JWT; gunakan token expired; use `alg: none` attack |
| 5 | IDOR (A01) | Akses `/api/orders/{id}` dengan ID milik order lain |
| 6 | Rate Limiting Bypass | Kirim 6+ request login dalam 15 menit dari 1 IP |
| 7 | Webhook Spoofing | Kirim webhook GoPay tanpa signature valid |
| 8 | Credential in Response | Pastikan API key tidak ter-expose di response manapun |
| 9 | Security Headers | Verifikasi HSTS, CSP, X-Frame-Options di setiap response |
| 10 | Insecure Direct Object Ref | Akses `/p/{slug}` produk yang di-disable admin |

#### Level 6 — Regression Testing
- **Trigger**: Setiap kali ada kode yang di-merge ke `main` / `staging`
- **Metode**: Jalankan seluruh test suite Unit + Integration secara otomatis via CI/CD Pipeline
- **Tool**: GitHub Actions / GitLab CI

---

## 7. Kriteria Pass / Fail

### 7.1 Kriteria PASS (Gate ke fase berikutnya)

| Level | Kriteria PASS |
|---|---|
| Unit Test | Coverage >= 80% line; 0 failing test |
| Integration Test | Semua endpoint return status code sesuai; 0 failing test |
| Security Test | 0 kerentanan Critical/High dari OWASP ZAP; semua manual checklist clear |
| Performance Test | P95 response time dalam batas SLO; error rate < 0.5% |
| E2E / UAT | Semua skenario wajib lulus; tidak ada blocker bug |
| Regression | 0 failing test pada test suite yang sudah ada |

### 7.2 Kriteria FAIL (Blocking)

| Kondisi | Tindakan |
|---|---|
| Unit test coverage < 80% | Blok merge ke staging; wajib tambah test |
| Ada defect Severity Critical/High belum resolved | Blok release ke production |
| P95 response time > 2x target SLO | Blok release; wajib optimasi |
| OWASP ZAP temukan kerentanan Critical | Blok release; wajib patch & re-scan |
| Webhook signature validation gagal di tes | Blok release; perbaiki implementasi |

---

## 8. Kriteria Suspensi & Resumsi Testing

| Kondisi Suspensi | Kriteria Resumsi |
|---|---|
| Lingkungan test tidak stabil (build/DB gagal) | Lingkungan diperbaiki & berhasil health check |
| Lebih dari 30% test case gagal bersamaan | Root cause diidentifikasi & diperbaiki |
| Integrasi eksternal (Shopee/GoPay) tidak tersedia | Mock atau sandbox tersedia sebagai pengganti |
| Security vulnerability Critical ditemukan | Patch dirilis & diverifikasi |

---

## 9. Deliverable Testing

| Deliverable | Deskripsi | Due |
|---|---|---|
| Test Plan (dokumen ini) | Master Test Plan + Performance Test Plan | M1 |
| Test Cases (unit) | File test Jest per modul | Seiring development |
| Test Cases (integration) | File Supertest per endpoint | Seiring development |
| Test Cases (E2E) | File Playwright per skenario | M5–M6 |
| Security Test Report | Laporan OWASP ZAP + manual checklist | M6 |
| Performance Test Report | Laporan k6 dengan grafik | M6 |
| UAT Report | Hasil UAT oleh admin user | W16 |
| Bug Report | Terdokumentasi di issue tracker | Ongoing |
| Test Summary Report | Laporan akhir seluruh aktivitas testing | M7 |

---

## 10. Lingkungan Pengujian

### 10.1 Environment Matrix

| Environment | Tujuan | Database | Integrasi Eksternal |
|---|---|---|---|
| **Local (DEV)** | Unit test & dev testing | PostgreSQL lokal | Mock / Sandbox |
| **CI Pipeline** | Automated test on PR | PostgreSQL in Docker | Mock (nock/msw) |
| **Staging** | Integration, E2E, Performance, UAT | PostgreSQL Staging | Sandbox API |
| **Production** | Monitoring (synthetic test) | PostgreSQL Prod | Live API |

### 10.2 Tools & Infrastructure

| Kategori | Tool | Versi |
|---|---|---|
| Unit Test (Backend) | Jest | >= 29.x |
| Unit Test (Frontend) | React Testing Library + Jest | >= 14.x |
| API Integration Test | Supertest | >= 6.x |
| Mock Server | nock / MSW (Mock Service Worker) | Latest |
| E2E Test | Playwright | >= 1.40.x |
| Performance Test | k6 | >= 0.49.x |
| Security Scan | OWASP ZAP | >= 2.14.x |
| Coverage Report | Istanbul (c8) | Built-in Jest |
| CI/CD | GitHub Actions | — |
| Database (test) | Testcontainers (PostgreSQL Docker) | Latest |

---

## 11. Jadwal Testing (Aligned ke Project Timeline)

| Fase | Aktivitas Testing | Milestone |
|---|---|---|
| W0–W2 | Review requirements, buat test plan, setup test environment | M0–M1 |
| W2–W5 | Unit test auth, DB schema test, CI pipeline setup | M2 |
| W5–W8 | Unit + Integration test Shopee module, product page, stock sync | M3 |
| W8–W11 | Unit + Integration test Facebook Ads, order automation | M4 |
| W11–W14 | Unit + Integration test payment, analytics; Security test mulai | M5 |
| W14–W15 | E2E test semua skenario; Performance test full | M6 awal |
| W15–W16 | UAT oleh admin; Security audit OWASP ZAP; Regression | M6 |
| W16–W18 | Bug fix, re-test, Test Summary Report, final sign-off | M7 |

---

## 12. Risiko Testing

| Risiko | Probabilitas | Dampak | Mitigasi |
|---|---|---|---|
| Shopee API sandbox tidak tersedia | Sedang | Tinggi | Gunakan mock server (nock) sejak awal |
| GoPay sandbox tidak support semua skenario | Sedang | Tinggi | Buat contract test + manual webhook simulation |
| Coverage tidak tercapai karena time pressure | Sedang | Tinggi | Enforce coverage gate di CI sejak M2 |
| Performa tidak memenuhi SLO di staging | Sedang | Tinggi | Performance test sejak M5, bukan hanya M6 |

---

# PERFORMANCE TEST PLAN
## DropID — Berdasarkan SLA/SLO Baseline v1.0

---

## PT-1. Tujuan Performance Testing

Memvalidasi bahwa sistem DropID memenuhi target SLO yang ditetapkan pada kondisi:
- **100 concurrent users** (peak load)
- **40 concurrent write users** (order + payment)
- Durasi test simulasi kondisi production nyata

**Tool Utama**: **k6** (scripting berbasis JS, open-source, cocok untuk Node.js API)

---

## PT-2. Target Performa (Dari SLA/SLO Baseline)

| Endpoint | P50 Target | P95 Target | P99 Target | Max Error Rate |
|---|---|---|---|---|
| `GET /p/{slug}` — Product Page | ≤ 500ms | ≤ 1,500ms | ≤ 3,000ms | < 0.5% |
| `POST /api/payment` — QRIS | ≤ 1,000ms | ≤ 3,000ms | ≤ 5,000ms | < 0.2% |
| `GET /api/dashboard` — Admin | ≤ 800ms | ≤ 2,000ms | ≤ 4,000ms | < 0.5% |
| `GET /api/products/search` | ≤ 2,000ms | ≤ 5,000ms | ≤ 10,000ms | < 0.5% |
| `POST /api/orders` — Order | ≤ 1,000ms | ≤ 3,000ms | ≤ 5,000ms | < 1.0% |
| `GET /api/analytics` — Revenue | ≤ 1,500ms | ≤ 4,000ms | ≤ 8,000ms | < 0.5% |

---

## PT-3. Skenario Test

### Skenario 1 — Load Test (Normal Peak)

**Tujuan**: Validasi sistem mampu menangani beban puncak yang diexpektasikan

```
Concurrent Users : 100
Distribusi       : 60 user GET /p/{slug}, 40 user POST /api/orders + /api/payment
Ramp-up          : 0 → 100 user dalam 2 menit
Hold             : 100 user selama 10 menit
Ramp-down        : 100 → 0 user dalam 1 menit
Total Duration   : ~13 menit
```

**Kriteria PASS**:
- P95 response time seluruh endpoint dalam batas SLO
- Error rate total < 0.5%
- Tidak ada memory leak (monitor heap usage)

```javascript
// k6 Load Test Script — Skenario 1
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '2m', target: 100 },   // ramp-up
    { duration: '10m', target: 100 },  // hold
    { duration: '1m', target: 0 },     // ramp-down
  ],
  thresholds: {
    'http_req_duration{endpoint:product_page}': ['p(95)<1500'],
    'http_req_duration{endpoint:payment}': ['p(95)<3000'],
    'http_req_duration{endpoint:order}': ['p(95)<3000'],
    'errors': ['rate<0.005'],
  },
};

export default function () {
  const userId = __VU % 100;
  
  if (userId < 60) {
    // 60% — baca product page
    const res = http.get(`${__ENV.BASE_URL}/p/test-product-slug`, {
      tags: { endpoint: 'product_page' },
    });
    check(res, { 'product page 200': (r) => r.status === 200 });
    errorRate.add(res.status !== 200);
  } else {
    // 40% — submit order
    const orderRes = http.post(
      `${__ENV.BASE_URL}/api/orders`,
      JSON.stringify({
        productPageId: 'test-page-id',
        quantity: 1,
        shipping: { name: 'John Doe', address: 'Jl. Test 1', phone: '08123456789' },
      }),
      { headers: { 'Content-Type': 'application/json' }, tags: { endpoint: 'order' } }
    );
    check(orderRes, { 'order created': (r) => r.status === 201 });
    errorRate.add(orderRes.status !== 201);
  }
  sleep(1);
}
```

---

### Skenario 2 — Stress Test (Breaking Point)

**Tujuan**: Menentukan batas maksimum sistem sebelum degradasi signifikan

```
Start            : 100 user (baseline)
Ramp-up          : +25 user setiap 2 menit
Max              : hingga error rate > 5% atau response time > 3x SLO
Total Duration   : ~20 menit (kondisional)
```

**Metrik yang Diamati**:
- Titik di mana P95 mulai melebihi target SLO
- CPU & Memory usage di server
- PostgreSQL connection pool exhaustion

**Kriteria**: Catat breaking point — sistem harus memiliki breaking point ≥ 150 concurrent users

---

### Skenario 3 — Soak Test (Endurance)

**Tujuan**: Deteksi memory leak, koneksi database bocor, file descriptor leak selama periode panjang

```
Concurrent Users : 60 (moderate load, bukan peak)
Ramp-up          : 0 → 60 user dalam 2 menit
Hold             : 60 user selama 30 menit
Ramp-down        : 60 → 0 user dalam 1 menit
Total Duration   : ~33 menit
```

**Metrik yang Diamati**:
- Heap memory Node.js (harus stabil, tidak naik terus)
- PostgreSQL active connections (tidak boleh melebihi pool size)
- Response time drift (P95 di menit ke-30 tidak boleh > 20% vs menit ke-5)

**Kriteria PASS**:
- Memory usage stabil (tidak naik > 20% selama durasi test)
- P95 response time tidak degradasi > 20% dari baseline awal
- 0 connection pool error

---

### Skenario 4 — Spike Test (Lonjakan Tiba-tiba)

**Tujuan**: Simulasi lonjakan traffic mendadak (viral product, promotion)

```
Fase 1 (Baseline) : 10 user selama 2 menit
Fase 2 (Spike)    : Naik ke 200 user dalam 10 detik
Fase 3 (Hold)     : 200 user selama 3 menit
Fase 4 (Drop)     : Turun ke 10 user dalam 10 detik
Fase 5 (Recovery) : Monitor recovery selama 2 menit
```

**Kriteria PASS**:
- Sistem tidak crash (tidak ada 5xx > 5% selama spike)
- Recovery ke normal dalam ≤ 30 detik setelah spike turun
- Tidak ada data corruption (verifikasi transaksi yang masuk saat spike)

---

## PT-4. Lingkungan Performance Test

| Aspek | Spesifikasi |
|---|---|
| **Lingkungan** | Staging (identik dengan production) |
| **Node.js Server** | Minimal 2 CPU cores, 4GB RAM |
| **PostgreSQL** | Minimal 2 CPU cores, 4GB RAM, SSD storage |
| **Connection Pool** | pg-pool: min 5, max 20 connections |
| **k6 Runner** | Mesin terpisah dari server DropID |
| **Tool Monitoring** | Grafana + InfluxDB (menerima data real-time dari k6) |

---

## PT-5. Laporan Performance Test

Setiap skenario menghasilkan laporan yang memuat:
- Summary metrics (P50, P95, P99, max, mean)
- Error rate per endpoint
- Time series grafik response time
- Server resource usage (CPU, Memory, DB connections)
- Perbandingan hasil vs target SLO
- Rekomendasi optimasi jika SLO tidak terpenuhi

---

*Dokumen ini adalah bagian dari Fase 3D — Master Test Plan + Performance Test Plan DropID v1.0*  
*Dibuat: 2026-04-18 | Standar: IEEE 829-2008 | Status: Draft*
