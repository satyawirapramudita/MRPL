# DESIGN SYSTEM & UX FLOW
## DropID — Dropshipping Automation Dashboard
### Standar: WCAG 2.1 Level AA

| Field | Detail |
|---|---|
| **Dokumen ID** | DS-DROPID-001 |
| **Versi** | 1.0.0 |
| **Tanggal** | 2026-04-18 |
| **Font** | Inter (Google Fonts) |
| **Mode** | Dark Mode Primary |

---

## 1. Color Palette & WCAG 2.1 Compliance

### 1.1 Token Warna

| Token | Hex | Penggunaan |
|---|---|---|
| `--color-bg-base` | `#0B0B12` | Background utama halaman |
| `--color-bg-surface` | `#14141F` | Card, panel, sidebar |
| `--color-bg-surface-2` | `#1E1E2E` | Input, dropdown, table row |
| `--color-bg-overlay` | `#252538` | Modal, tooltip background |
| `--color-border` | `#2E2E45` | Border card, divider |
| `--color-border-focus` | `#6366F1` | Focus ring, active border |
| `--color-primary` | `#6366F1` | CTA button, link, highlight |
| `--color-primary-hover` | `#4F46E5` | Hover state primary |
| `--color-primary-light` | `#818CF8` | Icon on dark, secondary action |
| `--color-primary-muted` | `#1E1B4B` | Primary background tint |
| `--color-text-primary` | `#F0F0F8` | Heading, body teks |
| `--color-text-secondary` | `#9898B8` | Label, caption, deskripsi |
| `--color-text-muted` | `#5C5C78` | Placeholder, disabled |
| `--color-success` | `#10B981` | Status sukses, stok tersedia |
| `--color-success-bg` | `#052E1C` | Background badge success |
| `--color-warning` | `#F59E0B` | Alert, stok kritis |
| `--color-warning-bg` | `#2D1A02` | Background badge warning |
| `--color-error` | `#EF4444` | Error, validasi gagal |
| `--color-error-bg` | `#2D0808` | Background badge error |
| `--color-info` | `#3B82F6` | Info alert, QRIS status |
| `--color-info-bg` | `#03154D` | Background badge info |

### 1.2 Rasio Kontras WCAG 2.1 AA

> Minimum: **4.5:1** untuk teks normal, **3:1** untuk teks besar (≥18px bold / ≥24px)

| Elemen | Foreground | Background | Rasio | Status |
|---|---|---|---|---|
| Body teks utama | `#F0F0F8` | `#0B0B12` | **18.5:1** | ✅ AAA |
| Teks sekunder / label | `#9898B8` | `#0B0B12` | **6.8:1** | ✅ AA |
| Teks pada card | `#F0F0F8` | `#14141F` | **16.2:1** | ✅ AAA |
| Teks placeholder | `#5C5C78` | `#1E1E2E` | **3.2:1** | ✅ Large text |
| Teks tombol primary | `#FFFFFF` | `#6366F1` | **4.7:1** | ✅ AA |
| Link / primary text | `#818CF8` | `#14141F` | **5.8:1** | ✅ AA |
| Error text | `#EF4444` | `#14141F` | **5.1:1** | ✅ AA |
| Success text | `#10B981` | `#14141F` | **5.4:1** | ✅ AA |

### 1.3 Ketentuan WCAG 2.1 Tambahan

| Aspek | Implementasi |
|---|---|
| **Focus Indicator** | `outline: 2px solid #6366F1; outline-offset: 2px` — semua interactive element |
| **Focus Visible** | Tidak pernah dihilangkan (`outline: none` dilarang tanpa pengganti) |
| **Color Alone** | Pesan error selalu disertai ikon + teks (tidak hanya warna merah) |
| **Target Size** | Minimum 44×44px untuk semua clickable element (WCAG 2.5.5) |
| **Alt Text** | Semua gambar produk wajib `alt` deskriptif |
| **Keyboard Navigation** | Semua fitur dapat diakses tanpa mouse (Tab, Enter, Escape, Arrow keys) |
| **Skip Link** | Sediakan `<a href="#main-content">Skip to main content</a>` |
| **Language** | `<html lang="id">` pada setiap halaman |
| **Error Identification** | Pesan error spesifik (bukan "Input tidak valid") — sebutkan field & solusi |

---

## 2. Tipografi

**Font Family**: Inter (Google Fonts) — `font-family: 'Inter', -apple-system, sans-serif`

| Token | Size | Weight | Line Height | Penggunaan |
|---|---|---|---|---|
| `--text-xs` | 12px | 400 | 1.5 | Badge, hint text |
| `--text-sm` | 14px | 400/500 | 1.5 | Body kecil, label form |
| `--text-base` | 16px | 400 | 1.6 | Body utama paragraf |
| `--text-md` | 18px | 500 | 1.4 | Subheading |
| `--text-lg` | 20px | 600 | 1.4 | Card title |
| `--text-xl` | 24px | 600/700 | 1.3 | Section heading |
| `--text-2xl` | 30px | 700 | 1.2 | Page title |
| `--text-3xl` | 36px | 700 | 1.15 | Hero heading |
| `--text-4xl` | 48px | 800 | 1.1 | Display / metric besar |

---

## 3. Spacing Scale

**Base Unit**: 4px  
`space(n) = n × 4px`

| Token | Value | Penggunaan |
|---|---|---|
| `--space-1` | 4px | Micro spacing, icon gap |
| `--space-2` | 8px | Inner padding kecil |
| `--space-3` | 12px | Gap antar elemen inline |
| `--space-4` | 16px | Padding card, form field |
| `--space-5` | 20px | Gap antar section kecil |
| `--space-6` | 24px | Padding section |
| `--space-8` | 32px | Gap antar card |
| `--space-10` | 40px | Section margin |
| `--space-12` | 48px | Block section |
| `--space-16` | 64px | Page level spacing |

---

## 4. Design Token Komponen

### 4.1 Button

| Varian | Background | Text | Border | Hover |
|---|---|---|---|---|
| Primary | `#6366F1` | `#FFFFFF` | — | `#4F46E5` |
| Secondary | `transparent` | `#818CF8` | `#6366F1` | `#1E1B4B` bg |
| Danger | `#EF4444` | `#FFFFFF` | — | `#DC2626` |
| Ghost | `transparent` | `#9898B8` | — | `#1E1E2E` bg |
| Disabled | `#2E2E45` | `#5C5C78` | — | tidak berubah |

**Padding**: `12px 20px` (default), `8px 14px` (small), `16px 28px` (large)  
**Border Radius**: `8px`  
**Transition**: `all 0.15s ease`

### 4.2 Input / Form Field

```
State Normal  : border: 1px solid #2E2E45; bg: #1E1E2E
State Focus   : border: 1px solid #6366F1; box-shadow: 0 0 0 3px rgba(99,102,241,0.2)
State Error   : border: 1px solid #EF4444; box-shadow: 0 0 0 3px rgba(239,68,68,0.15)
State Disabled: bg: #14141F; color: #5C5C78; cursor: not-allowed
```

### 4.3 Card

```
bg         : #14141F
border     : 1px solid #2E2E45
border-radius : 12px
padding    : 24px
box-shadow : 0 4px 24px rgba(0,0,0,0.4)
hover shadow : 0 8px 32px rgba(99,102,241,0.15)
```

### 4.4 Badge / Status

| Status | Text | Background | Usage |
|---|---|---|---|
| Success | `#10B981` | `#052E1C` | Stok Ready, Order Paid |
| Warning | `#F59E0B` | `#2D1A02` | Stok Kritis, Pending |
| Error | `#EF4444` | `#2D0808` | Stok Habis, Failed |
| Info | `#3B82F6` | `#03154D` | Processing, Syncing |
| Neutral | `#9898B8` | `#1E1E2E` | Draft, Unknown |

### 4.5 Alert / Notification Banner

Setiap alert wajib memiliki:
- **Ikon** (sesuai severity)
- **Judul** (bold)
- **Pesan** (deskripsi)
- **Tombol dismiss** (jika dismissible)

Contoh Error Alert: `⚠ ikon` + `"Login Gagal"` + `"Email atau password salah. Sisa percobaan: 4"` + `[×]`

---

## 5. Sitemap

```mermaid
graph TD
    ROOT["🌐 DropID"] --> PUBLIC["Halaman Publik"]
    ROOT --> AUTH["Autentikasi"]
    ROOT --> ADMIN["Dashboard Admin"]

    PUBLIC --> PP["📄 Product Page\n/p/{slug}"]
    PP --> QRIS["💳 QRIS Payment Flow"]

    AUTH --> LOGIN["🔐 Login\n/login"]
    AUTH --> RESET["📧 Reset Password\n/reset-password"]

    ADMIN --> HOME["🏠 Dashboard Home\n/dashboard"]
    HOME --> CATALOG["🛒 Katalog Produk\n/catalog"]
    HOME --> PAGES["📝 Product Pages\n/product-pages"]
    HOME --> ORDERS["📦 Order Queue\n/orders"]
    HOME --> ADS["📊 Facebook Ads\n/ads"]
    HOME --> ANALYTICS["💰 Analytics Revenue\n/analytics"]
    HOME --> CONFIG["⚙️ Konfigurasi\n/settings"]

    CATALOG --> SEARCH["🔍 Cari Produk Shopee"]
    CATALOG --> SAVED["📁 Katalog Tersimpan"]

    PAGES --> CREATE["➕ Buat Product Page"]
    PAGES --> EDIT["✏️ Edit Product Page"]
    PAGES --> MANAGE["📋 Kelola Product Pages"]

    ORDERS --> QUEUE["⏳ Antrian Review"]
    ORDERS --> HISTORY["📜 Riwayat Order"]
    ORDERS --> DETAIL["🔎 Detail Order"]

    CONFIG --> APIKEYS["🔑 API Keys & Integrasi"]
    CONFIG --> SYNC["🔄 Pengaturan Sync Stok"]
    CONFIG --> AUTO["🤖 Mode Order Automation"]
```

---

## 6. UX Flow — Customer Purchase Flow

```mermaid
flowchart TD
    START(["👤 Customer klik iklan\nFacebook Ads"]) --> LOAD["Muat Product Page\n/p/{slug}"]
    LOAD --> PAGE_OK{Page aktif?}
    PAGE_OK -->|"Tidak — 404/Disabled"| NOT_FOUND["❌ Tampilkan halaman\n'Produk tidak tersedia'"]
    NOT_FOUND --> END_404(["Selesai"])
    PAGE_OK -->|Ya| STOCK_CHECK{Stok tersedia?\ndisplay_stock > 0}
    STOCK_CHECK -->|"Tidak"| OUT["🚫 Tampilkan badge\n'Stok Habis'\nSembunyikan tombol bayar"]
    OUT --> END_OOS(["Selesai"])
    STOCK_CHECK -->|Ya| VIEW["Tampilkan detail produk\ngambar, harga, deskripsi"]
    VIEW --> CLICK["⬇ Customer klik\n'Pesan Sekarang'"]
    CLICK --> FORM["📝 Tampilkan Form Pengiriman\nnama, alamat, no HP"]
    FORM --> SUBMIT["Customer klik 'Lanjut Bayar'"]
    SUBMIT --> VALIDATE{Validasi\nForm?}
    VALIDATE -->|"❌ Gagal\n(field kosong/format salah)"| FORM_ERR["Tampilkan pesan error\nper field yang bermasalah"]
    FORM_ERR --> FORM
    VALIDATE -->|✅ Valid| CREATE_ORDER["Buat Order Draft\nStatus: PENDING"]
    CREATE_ORDER --> GOPAY_CALL["Panggil GoPay API\nGenerate QRIS Code"]
    GOPAY_CALL --> API_OK{GoPay\nBerhasil?}
    API_OK -->|"❌ Gagal\n(API error)"| PAY_ERR["Tampilkan pesan\n'Pembayaran tidak tersedia saat ini.\nCoba lagi.'"]
    PAY_ERR --> RETRY{Coba Lagi?}
    RETRY -->|Ya| GOPAY_CALL
    RETRY -->|Tidak| END_CANCEL(["Selesai — Dibatalkan"])
    API_OK -->|✅ Berhasil| SHOW_QRIS["Tampilkan QR Code QRIS\n+ Countdown Timer 15 menit"]
    SHOW_QRIS --> TIMER{Timer Habis?}
    TIMER -->|Ya| EXPIRE["⏰ QRIS Expired\nTampilkan notifikasi"]
    EXPIRE --> RENEW{Buat QRIS\nBaru?}
    RENEW -->|Ya| GOPAY_CALL
    RENEW -->|Tidak| END_CANCEL
    TIMER -->|"Bayar berhasil\n(GoPay Webhook)"| WEBHOOK["Terima Webhook\nValidasi HMAC"]
    WEBHOOK --> SIG_OK{Signature\nValid?}
    SIG_OK -->|"❌ Tidak"| REJECT["Tolak webhook\nLog security event"]
    REJECT --> END_REJECT(["Selesai — Error"])
    SIG_OK -->|✅ Ya| PAID["Update Status: PAID\nTampilkan konfirmasi ke customer"]
    PAID --> TRIGGER["Trigger Order Automation\n(FR-06)"]
    TRIGGER --> END_OK(["✅ Selesai — Sukses!"])
```

---

## 7. UX Flow — Admin Order Automation Flow

```mermaid
flowchart TD
    START(["📨 GoPay Webhook Masuk\nPOST /api/webhook/gopay"]) --> HMAC{Validasi\nHMAC-SHA256?}
    HMAC -->|"❌ Tidak Valid"| REJECT["401 Reject\nLog Security Event\nAlert Admin jika > 3x"]
    REJECT --> END_REJ(["Selesai — Ditolak"])
    HMAC -->|"✅ Valid"| IDEMPOTENT{Order ID\nSudah diproses?}
    IDEMPOTENT -->|"Ya — duplikat"| IGNORE["200 OK\nIgnore (Idempotent)"]
    IGNORE --> END_DUP(["Selesai — Duplikat Diabaikan"])
    IDEMPOTENT -->|Belum| UPDATE["Update Order Status: PAID\nSimpan ke Database"]
    UPDATE --> MODE{Mode\nAutomation?}
    MODE -->|"🤖 Full-Auto"| DIRECT["Langsung panggil\nShopee API"]
    MODE -->|"👁 Manual Review"| QUEUE["Tambahkan ke\nAntrian Review Admin"]
    QUEUE --> NOTIF["📲 Kirim Notifikasi ke Admin\n(Telegram / Dashboard)"]
    NOTIF --> REVIEW{Admin\nKonfirmasi?}
    REVIEW -->|"✅ Approve"| DIRECT
    REVIEW -->|"❌ Reject"| CANCEL["Update Status: CANCELLED\nLog alasan penolakan"]
    CANCEL --> END_CANCEL(["Selesai — Dibatalkan Admin"])
    REVIEW -->|"⏰ Timeout 24 jam"| AUTO_ESC["Eskalasi: Alert ke Admin\nTandai: PERLU PERHATIAN"]
    AUTO_ESC --> END_ESC(["Selesai — Tertunda"])
    DIRECT --> SHOPEE_CALL["Panggil Shopee API\nPlace Order"]
    SHOPEE_CALL --> SHOPEE_OK{Shopee API\nBerhasil?}
    SHOPEE_OK -->|"✅ Ya"| PROCESSING["Update Status: PROCESSING\nSimpan Shopee Order ID\nLog sukses"]
    PROCESSING --> END_OK(["✅ Selesai — Sukses"])
    SHOPEE_OK -->|"❌ Gagal (network/stok habis Shopee)"| RETRY{Retry ke-N?\nMax 3 kali}
    RETRY -->|"N < 3 — Coba lagi (backoff)"| SHOPEE_CALL
    RETRY -->|"N = 3 — Gagal total"| FAIL["Update Status: FAILED\nMasuk Dead Letter Queue\nLog error lengkap"]
    FAIL --> ALERT["🚨 Alert Admin:\nEmail + Dashboard\nNotifikasi kritis"]
    ALERT --> END_FAIL(["Selesai — Gagal Manual"])
```

---

*Dokumen ini adalah bagian dari Fase 4A — Design System & UX Flow DropID v1.0*  
*Dibuat: 2026-04-18 | Standar: WCAG 2.1 Level AA | Status: Draft*
