require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { createServer } = require('node:http');
const { Server } = require('socket.io');
const router = require('./routes');
const initSocket = require('./socket');

const PORT = process.env.PORT || 3000;
// Saat deploy, isi CLIENT_URL di .env dengan URL client
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const app = express();
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());
app.use(router);

// Express (REST API) dan Socket.IO jalan di server yang sama
const server = createServer(app);
const io = new Server(server, { cors: { origin: CLIENT_URL } });
initSocket(io);

server.listen(PORT, () => {
  console.log(`CSinAja server listening on port ${PORT}`);
});
