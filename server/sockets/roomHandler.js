const {
  getConversation,
  getMessages,
  getReadReceipts,
  canAccessConversation,
  isOnline,
} = require('../store/memoryStore');
const demoAccounts = require('../config/demoAccounts');

function registerRoomHandler(socket, account) {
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
    const agentOnline = demoAccounts.some((item) => item.role === 'agent' && isOnline(item.id));
    ack({
      ok: true,
      conversationId: conversation.id,
      messages: getMessages(conversation.id),
      presence: { customer: isOnline(conversation.customerId), agent: agentOnline },
      read: Object.fromEntries(getReadReceipts(conversation.id)),
    });
  });

}

module.exports = registerRoomHandler;
