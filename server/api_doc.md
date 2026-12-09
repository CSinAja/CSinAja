# CSinAja API Documentation

Base URL lokal: `http://localhost:3000`

## REST Endpoints

### POST /login

Request body:

```json
{ "username": "customer", "password": "customer123" }
```

Response `200`:

```json
{
  "token": "uuid-token",
  "user": { "id": "customer-1", "username": "customer", "role": "customer" },
  "conversationId": "complaint:customer-1"
}
```

`conversationId` bernilai `null` untuk agen CS.

Response `401`:

```json
{ "error": "Username atau password salah." }
```

### POST /logout

Header: `Authorization: Bearer <token>`

Response `200`:

```json
{ "message": "Logout berhasil" }
```

### POST /conversations/:conversationId/smart-replies

Fitur AI (Gemini): membuat 3 saran balasan untuk agen CS. Khusus role `agent`.

Header: `Authorization: Bearer <token>`

Response `200`:

```json
{ "suggestions": ["Balasan 1", "Balasan 2", "Balasan 3"] }
```

| Status | Response |
| --- | --- |
| `401` | `{ "error": "Sesi tidak valid. Silakan login kembali." }` |
| `403` | `{ "error": "Hanya agen yang dapat meminta saran balasan." }` |
| `404` | `{ "error": "Percakapan tidak ditemukan." }` |

## Socket.IO Events

Koneksi socket wajib membawa token: `io(baseUrl, { auth: { token } })`.

### Client → Server

| Event | Payload | Ack |
| --- | --- | --- |
| `conversation:join` | `{ conversationId }` | `{ ok, messages, readBy }` |
| `message:send` | `{ conversationId, text }` | `{ ok }` |
| `message:read` | `{ conversationId, lastReadMessageId }` | - |
| `typing:start` | `{ conversationId }` | - |
| `typing:stop` | `{ conversationId }` | - |

### Server → Client

| Event | Payload | Penerima |
| --- | --- | --- |
| `presence:update` | `{ onlineIds, agentOnline }` | Semua |
| `conversation:list` | `[{ id, customerId, username, lastMessage, unread }]` | Agen (saat connect) |
| `conversation:update` | `{ id, customerId, username, lastMessage, unread }` | Agen |
| `message:new` | `{ id, conversationId, fromId, from, role, text, createdAt }` | Semua di room |
| `message:read:update` | `{ conversationId, role, lastReadMessageId }` | Semua di room |
| `typing:update` | `{ conversationId, role, typing }` | Lawan bicara di room |

Jika tidak ada agen online, server membalas customer otomatis dengan pesan `role: "bot"` dari Gemini.
