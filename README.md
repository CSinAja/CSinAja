# CSinAja

Aplikasi customer service realtime: customer chat dengan agen CS lewat Socket.IO, dibantu AI (Gemini).

## Menjalankan aplikasi

Salin `server/.env.example` menjadi `server/.env` dan isi `GEMINI_API_KEY`. Lalu jalankan server dan client di dua terminal:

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

## Fitur

- Chat realtime customer ↔ agen CS (satu room per customer)
- Status online, indikator mengetik, dan status dibaca
- **AI:** balasan otomatis saat agen offline, dan tombol **Saran Balasan AI** untuk agen

## Struktur client

| Folder | Isi |
| --- | --- |
| `src/views` | Halaman: Login, Chat (customer), Admin (agen), BaseLayout (navguard) |
| `src/components` | Navbar, ChatBox (kotak chat), ConversationList (inbox agen) |
| `src/contexts` | React Context: `authContext` untuk user yang sedang login |
| `src/stores` | Zustand: `useChat` untuk semua state chat + event socket |
| `src/contants` | `baseUrl` dan instance `socket` |

## Struktur server

| File | Isi |
| --- | --- |
| `app.js` | Setup Express + Socket.IO |
| `routes/index.js` | Daftar endpoint REST |
| `controllers/Controller.js` | Login, logout, saran balasan AI |
| `middlewares/authentication.js` | Cek token `Bearer` |
| `socket/index.js` | Semua event Socket.IO (join, kirim, dibaca, mengetik, online) |
| `helpers/store.js` | Akun demo + data chat di RAM |
| `helpers/gemini.js` | Fitur AI (Gemini) |

## Deploy

- Client: isi `VITE_BASE_URL` (lihat `client/.env.example`) dengan URL server.
- Server: isi `CLIENT_URL` di `.env` dengan URL client.

Dokumentasi API: [server/api_doc.md](server/api_doc.md)

Data disimpan di RAM, jadi sesi dan chat hilang saat server restart.
