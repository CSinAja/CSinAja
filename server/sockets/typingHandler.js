const {
  typingTimers,
  getConversation,
  canAccessConversation,
} = require('../store/memoryStore');

function typingPayload(conversation, account, typing) {
  return {
    conversationId: conversation.id,
    accountId: account.id,
    username: account.username,
    role: account.role,
    typing,
  };
}

function registerTypingHandlers(socket, account) {
  socket.on('typing:start', (payload) => {
    const conversation = getConversation(payload?.conversationId);
    if (!conversation || !canAccessConversation(account, conversation) || !socket.rooms.has(conversation.id)) return;

    socket.to(conversation.id).emit('typing:update', typingPayload(conversation, account, true));
    const timerKey = `${socket.id}:${conversation.id}`;
    clearTimeout(typingTimers.get(timerKey));
    typingTimers.set(timerKey, setTimeout(() => {
      socket.to(conversation.id).emit('typing:update', typingPayload(conversation, account, false));
      typingTimers.delete(timerKey);
    }, 3000));
  });

  socket.on('typing:stop', (payload) => {
    const conversation = getConversation(payload?.conversationId);
    if (!conversation || !canAccessConversation(account, conversation) || !socket.rooms.has(conversation.id)) return;

    const timerKey = `${socket.id}:${conversation.id}`;
    clearTimeout(typingTimers.get(timerKey));
    typingTimers.delete(timerKey);
    socket.to(conversation.id).emit('typing:update', typingPayload(conversation, account, false));
  });

  socket.on('disconnect', () => {
    for (const [timerKey, timer] of typingTimers) {
      if (timerKey.startsWith(`${socket.id}:`)) {
        clearTimeout(timer);
        typingTimers.delete(timerKey);
      }
    }
  });
}

module.exports = registerTypingHandlers;
