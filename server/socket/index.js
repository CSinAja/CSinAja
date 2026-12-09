const { randomUUID } = require('node:crypto');
const {
  sessions,
  conversations,
  onlineCount,
  canAccess,
  getPresence,
  getSummary,
  getConversationList,
} = require('../helpers/store');
const { generateOfflineReply } = require('../helpers/gemini');

const AGENT_ROOM = 'agents';
const AI_USER = { id: 'ai-assistant', username: 'Asisten AI', role: 'bot' };

function createMessage(conversationId, sender, text) {
  return {
    id: randomUUID(),
    conversationId,
    fromId: sender.id,
    from: sender.username,
    role: sender.role,
    text,
    createdAt: new Date().toISOString(),
  };
}

function initSocket(io) {
  // autentikasi socket: client mengirim token lewat socket.auth
  io.use((socket, next) => {
    const user = sessions.get(socket.handshake.auth?.token);
    if (!user) return next(new Error('Sesi tidak valid. Silakan login kembali.'));
    socket.data.user = user;
    next();
  });

  io.on('connection', (socket) => {
    const { user } = socket.data;

    // ===== Online / offline =====
    onlineCount.set(user.id, (onlineCount.get(user.id) || 0) + 1);
    io.emit('presence:update', getPresence());

    if (user.role === 'agent') {
      socket.join(AGENT_ROOM);
      socket.emit('conversation:list', getConversationList());
    }

    socket.on('disconnect', () => {
      const count = onlineCount.get(user.id) - 1;
      if (count > 0) onlineCount.set(user.id, count);
      else onlineCount.delete(user.id);
      io.emit('presence:update', getPresence());
    });

    // ambil conversation sekaligus cek hak akses
    function findConversation(conversationId) {
      const conversation = conversations.get(conversationId);
      return conversation && canAccess(user, conversation) ? conversation : null;
    }

    function broadcastMessage(conversation, message) {
      conversation.messages.push(message);
      io.to(conversation.id).emit('message:new', message);
      io.to(AGENT_ROOM).emit('conversation:update', getSummary(conversation));
    }

    // ===== Masuk room chat =====
    socket.on('conversation:join', ({ conversationId } = {}, ack) => {
      const conversation = findConversation(conversationId);
      if (!conversation) return ack?.({ ok: false, error: 'Tidak punya akses ke percakapan ini.' });

      // keluar dari room chat sebelumnya (agen pindah-pindah chat)
      socket.rooms.forEach((room) => {
        if (room.startsWith('complaint:')) socket.leave(room);
      });
      socket.join(conversation.id);

      ack?.({ ok: true, messages: conversation.messages, readBy: conversation.readBy });
    });

    // ===== Kirim pesan =====
    socket.on('message:send', async ({ conversationId, text } = {}, ack) => {
      const conversation = findConversation(conversationId);
      const cleanText = typeof text === 'string' ? text.trim() : '';
      if (!conversation || !cleanText) return ack?.({ ok: false, error: 'Pesan tidak valid.' });

      broadcastMessage(conversation, createMessage(conversation.id, user, cleanText));
      ack?.({ ok: true });

      // Fitur AI: kalau tidak ada agen online, Gemini membalas customer
      if (user.role === 'customer' && !getPresence().agentOnline) {
        const reply = await generateOfflineReply(conversation.messages);
        broadcastMessage(conversation, createMessage(conversation.id, AI_USER, reply));
      }
    });

    // ===== Status dibaca =====
    socket.on('message:read', ({ conversationId, lastReadMessageId } = {}) => {
      const conversation = findConversation(conversationId);
      if (!conversation || !conversation.messages.some((message) => message.id === lastReadMessageId)) return;

      conversation.readBy[user.role] = lastReadMessageId;
      io.to(conversation.id).emit('message:read:update', { conversationId, role: user.role, lastReadMessageId });
      io.to(AGENT_ROOM).emit('conversation:update', getSummary(conversation));
    });

    // ===== Sedang mengetik =====
    socket.on('typing:start', ({ conversationId } = {}) => {
      if (!findConversation(conversationId)) return;
      socket.to(conversationId).emit('typing:update', { conversationId, role: user.role, typing: true });
    });

    socket.on('typing:stop', ({ conversationId } = {}) => {
      if (!findConversation(conversationId)) return;
      socket.to(conversationId).emit('typing:update', { conversationId, role: user.role, typing: false });
    });
  });
}

module.exports = initSocket;
