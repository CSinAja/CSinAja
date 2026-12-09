# CSinAja

## Menjalankan aplikasi

Jalankan server dan client di dua terminal:

```sh
cd server
npm install
npm run dev
```

```sh
cd client
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Akun demo

| Role | Username | Password |
| --- | --- | --- |
| Agen CS | `agent` | `agent123` |
| Customer | `customer` | `customer123` |
| Customer | `customer2` | `customer123` |
| Customer | `customer3` | `customer123` |

Akun demo dikonfigurasi di `server/config/demoAccounts.js`. Untuk deployment, ganti dengan autentikasi dan penyimpanan akun yang sesuai.

## Fitur Gemini

Salin `server/.env.example` menjadi `server/.env`, lalu isi `GEMINI_API_KEY` dengan API key dari Google AI Studio. Server memakai `GEMINI_MODEL` dari environment, dengan default `gemini-2.5-flash`.

- Jika semua agen CS offline, customer menerima balasan otomatis. Tanpa API key atau saat API gagal, server mengirim balasan fallback.
- Agen dapat memakai tombol **Saran Balasan AI** pada `/admin/chat`; pilihan sarannya masuk ke kolom draft dan tidak langsung terkirim.
- Endpoint `POST /api/conversations/:conversationId/smart-replies` memerlukan token sesi agen melalui header `Authorization: Bearer <token>`.

## Fitur chat

- Sesi login divalidasi server dan disimpan di RAM.
- Setiap customer memiliki room komplain sendiri.
- Halaman `/chat` dipakai customer; `/admin/chat` dipakai agen CS untuk memilih dan membalas percakapan.
- Chat mendukung riwayat selama server hidup, status online, indikator typing, dan status dibaca.
- Sesi, percakapan, dan status baca terhapus saat server restart.
