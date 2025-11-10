# Smart Manufacturing Dashboard

Ini adalah project **full‑stack** (Express + PostgreSQL + React) untuk menyelesaikan soal test PT Electrindo:
- Monitoring produksi real‑time (items/menit, status, temperatur, operator)
- Manajemen data mesin
- Laporan produksi per shift & harian
- Autentikasi

## Instalasi

### 1) Import Database
```bash
Create DB `smartmfg`.
Jalankan query pada file /backend/schema.sql
Jalankan query pada file /backend/seed.sql
```

### 2) Backend
```bash
cd backend
npm install
npm run dev
```

### 3) Frontend
```bash
cd ../frontend
npm install
npm run dev
```

### 4) Simulasi data (realtime)
Di tab lain:
```bash
cd backend
npm run simulate
```
> Simulator akan mengirim data dummy setiap 5 detik dan Dashboard akan bergerak real‑time.

---

## Struktur
```
backend/   -> API Express, agregasi shift, SSE, auth JWT
frontend/  -> SPA React (Vite), halaman Monitoring, Data Mesin, Laporan
```

## Akun demo
- **Email**: `admin@factory.local`
- **Password**: `admin123`

## Catatan Implementasi
- Shift: A (07-15), B (15-23), C (23-07). Shift C dihitung ke tanggal **hari sebelumnya** jika timestamp < 07:00.
- Streaming real-time menggunakan **Server-Sent Events (SSE)**.
- Agregasi per shift diupdate saat data baru masuk; metrik yang disimpan: total item, rata-rata suhu, runtime/downtime (berdasarkan status).