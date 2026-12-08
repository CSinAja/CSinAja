# Brief Socket.IO — Chat Komplain

## Tiga halaman

| Halaman | Fungsi |
| --- | --- |
| `/login` | Form login bersama. Server memvalidasi akun demo dari konfigurasi, membuat sesi di RAM, lalu mengarahkan client sesuai role. |
| `/chat` | User mengirim komplain dan membaca balasan admin. Header menampilkan status admin. |
| `/admin/chat` | Admin memilih percakapan dan membalas langsung dari halaman yang sama. Header menampilkan status user yang dipilih. |

Setiap user punya satu room komplain, misalnya `complaint:<userId>`. Kedua halaman chat menampilkan pesan, kolom ketik, indikator typing, dan status dibaca. Server memverifikasi sesi saat socket terhubung dan memeriksa akses setiap kali client meminta room atau mengirim aksi chat. Role ditentukan server.

## Event Socket.IO

| Fitur | Client | Server |
| --- | --- | --- |
| Login | `POST /login` lewat HTTP, lalu `socket.connect()` setelah sukses. | Validasi sesi saat handshake dengan `io.use()`. |
| Room | `emit('conversation:join', { conversationId }, ack)` saat membuka chat. | `on('conversation:join')` memvalidasi akses, keluar dari room chat sebelumnya, lalu `socket.join(room)`. Ack membawa riwayat dan status baca dari RAM. |
| Chat dua arah | Kedua halaman memakai `emit('message:send', { conversationId, text }, ack)` dan `on('message:new', handler)`. | Simpan pesan di RAM, lalu `io.to(room).emit('message:new', message)`. Kirim ack setelah pesan diterima server. Untuk pesan baru di luar room yang sedang dibuka admin, kirim event `conversation:update` ke room khusus admin agar daftar chat ikut diperbarui. |
| Online/offline | `on('presence:update', handler)` untuk memperbarui status di header. | Pantau `connection` dan `disconnect`. Pengguna online saat koneksi pertamanya masuk dan offline saat koneksi terakhirnya putus. Kirim perubahan ke pihak yang berhak melihatnya. Sertakan status awal saat join. |
| Typing | `emit('typing:start', { conversationId })` saat mulai mengetik dan `emit('typing:stop', { conversationId })` saat berhenti. Dengarkan `typing:update`. | `socket.to(room).emit('typing:update', payload)` memberi tahu peserta lain. Indikator hilang otomatis setelah beberapa detik jika event stop terlewat. |
| Dibaca | `emit('message:read', { conversationId, lastReadMessageId })` setelah pesan terlihat di chat aktif. Dengarkan `message:read:update`. | Simpan posisi baca per peserta di RAM dan broadcast ke room. Ack kirim pesan dan status dibaca adalah dua kejadian yang berbeda. |

## Penyimpanan di RAM

Gunakan `Map` di satu proses server untuk sesi, riwayat chat per room, posisi baca, dan koneksi per akun. Refresh halaman atau reconnect bisa memuat ulang riwayat dengan join ulang selama proses server masih hidup. Saat server restart, sesi, pesan, dan status baca terhapus. Akun demo dari konfigurasi tetap tersedia untuk login ulang.

Pola React dari demo tetap dipakai. Panggil `emit()` untuk mengirim event, `on()` untuk mendengarkan, dan `off(event, handler)` dengan handler yang sama saat efek dibersihkan.
