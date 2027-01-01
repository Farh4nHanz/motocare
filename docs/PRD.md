# Product Requirements Document (PRD)

## Motorcycle Maintenance Tracker --- MotoCare

**Version:** 1.3\
**Status:** Revised design baseline\
**Product type:** Personal Progressive Web App (PWA)\
**Initial vehicle:** Honda BeAT Sporty Deluxe Smart Key, 2026

------------------------------------------------------------------------

## Perubahan v1.3

| Area | Keputusan |
|---|---|
| Odometer servis | Menyimpan servis otomatis membuat `OdometerLog` |
| Tanggal pembacaan | `readingDate` dipisahkan dari `createdAt` |
| Index Dexie | Index boolean dihapus; `[seriesId+version]` unik |
| Target awal | Setiap trigger berinterval wajib punya anchor atau target awal |
| Reset siklus | `replace` dapat mereset series lain lewat `alsoResetsSeriesIds` |
| Pengaturan | Entity ketujuh: `Settings`; mata uang MVP hanya Rupiah |
| Biaya jasa | `ServiceRecord.laborCost`, terpisah dari `ServiceItem.partCost` |

------------------------------------------------------------------------

## 1. Project Overview

MotoCare adalah aplikasi Progressive Web App (PWA) untuk membantu
pemilik kendaraan bermotor mengelola jadwal perawatan, memantau kondisi
komponen, mencatat riwayat servis, dan mengontrol biaya perawatan
berdasarkan jarak tempuh serta waktu.

Proyek ini dikembangkan sebagai personal project sekaligus portfolio
yang memperlihatkan kemampuan frontend development, software
architecture, database design, dan QA automation.

### 1.1 Problem Statement

Pemilik kendaraan sering mengalami beberapa permasalahan dalam mengelola
perawatan motor:

1.  Sulit mengingat kapan komponen terakhir diservis.
2.  Tidak mengetahui kapan komponen perlu diperiksa atau diganti.
3.  Jadwal servis dipengaruhi dua faktor: kilometer dan waktu.
4.  Riwayat pengeluaran perawatan tersebar atau tidak tercatat.
5.  Tidak memiliki gambaran kondisi perawatan kendaraan secara
    menyeluruh.

MotoCare dirancang untuk menyelesaikan permasalahan tersebut melalui
sistem pencatatan dan perhitungan perawatan yang terintegrasi.

### 1.2 Product Goals

-   Mempermudah pemantauan jadwal perawatan kendaraan.
-   Mengurangi kemungkinan terlambat melakukan servis.
-   Menyediakan riwayat perawatan yang terstruktur.
-   Mengelola pengeluaran kendaraan.
-   Menyediakan informasi kondisi komponen secara informatif.
-   Menyediakan fondasi aplikasi yang dapat mendukung beberapa
    kendaraan.

### 1.3 Target User

Target pengguna MVP adalah pemilik kendaraan yang:

-   Melakukan perawatan secara berkala.
-   Ingin mencatat riwayat servis sendiri.
-   Memantau kilometer kendaraan.
-   Membutuhkan pengingat perawatan.
-   Ingin mengetahui total pengeluaran perawatan kendaraan.

Implementasi dan pengujian tahap pertama menggunakan Honda BeAT Sporty
Deluxe Smart Key 2026.

### 1.4 Non-Goals

Fitur berikut tidak termasuk MVP:

-   Booking servis AHASS.
-   Integrasi langsung dengan sistem Honda.
-   GPS tracking.
-   Integrasi sensor atau IoT kendaraan.
-   Sinkronisasi cloud.
-   Akun pengguna dan autentikasi.
-   Marketplace suku cadang.
-   Prediksi kerusakan menggunakan AI.

Pembatasan ini menjaga agar proyek tidak berkembang terlalu luas sebelum
fungsi utamanya stabil.

------------------------------------------------------------------------

## 2. Product Scope and Functional Requirements

Aplikasi dibagi menjadi enam modul fungsional.

### 2.1 Dashboard

Dashboard menjadi halaman utama setelah aplikasi dibuka.

Informasi yang ditampilkan:

  ID       Requirement
  -------- ------------------------------------------
  FR-001   Menampilkan kendaraan aktif
  FR-002   Menampilkan odometer terkini
  FR-003   Menampilkan status perawatan keseluruhan
  FR-004   Menampilkan jadwal servis terdekat
  FR-005   Menampilkan komponen yang sudah overdue
  FR-006   Menampilkan riwayat servis terbaru
  FR-007   Menampilkan ringkasan biaya perawatan

Dashboard harus memprioritaskan komponen yang membutuhkan perhatian,
bukan menampilkan seluruh informasi secara berlebihan.

### 2.2 Maintenance Management

Setiap komponen memiliki identitas dan aturan perawatan masing-masing.

Contoh kategori dan komponen:

  Kategori       Komponen
  -------------- --------------------------------
  Engine         Oli mesin, busi, klep
  Transmission   Oli gardan, drive belt, roller
  Braking        Kampas rem, minyak rem
  Electrical     Aki, sistem pengisian
  Air Intake     Saringan udara
  Chassis        Ban, suspensi, kemudi

Functional requirements:

  -----------------------------------------------------------------------
  ID                                  Requirement
  ----------------------------------- -----------------------------------
  FR-008                              Menampilkan daftar komponen

  FR-009                              Menampilkan detail perawatan setiap
                                      komponen

  FR-010                              Mendukung lebih dari satu aturan
                                      perawatan untuk komponen yang sama

  FR-011                              Mendukung interval berdasarkan
                                      kilometer

  FR-012                              Mendukung interval berdasarkan
                                      waktu

  FR-013                              Menghitung jadwal perawatan
                                      berikutnya

  FR-014                              Menghitung status perawatan secara
                                      otomatis

  FR-015                              Membedakan pemeriksaan,
                                      pembersihan, penyetelan, dan
                                      penggantian

  FR-016                              Mendukung konfigurasi aturan
                                      perawatan khusus kendaraan
  -----------------------------------------------------------------------

### 2.3 Service History

Satu kunjungan servis dapat mencakup beberapa aktivitas perawatan.

Functional requirements:

  ID       Requirement
  -------- ------------------------------------------------------------
  FR-017   Membuat catatan servis baru
  FR-018   Mencatat tanggal dan kilometer servis
  FR-019   Menambahkan beberapa komponen dalam satu catatan
  FR-020   Mencatat tindakan yang dilakukan
  FR-021   Mencatat biaya komponen per item dan biaya jasa per kunjungan
  FR-022   Menambahkan catatan atau keterangan
  FR-023   Melihat riwayat berdasarkan tanggal dan komponen
  FR-024   Mengedit dan menghapus catatan dengan mekanisme konfirmasi

Contoh informasi satu service record:

  Field           Contoh
  --------------- -------------------------
  Tanggal         27 Desember 2026
  Odometer        1.020 km
  Komponen        Oli mesin
  Aktivitas       Penggantian
  Biaya           Rp75.000
  Tempat servis   AHASS
  Catatan         Penggantian oli pertama

### 2.4 Odometer Management

  ID       Requirement
  -------- ------------------------------------------------------------
  FR-025   Mencatat kilometer kendaraan
  FR-026   Memvalidasi kenaikan kilometer
  FR-027   Menyimpan riwayat pembacaan odometer
  FR-028   Menggunakan odometer terbaru sebagai dasar perhitungan
  FR-029   Mendukung koreksi data dengan alasan dan riwayat perubahan

Odometer di aplikasi merupakan salinan pencatatan dari panel kendaraan,
bukan pengendali odometer fisik.

### 2.5 Expense Management

  ID       Requirement
  -------- ---------------------------------------------------
  FR-030   Mencatat biaya perawatan
  FR-031   Menghubungkan pengeluaran dengan aktivitas servis
  FR-032   Menampilkan total biaya per periode
  FR-033   Mengelompokkan biaya berdasarkan kategori
  FR-034   Menampilkan histori pengeluaran

Expense Tracker dimasukkan secara sederhana melalui Service History pada
MVP. Grafik dan analisis biaya yang lebih kompleks dapat ditunda.

### 2.6 Settings and Data Management

  ID       Requirement
  -------- --------------------------------------
  FR-035   Mengatur informasi kendaraan
  FR-036   Mengatur ambang pengingat default
  FR-037   Mengatur mata uang (ditunda; MVP hanya Rupiah)
  FR-038   Mengekspor data ke JSON
  FR-039   Melakukan import dan restore data
  FR-040   Menyediakan informasi versi aplikasi

------------------------------------------------------------------------

## 3. Non-Functional Requirements

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  NFR-001                 Aplikasi dapat          Must
                          digunakan tanpa koneksi 
                          internet setelah        
                          resource aplikasi       
                          tersedia secara offline 

  NFR-002                 Data tersimpan secara   Must
                          persisten di perangkat  

  NFR-003                 Tampilan responsif      Must
                          untuk Android dan       
                          desktop                 

  NFR-004                 Data tetap tersedia     Must
                          ketika aplikasi ditutup 
                          dan dibuka kembali      

  NFR-005                 Validasi input pada     Must
                          seluruh formulir        

  NFR-006                 Backup dan restore data Must

  NFR-007                 Waktu pemuatan          Should
                          dashboard responsif     

  NFR-008                 Mendukung beberapa      Future
                          kendaraan               

  NFR-009                 Memiliki automated test Must
  -----------------------------------------------------------------------

IndexedDB menyimpan data aplikasi, sedangkan Cache Storage menyimpan
resource aplikasi seperti HTML, CSS, dan JavaScript untuk penggunaan
offline. Keduanya memiliki tanggung jawab berbeda.

PWA juga perlu menyediakan Web App Manifest, ikon aplikasi, service
worker, dan HTTPS ketika deployment.

------------------------------------------------------------------------

## 4. MVP Scope

MVP memiliki lima fitur utama.

  Modul             Fitur MVP
  ----------------- ------------------------------------------------
  Dashboard         Odometer, status servis, jadwal terdekat
  Maintenance       Daftar komponen, aturan dan perhitungan jadwal
  Service History   Tambah, lihat, edit, hapus riwayat
  Odometer          Input dan validasi kilometer
  Settings          Informasi motor, backup dan restore

### 4.1 MVP User Flow

``` mermaid
flowchart TD
    A["Open MotoCare"] --> B["Dashboard"]
    B --> C{"User Action"}
    C --> D["Update Odometer"]
    C --> E["View Maintenance"]
    C --> F["Add Service Record"]
    C --> G["View History"]
    D --> H["Recalculate Maintenance Status"]
    E --> H
    F --> I["Save Service Activities"]
    I --> J["Update Component Maintenance History"]
    J --> H
    H --> B
    G --> B
```

### 4.2 MVP Acceptance Criteria

  Skenario                       Kriteria keberhasilan
  ------------------------------ --------------------------------------
  Membuka dashboard              Data motor dan status jadwal tampil
  Input odometer                 Kilometer tersimpan dan tervalidasi
  Mencapai jadwal servis         Status berubah menjadi Due
  Melewati jadwal                Status berubah menjadi Overdue
  Mencatat penggantian oli       Siklus penggantian oli diperbarui
  Mencatat pemeriksaan CVT       Siklus penggantian oli tidak berubah
  Menutup dan membuka aplikasi   Data tetap tersedia
  Export dan import              Data berhasil dipulihkan

Setiap perubahan riwayat servis harus menghasilkan perhitungan status
terbaru. Jika pengguna mengedit atau menghapus transaksi lama, sistem
harus menghitung ulang berdasarkan riwayat yang tersisa.

------------------------------------------------------------------------

## 5. Technology Stack

MotoCare menggunakan ekosistem React dan beberapa library TanStack secara
selektif. Pemilihan library didasarkan pada kebutuhan fitur, bukan
keharusan menggunakan seluruh ekosistem.

| Layer | Technology | Responsibility | Adoption |
|---|---|---|---|
| Build tool | Vite | Development server dan production build | MVP |
| Frontend | React | UI component architecture | MVP |
| Language | TypeScript | Type safety dan domain modeling | MVP |
| Styling | Tailwind CSS | Styling dan responsive layout | MVP |
| Icons | Lucide React | Iconography | MVP |
| Routing | TanStack Router | Type-safe routing dan navigasi | MVP |
| Form management | TanStack Form | Form state, submission, dan integrasi validasi | MVP |
| Schema validation | Zod | Validasi input dan struktur data | MVP |
| Data table | TanStack Table | Sorting, filtering, pagination, dan pengaturan kolom | Bertahap |
| Async/server state | TanStack Query | Cache dan lifecycle data asynchronous/API | Ditunda |
| Local database | IndexedDB | Penyimpanan data lokal | MVP |
| Database wrapper | Dexie.js | Query, transaksi, schema, dan observasi IndexedDB | MVP |
| PWA | vite-plugin-pwa | Web App Manifest dan service worker integration | MVP |
| Unit testing | Vitest | Unit dan integration testing | MVP |
| E2E testing | Robot Framework Browser | Automated end-to-end testing | MVP |
| Mobile testing | AppiumLibrary | Pengujian PWA di Android | QA |
| Deployment | Netlify | Static hosting dan HTTPS | Deployment |

### 5.1 TanStack Adoption Strategy

TanStack Router digunakan sebagai fondasi navigasi aplikasi. Route
didefinisikan secara terstruktur dan type-safe agar penambahan halaman
atau parameter navigasi tidak bergantung pada string route yang tersebar
di seluruh komponen.

TanStack Form digunakan untuk mengelola state dan submission formulir,
misalnya form odometer, service record, dan informasi kendaraan. Zod
digunakan untuk mendefinisikan skema validasi. Validasi yang merupakan
aturan bisnis—seperti odometer baru tidak boleh lebih rendah dari
pembacaan sebelumnya tanpa proses koreksi—tetap berada pada application
atau domain layer.

TanStack Table diadopsi ketika tabel memiliki kebutuhan interaksi yang
nyata, seperti sorting, filtering, pagination, atau column visibility.
Library ini tidak wajib digunakan untuk daftar sederhana yang dapat
ditangani dengan komponen React biasa.

TanStack Query belum menjadi dependensi MVP. MotoCare menggunakan
IndexedDB lokal melalui Dexie.js sebagai sumber data utama dan tidak
memiliki server API pada tahap awal. Query dapat dipertimbangkan kembali
jika kelak terdapat sinkronisasi cloud, API eksternal, atau kebutuhan
cache asynchronous yang lebih kompleks. Observasi perubahan data lokal
dapat memanfaatkan kemampuan Dexie seperti `liveQuery` tanpa harus
menambahkan TanStack Query sejak awal.

### 5.2 Data and State Ownership

- **React state** menangani state UI sementara, seperti modal, tab, dan
  kontrol tampilan.
- **TanStack Form** menangani state formulir dan lifecycle submission.
- **Zod** menangani validasi bentuk dan tipe input.
- **Dexie.js / IndexedDB** menjadi sumber kebenaran data persisten lokal.
- **Repository dan application services** menjadi jalur akses data serta
  koordinasi use case.
- **Domain layer** menjadi pemilik aturan bisnis dan perhitungan jadwal.
- **TanStack Query** tidak digunakan untuk menduplikasi cache data lokal
  pada MVP.

### 5.3 Why PWA and IndexedDB?

PWA memungkinkan aplikasi diakses melalui browser dan dipasang ke home
screen. IndexedDB cocok untuk menyimpan data terstruktur secara lokal.
Service worker dapat membantu menyediakan akses offline.

Tidak diperlukan backend, autentikasi, atau sistem multi-user pada tahap
awal.

------------------------------------------------------------------------

## 6. System Architecture

MotoCare menggunakan **Modular Frontend Architecture**. Aplikasi
berjalan sebagai satu frontend tanpa backend, tetapi setiap bagian
memiliki tanggung jawab terpisah.

### 6.1 High-Level Architecture

``` mermaid
flowchart TB
    subgraph UI["Presentation Layer"]
        A["Dashboard"]
        B["Maintenance"]
        C["Service History"]
        D["Odometer"]
        E["Settings"]
    end

    subgraph APP["Application Layer"]
        F["Service Manager"]
        G["Maintenance Manager"]
        H["Odometer Manager"]
        I["Expense Manager"]
    end

    subgraph DOMAIN["Domain Layer"]
        J["Maintenance Calculator"]
        K["Status Evaluator"]
        L["Validation Rules"]
    end

    subgraph DATA["Data Layer"]
        M["Repository"]
        N[("IndexedDB / Dexie")]
    end

    UI --> APP
    APP --> DOMAIN
    APP --> DATA
    DOMAIN --> APP
    DATA --> N
```

Pemisahan ini memastikan business logic tidak tercampur dengan komponen
React. Perhitungan jadwal servis, misalnya, tidak seharusnya berada
langsung di dalam `Dashboard.tsx`.

### 6.2 Frontend Library Responsibilities

TanStack Router berada pada application shell untuk mengatur route dan
navigasi. TanStack Form digunakan pada feature yang memiliki input
terstruktur. TanStack Table digunakan hanya pada halaman yang
membutuhkan interaksi tabel kompleks.

Library UI tersebut tidak boleh menjadi tempat penyimpanan aturan bisnis.
Komponen dan form memanggil application services; application services
menggunakan domain logic dan repository. Repository mengakses IndexedDB
melalui Dexie.js.

### 6.3 Project Folder Structure

``` text
motocare/
│
├── public/
│   ├── icons/
│   ├── favicon.ico
│   └── manifest.webmanifest
│
├── src/
│   ├── app/
│   │   ├── router.tsx
│   │   ├── routeTree.gen.ts
│   │   └── providers.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   └── layout/
│   │
│   ├── routes/
│   │   ├── __root.tsx
│   │   ├── index.tsx
│   │   ├── maintenance/
│   │   ├── service-history/
│   │   ├── odometer/
│   │   └── settings.tsx
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── maintenance/
│   │   ├── service-history/
│   │   ├── odometer/
│   │   ├── expenses/
│   │   └── settings/
│   │
│   ├── domain/
│   │   ├── entities/
│   │   ├── calculations/
│   │   ├── validators/
│   │   └── types/
│   │
│   ├── schemas/
│   │   └── (Zod schemas for input and data validation)
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── repositories/
│   │   └── backup/
│   │
│   ├── hooks/
│   ├── lib/
│   ├── styles/
│   └── main.tsx
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   └── TEST-PLAN.md
│
├── package.json
└── vite.config.ts
```

Struktur menggunakan pendekatan feature-based untuk UI dan pemisahan
domain/infrastructure untuk logika aplikasi dan penyimpanan data.

------------------------------------------------------------------------

## 7. Database Design

MotoCare MVP menggunakan IndexedDB melalui Dexie.js dengan tujuh entity
utama. Database menyimpan fakta kendaraan, aturan perawatan, pembacaan
odometer, serta riwayat aktivitas servis. Relasi logis divalidasi oleh
application services karena IndexedDB tidak menyediakan foreign key
constraint seperti database relasional SQL.

### 7.1 Entity Relationship Diagram

```mermaid
erDiagram
    MOTORCYCLES ||--o{ COMPONENTS : owns
    MOTORCYCLES ||--o{ ODOMETER_LOGS : records
    MOTORCYCLES ||--o{ SERVICE_RECORDS : has
    SERVICE_RECORDS ||--o{ ODOMETER_LOGS : produces
    COMPONENTS ||--o{ MAINTENANCE_RULES : follows
    SERVICE_RECORDS ||--|{ SERVICE_ITEMS : contains
    COMPONENTS ||--o{ SERVICE_ITEMS : receives
    MAINTENANCE_RULES ||--o{ SERVICE_ITEMS : fulfilled_by
```

`SETTINGS` adalah satu record tingkat aplikasi tanpa relasi.

`SERVICE_ITEMS.maintenanceRuleId` bersifat opsional. Aktivitas yang
terjadwal dapat merujuk ke rule yang dipenuhi; aktivitas tambahan atau
tidak terjadwal boleh tidak memiliki referensi rule.

### 7.2 Entity Models

Model berikut merupakan kontrak domain TypeScript. Field opsional
menandakan data dapat tidak tersedia, bukan nilai default yang boleh
dikarang.

#### Motorcycle

```typescript
interface Motorcycle {
  id: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  initialOdometer: number;
  inServiceDate: string; // YYYY-MM-DD: kendaraan mulai dipakai
  initialReadingDate: string; // YYYY-MM-DD: tanggal initialOdometer dibaca
  isActive: boolean;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}
```

`initialOdometer` adalah pembacaan awal ketika kendaraan dimasukkan ke
MotoCare, bukan klaim mengenai odometer saat keluar dari dealer.

#### Component

```typescript
type ComponentCategory =
  | "engine"
  | "transmission"
  | "braking"
  | "electrical"
  | "tires"
  | "other";

interface Component {
  id: string;
  motorcycleId: string;
  name: string;
  category: ComponentCategory;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

Kategori adalah klasifikasi komponen, bukan daftar aktivitas perawatan.

#### MaintenanceRule

```typescript
type MaintenanceAction = "inspect" | "clean" | "adjust" | "replace";

interface MaintenanceRule {
  id: string;
  componentId: string;
  seriesId: string;
  version: number;
  supersedesRuleId?: string;
  alsoResetsSeriesIds?: string[]; // hanya untuk actionType "replace"
  name: string;
  actionType: MaintenanceAction;
  firstDueKm?: number;
  firstDueDate?: string; // YYYY-MM-DD
  intervalKm?: number;
  intervalMonths?: number;
  warningKm?: number;
  warningDays?: number;
  source: {
    document: string;
    page?: number;
    revision?: string;
    url?: string;
  };
  effectiveFrom: string; // YYYY-MM-DD
  isActive: boolean;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}
```

Ketentuan rule:

- Semua `MaintenanceRule` merepresentasikan aturan maintenance berkala.
  Aktivitas satu kali atau aktivitas tidak terjadwal dicatat sebagai
  `ServiceItem` tanpa `maintenanceRuleId`.
- `actionType` merupakan kategori tindakan umum: `inspect`, `clean`,
  `adjust`, atau `replace`. Nama aktivitas spesifik berada pada `name`.
- `seriesId` mengidentifikasi satu siklus maintenance logis dan tetap
  sama antarversi aturan dalam siklus tersebut.
- Perubahan substantif jenis tindakan, misalnya dari pemeriksaan menjadi
  penggantian, memerlukan `seriesId` baru. Inspection dan replacement
  merupakan siklus yang berbeda.
- Hanya satu versi aktif untuk setiap `seriesId`. Invariant ini ditegakkan
  dalam application service secara transaksional.
- Versi lama tidak ditimpa atau dihapus. Versi baru memiliki `version`
  lebih tinggi dan dapat mengisi `supersedesRuleId`.
- Riwayat servis dari versi lama dalam `seriesId` yang sama tetap dapat
  menjadi anchor versi aktif. Interval dan trigger untuk perhitungan
  berikutnya mengikuti versi aktif.
- `effectiveFrom` mencatat tanggal versi mulai berlaku untuk audit.
  Perubahan versi tidak mengubah tanggal atau kilometer servis historis.

Validasi rule:

1. Minimal satu dari `intervalKm` atau `intervalMonths` wajib tersedia
   pada rule aktif.
2. Interval yang tersedia harus berupa bilangan positif.
3. `warningKm` dan `warningDays`, jika tersedia, harus non-negatif.
4. Setiap trigger yang akan dievaluasi harus memiliki anchor yang valid:
   anchor servis yang relevan dalam series tersebut atau target awal
   `firstDueKm` / `firstDueDate` untuk trigger terkait.
5. Target awal tidak wajib diulang pada versi baru apabila anchor valid
   sudah tersedia dari riwayat servis dalam series yang sama.
6. Trigger yang tidak memiliki konfigurasi awal maupun anchor tidak
   dievaluasi dan berstatus `not_applicable`.
7. Rule yang tidak mempunyai konfigurasi valid untuk siklusnya tidak
   dapat diaktifkan.
8. Saat diaktifkan, setiap trigger berinterval wajib punya anchor valid
   atau target awal (`firstDueKm` / `firstDueDate`). Form boleh mengisi
   awal `firstDueDate` dari `inServiceDate + intervalMonths`; pengguna
   mengonfirmasinya.
9. `alsoResetsSeriesIds` hanya boleh diisi pada rule `replace`, merujuk
   series `inspect`, `clean`, atau `adjust` pada komponen yang sama.
   Reset tidak berantai.

#### OdometerLog

```typescript
interface OdometerLog {
  id: string;
  motorcycleId: string;
  odometer: number;
  readingDate: string; // YYYY-MM-DD: tanggal angka dibaca di panel
  source: "manual" | "service";
  serviceRecordId?: string; // wajib jika source = "service"
  notes?: string;
  supersedesLogId?: string;
  correctionReason?: string;
  voidedAt?: string; // ISO timestamp
  createdAt: string; // ISO timestamp: waktu dimasukkan
}
```

- Koreksi bersifat append-only. Catatan baru menunjuk catatan lama lewat
  `supersedesLogId` dan wajib punya `correctionReason`. `readingDate`
  disalin dari catatan lama, kecuali tanggalnya yang salah. Rantai koreksi
  harus linear.
- Log aktif adalah log yang tidak digantikan dan tidak `voidedAt`.
- Validasi kronologis: angka tidak boleh lebih kecil dari log aktif pada
  tanggal sebelumnya, atau lebih besar dari log pada tanggal sesudahnya.
  `initialOdometer` ikut divalidasi sebagai pembacaan pada
  `initialReadingDate`. Beberapa angka pada tanggal yang sama diizinkan.
- Odometer terkini diambil dari log aktif dengan `readingDate` terbaru,
  lalu angka terbesar pada tanggal itu. Waktu input tidak berpengaruh.
  Jika belum ada log yang lebih baru dari `initialReadingDate`, gunakan
  angka terbesar antara `initialOdometer` dan log pada tanggal tersebut.

**Sinkronisasi dengan servis** (selalu dalam satu transaksi):

- Menyimpan ServiceRecord membuat satu log `source: "service"` dengan
  `readingDate = serviceDate` dan angka yang sama.
- Mengubah odometer atau tanggal servis membuat log koreksi, lalu
  memperbarui ServiceRecord.
- Membatalkan ServiceRecord mengisi `voidedAt` pada log terkait. Jika angka
  odometernya tetap benar, pengguna mencatatnya sebagai log manual.
- Log `source: "service"` hanya diubah melalui record servisnya.

#### ServiceRecord

```typescript
interface ServiceRecord {
  id: string;
  motorcycleId: string;
  odometer: number;
  serviceDate: string; // YYYY-MM-DD: tanggal aktivitas benar-benar terjadi
  serviceLocation?: string;
  laborCost: number; // integer Rupiah, non-negative, default 0
  notes?: string;
  createdAt: string; // ISO timestamp: waktu record dimasukkan
  updatedAt: string; // ISO timestamp
  canceledAt?: string; // ISO timestamp
  cancelReason?: string;
}
```

`serviceDate` tidak sama dengan `createdAt`: pengguna dapat mencatat
servis historis setelah aktivitas sebenarnya berlangsung. Pembatalan
record bersifat soft cancellation dan membuat seluruh item di dalamnya
tidak valid untuk perhitungan, tanpa harus mengubah setiap item.

#### ServiceItem

```typescript
interface ServiceItem {
  id: string;
  serviceRecordId: string;
  componentId: string;
  maintenanceRuleId?: string;
  actionType: MaintenanceAction;
  partCost: number; // integer Rupiah, non-negative (suku cadang/bahan)
  notes?: string;
  createdAt: string; // ISO timestamp
  canceledAt?: string; // ISO timestamp
  cancelReason?: string;
}
```

Satu item dapat memenuhi paling banyak satu maintenance rule. Item
terjadwal harus memiliki `actionType` yang sama persis dengan rule yang
dirujuk. Item tanpa rule tetap boleh menggunakan salah satu tindakan
generik yang tersedia. Nama aktivitas spesifik dapat dicatat pada
`notes` jika diperlukan.

Pembatalan item bersifat individual. Item yang dibatalkan tidak menjadi
anchor maintenance. Pembatalan tidak menghapus data permanen; item yang
sudah dibatalkan tidak diaktifkan kembali secara langsung. Jika aktivitas
perlu dicatat ulang, pengguna membuat item baru. Pembatalan ServiceRecord
membatalkan efektivitas semua item di dalamnya.

#### Biaya

`totalRecord = laborCost + jumlah partCost item aktif`. Record yang canceled
tidak dihitung. Membatalkan satu item tidak mengubah `laborCost`. Pada
pengelompokan per kategori, biaya jasa tampil sebagai kelompok "Jasa" dan
tidak dibagi ke komponen.

#### Settings

```typescript
interface Settings {
  id: "app"; // satu record
  currency: "IDR";
  defaultWarningKm?: number; // nilai awal 300
  defaultWarningDays?: number; // nilai awal 14
  updatedAt: string; // ISO timestamp
}
```

Ambang efektif adalah `rule.warningKm ?? settings.defaultWarningKm` (sama
untuk hari). Nilai `0` pada rule tetap berlaku. Application service
menghitung ambang efektif sebelum memanggil engine. Mengubah Settings tidak
membuat versi rule baru.

### 7.3 Relationship and Data Integrity Rules

Application services wajib memvalidasi hal-hal berikut sebelum menulis
data:

1. `Component.motorcycleId` harus cocok dengan kendaraan pada
   `ServiceRecord`.
2. Jika `ServiceItem.maintenanceRuleId` diisi, rule harus dimiliki oleh
   `ServiceItem.componentId` yang sama.
3. `ServiceItem.actionType` harus sama persis dengan
   `MaintenanceRule.actionType` yang dirujuk.
4. Referensi rule harus valid dan sesuai dengan komponen terkait.
5. Biaya harus berupa integer Rupiah dan tidak boleh negatif.
6. Odometer dan interval tidak boleh negatif; interval harus positif.
7. Hanya satu versi rule aktif per `seriesId`.
8. Item atau record yang canceled tidak boleh dipakai sebagai anchor.
9. Operasi penyimpanan satu ServiceRecord beserta ServiceItems dilakukan
   dalam satu transaksi database agar tidak tersimpan sebagian.
10. Import backup harus divalidasi sebelum data ditulis ke database.

IndexedDB tidak menegakkan foreign key. Karena itu, validasi lintas
entitas dilakukan di application/repository layer dan diuji melalui
integration tests.

### 7.4 Dexie.js Database Schema

Implementasi awal menggunakan tujuh object store berikut. Primary key
adalah `id`; indeks tambahan mendukung query berdasarkan kendaraan,
komponen, series, tanggal, dan relasi record.

```typescript
import Dexie, { type EntityTable } from "dexie";
import type { Motorcycle } from "@/domain/entities/motorcycle";
import type { Component } from "@/domain/entities/component";
import type { MaintenanceRule } from "@/domain/entities/maintenance-rule";
import type { OdometerLog } from "@/domain/entities/odometer-log";
import type { ServiceRecord } from "@/domain/entities/service-record";
import type { ServiceItem } from "@/domain/entities/service-item";
import type { Settings } from "@/domain/entities/settings";

export class MotoCareDatabase extends Dexie {
  motorcycles!: EntityTable<Motorcycle, "id">;
  components!: EntityTable<Component, "id">;
  maintenanceRules!: EntityTable<MaintenanceRule, "id">;
  odometerLogs!: EntityTable<OdometerLog, "id">;
  serviceRecords!: EntityTable<ServiceRecord, "id">;
  serviceItems!: EntityTable<ServiceItem, "id">;
  settings!: EntityTable<Settings, "id">;

  constructor() {
    super("MotoCareDB");

    this.version(1).stores({
      motorcycles: "id",
      components: "id, motorcycleId, [motorcycleId+name]",
      maintenanceRules: "id, componentId, seriesId, &[seriesId+version]",
      odometerLogs:
        "id, motorcycleId, serviceRecordId, [motorcycleId+readingDate]",
      serviceRecords:
        "id, motorcycleId, serviceDate, [motorcycleId+serviceDate]",
      serviceItems:
        "id, serviceRecordId, componentId, maintenanceRuleId",
      settings: "id"
    });
  }
}

export const db = new MotoCareDatabase();
```

IndexedDB tidak menerima boolean sebagai key, sehingga `isActive`
difilter setelah query. Skema ini mengasumsikan version 1 belum dirilis.

Schema version 1 adalah baseline database baru. Perubahan schema
berikutnya menggunakan `this.version(2)`, `this.version(3)`, dan
seterusnya, disertai migration bila data yang sudah tersimpan perlu
transformasi. Jangan mengubah schema version yang sudah dirilis seolah
belum pernah digunakan.

Contoh transaksi atomik untuk menyimpan service record dan items:

```typescript
await db.transaction(
  "rw",
  db.serviceRecords,
  db.serviceItems,
  db.odometerLogs,
  async () => {
    await db.serviceRecords.add(serviceRecord);
    await db.serviceItems.bulkAdd(serviceItems);
    await db.odometerLogs.add(odometerLog);
  }
);
```

Jika penyimpanan salah satu item gagal, transaksi harus rollback sehingga
record tidak tertinggal tanpa rincian aktivitasnya.

### 7.5 Initial Vehicle Data and Maintenance Sources

```json
{
  "brand": "Honda",
  "model": "BeAT",
  "variant": "Sporty Deluxe Smart Key",
  "year": 2026,
  "initialOdometer": 700,
  "inServiceDate": "<isi tanggal mulai dipakai>",
  "initialReadingDate": "<isi tanggal pembacaan 700 km>",
  "isActive": true
}
```

Angka 700 km merupakan pembacaan awal ketika aplikasi mulai digunakan.
Katalog komponen, target awal, interval, dan tindakan maintenance harus
berdasarkan buku pedoman Honda BeAT 2026 yang terverifikasi. Jangan
mengasumsikan interval dari tahun atau varian lain berlaku sama. Sumber
aturan disimpan pada `MaintenanceRule.source`.

------------------------------------------------------------------------

## 8. Maintenance Calculation Engine

Maintenance Calculation Engine adalah domain service murni yang
menghitung jadwal dan status perawatan dari konfigurasi rule, riwayat
servis valid, odometer terkini, dan tanggal evaluasi. Engine tidak
mengakses IndexedDB, tidak melakukan query repository, dan tidak
mengandung logika UI.

### 8.1 Inputs and Outputs

Input utama engine:

1. MaintenanceRule aktif.
2. Riwayat versi rule untuk `seriesId` yang sama.
3. ServiceItems dan ServiceRecords yang relevan.
4. Odometer terkini kendaraan.
5. Tanggal evaluasi dalam format `YYYY-MM-DD`.

Engine menghasilkan satu `MaintenanceResult` untuk setiap rule aktif.
Dashboard dapat merangkum hasil per rule, tetapi tidak menggantikan
hasil detail per komponen atau per trigger.

```typescript
type MaintenanceStatus =
  | "not_configured"
  | "normal"
  | "upcoming"
  | "due"
  | "overdue";

type TriggerStatus = MaintenanceStatus | "not_applicable";

interface MaintenanceResult {
  ruleId: string;
  seriesId: string;
  componentId: string;
  status: MaintenanceStatus;
  kilometer: {
    status: TriggerStatus;
    current?: number;
    nextDue?: number;
    remaining?: number;
  };
  time: {
    status: TriggerStatus;
    current?: string;
    nextDue?: string;
    remainingDays?: number;
  };
}
```

Prioritas status akhir: `overdue > due > upcoming > not_configured >
normal`. Rule tidak boleh tampil Normal jika salah satu trigger
berintervalnya belum punya dasar perhitungan.

`not_applicable` berarti trigger tidak punya interval maupun target awal.
`not_configured` berarti trigger atau rule dikonfigurasi tetapi tidak
mempunyai dasar perhitungan yang valid dan tidak boleh ditampilkan sebagai Normal.

### 8.2 Maintenance Anchor Selection

Anchor adalah aktivitas maintenance valid terakhir yang menjadi dasar
perhitungan jadwal berikutnya.

Prosedur pemilihan anchor:

1. Ambil seluruh versi `MaintenanceRule` dengan `seriesId` yang sama.
2. Temukan ServiceItems yang merujuk ke salah satu versi rule tersebut,
   atau ke versi rule `replace` yang `alsoResetsSeriesIds`-nya memuat
   series ini. Daftar reset dibaca dari versi yang dirujuk item.
3. Pastikan ServiceRecord induknya tidak canceled dan ServiceItem tidak
   canceled.
4. Pastikan ServiceItem berasal dari komponen yang sama dengan rule.
5. Pastikan `actionType` item cocok dengan rule yang dirujuknya.
6. Urutkan aktivitas valid berdasarkan `serviceDate`; odometer pada
   ServiceRecord dapat menjadi tie-breaker untuk tanggal yang sama.
7. Pilih aktivitas valid paling akhir.
8. Jika tidak ada aktivitas valid, gunakan target awal pada rule aktif
   untuk trigger yang dikonfigurasi.

Pemeriksaan dan penggantian adalah siklus terpisah. Pemeriksaan tidak
mereset siklus penggantian. Penggantian mereset pemeriksaan hanya jika
dinyatakan di `alsoResetsSeriesIds`. Versi rule lama dalam series yang sama tetap
berkontribusi sebagai anchor; series berbeda tidak boleh dicampur.

Jika servis dilakukan terlambat, jadwal berikutnya dihitung dari tanggal
dan odometer servis aktual, bukan dari target due yang terlewat.
Contoh: jatuh tempo 5.000 km, servis dilakukan pada 5.500 km, interval
4.000 km; jadwal berikutnya 9.500 km.

### 8.3 Next Due Calculation

Untuk setiap trigger secara independen:

Jika anchor servis valid tersedia:

```text
nextDueKm   = anchorServiceOdometer + activeRule.intervalKm
nextDueDate = addMonths(anchorServiceDate, activeRule.intervalMonths)
```

Hanya trigger yang memiliki interval terkait yang dihitung. Jika tidak
ada anchor valid, gunakan target awal terkait:

```text
nextDueKm   = activeRule.firstDueKm
nextDueDate = activeRule.firstDueDate
```

Target awal kilometer dan tanggal dapat berdiri sendiri. Versi baru
tidak wajib mengulang target awal untuk trigger yang sudah mempunyai
anchor valid dari riwayat series yang sama. Interval dan konfigurasi
trigger yang digunakan selalu berasal dari rule aktif.

Trigger tanpa interval dan tanpa target awal berstatus `not_applicable`.
Trigger berinterval tanpa anchor maupun target awal berstatus
`not_configured`; ini dapat terjadi setelah satu-satunya servis
dibatalkan. Trigger yang hanya punya target awal menjadi `not_applicable`
setelah ada anchor.

### 8.4 Calendar Date Arithmetic

Tanggal disimpan sebagai date-only string `YYYY-MM-DD`. Timestamp
pencatatan disimpan sebagai ISO timestamp. Perhitungan tanggal tidak
boleh mengandalkan pengurangan timestamp lokal atau menganggap satu
bulan selalu 30 hari.

Penambahan bulan menggunakan calendar arithmetic dengan end-of-month
clamping:

- 31 Januari 2027 + 1 bulan = 28 Februari 2027.
- 31 Januari 2028 + 1 bulan = 29 Februari 2028.
- 30 April 2027 + 1 bulan = 30 Mei 2027.
- 15 Januari + 2 bulan = 15 Maret.

```typescript
export function addMonths(dateString: string, months: number): string {
  const [year, month, day] = dateString.split("-").map(Number);
  const targetMonth = month - 1 + months;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  const lastDay = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0)
  ).getUTCDate();
  const resultDay = Math.min(day, lastDay);
  return new Date(
    Date.UTC(targetYear, normalizedMonth, resultDay)
  ).toISOString().slice(0, 10);
}
```

Perhitungan `daysBetween` juga harus berbasis tanggal kalender dan
menghindari pergeseran timezone.

### 8.5 Trigger Status Evaluation

Setiap trigger dievaluasi secara independen.

| Status | Kilometer | Waktu |
|---|---|---|
| Normal | Belum memasuki warning threshold | Belum memasuki warning threshold |
| Upcoming | Sisa km kurang dari atau sama dengan warningKm | Sisa hari kurang dari atau sama dengan warningDays |
| Due | Odometer tepat sama dengan due km | Tanggal evaluasi tepat sama dengan due date |
| Overdue | Odometer lebih besar dari due km | Tanggal evaluasi setelah due date |
| not_applicable | Trigger tidak dikonfigurasi | Trigger tidak dikonfigurasi |

Batas due bersifat inklusif: tepat pada batas menghasilkan Due; setelah
melewati batas menghasilkan Overdue. Kilometer dan waktu menggunakan
logika OR untuk status akhir. Prioritas status:

`Overdue > Due > Upcoming > Not configured > Normal`

Trigger yang tidak dikonfigurasi tidak ikut menentukan prioritas. Jika
kedua trigger tidak berlaku, status akhir adalah `not_configured`.
Trigger `not_configured` mengikuti prioritas di bagian 8.1.

`warningKm` dan `warningDays` bersifat opsional. Jika threshold tidak
disediakan, trigger tersebut tidak menghasilkan status Upcoming; ia
berubah dari Normal langsung menjadi Due pada batasnya. Nilai threshold
nol diperbolehkan dan tidak membuat status Upcoming sebelum batas due.

### 8.6 Calculation and Data Rules

- ServiceRecord yang canceled dan ServiceItem yang canceled diabaikan
  dalam pencarian anchor.
- Perubahan, pembatalan, atau koreksi riwayat yang relevan harus memicu
  perhitungan ulang hasil maintenance.
- Odometer terkini hanya menggunakan OdometerLog aktif yang tidak
  digantikan atau di-void, sesuai aturan `OdometerLog` di bagian 7.2.
- `serviceDate` adalah tanggal aktivitas servis terjadi. `createdAt`
  adalah waktu record dimasukkan dan tidak boleh dipakai sebagai tanggal
  anchor maintenance.
- Rule aktif menentukan interval berikutnya, sedangkan riwayat versi
  lama pada series yang sama tetap dapat menjadi anchor.
- Biaya tidak memengaruhi perhitungan jadwal maintenance.

### 8.7 Repository and Application Service Responsibilities

Repository mengakses Dexie dan mengembalikan data terstruktur. Application
services mengoordinasikan validasi, transaksi, pengambilan riwayat, dan
pemanggilan domain engine.

Contoh kontrak repository:

```typescript
export interface MaintenanceRepository {
  getActiveRules(motorcycleId: string): Promise<MaintenanceRule[]>;
  getRuleHistory(seriesId: string): Promise<MaintenanceRule[]>;
  getServiceItemsByRuleSeries(seriesId: string): Promise<ServiceItem[]>;
  getServiceRecords(motorcycleId: string): Promise<ServiceRecord[]>;
  getCurrentOdometer(motorcycleId: string): Promise<number>;
}
```

`getServiceItemsByRuleSeries` juga menyertakan item dari rule `replace`
yang mereset series tersebut. Fungsi ini harus menghubungkan item ke rule versions
dan service records, lalu mengecualikan item/record canceled serta
memvalidasi konsistensi motorcycle dan component. `getCurrentOdometer`
harus mengecualikan log yang telah digantikan. Detail query boleh
disesuaikan dengan indeks Dexie selama kontrak domain dan validasi tetap
terjaga.

Domain engine menyediakan fungsi murni, misalnya:

- `getMaintenanceAnchor()`
- `calculateNextDue()`
- `evaluateMaintenanceStatus()`
- `calculateMaintenanceOverview()`

Fungsi-fungsi tersebut tidak boleh mengakses database atau UI secara
langsung.

Backup dan restore mencakup ketujuh store.

### 8.8 Edge Cases and Required Tests

Engine dan data layer harus diuji terhadap kondisi berikut:

- Belum ada riwayat servis: gunakan target awal yang tersedia.
- Tidak ada anchor maupun target awal: hasil `not_configured`.
- Trigger hanya kilometer atau hanya waktu.
- Satu trigger tidak berlaku sementara trigger lainnya aktif.
- Pemeriksaan tidak mereset siklus penggantian.
- Beberapa aktivitas penggantian: pilih anchor valid terbaru.
- ServiceRecord canceled: semua item di dalamnya diabaikan.
- ServiceItem canceled: hanya item tersebut yang diabaikan.
- Versi rule dalam series sama berbagi riwayat anchor.
- Series berbeda tidak berbagi anchor.
- Interval versi baru diterapkan dari anchor servis terakhir.
- Servis terlambat: jadwal berikutnya dihitung dari servis aktual.
- Tanggal akhir bulan dan tahun kabisat.
- Status tepat pada batas Due dan setelah batas Overdue.
- Kilometer normal tetapi waktu Overdue, dan sebaliknya.
- Odometer log yang telah digantikan tidak digunakan.
- Koreksi odometer historis memicu kalkulasi ulang.
- ServiceRecord dan ServiceItems disimpan atomik.
- Validasi relasi komponen, kendaraan, rule, dan actionType.
- Hanya satu versi aktif untuk setiap seriesId.

Tambahan v1.3:

- Menyimpan, mengubah, dan membatalkan servis menyinkronkan OdometerLog;
  kegagalan salah satu tulisan membatalkan seluruh transaksi.
- Servis historis dengan odometer yang melanggar kronologi ditolak.
- Koreksi lama yang diinput hari ini tidak menjadi odometer terkini.
- Trigger berinterval tanpa anchor atau target menghasilkan `not_configured`.
- `replace` mereset series yang terdaftar saja; pembatalan item
  membatalkan reset tersebut.
- Ambang rule mengalahkan default, termasuk nilai `0`.
- Total biaya mencakup `laborCost` dan mengabaikan data canceled.

------------------------------------------------------------------------

## 9. Development Roadmap

Roadmap menggunakan milestone agar setiap bagian dapat diuji sebelum
melanjutkan ke tahap berikutnya.

### Milestone 0 --- Project Foundation

Tasks:

-   Membuat repository Git.
-   Setup Vite + React + TypeScript.
-   Setup Tailwind CSS.
-   Setup TanStack Router dan route tree.
-   Setup TanStack Form dan Zod.
-   Siapkan pola repository dan integrasi Dexie.js.
-   Setup struktur folder.
-   Membuat dokumentasi proyek.

**Deliverable:** project skeleton.

### Milestone 1 --- Database & Domain

Tasks:

-   Mengimplementasikan tujuh entity dan schema Dexie.js versi awal.
-   Menambahkan repository serta validasi relasi lintas entity.
-   Mengimplementasikan transaksi atomik ServiceRecord dan ServiceItems.
-   Mengimplementasikan versi MaintenanceRule dan koreksi odometer.
-   Membuat seed data awal dari sumber manual kendaraan yang terverifikasi.

**Deliverable:** data layer berfungsi.

### Milestone 2 --- Calculation Engine

Tasks:

-   Implementasi anchor berdasarkan service history valid.
-   Perhitungan due kilometer dan kalender.
-   Evaluasi status per trigger dan status gabungan.
-   Penanganan cancellation, versioning, dan koreksi odometer.
-   Unit tests untuk boundary, edge cases, serta date arithmetic.

**Deliverable:** maintenance engine teruji.

### Milestone 3 --- Core UI

Tasks:

-   Dashboard.
-   Maintenance list.
-   Component detail.
-   Odometer form.
-   Service record form.

**Deliverable:** MVP dapat digunakan.

### Milestone 4 --- History & Data Management

Tasks:

-   Service history.
-   Expense summary.
-   Edit dan delete.
-   Backup dan restore.

**Deliverable:** pencatatan lengkap.

### Milestone 5 --- PWA & QA

Tasks:

-   Manifest.
-   Service worker.
-   Offline support.
-   Robot Framework E2E.
-   Regression testing.

**Deliverable:** PWA siap digunakan.

### Milestone 6 --- Deployment & Portfolio

Tasks:

-   Deploy ke Netlify.
-   Dokumentasi README.
-   Screenshot aplikasi.
-   Dokumentasi arsitektur.
-   Test report.

**Deliverable:** portfolio project.

------------------------------------------------------------------------

## 10. Quality Assurance Strategy

Automated testing dimulai sejak Calculation Engine, bukan hanya setelah
seluruh aplikasi selesai.

  Testing Layer   Tool                      Fokus
  --------------- ------------------------- -----------------------------------------
  Unit            Vitest                    Perhitungan dan validasi
  Integration     Vitest                    Repository dan database
  E2E             Robot Framework Browser   User flow aplikasi
  Mobile          AppiumLibrary             Instalasi dan penggunaan PWA di Android

### 10.1 Example E2E Test Scenario

``` robot
*** Test Cases ***
Update Odometer Successfully
    Open Dashboard
    Click Button    Update Odometer
    Fill Text       id=odometer    1000
    Click Button    Save
    Verify Odometer    1000

Maintenance Status Becomes Due
    Set Odometer    5000
    Verify Component Status
    ...    Engine Oil
    ...    Due
```

Nama keyword di atas merupakan rancangan test, bukan implementasi
keyword yang sudah tersedia.

### 10.2 QA Test Cases

  -----------------------------------------------------------------------
  Test case                           Expected result
  ----------------------------------- -----------------------------------
  Input odometer lebih kecil          Ditolak atau memerlukan koreksi
                                      eksplisit

  Servis oli mesin dicatat            Jadwal oli diperbarui

  Servis CVT dicatat                  Jadwal oli tidak berubah

  Kilometer mencapai batas            Status menjadi Due

  Tanggal servis terlewati            Status menjadi Overdue

  Ekspor data                         Seluruh riwayat tersimpan

  Restore backup                      Data kembali konsisten

  Edit histori lama                   Status dihitung ulang

  Batalkan ServiceItem                Item tidak lagi menjadi anchor

  Batalkan ServiceRecord              Semua item record diabaikan

  Koreksi odometer historis           Odometer aktif dan jadwal dihitung
                                      ulang

  Versi rule baru                     Interval aktif diterapkan dari
                                      anchor historis series yang sama

  Hapus histori                       Status dihitung ulang dari data
                                      tersisa
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 11. Risks and Mitigation

  -----------------------------------------------------------------------
  Risiko                              Mitigasi
  ----------------------------------- -----------------------------------
  Data IndexedDB hilang akibat        Backup dan restore JSON
  pembersihan browser                 

  Kesalahan interval servis           Simpan sumber dan referensi aturan

  Jadwal salah setelah edit transaksi Recalculate dari histori

  Data rusak saat import              Validasi sebelum transaksi database

  PWA tidak bekerja offline           Uji service worker dan cache

  Fitur berkembang terlalu luas       Pertahankan batas MVP

  Perubahan schema database           Gunakan versioned migration
  -----------------------------------------------------------------------

Penyimpanan lokal tidak otomatis berarti data aman. Penghapusan data
aplikasi atau browser dapat menghilangkan data. Backup dan restore
karena itu merupakan bagian MVP.

Untuk versi awal, status pengingat dihitung ketika aplikasi dibuka. Push
notification dan background reminder tidak menjadi dependensi fitur
inti.

------------------------------------------------------------------------

## 12. Definition of Done

Sebelum milestone dinyatakan selesai:

-   [ ] Seluruh requirement pada milestone telah diimplementasikan.
-   [ ] Tidak ada error TypeScript.
-   [ ] Unit test lulus.
-   [ ] Tidak ada regresi pada fitur sebelumnya.
-   [ ] Tampilan responsif.
-   [ ] Data tersimpan dengan benar.
-   [ ] Dokumentasi diperbarui.
-   [ ] Perubahan sudah masuk Git.

------------------------------------------------------------------------

## 13. Project Baseline

  -----------------------------------------------------------------------
  Item                                Decision
  ----------------------------------- -----------------------------------
  Product                             Personal Motorcycle Maintenance
                                      Tracker

  Product name                        MotoCare

  Platform                            PWA

  Frontend                            React + TypeScript

  Build tool                          Vite

  Styling                             Tailwind CSS

  Routing                             TanStack Router

  Form management                     TanStack Form + Zod

  Data table                          TanStack Table (bertahap)

  Async/server state                  TanStack Query (ditunda)

  Database                            IndexedDB + Dexie.js

  Architecture                        Modular Frontend Architecture

  Testing                             Vitest + Robot Framework

  Deployment                          Netlify

  Initial vehicle                     Honda BeAT Sporty Deluxe Smart Key
                                      2026

  MVP modules                         Dashboard, Maintenance, Service
                                      History, Odometer, Settings & Data
                                      Management

  Development priority                Domain Logic → Database → UI → PWA
                                      → QA → Deployment
  -----------------------------------------------------------------------

### Guiding Principle

Jangan mengimplementasikan fitur sebelum kebutuhan, alur data, dan
kriteria keberhasilannya jelas.

Mulai dari model data dan Maintenance Calculation Engine. Dashboard
merupakan representasi dari hasil perhitungan tersebut, bukan tempat
business logic utama.

------------------------------------------------------------------------

## 14. Technical References

-   [React Documentation](https://react.dev/)
-   [TypeScript Documentation](https://www.typescriptlang.org/docs/)
-   [Vite Documentation](https://vite.dev/)
-   [Tailwind CSS Documentation](https://tailwindcss.com/docs)
-   [Dexie.js Documentation](https://dexie.org/)
-   [TanStack Router Documentation](https://tanstack.com/router/latest)
-   [TanStack Form Documentation](https://tanstack.com/form/latest)
-   [TanStack Table Documentation](https://tanstack.com/table/latest)
-   [TanStack Query Documentation](https://tanstack.com/query/latest)
-   [Zod Documentation](https://zod.dev/)
-   [MDN --- Progressive Web
    Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
-   [Vitest Documentation](https://vitest.dev/)
-   [Robot Framework Documentation](https://robotframework.org/)
-   [Netlify Documentation](https://docs.netlify.com/)

------------------------------------------------------------------------

**Document status:** Consolidated design baseline\
**Next recommended activity:** Implement and verify the Dexie data layer
and pure Maintenance Calculation Engine against the requirements and
test cases in this document.
