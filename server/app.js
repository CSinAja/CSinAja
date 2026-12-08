const express = require('express');
const { createServer } = require('node:http');
const { randomUUID } = require('node:crypto');
const { Server } = require('socket.io');

const app = express();
const PORT = process.env.PORT || 3000;
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: ['http://localhost:5173'] },
});

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});
app.use(express.json());

// Demo accounts are intentionally configured here. Replace these before deployment.
const accounts = [
  { id: 'agent-1', username: 'agent', password: 'agent123', role: 'agent' },
  { id: 'customer-1', username: 'customer', password: 'customer123', role: 'customer' },
  { id: 'customer-2', username: 'customer2', password: 'customer123', role: 'customer' },
  { id: 'customer-3', username: 'customer3', password: 'customer123', role: 'customer' },
];

const sessions = new Map();
const conversations = new Map();
const connections = new Map();
const typingTimers = new Map();
const adminRoom = 'agents';

function conversationIdFor(customerId) {
  return `complaint:${customerId}`;
}

function getConversation(conversationId) {
  const customerId = conversationId?.startsWith('complaint:')
    ? conversationId.slice('complaint:'.length)
    : null;
  const customer = accounts.find((account) => account.id === customerId && account.role === 'customer');
  if (!customer) return null;

  if (!conversations.has(conversationId)) {
    conversations.set(conversationId, {
      id: conversationId,
      customerId,
      username: customer.username,
      messages: [],
      read: new Map(),
    });
  }
  return conversations.get(conversationId);
}

function isOnline(accountId) {
  return (connections.get(accountId)?.size || 0) > 0;
}

function conversationSummary(conversation) {
  const lastMessage = conversation.messages.at(-1) || null;
  const lastRead = conversation.read.get('agent-1') || null;
  const readIndex = conversation.messages.findIndex((message) => message.id === lastRead);
  const unread = conversation.messages.slice(readIndex + 1).filter((message) =>
    message.fromId === conversation.customerId,
  ).length;

  return {
    id: conversation.id,
    customerId: conversation.customerId,
    username: conversation.username,
    online: isOnline(conversation.customerId),
    lastMessage,
    unread,
  };
}

function emitConversationList() {
  io.to(adminRoom).emit('conversation:list', [...conversations.values()].map(conversationSummary));
}

function canAccessConversation(account, conversation) {
  return account.role === 'agent' || account.id === conversation.customerId;
}

app.get('/', (req, res) => {
  res.send('CSinAja chat server is running');
});

app.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const account = accounts.find((item) => item.username === username?.trim() && item.password === password);
  if (!account) return res.status(401).json({ error: 'Username atau password salah.' });

  const token = randomUUID();
  sessions.set(token, account);
  if (account.role === 'customer') getConversation(conversationIdFor(account.id));

  return res.json({
    token,
    user: { id: account.id, username: account.username, role: account.role },
    conversationId: account.role === 'customer' ? conversationIdFor(account.id) : null,
  });
});

app.post('/logout', (req, res) => {
  const token = req.body?.token;
  sessions.delete(token);
  return res.json({ ok: true });
});

io.use((socket, next) => {
  const account = sessions.get(socket.handshake.auth?.token);
  if (!account) return next(new Error('Sesi tidak valid. Silakan login kembali.'));
  socket.data.account = account;
  return next();
});

io.on('connection', (socket) => {
  const account = socket.data.account;
  const accountSockets = connections.get(account.id) || new Set();
  const firstConnection = accountSockets.size === 0;
  accountSockets.add(socket.id);
  connections.set(account.id, accountSockets);

  if (account.role === 'agent') {
    socket.join(adminRoom);
    socket.emit('conversation:list', [...conversations.values()].map(conversationSummary));
  }

  function emitPresence(conversation) {
    const customerOnline = isOnline(conversation.customerId);
    const agentOnline = accounts.some((item) => item.role === 'agent' && isOnline(item.id));
    io.to(conversation.id).emit('presence:update', {
      conversationId: conversation.id,
      customer: customerOnline,
      agent: agentOnline,
    });
  }

  if (firstConnection && account.role === 'customer') {
    io.to(adminRoom).emit('presence:update', { accountId: account.id, online: true });
    emitConversationList();
  }
  if (firstConnection && account.role === 'agent') {
    for (const conversation of conversations.values()) emitPresence(conversation);
  }

  socket.on('conversation:join', (payload, ack = () => {}) => {
    const conversation = getConversation(payload?.conversationId);
    if (!conversation || !canAccessConversation(account, conversation)) {
      ack({ ok: false, error: 'Tidak punya akses ke percakapan ini.' });
      return;
    }

    for (const room of socket.rooms) {
      if (room.startsWith('complaint:') && room !== conversation.id) socket.leave(room);
    }
    socket.join(conversation.id);
    const agentOnline = accounts.some((item) => item.role === 'agent' && isOnline(item.id));
    ack({
      ok: true,
      conversationId: conversation.id,
      messages: conversation.messages,
      presence: { customer: isOnline(conversation.customerId), agent: agentOnline },
      read: Object.fromEntries(conversation.read),
    });
  });

  socket.on('message:send', (payload, ack = () => {}) => {
    const conversation = getConversation(payload?.conversationId);
    const text = typeof payload?.text === 'string' ? payload.text.trim() : '';
    if (!conversation || !canAccessConversation(account, conversation) || !text) {
      ack({ ok: false, error: 'Pesan atau percakapan tidak valid.' });
      return;
    }

    const message = {
      id: randomUUID(),
      conversationId: conversation.id,
      fromId: account.id,
      from: account.username,
      role: account.role,
      text,
      createdAt: new Date().toISOString(),
    };
    conversation.messages.push(message);
    io.to(conversation.id).emit('message:new', message);
    io.to(adminRoom).emit('conversation:update', conversationSummary(conversation));
    ack({ ok: true, messageId: message.id });
  });

  socket.on('typing:start', (payload) => {
    const conversation = getConversation(payload?.conversationId);
    if (!conversation || !canAccessConversation(account, conversation) || !socket.rooms.has(conversation.id)) return;
    socket.to(conversation.id).emit('typing:update', {
      conversationId: conversation.id,
      accountId: account.id,
      username: account.username,
      role: account.role,
      typing: true,
    });

    const timerKey = `${socket.id}:${conversation.id}`;
    clearTimeout(typingTimers.get(timerKey));
    typingTimers.set(timerKey, setTimeout(() => {
      socket.to(conversation.id).emit('typing:update', {
        conversationId: conversation.id,
        accountId: account.id,
        username: account.username,
        role: account.role,
        typing: false,
      });
      typingTimers.delete(timerKey);
    }, 3000));
  });

  socket.on('typing:stop', (payload) => {
    const conversation = getConversation(payload?.conversationId);
    if (!conversation || !canAccessConversation(account, conversation) || !socket.rooms.has(conversation.id)) return;
    const timerKey = `${socket.id}:${conversation.id}`;
    clearTimeout(typingTimers.get(timerKey));
    typingTimers.delete(timerKey);
    socket.to(conversation.id).emit('typing:update', {
      conversationId: conversation.id,
      accountId: account.id,
      username: account.username,
      role: account.role,
      typing: false,
    });
  });

  socket.on('message:read', (payload, ack = () => {}) => {
    const conversation = getConversation(payload?.conversationId);
    const messageId = payload?.lastReadMessageId;
    if (!conversation || !canAccessConversation(account, conversation)
      || !socket.rooms.has(conversation.id)
      || !conversation.messages.some((message) => message.id === messageId)) {
      ack({ ok: false, error: 'Status baca tidak valid.' });
      return;
    }

    conversation.read.set(account.id, messageId);
    const update = { conversationId: conversation.id, accountId: account.id, lastReadMessageId: messageId };
    io.to(conversation.id).emit('message:read:update', update);
    io.to(adminRoom).emit('conversation:update', conversationSummary(conversation));
    ack({ ok: true });
  });

  socket.on('disconnect', () => {
    for (const [timerKey, timer] of typingTimers) {
      if (timerKey.startsWith(`${socket.id}:`)) {
        clearTimeout(timer);
        typingTimers.delete(timerKey);
      }
    }
    const activeSockets = connections.get(account.id);
    activeSockets?.delete(socket.id);
    if (activeSockets?.size === 0) {
      connections.delete(account.id);
      if (account.role === 'customer') {
        io.to(adminRoom).emit('presence:update', { accountId: account.id, online: false });
        emitConversationList();
      }
      if (account.role === 'agent') {
        for (const conversation of conversations.values()) emitPresence(conversation);
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`CSinAja server listening on port ${PORT}`);
});
