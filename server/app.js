require('dotenv').config();

const express = require('express');
const { createServer } = require('node:http');
const { Server } = require('socket.io');
const authRoutes = require('./routes/authRoutes');
const smartReplyRoutes = require('./routes/smartReplyRoutes');
const initSocket = require('./sockets');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});
app.use(express.json());
app.use('/', authRoutes);
app.use('/api/conversations', smartReplyRoutes);

const server = createServer(app);
const io = new Server(server, {
  cors: { origin: ['http://localhost:5173'] },
});

initSocket(io);

server.listen(PORT, () => {
  console.log(`CSinAja server listening on port ${PORT}`);
});
