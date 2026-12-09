const { randomUUID } = require('node:crypto');
const {
  ADMIN_ROOM,
  getConversation,
  getMessages,
  getReadReceipts,
  addMessage,
  setReadReceipt,
  canAccessConversation,
  conversationSummary,
  isOnline,
} = require('../store/memoryStore');
const demoAccounts = require('../config/demoAccounts');
const { generateOfflineReply } = require('../services/geminiService');

function registerMessageHandlers(io, socket, account) {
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
    addMessage(conversation.id, message);
    io.to(conversation.id).emit('message:new', message);
    io.to(ADMIN_ROOM).emit('conversation:update', conversationSummary(conversation));
    ack({ ok: true, messageId: message.id });

    const adminOnline = demoAccounts.some(
      (demoAccount) => demoAccount.role === 'agent' && isOnline(demoAccount.id),
    );
    if (!adminOnline) {
      generateOfflineReply(getMessages(conversation.id)).then((text) => {
        const aiMessage = {
          id: randomUUID(),
          conversationId: conversation.id,
          fromId: 'ai-assistant',
          from: 'Asisten AI',
          role: 'bot',
          text,
          createdAt: new Date().toISOString(),
        };
        addMessage(conversation.id, aiMessage);
        io.to(conversation.id).emit('message:new', aiMessage);
        io.to(ADMIN_ROOM).emit('conversation:update', conversationSummary(conversation));
      }).catch(() => {
        // Gemini service is expected to fall back, but this keeps Socket.IO safe if it ever rejects.
      });
    }
  });

  socket.on('message:read', (payload, ack = () => {}) => {
    const conversation = getConversation(payload?.conversationId);
    const messageId = payload?.lastReadMessageId;
    if (!conversation || !canAccessConversation(account, conversation)
      || !socket.rooms.has(conversation.id)
      || !getMessages(conversation.id).some((message) => message.id === messageId)) {
      ack({ ok: false, error: 'Status baca tidak valid.' });
      return;
    }

    setReadReceipt(conversation.id, account.id, messageId);
    const update = {
      conversationId: conversation.id,
      accountId: account.id,
      lastReadMessageId: messageId,
    };
    io.to(conversation.id).emit('message:read:update', update);
    io.to(ADMIN_ROOM).emit('conversation:update', conversationSummary(conversation));
    ack({ ok: true });
  });
}

module.exports = registerMessageHandlers;
