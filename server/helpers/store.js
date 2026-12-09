// Semua data disimpan di RAM -> hilang saat server restart

const users = [
  { id: 'agent-1', username: 'agent', password: 'agent123', role: 'agent' },
  { id: 'customer-1', username: 'customer', password: 'customer123', role: 'customer' },
  { id: 'customer-2', username: 'customer2', password: 'customer123', role: 'customer' },
  { id: 'customer-3', username: 'customer3', password: 'customer123', role: 'customer' },
];

const sessions = new Map();      // token -> user
const conversations = new Map(); // conversationId -> { id, customerId, username, messages, readBy }
const onlineCount = new Map();   // userId -> jumlah tab yang sedang terhubung

// setiap customer punya 1 room chat: "complaint:<userId>"
users
  .filter((user) => user.role === 'customer')
  .forEach((user) => {
    const id = `complaint:${user.id}`;
    // readBy: pesan terakhir yang sudah dibaca per role, misal { agent: 'msg-id' }
    conversations.set(id, { id, customerId: user.id, username: user.username, messages: [], readBy: {} });
  });

function toPublicUser(user) {
  return { id: user.id, username: user.username, role: user.role };
}

function canAccess(user, conversation) {
  return user.role === 'agent' || user.id === conversation.customerId;
}

function getPresence() {
  const onlineIds = [...onlineCount.keys()];
  const agentOnline = users.some((user) => user.role === 'agent' && onlineIds.includes(user.id));
  return { onlineIds, agentOnline };
}

// ringkasan untuk daftar inbox agen
function getSummary(conversation) {
  const { id, customerId, username, messages, readBy } = conversation;
  const readIndex = messages.findIndex((message) => message.id === readBy.agent);
  const unread = messages.slice(readIndex + 1).filter((message) => message.role === 'customer').length;

  return { id, customerId, username, lastMessage: messages.at(-1) || null, unread };
}

function getConversationList() {
  return [...conversations.values()]
    .map(getSummary)
    .sort((a, b) => (b.lastMessage?.createdAt || '').localeCompare(a.lastMessage?.createdAt || ''));
}

module.exports = {
  users,
  sessions,
  conversations,
  onlineCount,
  toPublicUser,
  canAccess,
  getPresence,
  getSummary,
  getConversationList,
};
