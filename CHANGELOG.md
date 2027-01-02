# Changelog

Format versi: MAJOR.MINOR.PATCH (SemVer).

- PATCH: perbaikan bug atau penyesuaian kecil.
- MINOR: fitur atau layar baru.
- MAJOR: perubahan yang tidak kompatibel (mis. format data/backup). 1.0.0 = MVP lengkap.

## 0.8.0

- Halaman Setelan: data kendaraan, ambang pengingat, dan versi aplikasi.
- Ekspor, impor, dan pemulihan data JSON.

## 0.7.0

- Form Catat Servis dengan beberapa item, ditautkan ke aturan aktif.
- Halaman Riwayat: total biaya, filter komponen, dan pembatalan dengan konfirmasi.

## 0.6.0

- Halaman Perawatan: tambah komponen dan aturan, status dari engine, tab Perlu perhatian.
- `lib/utils.ts` me-re-export `cn`.

## 0.5.1

- Komponen shadcn pindah dari Radix UI ke Base UI (style `base-nova`).

## 0.5.0

- Form data motor (onboarding).
- Form dan riwayat odometer, kartu odometer di Beranda.
- Komponen Button, Input, dan Label dari shadcn/ui.
- Validasi odometer tidak boleh minus.
- Migrasi dependensi tailwind-merge dan clsx ke cn.

## 0.4.0

- Maintenance Calculation Engine: anchor, jadwal berikutnya, dan status.

## 0.3.1

- Semua akses tabel dipindah ke repository; perilaku tidak berubah.

## 0.3.0

- Validasi kronologis odometer dan koreksi append-only.
- Simpan dan batalkan servis beserta log odometer dalam satu transaksi.
- Validasi relasi komponen, aturan, tindakan, dan biaya.

## 0.2.0

- Tujuh entity domain dan skema Dexie versi 1.
- Pengaturan default saat database dibuat.
- Integration test database.

## 0.1.1

- Package manager beralih dari npm ke Bun.

## 0.1.0

- Fondasi proyek: Vite, React, TypeScript, Tailwind, konfigurasi shadcn (tema Blue).
- Routing TanStack Router dan navigasi bawah.
- `addMonths` beserta unit test.
