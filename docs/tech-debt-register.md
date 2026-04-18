# TECH DEBT REGISTER
## DropID — Modul Autentikasi & RBAC
### Fase 5C: Code Review — OWASP + SOLID

| Field | Detail |
|---|---|
| **Dokumen ID** | TDR-DROPID-001 |
| **Versi** | 1.0.0 |
| **Tanggal Review** | 2026-04-18 |
| **Reviewer** | Senior Software Engineer / Architect |
| **Modul Direview** | Auth Module (5 file) + Middleware (4 file) + Utils (3 file) |

---

## Ringkasan Code Review

### OWASP Top 10 Check — Auth Module

| Kategori OWASP | Status | Catatan |
|---|---|---|
| **A01 Broken Access Control** | ✅ PASS | RBAC via `authorize()` middleware, JWT payload tervalidasi |
| **A02 Cryptographic Failures** | ✅ PASS | AES-256-GCM untuk API keys, bcrypt cost 12, SHA-256 untuk refresh token hash |
| **A03 Injection** | ✅ PASS | Semua query Knex parameterized, tidak ada raw interpolation |
| **A04 Insecure Design** | ✅ PASS | Refresh token rotation, timing-safe login comparison |
| **A05 Security Misconfiguration** | ✅ PASS | Helmet, CSP header, HSTS, CORS strict |
| **A06 Vulnerable Components** | ⚠️ WATCH | Perlu `npm audit` rutin — dependensi bisa berubah |
| **A07 Auth Failures** | ✅ PASS | Rate limiting DB-level + express-rate-limit, lockout, JWT verify |
| **A08 Data Integrity** | ✅ PASS | Webhook signature validation dirancang (diimplementasi di payment module) |
| **A09 Logging Failures** | ✅ PASS | Winston + auditLogger, sensitive data tidak di-log |
| **A10 SSRF** | N/A | Belum relevan di auth module |

### SOLID Principles Check

| Prinsip | Status | Catatan |
|---|---|---|
| **S** — Single Responsibility | ⚠️ MINOR | `auth.service.login()` terlalu panjang — bisa dipecah |
| **O** — Open/Closed | ✅ PASS | Error classes dapat di-extend tanpa modifikasi |
| **L** — Liskov Substitution | ✅ PASS | Semua AppError subclass bisa dipakai sebagai AppError |
| **I** — Interface Segregation | ✅ PASS | Repository functions terpisah per responsibility |
| **D** — Dependency Inversion | ⚠️ MINOR | Service langsung import `getDatabase()` — perlu injection di masa depan |

---

## Daftar Tech Debt

### TD-001 — Rate Limiter In-Memory Tidak Scalable

| Field | Detail |
|---|---|
| **ID** | TD-001 |
| **Severity** | 🔴 High |
| **Kategori** | Scalability / Infrastructure |
| **File Terdampak** | `src/middleware/rateLimiter.middleware.js` |
| **Sprint Penanganan** | Sprint 3 (sebelum load testing) |
| **Estimasi Effort** | 3 jam |

**Masalah**: `express-rate-limit` saat ini menggunakan **in-memory store**. Jika sistem di-deploy dengan lebih dari satu proses (cluster mode, Docker replicas), setiap instance memiliki counter terpisah — rate limit jadi tidak efektif.

**Risiko**: Brute force attack bisa bypass rate limiting di multi-instance deployment.

**Solusi**: Ganti store ke **Redis store** (`rate-limit-redis` package).

```javascript
// Solusi yang perlu diterapkan:
const RedisStore = require('rate-limit-redis');
const { createClient } = require('redis');

const redisClient = createClient({ url: process.env.REDIS_URL });
const loginRateLimiter = rateLimit({
  store: new RedisStore({ client: redisClient }),
  // ... config lainnya
});
```

---

### TD-002 — Login Attempts Cleanup Tidak Ada

| Field | Detail |
|---|---|
| **ID** | TD-002 |
| **Severity** | 🟡 Medium |
| **Kategori** | Performance / Database |
| **File Terdampak** | `database/migrations/003_create_login_attempts.js`, `src/modules/auth/auth.repository.js` |
| **Sprint Penanganan** | Sprint 4 |
| **Estimasi Effort** | 2 jam |

**Masalah**: Tabel `login_attempts` terus tumbuh tanpa cleanup. Setelah beberapa bulan, query `countRecentFailedAttemptsByIp()` akan menjadi lambat meski ada index.

**Solusi**: 
1. Tambahkan background job (cron) yang hapus records `login_attempts` older than 30 hari
2. Atau tambahkan PostgreSQL `pg_cron` extension
3. Atau gunakan TTL partition table

---

### TD-003 — auth.service.login() Terlalu Panjang (SRP Violation)

| Field | Detail |
|---|---|
| **ID** | TD-003 |
| **Severity** | 🟡 Medium |
| **Kategori** | Code Quality / SOLID |
| **File Terdampak** | `src/modules/auth/auth.service.js` (fungsi `login()`) |
| **Sprint Penanganan** | Sprint 5 (refactor sprint) |
| **Estimasi Effort** | 4 jam |

**Masalah**: Fungsi `login()` melakukan terlalu banyak hal (SOLID Single Responsibility Principle):
1. Rate limiting check
2. User lookup
3. Password verification
4. Token generation
5. Database transaction
6. Audit logging

**Solusi**: Pecah menjadi fungsi private helper:

```javascript
// Usulan refactor:
async function checkRateLimit(ipAddress) { /* ... */ }
async function verifyUserCredentials(email, password) { /* ... */ }
async function issueTokenPair(userId, role, ipAddress, trx) { /* ... */ }

async function login(credentials, ipAddress, userAgent) {
  await checkRateLimit(ipAddress);
  const user = await verifyUserCredentials(credentials.email, credentials.password);
  return issueTokenPair(user.id, user.role, ipAddress);
}
```

---

### TD-004 — Dependency Injection Tidak Diterapkan di Service Layer

| Field | Detail |
|---|---|
| **ID** | TD-004 |
| **Severity** | 🟡 Medium |
| **Kategori** | Testability / SOLID DIP |
| **File Terdampak** | `src/modules/auth/auth.service.js`, `src/modules/auth/auth.repository.js` |
| **Sprint Penanganan** | Sprint 5 |
| **Estimasi Effort** | 6 jam |

**Masalah**: `auth.service.js` langsung `require()` repository dan database config. Ini membuat unit testing lebih sulit karena harus mock di level module, bukan inject mock. Melanggar Dependency Inversion Principle (D dari SOLID).

**Solusi**: Refactor ke function factory pattern atau class dengan constructor injection:

```javascript
// Sekarang:
const repo = require('./auth.repository'); // Hard dependency

// Seharusnya:
function createAuthService(repository, cryptoUtils, config) {
  return {
    async login(credentials) {
      // Gunakan repository yang di-inject
    }
  };
}
module.exports = createAuthService;
```

---

### TD-005 — Tidak Ada Notifikasi Email saat Lockout

| Field | Detail |
|---|---|
| **ID** | TD-005 |
| **Severity** | 🟢 Low |
| **Kategori** | Feature / UX |
| **File Terdampak** | `src/modules/auth/auth.service.js` |
| **Sprint Penanganan** | Sprint 6 |
| **Estimasi Effort** | 3 jam |

**Masalah**: Saat akun admin terkunci karena brute force, tidak ada notifikasi yang dikirim ke admin via email atau Telegram. Admin bisa tidak tahu akun-nya sedang diserang.

**Solusi**: Tambahkan email/Telegram notification service saat `AccountLockedError` di-throw:

```javascript
await notificationService.sendSecurityAlert({
  type: 'BRUTE_FORCE_DETECTED',
  ipAddress,
  email,
  timestamp: new Date(),
});
```

---

### TD-006 — Cookie `refreshToken` Tidak Menggunakan `__Host-` Prefix

| Field | Detail |
|---|---|
| **ID** | TD-006 |
| **Severity** | 🟡 Medium |
| **Kategori** | Security / OWASP A05 |
| **File Terdampak** | `src/modules/auth/auth.controller.js` |
| **Sprint Penanganan** | Sprint 2 (sebelum staging) |
| **Estimasi Effort** | 1 jam |

**Masalah**: Cookie `refreshToken` tidak menggunakan `__Host-` prefix yang memberikan jaminan keamanan tambahan (cookie hanya bisa diset dari host yang sama, bukan subdomain).

**Referensi**: [MDN Cookie Security — Cookie Prefixes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies#cookie_prefixes)

**Solusi**:
```javascript
// Sekarang:
res.cookie('refreshToken', token, { httpOnly: true, ... });

// Seharusnya (production):
res.cookie('__Host-refreshToken', token, {
  httpOnly: true,
  secure: true,    // Required untuk __Host- prefix
  sameSite: 'strict',
  path: '/',       // Required untuk __Host- prefix (harus '/')
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
```

**Catatan**: `__Host-` prefix memerlukan `secure: true` dan `path: '/'` — konflik dengan `path: '/api/v1/auth'` saat ini. Perlu review strategi cookie path.

---

### TD-007 — Tidak Ada Test untuk Timing Attack Prevention

| Field | Detail |
|---|---|
| **ID** | TD-007 |
| **Severity** | 🟡 Medium |
| **Kategori** | Security Testing / QA |
| **File Terdampak** | `tests/modules/auth/auth.service.test.js` (belum ada) |
| **Sprint Penanganan** | Sprint 3 |
| **Estimasi Effort** | 3 jam |

**Masalah**: Implementasi timing-safe login ada di kode (`bcrypt.compare()` dijalankan meski user tidak ditemukan), tapi tidak ada automated test yang memverifikasi bahwa response time antara "email salah" dan "password salah" tidak berbeda signifikan. Tanpa test ini, ada risiko regression jika kode diubah.

**Solusi**: Tambahkan test yang mengukur response time dan memastikan perbedaannya < threshold tertentu (misalnya < 50ms).

---

### TD-008 — Refresh Token Absolute Expiry Tidak Di-enforce di DB Level

| Field | Detail |
|---|---|
| **ID** | TD-008 |
| **Severity** | 🟢 Low |
| **Kategori** | Security / Database |
| **File Terdampak** | `database/migrations/002_create_refresh_tokens.js` |
| **Sprint Penanganan** | Sprint 4 |
| **Estimasi Effort** | 2 jam |

**Masalah**: Pengecekan `expires_at` dilakukan secara aplikasi-level (di `auth.service.js`). Tidak ada constraint atau partial index di database yang memastikan expired token tidak bisa digunakan (defense in depth).

**Solusi**: Tambahkan partial index dan pertimbangkan PostgreSQL Row-Level Security atau trigger untuk auto-revoke expired tokens:

```sql
-- Index untuk mempercepat query token yang masih valid
CREATE INDEX idx_refresh_tokens_valid 
ON refresh_tokens (token_hash) 
WHERE revoked_at IS NULL AND expires_at > NOW();
```

---

## Ringkasan Prioritas

| ID | Masalah | Severity | Sprint |
|---|---|---|---|
| TD-001 | Rate limiter in-memory tidak scalable | 🔴 High | Sprint 3 |
| TD-006 | Cookie `__Host-` prefix security | 🟡 Medium | Sprint 2 |
| TD-002 | Login attempts cleanup job hilang | 🟡 Medium | Sprint 4 |
| TD-003 | `login()` terlalu panjang (SRP) | 🟡 Medium | Sprint 5 |
| TD-004 | Tidak ada dependency injection | 🟡 Medium | Sprint 5 |
| TD-007 | Tidak ada test timing attack | 🟡 Medium | Sprint 3 |
| TD-008 | DB-level token expiry enforcement | 🟢 Low | Sprint 4 |
| TD-005 | Tidak ada notifikasi lockout | 🟢 Low | Sprint 6 |

---

## Catatan Akhir Code Review

**Yang sudah BAIK** di modul ini:
- ✅ Zero hardcoded credential
- ✅ Timing-safe password comparison (dummy hash)
- ✅ DB transaction untuk atomisitas login
- ✅ Refresh token rotation saat refresh
- ✅ Revoke-all pada deteksi token theft
- ✅ Structured audit logging tanpa sensitive data
- ✅ httpOnly cookie untuk refresh token
- ✅ Semua query Knex parameterized (no SQL injection)
- ✅ Custom error hierarchy yang jelas
- ✅ Graceful shutdown server

**Yang perlu segera diperbaiki sebelum production:**
- 🔴 TD-001: Redis store untuk rate limiting (blocking untuk multi-instance)
- 🟡 TD-006: Cookie prefix security (quick win)

---

*Dokumen ini adalah bagian dari Fase 5C — Code Review & Tech Debt DropID v1.0*  
*Dibuat: 2026-04-18 | Reviewer: Senior SE/Architect | Status: Draft*
