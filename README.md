# CSinAja

**Live chat customer service untuk toko online: realtime, dan tetap dibantu AI saat agen offline.**

## Tentang aplikasi

### Masalah

Customer toko online sering harus menunggu lama saat komplain, misalnya paket belum sampai, minta refund, atau barang rusak. Di luar jam kerja, pesan bahkan tidak dibalas sama sekali.

### Solusi

CSinAja menghubungkan customer dan agen CS lewat chat realtime:

- Customer mengirim keluhan dan langsung dibalas agen CS tanpa perlu refresh halaman.
- Jika semua agen sedang offline, **Asisten AI (Gemini)** membalas lebih dulu sehingga customer tidak dibiarkan menunggu.
- Agen CS bisa meminta **3 saran balasan dari AI**, memilih salah satu, lalu mengeditnya sebelum dikirim.

### Pengguna

| Role | Halaman | Yang bisa dilakukan |
| --- | --- | --- |
| Customer | `/chat` | Mengirim keluhan, melihat status agen, membaca balasan agen dan AI |
| Agen CS | `/admin/chat` | Melihat inbox semua customer, membalas chat, meminta saran balasan AI |

### Alur singkat

1. Customer login, lalu masuk ke room chat miliknya sendiri.
2. Customer mengirim pesan. Pesan langsung muncul di inbox agen.
3. Jika agen offline, Asisten AI membalas otomatis.
4. Agen membuka chat. Di sisi customer, pesan berubah menjadi **Dibaca**.
5. Agen mengetik balasan. Customer melihat indikator **sedang mengetik**, lalu balasannya masuk.

## Fitur

- Chat realtime customer ↔ agen CS (satu room per customer)
- Status online/offline, indikator sedang mengetik, dan status dibaca
- Inbox agen: cari customer, jumlah pesan belum dibaca, dan detail customer
- **AI (Gemini):** balasan otomatis saat agen offline, dan tombol **Saran Balasan AI** untuk agen
- Login dengan sesi token dan halaman yang dibatasi sesuai role

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Client | Vite, React, React Router, Zustand, React Context, Tailwind CSS, axios, socket.io-client, Toastify |
| Server | Node.js, Express, Socket.IO, Google Gemini (`@google/genai`) |

## Pemenuhan requirement

| Requirement | Implementasi |
| --- | --- |
| Aplikasi realtime | Live chat customer service |
| Real Time Communication | Socket.IO: `server/socket/index.js` dan `client/src/stores/useChat.js` |
| State Management | Zustand: `client/src/stores/useChat.js` |
| React Context | `client/src/contexts/`: data user yang sedang login |
| Vite + React, SPA, Router, Component | `client/src/App.jsx`, `client/src/views/`, `client/src/components/` |
| Arsitektur client-server | `client/` dan `server/` |
| REST API + dokumentasi | `server/routes/index.js` dan [server/api_doc.md](server/api_doc.md) |
| Fitur AI | `server/helpers/gemini.js` |

## Menjalankan aplikasi

Salin `server/.env.example` menjadi `server/.env`, lalu isi `GEMINI_API_KEY`. Jalankan server dan client di dua terminal:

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

Buka `http://localhost:5173`. Untuk mencoba chat dua arah, login sebagai customer di jendela biasa dan sebagai agen di jendela Incognito.

## Akun demo

| Role | Username | Password |
| --- | --- | --- |
| Agen CS | `agent` | `agent123` |
| Customer | `customer` | `customer123` |
| Customer | `customer2` | `customer123` |
| Customer | `customer3` | `customer123` |

## Struktur client

| Folder | Isi |
| --- | --- |
| `src/views` | Halaman: Login, Chat (customer), Admin (agen), BaseLayout (navguard) |
| `src/components` | Navbar, ChatBox (kotak chat), ConversationList (inbox agen) |
| `src/contexts` | React Context: `authContext` untuk user yang sedang login |
| `src/stores` | Zustand: `useChat` untuk semua state chat dan event socket |
| `src/contants` | `baseUrl` dan instance `socket` |

## Struktur server

| File | Isi |
| --- | --- |
| `app.js` | Setup Express dan Socket.IO |
| `routes/index.js` | Daftar endpoint REST |
| `controllers/Controller.js` | Login, logout, saran balasan AI |
| `middlewares/authentication.js` | Cek token `Bearer` |
| `socket/index.js` | Semua event Socket.IO (join, kirim, dibaca, mengetik, online) |
| `helpers/store.js` | Akun demo dan data chat di RAM |
| `helpers/gemini.js` | Fitur AI (Gemini) |

## Deploy

- Client: isi `VITE_BASE_URL` (lihat `client/.env.example`) dengan URL server.
- Server: isi `CLIENT_URL` di `.env` dengan URL client.

Data disimpan di RAM, jadi sesi dan chat hilang saat server restart.
