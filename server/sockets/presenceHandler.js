const demoAccounts = require('../config/demoAccounts');
const {
  ADMIN_ROOM,
  conversations,
  addUserSocket,
  removeUserSocket,
  isOnline,
  getConversationSummaries,
} = require('../store/memoryStore');

function emitPresence(io, conversation) {
  const agentOnline = demoAccounts.some((account) => account.role === 'agent' && isOnline(account.id));
  io.to(conversation.id).emit('presence:update', {
    conversationId: conversation.id,
    customer: isOnline(conversation.customerId),
    agent: agentOnline,
  });
}

function registerPresenceHandlers(io, socket, account) {
  const firstConnection = addUserSocket(account.id, socket.id);

  if (account.role === 'agent') {
    socket.join(ADMIN_ROOM);
    socket.emit('conversation:list', getConversationSummaries());
  }

  if (firstConnection && account.role === 'customer') {
    io.to(ADMIN_ROOM).emit('presence:update', { accountId: account.id, online: true });
    io.to(ADMIN_ROOM).emit('conversation:list', getConversationSummaries());
  }
  if (firstConnection && account.role === 'agent') {
    for (const conversation of conversations.values()) emitPresence(io, conversation);
  }

  socket.on('disconnect', () => {
    const lastConnection = removeUserSocket(account.id, socket.id);
    if (!lastConnection) return;

    if (account.role === 'customer') {
      io.to(ADMIN_ROOM).emit('presence:update', { accountId: account.id, online: false });
      io.to(ADMIN_ROOM).emit('conversation:list', getConversationSummaries());
    }
    if (account.role === 'agent') {
      for (const conversation of conversations.values()) emitPresence(io, conversation);
    }
  });
}

module.exports = registerPresenceHandlers;
